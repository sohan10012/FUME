export type ClassificationType = 'Confirmed Fact' | 'Client Reported' | 'AI Inference' | 'Unavailable';

export interface MetricInsight {
  status?: string;
  quality?: string;
  amount?: string;
  steps?: number | string;
  symptoms?: string;
  stress?: string;
  classification: ClassificationType;
  confidence: number;
  evidence: string;
  reason?: string; // Explainability field
}

export interface EngagementInsight {
  level: 'High' | 'Medium' | 'Low' | 'Unavailable';
  evidence: string;
}

export interface RiskFlag {
  title: string;
  severity: 'High' | 'Medium' | 'Low';
  classification: ClassificationType;
  evidence: string;
  explanation: string; // Detail explaining the risk
}

export interface ClientIntelligence {
  weekly_summary: string;
  nutrition: MetricInsight;
  exercise: MetricInsight;
  sleep: MetricInsight;
  water: MetricInsight;
  stress: MetricInsight;
  engagement: EngagementInsight;
  barriers: string[];
  pending_actions: string[];
  risk_flags: RiskFlag[];
  coach_next_action: string;
  coach_next_action_reasons: string[]; // Reasoning for product thinking
}
