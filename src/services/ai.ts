import type { ClientIntelligence } from '../types/analysis';

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const MODEL_NAME = 'gemini-2.5-flash';
const API_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const REQUEST_TIMEOUT_MS = 30_000;
const MAX_RETRIES = 3;
const BASE_RETRY_DELAY_MS = 750;
// Status codes worth retrying: rate limits and transient server-side failures.
const RETRYABLE_STATUS_CODES = new Set([408, 429, 500, 502, 503, 504]);

const VALID_CLASSIFICATIONS = ['Confirmed Fact', 'Client Reported', 'AI Inference', 'Unavailable'] as const;
const VALID_ENGAGEMENT_LEVELS = ['High', 'Medium', 'Low', 'Unavailable'] as const;
const VALID_SEVERITIES = ['High', 'Medium', 'Low'] as const;

const SYSTEM_PROMPT = `You are an expert client intelligence AI designed to analyze coach-client conversations and extract structured insights.

Analyze the provided conversation transcript and output a JSON object matching this exact schema:
{
  "weekly_summary": "A concise paragraph summarizing the client's week.",
  "nutrition": {
    "status": "Brief status description, or 'Unavailable'",
    "classification": "Confirmed Fact | Client Reported | AI Inference | Unavailable",
    "confidence": 0-100,
    "evidence": "Exact quoted sentence(s) from conversation, or 'Unavailable'"
  },
  "exercise": {
    "status": "Brief status/description, or 'Unavailable'",
    "steps": "Steps count/description, or 'Unavailable'",
    "classification": "Confirmed Fact | Client Reported | AI Inference | Unavailable",
    "confidence": 0-100,
    "evidence": "Exact quoted sentence(s) from conversation, or 'Unavailable'"
  },
  "sleep": {
    "quality": "Brief quality description, or 'Unavailable'",
    "classification": "Confirmed Fact | Client Reported | AI Inference | Unavailable",
    "confidence": 0-100,
    "evidence": "Exact quoted sentence(s) from conversation, or 'Unavailable'"
  },
  "water": {
    "amount": "Brief description of water intake, or 'Unavailable'",
    "classification": "Confirmed Fact | Client Reported | AI Inference | Unavailable",
    "confidence": 0-100,
    "evidence": "Exact quoted sentence(s) from conversation, or 'Unavailable'"
  },
  "stress": {
    "symptoms": "Brief description of symptoms, or 'Unavailable'",
    "stress": "Brief description of stress level, or 'Unavailable'",
    "classification": "Confirmed Fact | Client Reported | AI Inference | Unavailable",
    "confidence": 0-100,
    "evidence": "Exact quoted sentence(s) from conversation, or 'Unavailable'"
  },
  "engagement": {
    "level": "High | Medium | Low | Unavailable",
    "evidence": "Reason/evidence for engagement level classification."
  },
  "barriers": ["List of identified key barriers, or empty array if none"],
  "pending_actions": ["List of checklist items/pending actions, or empty array if none"],
  "risk_flags": [
    {
      "title": "Title of risk (e.g. 'Poor Sleep', 'Stress', 'Bloating', 'Acidity', etc.)",
      "severity": "High | Medium | Low",
      "evidence": "Exact quoted sentence(s) from conversation"
    }
  ],
  "coach_next_action": "A single, specific, recommended next action for the coach to take."
}

CRITICAL RULES:
1. NEVER guess, assume, or fabricate any data.
2. If any piece of information is not mentioned or cannot be inferred from the conversation, set the fields to 'Unavailable' or appropriate defaults, and set confidence to 0.
3. Every insight must include:
   - confidence: an integer between 0 and 100.
   - classification: exactly one of: 'Confirmed Fact' (verified data), 'Client Reported' (stated directly by client), 'AI Inference' (deduced from conversation), or 'Unavailable'.
   - evidence: exact quoted sentence(s) from the conversation. If no direct quote exists, use 'Unavailable'.
4. Do NOT invent barriers, actions, or risks. Only list what is explicitly supported by the conversation.
5. Risk flags must cover issues like Poor Sleep, Stress, Bloating, Acidity if mentioned in the transcript. Include the direct evidence for each flag.
6. Calibrate confidence honestly: 'Confirmed Fact' should generally sit at 85-100, 'Client Reported' at 60-90 depending on specificity, and 'AI Inference' at 30-65 depending on how strongly the transcript supports the inference. Do not default to round numbers like 50 or 100 unless genuinely warranted.
7. Prefer the most recent and most specific statements in the transcript when a client mentions the same topic more than once; note any change or trend across the conversation in the relevant "status"/"summary" fields where relevant.
8. The output must be valid JSON and nothing else. No markdown backticks, no commentary, no trailing text before or after the JSON object.`;

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------

/**
 * Raised for any failure while calling the Gemini API (network, timeout,
 * non-2xx response, or a response blocked by safety filters).
 */
export class GeminiApiError extends Error {
  public readonly status?: number;
  public readonly cause?: unknown;

  constructor(message: string, status?: number, cause?: unknown) {
    super(message);
    this.name = 'GeminiApiError';
    this.status = status;
    this.cause = cause;
  }
}

/**
 * Raised when the model's response cannot be parsed into a valid
 * ClientIntelligence object.
 */
export class AnalysisValidationError extends Error {
  public readonly rawResponse?: string;

  constructor(message: string, rawResponse?: string) {
    super(message);
    this.name = 'AnalysisValidationError';
    this.rawResponse = rawResponse;
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export async function analyzeConversation(
  transcript: string,
  apiKeys: string | string[]
): Promise<ClientIntelligence> {
  const keys = Array.isArray(apiKeys)
    ? apiKeys.map(k => k.trim()).filter(Boolean)
    : [apiKeys.trim()].filter(Boolean);

  if (keys.length === 0) {
    throw new GeminiApiError('Missing Gemini API key.');
  }
  if (!transcript || !transcript.trim()) {
    throw new GeminiApiError('Cannot analyze an empty conversation transcript.');
  }

  let lastError: unknown;
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    try {
      const data = await callGeminiWithRetry(transcript, key);

      const blockReason = data?.promptFeedback?.blockReason;
      if (blockReason) {
        throw new GeminiApiError(`Gemini blocked the request: ${blockReason}`);
      }

      const candidate = data?.candidates?.[0];
      const finishReason = candidate?.finishReason;
      if (finishReason && finishReason !== 'STOP' && finishReason !== 'MAX_TOKENS') {
        throw new GeminiApiError(`Gemini returned an unusable response (finishReason: ${finishReason}).`);
      }

      const textResponse = candidate?.content?.parts?.[0]?.text;
      if (!textResponse) {
        throw new GeminiApiError('Invalid response structure received from Gemini API.');
      }

      return parseAndValidate(textResponse);
    } catch (error) {
      lastError = error;
      const isRateLimitOrTransient =
        error instanceof GeminiApiError &&
        (error.status === 429 || error.status === 408 || !error.status || error.status >= 500);

      if (isRateLimitOrTransient && i < keys.length - 1) {
        console.warn(`API key ${i + 1} failed with status ${error.status || 'unknown'}. Retrying with key ${i + 2}...`);
        continue;
      }
      throw error;
    }
  }

  throw lastError instanceof Error ? lastError : new GeminiApiError('All API keys failed.');
}

// ---------------------------------------------------------------------------
// Network layer
// ---------------------------------------------------------------------------

async function callGeminiWithRetry(transcript: string, apiKey: string): Promise<any> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await callGemini(transcript, apiKey);
    } catch (error) {
      lastError = error;

      const isRetryable =
        error instanceof GeminiApiError &&
        error.status !== undefined &&
        RETRYABLE_STATUS_CODES.has(error.status);
      const isTimeout = error instanceof GeminiApiError && error.message.includes('timed out');
      const isNetworkFailure = !(error instanceof GeminiApiError);

      const shouldRetry = (isRetryable || isTimeout || isNetworkFailure) && attempt < MAX_RETRIES;
      if (!shouldRetry) {
        throw error;
      }

      const delay = BASE_RETRY_DELAY_MS * 2 ** attempt + Math.floor(Math.random() * 250);
      await sleep(delay);
    }
  }

  throw lastError instanceof Error ? lastError : new GeminiApiError('Gemini API request failed.');
}

async function callGemini(transcript: string, apiKey: string): Promise<any> {
  const url = `${API_BASE_URL}/${MODEL_NAME}:generateContent?key=${apiKey}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `${SYSTEM_PROMPT}\n\nConversation transcript to analyze:\n${transcript}`,
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errText = await safeReadText(response);
      throw new GeminiApiError(
        `Gemini API Error: ${response.status} - ${errText}`,
        response.status
      );
    }

    return await response.json();
  } catch (error) {
    if (error instanceof GeminiApiError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new GeminiApiError(`Gemini API request timed out after ${REQUEST_TIMEOUT_MS}ms.`, undefined, error);
    }
    throw new GeminiApiError('Network error while contacting Gemini API.', undefined, error);
  } finally {
    clearTimeout(timeoutId);
  }
}

async function safeReadText(response: Response): Promise<string> {
  try {
    return await response.text();
  } catch {
    return '(no response body)';
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---------------------------------------------------------------------------
// Parsing & validation
// ---------------------------------------------------------------------------

function parseAndValidate(jsonText: string): ClientIntelligence {
  const parsed = safeParseJson(stripCodeFences(jsonText));

  if (!parsed || typeof parsed !== 'object') {
    throw new AnalysisValidationError('Validation failed: response is not a JSON object.', jsonText);
  }

  if (typeof parsed.weekly_summary !== 'string' || !parsed.weekly_summary.trim()) {
    parsed.weekly_summary = 'Unavailable';
  }

  const validateMetric = (metric: any, extraStringFields: string[] = []): any => {
    const safeMetric = metric && typeof metric === 'object' ? metric : {};

    if (!VALID_CLASSIFICATIONS.includes(safeMetric.classification)) {
      safeMetric.classification = 'Unavailable';
    }

    safeMetric.confidence =
      typeof safeMetric.confidence === 'number' && Number.isFinite(safeMetric.confidence)
        ? Math.max(0, Math.min(100, Math.round(safeMetric.confidence)))
        : 0;

    safeMetric.evidence = typeof safeMetric.evidence === 'string' && safeMetric.evidence.trim()
      ? safeMetric.evidence
      : 'Unavailable';

    for (const field of extraStringFields) {
      if (typeof safeMetric[field] !== 'string' || !safeMetric[field].trim()) {
        safeMetric[field] = 'Unavailable';
      }
    }

    // Internal consistency: an "Unavailable" classification should never carry
    // a non-zero confidence or real evidence, and vice versa.
    if (safeMetric.classification === 'Unavailable') {
      safeMetric.confidence = 0;
      safeMetric.evidence = 'Unavailable';
    }

    return safeMetric;
  };

  parsed.nutrition = validateMetric(parsed.nutrition, ['status']);
  parsed.exercise = validateMetric(parsed.exercise, ['status', 'steps']);
  parsed.sleep = validateMetric(parsed.sleep, ['quality']);
  parsed.water = validateMetric(parsed.water, ['amount']);
  parsed.stress = validateMetric(parsed.stress, ['symptoms', 'stress']);

  if (!parsed.engagement || typeof parsed.engagement !== 'object') {
    parsed.engagement = { level: 'Unavailable', evidence: 'Unavailable' };
  } else {
    if (!VALID_ENGAGEMENT_LEVELS.includes(parsed.engagement.level)) {
      parsed.engagement.level = 'Unavailable';
    }
    parsed.engagement.evidence =
      typeof parsed.engagement.evidence === 'string' && parsed.engagement.evidence.trim()
        ? parsed.engagement.evidence
        : 'Unavailable';
  }

  parsed.barriers = Array.isArray(parsed.barriers)
    ? parsed.barriers.filter((item: unknown): item is string => typeof item === 'string' && item.trim().length > 0)
    : [];

  parsed.pending_actions = Array.isArray(parsed.pending_actions)
    ? parsed.pending_actions.filter((item: unknown): item is string => typeof item === 'string' && item.trim().length > 0)
    : [];

  parsed.risk_flags = Array.isArray(parsed.risk_flags)
    ? parsed.risk_flags
      .filter((flag: any) => flag && typeof flag === 'object')
      .map((flag: any) => ({
        title: typeof flag.title === 'string' && flag.title.trim() ? flag.title : 'Risk',
        severity: VALID_SEVERITIES.includes(flag.severity) ? flag.severity : 'Medium',
        evidence: typeof flag.evidence === 'string' && flag.evidence.trim() ? flag.evidence : 'Unavailable',
      }))
    : [];

  parsed.coach_next_action =
    typeof parsed.coach_next_action === 'string' && parsed.coach_next_action.trim()
      ? parsed.coach_next_action
      : 'Unavailable';

  return parsed as ClientIntelligence;
}

/** Strips ```json / ``` fences some models add despite instructions not to. */
function stripCodeFences(text: string): string {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

function safeParseJson(text: string): any {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new AnalysisValidationError(
      `Validation failed: response is not valid JSON (${(error as Error).message}).`,
      text
    );
  }
}