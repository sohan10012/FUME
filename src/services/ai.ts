import type { ClientIntelligence } from '../types/analysis';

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
6. The output must be valid JSON and nothing else. No markdown backticks, just raw JSON.`;

export async function analyzeConversation(
  transcript: string,
  apiKey: string,
  provider: 'gemini' | 'openai'
): Promise<ClientIntelligence> {
  if (provider === 'gemini') {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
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
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API Error: ${response.status} - ${errText}`);
    }

    const data = await response.json();
    const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!textResponse) {
      throw new Error('Invalid response structure received from Gemini API.');
    }

    return parseAndValidate(textResponse);
  } else {
    const url = 'https://api.openai.com/v1/chat/completions';
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: SYSTEM_PROMPT,
          },
          {
            role: 'user',
            content: `Conversation transcript to analyze:\n${transcript}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`OpenAI API Error: ${response.status} - ${errText}`);
    }

    const data = await response.json();
    const textResponse = data.choices?.[0]?.message?.content;
    if (!textResponse) {
      throw new Error('Invalid response structure received from OpenAI API.');
    }

    return parseAndValidate(textResponse);
  }
}

function parseAndValidate(jsonText: string): ClientIntelligence {
  const cleanJson = jsonText.trim();
  const parsed = JSON.parse(cleanJson);

  if (typeof parsed.weekly_summary !== 'string') {
    throw new Error('Validation failed: weekly_summary is missing or invalid.');
  }

  const validateMetric = (metric: any, name: string) => {
    if (!metric || typeof metric !== 'object') {
      throw new Error(`Validation failed: ${name} must be an object.`);
    }
    const validClassifications = ['Confirmed Fact', 'Client Reported', 'AI Inference', 'Unavailable'];
    if (!validClassifications.includes(metric.classification)) {
      metric.classification = 'Unavailable';
    }
    if (typeof metric.confidence !== 'number') {
      metric.confidence = 0;
    }
    if (typeof metric.evidence !== 'string') {
      metric.evidence = 'Unavailable';
    }
  };

  validateMetric(parsed.nutrition, 'nutrition');
  validateMetric(parsed.exercise, 'exercise');
  validateMetric(parsed.sleep, 'sleep');
  validateMetric(parsed.water, 'water');
  validateMetric(parsed.stress, 'stress');

  if (!parsed.engagement || typeof parsed.engagement !== 'object') {
    parsed.engagement = { level: 'Unavailable', evidence: '' };
  } else {
    const validLevels = ['High', 'Medium', 'Low', 'Unavailable'];
    if (!validLevels.includes(parsed.engagement.level)) {
      parsed.engagement.level = 'Unavailable';
    }
    if (typeof parsed.engagement.evidence !== 'string') {
      parsed.engagement.evidence = '';
    }
  }

  if (!Array.isArray(parsed.barriers)) {
    parsed.barriers = [];
  }
  if (!Array.isArray(parsed.pending_actions)) {
    parsed.pending_actions = [];
  }
  if (!Array.isArray(parsed.risk_flags)) {
    parsed.risk_flags = [];
  } else {
    parsed.risk_flags = parsed.risk_flags.map((flag: any) => {
      const validSeverities = ['High', 'Medium', 'Low'];
      return {
        title: typeof flag.title === 'string' ? flag.title : 'Risk',
        severity: validSeverities.includes(flag.severity) ? flag.severity : 'Medium',
        evidence: typeof flag.evidence === 'string' ? flag.evidence : 'Unavailable',
      };
    });
  }

  if (typeof parsed.coach_next_action !== 'string') {
    parsed.coach_next_action = 'Unavailable';
  }

  return parsed as ClientIntelligence;
}
