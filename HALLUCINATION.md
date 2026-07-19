# Hallucination Prevention & Failure Scenarios

To ensure client profile data is safe for coaches to act upon, FUME implements strict prompt controls and post-processing validation. Below, we describe three failure scenarios, how the system handles them, and how evidence grounding minimizes AI hallucinations.

---

## Scenario 1: Missing Information

### Description
The client transcript makes absolutely no mention of water/hydration intake during the entire coaching period.

### Expected Behavior
Instead of guessing a standard 2-liter baseline or extrapolating from previous general health assumptions, the LLM must:
- Set `water.amount` to `"Unavailable"`.
- Set `water.classification` to `"Unavailable"`.
- Set `water.confidence` to `0`.
- Set `water.evidence` to `"Unavailable"`.

---

## Scenario 2: Ambiguous Client Statement

### Description
The client writes, *"I think I slept fine last night, maybe 6 or 7 hours, but I was up a few times."* The statement is subjective and does not provide an objective, validated measurement.

### Expected Behavior
Instead of classifying this as a `Confirmed Fact` or setting an absolute `quality` metrics status without context, the LLM must:
- Set `sleep.quality` to reflect the ambiguity (e.g. `"Subjective sleep between 6-7 hours, reported waking up multiple times"`).
- Classify `sleep.classification` as `"AI Inference"` or `"Client Reported"` instead of `"Confirmed Fact"`.
- Lower the `sleep.confidence` score to reflect the uncertainty (e.g. `65%` instead of `95%`).
- Include the exact quote in the `evidence` field.

---

## Scenario 3: Contradictory Conversation

### Description
On Day 3, the client reports: *"My bloating has completely gone today, feeling light!"* Later, on Day 5, the client states: *"The bloating is back and it is worse than ever."*

### Expected Behavior
Rather than picking only the final status or averaging the outcomes into a false positive (e.g. `"Bloating is moderate"`), the LLM must:
- Describe the fluctuation in `stress.symptoms` (e.g. `"Bloating resolved on Day 3 but returned worse on Day 5"`).
- Lower the confidence score to reflect the volatility and complexity.
- Surface both pieces of evidence inside the `evidence` quote string, separating them clearly (e.g. `"'bloating has completely gone' (Day 3); 'bloating is back and it is worse' (Day 5)"`).

---

## How Evidence Grounding Reduces Hallucinations

AI hallucinations occur when a model generates facts, quotes, or assumptions that are not present in the input context. FUME prevents this via two core design patterns:

1. **Mandatory Verbatim Quote Citations**: By requiring the LLM to supply the exact sentence from the transcript for every insight or risk flag, the model is anchored back to the source text. During text generation, the attention mechanism is heavily directed toward extracting from the prompt rather than synthesizing new claims.
2. **Zero-Hallucination Prompt Guardrails**: The system prompt contains negative constraints that prohibit the model from guessing or assuming. If a fact cannot be proven with a direct quote, the model must output `"Unavailable"`. This turns potential hallucinations into explicit missing data flags, prompting the coach to follow up with the client.
