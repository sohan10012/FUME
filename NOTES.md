# Project Notes & Implementation Details

This document outlines the design decisions, assumptions, potential failure modes, and roadmap for the FUME Client Intelligence Prototype.

---

## What I Built

I built a client intelligence dashboard for health and fitness coaches. The application takes multi-day coaching logs or transcripts and uses Google's Gemini API to extract structured insights. 

Key features include:
1.  **Dashboard UI**: Clean, responsive layout showcasing Weekly Summary, Metrics, and Risk Flags.
2.  **API Key Rotation & Fallback**: Secure environment configuration of API keys with automatic failover rotation in the service layer when hitting rate limits.
3.  **Human-in-the-Loop Override**: Interactive fields allowing coaches to manually edit and correct the extracted information before saving and approving the weekly profile.
4.  **Schema Parser & Guard**: A service layer that validates incoming JSON and ensures data sanity (converting incorrect structures into safe defaults).

---

## Key Assumptions

*   **Single Client Focus**: The system expects transcripts to cover a single coach-client pair and does not handle multi-client logs or group chat logs.
*   **Language**: Transcripts must be in English. It does not support translation or multi-lingual parsing out-of-the-box.
*   **One-Week Boundary**: The system is designed to summarize a weekly chunk of updates. It assumes the timeline covers roughly 7-8 days of conversation data.

---

## What Could Go Wrong

-   **Missing Context**: If a client refers to prior weeks (e.g. *"doing the same steps as last week"*), the LLM lacks the memory/context of previous logs to resolve the actual step count, outputting `"Unavailable"` or incorrect numbers.
-   **Hallucinations under Pressure**: Under high transcript noise or format errors, the LLM might hallucinate quotes or make guesses to fill required metrics despite system prompt instructions.
-   **Ambiguous Language**: Subjective phrases like *"eating a bit light"* or *"doing some walking"* make it difficult for the model to calibrate confidence scores and metric values accurately.
-   **Long Conversations**: Very long transcripts may hit context window limits or dilute the focus of the model, causing it to miss small details (e.g., a single symptom mentioned on Day 2).

---

## Future Improvements

-   **Multi-Week Trend Analysis**: Allow coaches to see graphs and trends comparing water, sleep, and step metrics across consecutive weeks.
-   **Retrieval-Augmented Generation (RAG)**: Index previous weeks' notes, targets, and coach files to resolve contextual references automatically.
-   **Persistent History**: Implement a local database (e.g. IndexedDB or IndexedDB-backed store) or a lightweight backend database to save approved reports and manage client histories.
-   **Better Confidence Calibration**: Fine-tune the confidence scoring method by validating extracted metrics against numeric bounds (e.g., highlighting step numbers that don't match typical ranges).
-   **Export to PDF/CRM**: Add buttons to export approved profiles as a PDF report or automatically push them into coaching CRMs via webhook integrations.
-   **Reinforcement through Feedback Loop**: Save the diffs between the raw AI extraction and final coach edits. This edited data can be used to fine-tune future prompt templates or evaluate model drift.
