# JSON Schema Documentation

The LLM returns a structured JSON object containing client health metrics, risks, and summary information. This document outlines the schema properties, their types, descriptions, and provides a complete example.

## Schema Properties

| JSON Path | Type | Description |
| :--- | :--- | :--- |
| `weekly_summary` | `string` | A brief, cohesive paragraph summarizing the client's week (sleep, stress, meals, energy level). |
| `nutrition` | `object` | Metric insight object for food/nutrition. |
| `nutrition.status` | `string` | Description of the client's diet (e.g. food types, protein levels, meal regularity). |
| `nutrition.classification` | `string` | One of: `Confirmed Fact`, `Client Reported`, `AI Inference`, or `Unavailable`. |
| `nutrition.confidence` | `integer` | Confidence level (0 to 100). |
| `nutrition.evidence` | `string` | Verbatim quote(s) from the transcript supporting the status. |
| `exercise` | `object` | Metric insight object for physical activities and steps. |
| `exercise.status` | `string` | Description of activities done (e.g. stretching, walking, running). |
| `exercise.steps` | `string` / `integer` | Recorded daily steps count or step range. |
| `exercise.classification` | `string` | One of: `Confirmed Fact`, `Client Reported`, `AI Inference`, or `Unavailable`. |
| `exercise.confidence` | `integer` | Confidence level (0 to 100). |
| `exercise.evidence` | `string` | Verbatim quote(s) from the transcript supporting the activity metrics. |
| `sleep` | `object` | Metric insight object for sleep. |
| `sleep.quality` | `string` | Sleep duration and restfulness description. |
| `sleep.classification` | `string` | One of: `Confirmed Fact`, `Client Reported`, `AI Inference`, or `Unavailable`. |
| `sleep.confidence` | `integer` | Confidence level (0 to 100). |
| `sleep.evidence` | `string` | Verbatim quote(s) from the transcript supporting the sleep metrics. |
| `water` | `object` | Metric insight object for hydration. |
| `water.amount` | `string` | Stated water volume consumed (e.g. liters, glasses). |
| `water.classification` | `string` | One of: `Confirmed Fact`, `Client Reported`, `AI Inference`, or `Unavailable`. |
| `water.confidence` | `integer` | Confidence level (0 to 100). |
| `water.evidence` | `string` | Verbatim quote(s) from the transcript supporting the hydration metrics. |
| `stress` | `object` | Metric insight object for stress, physical symptoms, and fatigue. |
| `stress.symptoms` | `string` | Stated physical symptoms (e.g. acidity, bloating, headaches). |
| `stress.stress` | `string` | Stated stress levels or workplace environment notes. |
| `stress.classification` | `string` | One of: `Confirmed Fact`, `Client Reported`, `AI Inference`, or `Unavailable`. |
| `stress.confidence` | `integer` | Confidence level (0 to 100). |
| `stress.evidence` | `string` | Verbatim quote(s) from the transcript supporting stress/symptom metrics. |
| `engagement` | `object` | Overall client responsiveness assessment. |
| `engagement.level` | `string` | One of: `High`, `Medium`, `Low`, or `Unavailable`. |
| `engagement.evidence` | `string` | Reasoning supporting the engagement categorization. |
| `barriers` | `array` of `strings` | Extracted factors preventing client compliance (e.g. "Work politics", "Lack of groceries"). |
| `pending_actions` | `array` of `strings` | Checklist items or habits that the client or coach agreed need setting up. |
| `risk_flags` | `array` of `objects` | Flagged health risks or lifestyle warnings. |
| `risk_flags[].title` | `string` | Name of the risk identified (e.g. "Workplace Exhaustion"). |
| `risk_flags[].severity` | `string` | Severity level of the risk: `High`, `Medium`, or `Low`. |
| `risk_flags[].evidence` | `string` | Direct quote supporting the risk flag. |
| `coach_next_action` | `string` | Single action proposed for the coach to address client concerns next week. |

---

## Example JSON Response

```json
{
  "weekly_summary": "The client experienced a hectic and stressful week due to school reopening and office pressures. They suffered from persistent acidity and bloating, linked to irregular meals, late nights, and high stress. However, by the end of the week (Day 8), the client's energy levels improved significantly after achieving 8 hours of sleep and completing 30 minutes of exercise.",
  "nutrition": {
    "status": "Irregular meals, low protein intake, skipping meals occasionally.",
    "classification": "Client Reported",
    "confidence": 90,
    "evidence": "Did not eat much in the evening. Just a small piece of paneer (Day 2). Lunch was kadhi with soya (Day 1). Protein was missing (Day 6)."
  },
  "exercise": {
    "status": "Walking and stretching, light exercise.",
    "steps": "4,500 to 8,000 steps per day",
    "classification": "Confirmed Fact",
    "confidence": 95,
    "evidence": "Steps around 8,000, Exercise only walking (Day 3). Did 20 minutes stretching and running (Day 5)."
  },
  "sleep": {
    "quality": "Poor sleep initially (5 hours), improving to 8 hours on Day 8.",
    "classification": "Client Reported",
    "confidence": 95,
    "evidence": "Slept only around 5 hours last night (Day 1). Sleep around 5.5 hours (Day 7). Slept better last night, around 8 hours (Day 8)."
  },
  "water": {
    "amount": "3.5 to 4 Litres per day.",
    "classification": "Client Reported",
    "confidence": 90,
    "evidence": "Water 4 litres (Day 3). Water around 3.5 litres (Day 8)."
  },
  "stress": {
    "symptoms": "Acidity, bloating, severe exhaustion leading to micro-sleep.",
    "stress": "High office pressure and political stress at work.",
    "classification": "Client Reported",
    "confidence": 95,
    "evidence": "Still having acidity and bloating (Day 2). There was a stressful situation at work... office pressure and politics (Day 7)."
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
    "Stock vegetables for salads.",
    "Set reminders for Apple Cider Vinegar (ACV) around meal timings.",
    "Implement simple, consistent meal structures for school days."
  ],
  "risk_flags": [
    {
      "title": "Workplace Exhaustion & Micro-sleep",
      "severity": "High",
      "evidence": "During a meeting today I was so tired that my head went down on the table and I actually slept for a few seconds."
    },
    {
      "title": "Chronic Acidity & Bloating",
      "severity": "Medium",
      "evidence": "Feeling some acidity since morning (Day 1). Still having acidity and bloating (Day 2). Bloating is back (Day 6)."
    }
  ],
  "coach_next_action": "Schedule a short call to adjust the daily routine around school schedules and map out simple, pre-planned meals."
}
```
