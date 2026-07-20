# FUME Client Intelligence Prototype

This prototype was built as part of the **FUME GenAI Product Intern Assignment**.

## Overview

FUME is a web-based client intelligence portal designed for health and fitness coaches. It processes client-coach conversation transcripts using Google's Gemini API and generates structured, evidence-grounded client profiles. The system is designed to prevent AI hallucinations by enforcing strict evidence quote citations and includes a human-in-the-loop review interface to edit and approve findings.

## Features

- **Gemini API Integration**: Powered by Google Gemini (`gemini-2.5-flash`).
- **Weekly Health Summary**: High-level synthesis of client progress, barriers, and next actions.
- **Structured Metric Insights**: Tracks status, AI confidence, and classification (*Confirmed Fact*, *Client Reported*, *AI Inference*, *Unavailable*) for Nutrition, Exercise, Sleep, Water, and Symptoms/Stress.
- **Direct Evidence Grounding**: Extracts verbatim conversation quotes for every metric and risk flag.
- **Automated Risk Flags**: Detects health and lifestyle risks (e.g. workplace exhaustion, chronic symptoms) categorized by severity (*High*, *Medium*, *Low*).
- **Human-in-the-Loop Review**: Allows coaches to edit findings, save updates, and mark profiles as *Approved* or *Rejected*.
- **Demo & Samples**: Includes a static "Load Demo Report" and an 8-day sample transcript for quick testing.

## Tech Stack

- **Core**: React 19, TypeScript
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS v4, PostCSS 8
- **Linting**: Oxlint

## Folder Structure

```
FUME/
├── src/
│   ├── assets/
│   │   └── sampleConversation.ts  # Pre-loaded 8-day chat transcript
│   ├── components/
│   │   ├── SummaryCard.tsx  # Weekly summary & engagement rendering
│   │   ├── InsightCard.tsx  # Metric card rendering with evidence & confidence
│   │   ├── RiskCard.tsx     # Risk flag severity list
│   │   └── HumanReview.tsx  # Approve/Reject/Edit action panel
│   ├── services/
│   │   └── ai.ts            # LLM prompt, REST API execution & JSON validation
│   ├── types/
│   │   └── analysis.ts      # TypeScript interfaces for structured response
│   ├── App.tsx              # Main dashboard component and state orchestrator
│   ├── index.css            # Tailwind styles
│   └── main.tsx             # Application entry point
├── package.json             # Scripts & dependencies
├── postcss.config.js        # PostCSS configurations
├── tailwind.config.js       # Tailwind CSS configurations
├── tsconfig.json            # TypeScript configurations
└── vite.config.ts           # Vite configurations
```

## Getting Started (How to Run & Test)

Follow these simple steps to set up and run the application locally:

### 1. Installation
In your terminal, run:
```bash
# 1. Install dependencies
npm install

# 2. Start the local development server
npm run dev
```

### 2. Access the Application
Open your browser and navigate to: **`http://localhost:5173`**

---

### 3. How to Test (Two Options)

#### Option A: Quick Test (No API Key Required)
1. Click the **"Load Demo Report"** button on the page.
2. The UI will instantly populate with pre-analyzed demo data so you can explore the layout, categories, and risks.
3. Scroll to the bottom and click **"Edit Findings"** to test the manual override form.

#### Option B: Live AI Test (Requires API Key)
1. Add your Gemini API key in the `.env` file at the project root as `GEMINI_KEY = your_api_key_here`. You can optionally add `GEMINI_KEY2` and `GEMINI_KEY3` for automatic rotation fallbacks.
2. Click the **"Load Sample"** button under *Conversation Input* to load the pre-bundled 8-day chat transcript.
3. Click **"Analyze"** to run the live extraction.
4. Review the weekly summary, grounded metric insights, risk severity cards, and recommended action.
5. Try out the **Human Review Workflow** to edit, save, approve, or reject findings.

---

## Environment Variables

FUME loads the Gemini API key directly from a `.env` file in the project root. Multiple keys can be supplied for automatic rate limit fallback rotation:

```env
GEMINI_KEY = your_gemini_api_key_here
GEMINI_KEY2 = your_second_gemini_api_key_here
GEMINI_KEY3 = your_third_gemini_api_key_here
```

## Screenshots

*Placeholders for screenshots of the dashboard interface:*

1. **Dashboard Overview**: `[Insert screenshot of generated Client Intelligence dashboard]`
2. **Conversation Input**: `[Insert screenshot of transcript input textarea and control buttons]`
3. **Edit Findings Mode**: `[Insert screenshot of edit form where coaches can override values before approval]`

## Future Improvements

- **Multi-week Trend Tracking**: Compare summaries across consecutive weeks to visualize progress.
- **RAG Integration**: Index past client history to provide broader contextual awareness.
- **CRM Integration**: Export approved client intelligence reports directly to coaching CRMs or PDF summaries.
