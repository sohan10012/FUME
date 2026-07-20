# JSON Schema Documentation

The LLM returns a structured JSON object containing client health metrics, risks, and summary information. This document outlines the schema properties, their types, descriptions, and provides a complete example.

## Schema Properties

| JSON Path | Type | Description |
| :--- | :--- | :--- |
| `weekly_summary` | `string` | A brief, cohesive paragraph summarizing the client's week (sleep, stress, meals, energy level). |
| `nutrition` | `object` | Metric insight object for food/nutrition. |
| `nutrition.status` | `string` | Description of the client's diet (e.g. food types, protein levels, meal regularity). |
| `nutrition.classification` | `string` | One of: `Confirmed Fact`, `Client Reported`, `AI Inference`, or `Unavailable`. |
| `nutrition.confidence` | `integer` | Confidence level (95, 90, 75, or 0 based on rules). |
| `nutrition.evidence` | `string` | Verbatim quote(s) from the transcript supporting the status, formatted as bullet points. |
| `nutrition.reason` | `string` | Grounded explanation for classification choice. |
| `exercise` | `object` | Metric insight object for physical activities and steps. |
| `exercise.status` | `string` | Description of activities done (e.g. stretching, walking, running). |
| `exercise.steps` | `string` / `integer` | Recorded daily steps count or step range. |
| `exercise.classification` | `string` | One of: `Confirmed Fact`, `Client Reported`, `AI Inference`, or `Unavailable`. |
| `exercise.confidence` | `integer` | Confidence level (95, 90, 75, or 0 based on rules). |
| `exercise.evidence` | `string` | Verbatim quote(s) from the transcript supporting the activity metrics, formatted as bullet points. |
| `exercise.reason` | `string` | Grounded explanation for classification choice. |
| `sleep` | `object` | Metric insight object for sleep. |
| `sleep.quality` | `string` | Sleep duration and restfulness description. |
| `sleep.classification` | `string` | One of: `Confirmed Fact`, `Client Reported`, `AI Inference`, or `Unavailable`. |
| `sleep.confidence` | `integer` | Confidence level (95, 90, 75, or 0 based on rules). |
| `sleep.evidence` | `string` | Verbatim quote(s) from the transcript supporting the sleep metrics, formatted as bullet points. |
| `sleep.reason` | `string` | Grounded explanation for classification choice. |
| `water` | `object` | Metric insight object for hydration. |
| `water.amount` | `string` | Stated water volume consumed (e.g. liters, glasses). |
| `water.classification` | `string` | One of: `Confirmed Fact`, `Client Reported`, `AI Inference`, or `Unavailable`. |
| `water.confidence` | `integer` | Confidence level (95, 90, 75, or 0 based on rules). |
| `water.evidence` | `string` | Verbatim quote(s) from the transcript supporting the hydration metrics, formatted as bullet points. |
| `water.reason` | `string` | Grounded explanation for classification choice. |
| `stress` | `object` | Metric insight object for stress, physical symptoms, and fatigue. |
| `stress.symptoms` | `string` | Stated physical symptoms (e.g. acidity, bloating, headaches). |
| `stress.stress` | `string` | Stated stress levels or workplace environment notes. |
| `stress.classification` | `string` | One of: `Confirmed Fact`, `Client Reported`, `AI Inference`, or `Unavailable`. |
| `stress.confidence` | `integer` | Confidence level (95, 90, 75, or 0 based on rules). |
| `stress.evidence` | `string` | Verbatim quote(s) from the transcript supporting stress/symptom metrics, formatted as bullet points. |
| `stress.reason` | `string` | Grounded explanation for classification choice. |
| `engagement` | `object` | Overall client responsiveness assessment. |
| `engagement.level` | `string` | One of: `High`, `Medium`, `Low`, or `Unavailable`. |
| `engagement.evidence` | `string` | Reasoning supporting the engagement categorization. |
| `barriers` | `array` of `strings` | Extracted factors preventing client compliance (e.g. "Work politics", "Lack of groceries"). |
| `pending_actions` | `array` of `strings` | Checklist items or habits that the client or coach agreed need setting up. |
| `risk_flags` | `array` of `objects` | Flagged health risks or lifestyle warnings. |
| `risk_flags[].title` | `string` | Name of the risk identified (e.g. "Workplace Exhaustion"). |
| `risk_flags[].severity` | `string` | Severity level of the risk: `High`, `Medium`, or `Low`. |
| `risk_flags[].classification` | `string` | One of: `Confirmed Fact`, `Client Reported`, `AI Inference`, or `Unavailable`. |
| `risk_flags[].evidence` | `string` | Direct bullet point quote(s) supporting the risk flag. |
| `risk_flags[].explanation` | `string` | Clear reason explaining why this is classified as a risk. |
| `coach_next_action` | `string` | Single action proposed for the coach to address client concerns next week. |
| `coach_next_action_reasons` | `array` of `strings` | Reasons why this recommendation was formulated. |

---

## Example JSON Response

```json
{
  "weekly_summary": "The client experienced a hectic and stressful week due to school reopening and office pressures. They suffered from persistent acidity and bloating, linked to irregular meals, late nights, and high stress. However, by the end of the week (Day 8), the client's energy levels improved significantly after achieving 8 hours of sleep and completing 30 minutes of exercise.",
  "nutrition": {
    "status": "Irregular meals, low protein intake, skipping meals occasionally.",
    "classification": "Client Reported",
    "confidence": 95,
    "evidence": "• Day 1: \"Lunch was kadhi with soya.\"\n• Day 2: \"Did not eat much in the evening. Just a small piece of paneer.\"\n• Day 6: \"Protein was missing.\"",
    "reason": "Classified as Client Reported because meal descriptions and missing protein details are verbally self-reported by the client in chat transcripts."
  },
  "exercise": {
    "status": "Walking and stretching, light exercise.",
    "steps": "4,500 to 8,000 steps per day",
    "classification": "Confirmed Fact",
    "confidence": 95,
    "evidence": "• Day 3: \"Steps around 8,000, Exercise only walking.\"\n• Day 5: \"Did 20 minutes stretching and running.\"",
    "reason": "Classified as Confirmed Fact because step counts and running durations represent objective verified logs reported by the client."
  },
  "sleep": {
    "quality": "Poor sleep initially (5 hours), improving to 8 hours on Day 8.",
    "classification": "Client Reported",
    "confidence": 95,
    "evidence": "• Day 1: \"Slept only around 5 hours last night.\"\n• Day 7: \"Sleep around 5.5 hours.\"\n• Day 8: \"Slept better last night, around 8 hours.\"",
    "reason": "Classified as Client Reported because sleep durations are subjective self-stated metrics by the client rather than direct device sync logs."
  },
  "water": {
    "amount": "3.5 to 4 Litres per day.",
    "classification": "Confirmed Fact",
    "confidence": 95,
    "evidence": "• Day 3: \"Water 4 litres.\"\n• Day 8: \"Water around 3.5 litres.\"",
    "reason": "Classified as Confirmed Fact because the water logging quantities represent objective verified records."
  },
  "stress": {
    "symptoms": "Acidity, bloating, severe exhaustion leading to micro-sleep.",
    "stress": "High office pressure and political stress at work.",
    "classification": "Client Reported",
    "confidence": 95,
    "evidence": "• Day 2: \"Still having acidity and bloating.\"\n• Day 7: \"There was a stressful situation at work... office pressure and politics.\"",
    "reason": "Classified as Client Reported because physical symptoms and work political stress are subjective experiences verbally stated by the client."
  },
  "engagement": {
    "level": "High",
    "evidence": "Client consistently posts updates for sleep, water, and steps, and asks active questions about juices and reminders."
  },
  "barriers": [
    "Lack of planning time due to hectic school schedule.",
    "Stress and politics at work causing mental fatigue.",
    "Lack of habit in taking Apple Cider Vinegar (ACV) consistently."
  ],
  "pending_actions": [
    "Improve sleep consistency",
    "Continue hydration tracking",
    "Increase breakfast protein",
    "Continue ACV habit",
    "Monitor bloating",
    "Review stress next week"
  ],
  "risk_flags": [
    {
      "title": "Workplace Exhaustion & Micro-sleep",
      "severity": "High",
      "classification": "Client Reported",
      "evidence": "• Day 7: \"During a meeting today I was so tired that my head went down on the table and I actually slept for a few seconds.\"",
      "explanation": "Severe sleep deprivation (5-5.5 hours) combined with high stress at work led to a micro-sleep event during a meeting, representing a high physical safety risk."
    },
    {
      "title": "Chronic Acidity & Bloating",
      "severity": "Medium",
      "classification": "Client Reported",
      "evidence": "• Day 1: \"Feeling some acidity since morning.\"\n• Day 2: \"Still having acidity and bloating.\"\n• Day 6: \"Bloating is back.\"",
      "explanation": "Recurring physical digestive distress (acidity and bloating) linked directly to late nights, irregular school meal timings, and mental fatigue."
    }
  ],
  "coach_next_action": "Schedule a short call to adjust the daily routine around school schedules and map out simple, pre-planned meals.",
  "coach_next_action_reasons": [
    "poor sleep duration of 5-5.5 hours",
    "high workplace stress and political pressure",
    "nutrition inconsistency and acidity/bloating symptoms"
  ]
}
```
