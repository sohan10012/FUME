import React, { useState, useEffect } from 'react';
import { sampleConversation } from './assets/sampleConversation';
import type { ClientIntelligence } from './types/analysis';
import { SummaryCard } from './components/SummaryCard';
import { InsightCard } from './components/InsightCard';
import { RiskCard } from './components/RiskCard';
import { HumanReview } from './components/HumanReview';
import { analyzeConversation } from './services/ai';
import {
  Upload,
  Play,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Zap,
  ListChecks
} from 'lucide-react';

const apiKeys = [
  (process.env as any).GEMINI_KEY || '',
  (process.env as any).GEMINI_KEY2 || '',
  (process.env as any).GEMINI_KEY3 || ''
].filter(Boolean);

const mockData: ClientIntelligence = {
  weekly_summary: "The client experienced a hectic and stressful week due to school reopening and office pressures. They suffered from persistent acidity and bloating, linked to irregular meals, late nights, and high stress. However, by the end of the week (Day 8), the client's energy levels improved significantly after achieving 8 hours of sleep and completing 30 minutes of exercise.",
  nutrition: {
    status: "Irregular meals, low protein intake, skipping meals occasionally.",
    classification: "Client Reported",
    confidence: 95,
    evidence: "• Day 1: \"Lunch was kadhi with soya.\"\n• Day 2: \"Did not eat much in the evening. Just a small piece of paneer.\"\n• Day 6: \"Protein was missing.\"",
    reason: "Classified as Client Reported because meal descriptions and missing protein details are verbally self-reported by the client in chat transcripts."
  },
  exercise: {
    status: "Walking and stretching, light exercise.",
    steps: "4,500 to 8,000 steps per day",
    classification: "Confirmed Fact",
    confidence: 95,
    evidence: "• Day 3: \"Steps around 8,000, Exercise only walking.\"\n• Day 5: \"Did 20 minutes stretching and running.\"",
    reason: "Classified as Confirmed Fact because step counts and running durations represent objective verified logs reported by the client."
  },
  sleep: {
    quality: "Poor sleep initially (5 hours), improving to 8 hours on Day 8.",
    classification: "Client Reported",
    confidence: 95,
    evidence: "• Day 1: \"Slept only around 5 hours last night.\"\n• Day 7: \"Sleep around 5.5 hours.\"\n• Day 8: \"Slept better last night, around 8 hours.\"",
    reason: "Classified as Client Reported because sleep durations are subjective self-stated metrics by the client rather than direct device sync logs."
  },
  water: {
    amount: "3.5 to 4 Litres per day.",
    classification: "Confirmed Fact",
    confidence: 95,
    evidence: "• Day 3: \"Water 4 litres.\"\n• Day 8: \"Water around 3.5 litres.\"",
    reason: "Classified as Confirmed Fact because the water logging quantities represent objective verified records."
  },
  stress: {
    symptoms: "Acidity, bloating, severe exhaustion leading to micro-sleep.",
    stress: "High office pressure and political stress at work.",
    classification: "Client Reported",
    confidence: 95,
    evidence: "• Day 2: \"Still having acidity and bloating.\"\n• Day 7: \"There was a stressful situation at work... office pressure and politics.\"",
    reason: "Classified as Client Reported because physical symptoms and work political stress are subjective experiences verbally stated by the client."
  },
  engagement: {
    level: "High",
    evidence: "Client consistently posts updates for sleep, water, and steps, and asks active questions about juices and reminders."
  },
  barriers: [
    "Lack of planning time due to hectic school schedule.",
    "Stress and politics at work causing mental fatigue.",
    "Lack of habit in taking Apple Cider Vinegar (ACV) consistently."
  ],
  pending_actions: [
    "Improve sleep consistency",
    "Continue hydration tracking",
    "Increase breakfast protein",
    "Continue ACV habit",
    "Monitor bloating",
    "Review stress next week"
  ],
  risk_flags: [
    {
      title: "Workplace Exhaustion & Micro-sleep",
      severity: "High",
      classification: "Client Reported",
      evidence: "• Day 7: \"During a meeting today I was so tired that my head went down on the table and I actually slept for a few seconds.\"",
      explanation: "Severe sleep deprivation (5-5.5 hours) combined with high stress at work led to a micro-sleep event during a meeting, representing a high physical safety risk."
    },
    {
      title: "Chronic Acidity & Bloating",
      severity: "Medium",
      classification: "Client Reported",
      evidence: "• Day 1: \"Feeling some acidity since morning.\"\n• Day 2: \"Still having acidity and bloating.\"\n• Day 6: \"Bloating is back.\"",
      explanation: "Recurring physical digestive distress (acidity and bloating) linked directly to late nights, irregular school meal timings, and mental fatigue."
    }
  ],
  coach_next_action: "Schedule a short call to adjust the daily routine around school schedules and map out simple, pre-planned meals.",
  coach_next_action_reasons: [
    "Poor sleep duration of 5-5.5 hours",
    "High workplace stress and political pressure",
    "Nutrition inconsistency and acidity/bloating symptoms"
  ]
};

function App() {
  const [conversationText, setConversationText] = useState(() => {
    return localStorage.getItem('fume_conversation_text') || '';
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ClientIntelligence | null>(() => {
    const saved = localStorage.getItem('fume_analysis_result');
    return saved ? JSON.parse(saved) : null;
  });
  const [reviewStatus, setReviewStatus] = useState<'Pending' | 'Approved' | 'Rejected'>(() => {
    return (localStorage.getItem('fume_review_status') as any) || 'Pending';
  });
  const [isEditing, setIsEditing] = useState(() => {
    return localStorage.getItem('fume_is_editing') === 'true';
  });
  const [editableData, setEditableData] = useState<ClientIntelligence | null>(() => {
    const saved = localStorage.getItem('fume_editable_data');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    localStorage.setItem('fume_conversation_text', conversationText);
  }, [conversationText]);

  useEffect(() => {
    if (analysisResult) {
      localStorage.setItem('fume_analysis_result', JSON.stringify(analysisResult));
    } else {
      localStorage.removeItem('fume_analysis_result');
    }
  }, [analysisResult]);

  useEffect(() => {
    localStorage.setItem('fume_review_status', reviewStatus);
  }, [reviewStatus]);

  useEffect(() => {
    localStorage.setItem('fume_is_editing', String(isEditing));
  }, [isEditing]);

  useEffect(() => {
    if (editableData) {
      localStorage.setItem('fume_editable_data', JSON.stringify(editableData));
    } else {
      localStorage.removeItem('fume_editable_data');
    }
  }, [editableData]);

  const loadSample = () => {
    setConversationText(sampleConversation);
    setError(null);
  };

  const handleClear = () => {
    setConversationText('');
    setAnalysisResult(null);
    setEditableData(null);
    setReviewStatus('Pending');
    setIsEditing(false);
    setError(null);
    localStorage.removeItem('fume_conversation_text');
    localStorage.removeItem('fume_analysis_result');
    localStorage.removeItem('fume_editable_data');
    localStorage.removeItem('fume_review_status');
    localStorage.removeItem('fume_is_editing');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setConversationText(text);
      setError(null);
    };
    reader.onerror = () => setError('Failed to read the file.');
    reader.readAsText(file);
  };

  const handleAnalyze = async () => {
    if (!conversationText.trim()) {
      setError('Please provide a conversation to analyze.');
      return;
    }
    if (apiKeys.length === 0) {
      setError('Gemini API key is missing. Add GEMINI_KEY to your .env file.');
      return;
    }
    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);
    setEditableData(null);
    setReviewStatus('Pending');
    try {
      const result = await analyzeConversation(conversationText, apiKeys);
      setAnalysisResult(result);
      setEditableData(JSON.parse(JSON.stringify(result)));
    } catch (err: any) {
      setError(err.message || 'An error occurred during analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleToggleEdit = () => {
    if (isEditing && editableData) {
      setAnalysisResult(JSON.parse(JSON.stringify(editableData)));
    }
    setIsEditing(!isEditing);
  };

  const handleFieldChange = (field: keyof ClientIntelligence, value: any) => {
    if (!editableData) return;
    setEditableData({ ...editableData, [field]: value });
  };

  const handleNestedFieldChange = (parentField: keyof ClientIntelligence, childField: string, value: any) => {
    if (!editableData) return;
    const parentObj = editableData[parentField] as any;
    setEditableData({ ...editableData, [parentField]: { ...parentObj, [childField]: value } });
  };

  const handleBarrierChange = (index: number, value: string) => {
    if (!editableData) return;
    const updated = [...editableData.barriers];
    updated[index] = value;
    handleFieldChange('barriers', updated);
  };

  const handleActionChange = (index: number, value: string) => {
    if (!editableData) return;
    const updated = [...editableData.pending_actions];
    updated[index] = value;
    handleFieldChange('pending_actions', updated);
  };

  const handleRiskChange = (index: number, field: string, value: string) => {
    if (!editableData) return;
    const updated = [...editableData.risk_flags];
    updated[index] = { ...updated[index], [field]: value };
    handleFieldChange('risk_flags', updated);
  };

  const loadDemoData = () => {
    setAnalysisResult(mockData);
    setEditableData(JSON.parse(JSON.stringify(mockData)));
    setReviewStatus('Pending');
    setError(null);
  };

  // --- Shared form field styles ---
  const inputClass = "w-full p-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-[13px] text-white/80 placeholder-white/20 focus:outline-none focus:border-blue-500/40 focus:bg-white/[0.06] transition-colors";
  const selectClass = "w-full p-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-[13px] text-white/80 focus:outline-none focus:border-blue-500/40 transition-colors";
  const labelClass = "block text-[10px] font-semibold text-white/20 uppercase tracking-[0.15em] mb-1.5";

  return (
    <div className="min-h-screen bg-black text-white py-10 px-4 sm:px-6">
      <div className="max-w-[1140px] mx-auto space-y-8">

        {/* ─── Header ─── */}
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 border-b border-white/[0.06]">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              FUME
            </h1>
            <p className="text-white/30 text-sm mt-1.5 font-medium tracking-wide">
              Client Intelligence Portal
            </p>
          </div>
          <button
            id="btn-load-demo"
            type="button"
            onClick={loadDemoData}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] text-white/50 rounded-xl text-xs font-bold tracking-wide hover:bg-white/[0.08] hover:text-white/70 transition-all duration-200 cursor-pointer"
          >
            <RefreshCw size={13} />
            Demo Report
          </button>
        </header>

        {/* ─── API Key Warning ─── */}
        {apiKeys.length === 0 && (
          <div className="flex items-start gap-3 p-4 bg-red-500/[0.06] border border-red-500/15 rounded-xl text-red-400 text-sm">
            <AlertTriangle className="shrink-0 mt-0.5" size={16} />
            <span className="text-[13px]">
              <span className="font-bold">API key missing.</span>{' '}
              Add <code className="bg-white/[0.06] px-1.5 py-0.5 rounded text-[11px]">GEMINI_KEY</code> to your <code className="bg-white/[0.06] px-1.5 py-0.5 rounded text-[11px]">.env</code> file.
            </span>
          </div>
        )}

        {/* ─── Conversation Input ─── */}
        <section className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-1 h-5 bg-blue-500 rounded-full"></div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Conversation Transcript</h2>
          </div>

          <textarea
            id="textarea-transcript"
            value={conversationText}
            onChange={(e) => setConversationText(e.target.value)}
            placeholder="Paste client-coach chat transcripts here..."
            className="w-full h-72 p-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl text-[13px] text-white/80 font-mono placeholder-white/15 focus:outline-none focus:border-blue-500/30 focus:bg-white/[0.05] resize-none transition-colors"
          />

          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
            <button
              id="btn-clear"
              type="button"
              onClick={handleClear}
              className="text-xs font-bold text-white/20 hover:text-white/50 transition-colors cursor-pointer text-left"
            >
              Clear
            </button>

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <button
                id="btn-load-sample"
                type="button"
                onClick={loadSample}
                className="px-4 py-2 bg-white/[0.04] border border-white/[0.08] text-white/40 rounded-xl text-[11px] font-bold tracking-wide hover:bg-white/[0.08] hover:text-white/60 transition-all cursor-pointer"
              >
                Load Sample
              </button>

              <label
                htmlFor="file-upload"
                className="px-4 py-2 bg-white/[0.04] border border-white/[0.08] text-white/40 rounded-xl text-[11px] font-bold tracking-wide hover:bg-white/[0.08] hover:text-white/60 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Upload size={12} />
                Upload .txt
              </label>
              <input
                id="file-upload"
                type="file"
                accept=".txt"
                onChange={handleFileUpload}
                className="hidden"
              />

              <button
                id="btn-analyze"
                type="button"
                disabled={isAnalyzing || apiKeys.length === 0}
                onClick={handleAnalyze}
                className={`flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-[11px] font-bold tracking-wide transition-all duration-200 cursor-pointer ${isAnalyzing || apiKeys.length === 0
                    ? 'bg-white/[0.04] border border-white/[0.06] text-white/15 cursor-not-allowed'
                    : 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500 hover:shadow-blue-500/30 glow-blue'
                  }`}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="animate-spin" size={13} />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Play size={11} fill="white" />
                    Analyze
                  </>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div id="error-message" className="flex items-center gap-2 p-3 bg-red-500/[0.06] border border-red-500/15 rounded-xl text-red-400 text-[13px] font-medium">
              <AlertTriangle size={14} />
              {error}
            </div>
          )}
        </section>

        {/* ─── Loading State ─── */}
        {isAnalyzing && (
          <div className="flex flex-col items-center justify-center py-16 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <Loader2 className="animate-spin text-blue-400" size={24} />
            </div>
            <span id="loader-analyzing" className="text-sm font-medium text-white/30 animate-pulse-glow">
              Generating intelligence report...
            </span>
          </div>
        )}

        {/* ─── Empty State ─── */}
        {!analysisResult && !isAnalyzing && (
          <div className="glass-card border-dashed p-16 text-center flex flex-col items-center justify-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center">
              <Zap className="text-white/15" size={24} />
            </div>
            <p className="text-white/25 font-medium max-w-sm text-sm leading-relaxed">
              Load a sample conversation or upload a transcript to generate the weekly intelligence report.
            </p>
          </div>
        )}

        {/* ─── Report Results ─── */}
        {analysisResult && !isAnalyzing && editableData && (
          <div className="space-y-8">

            {isEditing ? (
              /* ── Edit Mode ── */
              <div className="glass-card p-6 space-y-6">
                <div className="border-b border-white/[0.06] pb-4">
                  <h3 className="text-lg font-bold text-white/90">Edit Findings</h3>
                  <p className="text-[11px] text-white/25 mt-1">Correct or refine extracted items before saving.</p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>Weekly Summary</label>
                    <textarea
                      value={editableData.weekly_summary}
                      onChange={(e) => handleFieldChange('weekly_summary', e.target.value)}
                      className={`${inputClass} resize-none`}
                      rows={4}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Coach Next Action</label>
                    <textarea
                      value={editableData.coach_next_action}
                      onChange={(e) => handleFieldChange('coach_next_action', e.target.value)}
                      className={`${inputClass} resize-none`}
                      rows={2}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Recommendation Reasons (comma separated)</label>
                    <input
                      type="text"
                      value={(editableData.coach_next_action_reasons || []).join(', ')}
                      onChange={(e) => handleFieldChange('coach_next_action_reasons', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                      className={inputClass}
                    />
                  </div>

                  {/* Metrics Edit */}
                  <div className="border-t border-white/[0.06] pt-5 space-y-4">
                    <span className={labelClass}>Metric Insights</span>

                    {(['nutrition', 'exercise', 'sleep', 'water', 'stress'] as const).map((metric) => (
                      <div key={metric} className="bg-white/[0.03] p-4 rounded-xl space-y-3 border border-white/[0.06]">
                        <span className="block text-xs font-bold text-white/50 capitalize">{metric}</span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {metric === 'exercise' ? (
                            <>
                              <div>
                                <label className={labelClass}>Status</label>
                                <input type="text" value={editableData.exercise.status || ''} onChange={(e) => handleNestedFieldChange('exercise', 'status', e.target.value)} className={inputClass} />
                              </div>
                              <div>
                                <label className={labelClass}>Steps</label>
                                <input type="text" value={editableData.exercise.steps || ''} onChange={(e) => handleNestedFieldChange('exercise', 'steps', e.target.value)} className={inputClass} />
                              </div>
                            </>
                          ) : metric === 'sleep' ? (
                            <div>
                              <label className={labelClass}>Quality</label>
                              <input type="text" value={editableData.sleep.quality || ''} onChange={(e) => handleNestedFieldChange('sleep', 'quality', e.target.value)} className={inputClass} />
                            </div>
                          ) : metric === 'water' ? (
                            <div>
                              <label className={labelClass}>Amount</label>
                              <input type="text" value={editableData.water.amount || ''} onChange={(e) => handleNestedFieldChange('water', 'amount', e.target.value)} className={inputClass} />
                            </div>
                          ) : metric === 'stress' ? (
                            <>
                              <div>
                                <label className={labelClass}>Symptoms</label>
                                <input type="text" value={editableData.stress.symptoms || ''} onChange={(e) => handleNestedFieldChange('stress', 'symptoms', e.target.value)} className={inputClass} />
                              </div>
                              <div>
                                <label className={labelClass}>Stress Level</label>
                                <input type="text" value={editableData.stress.stress || ''} onChange={(e) => handleNestedFieldChange('stress', 'stress', e.target.value)} className={inputClass} />
                              </div>
                            </>
                          ) : (
                            <div>
                              <label className={labelClass}>Status</label>
                              <input type="text" value={editableData.nutrition.status || ''} onChange={(e) => handleNestedFieldChange('nutrition', 'status', e.target.value)} className={inputClass} />
                            </div>
                          )}
                          <div>
                            <label className={labelClass}>Classification</label>
                            <select value={editableData[metric].classification} onChange={(e) => handleNestedFieldChange(metric, 'classification', e.target.value)} className={selectClass}>
                              <option value="Confirmed Fact">Confirmed Fact</option>
                              <option value="Client Reported">Client Reported</option>
                              <option value="AI Inference">AI Inference</option>
                              <option value="Unavailable">Unavailable</option>
                            </select>
                          </div>
                          <div>
                            <label className={labelClass}>Confidence (%)</label>
                            <input type="number" value={editableData[metric].confidence} onChange={(e) => handleNestedFieldChange(metric, 'confidence', parseInt(e.target.value) || 0)} className={inputClass} />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className={labelClass}>Evidence</label>
                            <textarea value={editableData[metric].evidence} onChange={(e) => handleNestedFieldChange(metric, 'evidence', e.target.value)} className={`${inputClass} font-mono resize-none`} rows={2} />
                          </div>
                          <div>
                            <label className={labelClass}>Explainability Reason</label>
                            <textarea value={editableData[metric].reason || ''} onChange={(e) => handleNestedFieldChange(metric, 'reason', e.target.value)} className={`${inputClass} resize-none`} rows={2} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Barriers & Actions */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/[0.06] pt-5">
                    <div className="space-y-2">
                      <span className={labelClass}>Barriers</span>
                      {editableData.barriers.map((barrier, index) => (
                        <input key={index} type="text" value={barrier} onChange={(e) => handleBarrierChange(index, e.target.value)} className={inputClass} />
                      ))}
                    </div>
                    <div className="space-y-2">
                      <span className={labelClass}>Pending Actions</span>
                      {editableData.pending_actions.map((action, index) => (
                        <input key={index} type="text" value={action} onChange={(e) => handleActionChange(index, e.target.value)} className={inputClass} />
                      ))}
                    </div>
                  </div>

                  {/* Risk Flags */}
                  <div className="border-t border-white/[0.06] pt-5 space-y-3">
                    <span className={labelClass}>Risk Flags</span>
                    {editableData.risk_flags.map((risk, index) => (
                      <div key={index} className="bg-white/[0.03] p-3.5 rounded-xl border border-white/[0.06] space-y-2">
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className={labelClass}>Title</label>
                            <input type="text" value={risk.title} onChange={(e) => handleRiskChange(index, 'title', e.target.value)} className={inputClass} />
                          </div>
                          <div>
                            <label className={labelClass}>Severity</label>
                            <select value={risk.severity} onChange={(e) => handleRiskChange(index, 'severity', e.target.value)} className={selectClass}>
                              <option value="High">High</option>
                              <option value="Medium">Medium</option>
                              <option value="Low">Low</option>
                            </select>
                          </div>
                          <div>
                            <label className={labelClass}>Classification</label>
                            <select value={risk.classification || 'AI Inference'} onChange={(e) => handleRiskChange(index, 'classification', e.target.value)} className={selectClass}>
                              <option value="Confirmed Fact">Confirmed Fact</option>
                              <option value="Client Reported">Client Reported</option>
                              <option value="AI Inference">AI Inference</option>
                              <option value="Unavailable">Unavailable</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>Explanation / Reason</label>
                          <textarea value={risk.explanation || ''} onChange={(e) => handleRiskChange(index, 'explanation', e.target.value)} className={`${inputClass} resize-none`} rows={2} />
                        </div>
                        <div>
                          <label className={labelClass}>Evidence</label>
                          <textarea value={risk.evidence} onChange={(e) => handleRiskChange(index, 'evidence', e.target.value)} className={`${inputClass} resize-none`} rows={2} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* ── View Mode ── */
              <>
                <SummaryCard data={analysisResult} />

                {/* Metrics Grid */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="w-1 h-5 bg-blue-500 rounded-full"></div>
                    <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Health Metrics</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <InsightCard title="Nutrition" insight={analysisResult.nutrition} />
                    <InsightCard title="Exercise / Steps" insight={analysisResult.exercise} />
                    <InsightCard title="Sleep" insight={analysisResult.sleep} />
                    <InsightCard title="Water Intake" insight={analysisResult.water} />
                    <InsightCard title="Symptoms / Stress" insight={analysisResult.stress} />

                    {/* Barriers & Actions card */}
                    <div className="glass-card p-5 space-y-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <ListChecks size={16} className="text-blue-400" />
                          <h4 className="text-sm font-bold text-white/90">Barriers & Actions</h4>
                        </div>

                        {analysisResult.barriers.length > 0 && (
                          <div className="mb-3">
                            <span className="block text-[10px] font-semibold text-white/20 uppercase tracking-[0.15em] mb-1.5">Barriers</span>
                            <ul className="space-y-1">
                              {analysisResult.barriers.map((b, i) => (
                                <li key={i} className="text-[12px] text-white/50 flex items-start gap-2">
                                  <span className="w-1 h-1 rounded-full bg-red-400/60 mt-1.5 shrink-0" />
                                  {b}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {analysisResult.pending_actions.length > 0 && (
                          <div>
                            <span className="block text-[10px] font-semibold text-white/20 uppercase tracking-[0.15em] mb-1.5">Actions</span>
                            <ul className="space-y-1">
                              {analysisResult.pending_actions.map((a, i) => (
                                <li key={i} className="text-[12px] text-white/50 flex items-start gap-2">
                                  <span className="w-1 h-1 rounded-full bg-blue-400/60 mt-1.5 shrink-0" />
                                  {a}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {analysisResult.barriers.length === 0 && analysisResult.pending_actions.length === 0 && (
                          <p className="text-[12px] text-white/20 italic">None identified.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Risk Flags */}
                <RiskCard risks={analysisResult.risk_flags} />

                {/* Coach Recommendation */}
                <div className="glass-card p-6 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-1 h-5 bg-emerald-500 rounded-full"></div>
                    <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Coach Recommendation</h3>
                  </div>
                  <div className="space-y-3">
                    <p className="text-[15px] text-white/95 leading-relaxed font-medium">{analysisResult.coach_next_action}</p>
                    {analysisResult.coach_next_action_reasons && analysisResult.coach_next_action_reasons.length > 0 && (
                      <div className="border-t border-white/[0.06] pt-3">
                        <span className="block text-[10px] font-semibold text-white/20 uppercase tracking-[0.15em] mb-2">Recommended because:</span>
                        <ul className="list-none pl-0 space-y-1.5 text-white/50 text-[12px]">
                          {analysisResult.coach_next_action_reasons.map((r, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="w-1 h-1 rounded-full bg-emerald-400/60 mt-1.5 shrink-0" />
                              <span>{r.charAt(0).toUpperCase() + r.slice(1)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Human Review */}
            <HumanReview
              status={reviewStatus}
              onStatusChange={setReviewStatus}
              isEditing={isEditing}
              onToggleEdit={handleToggleEdit}
            />
          </div>
        )}

        {/* Footer */}
        <footer className="pt-8 pb-4 border-t border-white/[0.04] text-center">
          <p className="text-[11px] text-white/15 tracking-wide">
            Sohan10012
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
