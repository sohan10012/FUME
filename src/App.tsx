import React, { useState } from 'react';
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
  RefreshCw 
} from 'lucide-react';

const apiKey = (process.env as any).GEMINI_KEY || '';

const mockData: ClientIntelligence = {
  weekly_summary: "The client experienced a hectic and stressful week due to school reopening and office pressures. They suffered from persistent acidity and bloating, linked to irregular meals, late nights, and high stress. However, by the end of the week (Day 8), the client's energy levels improved significantly after achieving 8 hours of sleep and completing 30 minutes of exercise.",
  nutrition: {
    status: "Irregular meals, low protein intake, skipping meals occasionally.",
    classification: "Client Reported",
    confidence: 90,
    evidence: "Did not eat much in the evening. Just a small piece of paneer (Day 2). Lunch was kadhi with soya (Day 1). Protein was missing (Day 6)."
  },
  exercise: {
    status: "Walking and stretching, light exercise.",
    steps: "4,500 to 8,000 steps per day",
    classification: "Confirmed Fact",
    confidence: 95,
    evidence: "Steps around 8,000, Exercise only walking (Day 3). Did 20 minutes stretching and running (Day 5)."
  },
  sleep: {
    quality: "Poor sleep initially (5 hours), improving to 8 hours on Day 8.",
    classification: "Client Reported",
    confidence: 95,
    evidence: "Slept only around 5 hours last night (Day 1). Sleep around 5.5 hours (Day 7). Slept better last night, around 8 hours (Day 8)."
  },
  water: {
    amount: "3.5 to 4 Litres per day.",
    classification: "Client Reported",
    confidence: 90,
    evidence: "Water 4 litres (Day 3). Water around 3.5 litres (Day 8)."
  },
  stress: {
    symptoms: "Acidity, bloating, severe exhaustion leading to micro-sleep.",
    stress: "High office pressure and political stress at work.",
    classification: "Client Reported",
    confidence: 95,
    evidence: "Still having acidity and bloating (Day 2). There was a stressful situation at work... office pressure and politics (Day 7)."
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
    "Stock vegetables for salads.",
    "Set reminders for Apple Cider Vinegar (ACV) around meal timings.",
    "Implement simple, consistent meal structures for school days."
  ],
  risk_flags: [
    {
      title: "Workplace Exhaustion & Micro-sleep",
      severity: "High",
      evidence: "During a meeting today I was so tired that my head went down on the table and I actually slept for a few seconds."
    },
    {
      title: "Chronic Acidity & Bloating",
      severity: "Medium",
      evidence: "Feeling some acidity since morning (Day 1). Still having acidity and bloating (Day 2). Bloating is back (Day 6)."
    }
  ],
  coach_next_action: "Schedule a short call to adjust the daily routine around school schedules and map out simple, pre-planned meals."
};

function App() {
  const [conversationText, setConversationText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ClientIntelligence | null>(null);
  const [reviewStatus, setReviewStatus] = useState<'Pending' | 'Approved' | 'Rejected'>('Pending');
  const [isEditing, setIsEditing] = useState(false);
  const [editableData, setEditableData] = useState<ClientIntelligence | null>(null);

  const loadSample = () => {
    setConversationText(sampleConversation);
    setError(null);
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
    reader.onerror = () => {
      setError('Failed to read the file.');
    };
    reader.readAsText(file);
  };

  const handleAnalyze = async () => {
    if (!conversationText.trim()) {
      setError('Please provide a conversation to analyze.');
      return;
    }
    if (!apiKey.trim()) {
      setError('Gemini API key is missing. Please add it to your .env file as GEMINI_KEY.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);
    setEditableData(null);
    setReviewStatus('Pending');

    try {
      const result = await analyzeConversation(conversationText, apiKey);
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
    setEditableData({
      ...editableData,
      [field]: value
    });
  };

  const handleNestedFieldChange = (parentField: keyof ClientIntelligence, childField: string, value: any) => {
    if (!editableData) return;
    const parentObj = editableData[parentField] as any;
    setEditableData({
      ...editableData,
      [parentField]: {
        ...parentObj,
        [childField]: value
      }
    });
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
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    handleFieldChange('risk_flags', updated);
  };

  const loadDemoData = () => {
    setAnalysisResult(mockData);
    setEditableData(JSON.parse(JSON.stringify(mockData)));
    setReviewStatus('Pending');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased font-sans py-12 px-4 sm:px-6">
      <div className="max-w-[1100px] mx-auto space-y-8">
        
        {/* Header */}
        <header className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
              FUME Client Intelligence
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Analyze coach-client conversations and generate structured, evidence-grounded health profiles.
            </p>
          </div>
          <div>
            <button
              id="btn-load-demo"
              onClick={loadDemoData}
              className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 text-slate-600 bg-white rounded-lg text-sm font-semibold hover:bg-slate-50 hover:text-slate-800 transition-all shadow-sm cursor-pointer"
            >
              <RefreshCw size={15} />
              Load Demo Report
            </button>
          </div>
        </header>

        {/* API Key Missing Warning */}
        {!apiKey && (
          <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 text-sm shadow-sm">
            <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={18} />
            <div>
              <span className="font-bold">Gemini API Key Missing:</span> FUME will not be able to analyze live conversations. Please configure the <code>GEMINI_KEY</code> inside your <code>.env</code> file.
            </div>
          </div>
        )}

        {/* Conversation Input Card */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Conversation Transcript</h2>
          </div>

          <textarea
            id="textarea-transcript"
            value={conversationText}
            onChange={(e) => setConversationText(e.target.value)}
            placeholder="Paste client-coach chat transcripts here..."
            className="w-full h-80 p-4 border border-slate-200 rounded-xl text-sm text-slate-800 bg-white font-mono placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          />

          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
            <button
              id="btn-clear"
              onClick={() => { setConversationText(''); setError(null); }}
              className="text-sm font-bold text-slate-400 hover:text-slate-600 self-center cursor-pointer transition-colors"
            >
              Clear Text
            </button>
            
            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                id="btn-load-sample"
                onClick={loadSample}
                className="px-4 py-2 border border-slate-200 text-slate-600 bg-white rounded-lg text-xs font-bold hover:bg-slate-50 transition-all cursor-pointer"
              >
                Load Sample
              </button>
              
              <label
                htmlFor="file-upload"
                className="px-4 py-2 border border-slate-200 text-slate-600 bg-white rounded-lg text-xs font-bold hover:bg-slate-50 cursor-pointer transition-all flex items-center gap-1.5"
              >
                <Upload size={13} />
                Upload File (.txt)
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
                disabled={isAnalyzing || !apiKey}
                onClick={handleAnalyze}
                className={`flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold rounded-lg text-white shadow-sm transition-all cursor-pointer ${
                  isAnalyzing || !apiKey
                    ? 'bg-slate-300 border border-slate-300 text-slate-500 cursor-not-allowed'
                    : 'bg-blue-600 border border-blue-600 hover:bg-blue-700 hover:border-blue-700'
                }`}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="animate-spin" size={14} />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Play size={12} fill="white" />
                    Analyze
                  </>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div id="error-message" className="p-3 bg-red-50 border border-red-100 rounded-lg text-red-700 text-sm font-medium flex items-center gap-2">
              <AlertTriangle size={16} className="text-red-500" />
              {error}
            </div>
          )}
        </section>

        {/* Loading Spinner */}
        {isAnalyzing && (
          <div className="flex flex-col items-center justify-center py-12 space-y-3">
            <Loader2 className="animate-spin text-blue-500" size={32} />
            <span id="loader-analyzing" className="text-sm font-medium text-slate-500">
              Generating weekly client intelligence report...
            </span>
          </div>
        )}

        {/* Empty State */}
        {!analysisResult && !isAnalyzing && (
          <div className="bg-white border border-slate-200 border-dashed rounded-xl p-12 text-center text-slate-400 shadow-sm flex flex-col items-center justify-center space-y-3">
            <span className="text-4xl" role="img" aria-label="document">📝</span>
            <p className="text-slate-500 font-medium max-w-md text-sm leading-relaxed">
              Load the sample conversation or upload a transcript to generate the weekly client intelligence report.
            </p>
          </div>
        )}

        {/* Intelligence Report Results */}
        {analysisResult && !isAnalyzing && editableData && (
          <div className="space-y-8">
            {isEditing ? (
              /* Edit Mode Card */
              <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm space-y-6">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-lg font-bold text-slate-900">Edit Findings</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Correct or refine the extracted items before saving.</p>
                </div>

                <div className="space-y-5">
                  {/* Summary Edit */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Weekly Summary</label>
                    <textarea
                      value={editableData.weekly_summary}
                      onChange={(e) => handleFieldChange('weekly_summary', e.target.value)}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm font-sans focus:outline-none focus:ring-1 focus:ring-blue-500"
                      rows={4}
                    />
                  </div>

                  {/* Recommendation Edit */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Coach Next Action</label>
                    <textarea
                      value={editableData.coach_next_action}
                      onChange={(e) => handleFieldChange('coach_next_action', e.target.value)}
                      className="w-full p-3 border border-slate-200 rounded-xl text-sm font-sans focus:outline-none focus:ring-1 focus:ring-blue-500"
                      rows={2}
                    />
                  </div>

                  {/* Metrics Edit */}
                  <div className="border-t border-slate-100 pt-4 space-y-4">
                    <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Metric Insights</span>
                    
                    {/* Loops over standard metrics */}
                    {(['nutrition', 'exercise', 'sleep', 'water', 'stress'] as const).map((metric) => (
                      <div key={metric} className="bg-slate-50 p-4 rounded-xl space-y-3 border border-slate-100">
                        <span className="block text-xs font-bold text-slate-700 capitalize">{metric}</span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {metric === 'exercise' ? (
                            <>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Status</label>
                                <input
                                  type="text"
                                  value={editableData.exercise.status || ''}
                                  onChange={(e) => handleNestedFieldChange('exercise', 'status', e.target.value)}
                                  className="w-full p-2 border border-slate-200 bg-white rounded-lg text-xs"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Steps</label>
                                <input
                                  type="text"
                                  value={editableData.exercise.steps || ''}
                                  onChange={(e) => handleNestedFieldChange('exercise', 'steps', e.target.value)}
                                  className="w-full p-2 border border-slate-200 bg-white rounded-lg text-xs"
                                />
                              </div>
                            </>
                          ) : metric === 'sleep' ? (
                            <div>
                              <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Quality</label>
                              <input
                                type="text"
                                value={editableData.sleep.quality || ''}
                                onChange={(e) => handleNestedFieldChange('sleep', 'quality', e.target.value)}
                                className="w-full p-2 border border-slate-200 bg-white rounded-lg text-xs"
                              />
                            </div>
                          ) : metric === 'water' ? (
                            <div>
                              <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Amount</label>
                              <input
                                type="text"
                                value={editableData.water.amount || ''}
                                onChange={(e) => handleNestedFieldChange('water', 'amount', e.target.value)}
                                className="w-full p-2 border border-slate-200 bg-white rounded-lg text-xs"
                              />
                            </div>
                          ) : metric === 'stress' ? (
                            <>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Symptoms</label>
                                <input
                                  type="text"
                                  value={editableData.stress.symptoms || ''}
                                  onChange={(e) => handleNestedFieldChange('stress', 'symptoms', e.target.value)}
                                  className="w-full p-2 border border-slate-200 bg-white rounded-lg text-xs"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Stress Level</label>
                                <input
                                  type="text"
                                  value={editableData.stress.stress || ''}
                                  onChange={(e) => handleNestedFieldChange('stress', 'stress', e.target.value)}
                                  className="w-full p-2 border border-slate-200 bg-white rounded-lg text-xs"
                                />
                              </div>
                            </>
                          ) : (
                            <div>
                              <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Status</label>
                              <input
                                type="text"
                                value={editableData.nutrition.status || ''}
                                onChange={(e) => handleNestedFieldChange('nutrition', 'status', e.target.value)}
                                className="w-full p-2 border border-slate-200 bg-white rounded-lg text-xs"
                              />
                            </div>
                          )}
                          
                          <div>
                            <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Classification</label>
                            <select
                              value={editableData[metric].classification}
                              onChange={(e) => handleNestedFieldChange(metric, 'classification', e.target.value)}
                              className="w-full p-2 border border-slate-200 bg-white rounded-lg text-xs"
                            >
                              <option value="Confirmed Fact">Confirmed Fact</option>
                              <option value="Client Reported">Client Reported</option>
                              <option value="AI Inference">AI Inference</option>
                              <option value="Unavailable">Unavailable</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Confidence (%)</label>
                            <input
                              type="number"
                              value={editableData[metric].confidence}
                              onChange={(e) => handleNestedFieldChange(metric, 'confidence', parseInt(e.target.value) || 0)}
                              className="w-full p-2 border border-slate-200 bg-white rounded-lg text-xs"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Evidence</label>
                          <textarea
                            value={editableData[metric].evidence}
                            onChange={(e) => handleNestedFieldChange(metric, 'evidence', e.target.value)}
                            className="w-full p-2 border border-slate-200 bg-white rounded-lg text-xs font-mono"
                            rows={2}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Barriers & Actions Edit */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                    <div className="space-y-2">
                      <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Barriers</span>
                      {editableData.barriers.map((barrier, index) => (
                        <input
                          key={index}
                          type="text"
                          value={barrier}
                          onChange={(e) => handleBarrierChange(index, e.target.value)}
                          className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                        />
                      ))}
                    </div>

                    <div className="space-y-2">
                      <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Actions</span>
                      {editableData.pending_actions.map((action, index) => (
                        <input
                          key={index}
                          type="text"
                          value={action}
                          onChange={(e) => handleActionChange(index, e.target.value)}
                          className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                        />
                      ))}
                    </div>
                  </div>

                  {/* Risk Flags Edit */}
                  <div className="border-t border-slate-100 pt-4 space-y-3">
                    <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Risk Flags</span>
                    {editableData.risk_flags.map((risk, index) => (
                      <div key={index} className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Risk Title</label>
                            <input
                              type="text"
                              value={risk.title}
                              onChange={(e) => handleRiskChange(index, 'title', e.target.value)}
                              className="w-full p-2 border border-slate-200 bg-white rounded-lg text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Severity</label>
                            <select
                              value={risk.severity}
                              onChange={(e) => handleRiskChange(index, 'severity', e.target.value)}
                              className="w-full p-2 border border-slate-200 bg-white rounded-lg text-xs"
                            >
                              <option value="High">High</option>
                              <option value="Medium">Medium</option>
                              <option value="Low">Low</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Evidence</label>
                          <textarea
                            value={risk.evidence}
                            onChange={(e) => handleRiskChange(index, 'evidence', e.target.value)}
                            className="w-full p-2 border border-slate-200 bg-white rounded-lg text-xs"
                            rows={1}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* View Mode Layout */
              <>
                {/* 1. Weekly Summary Card */}
                <SummaryCard data={analysisResult} />

                {/* 2. Metrics Grid */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Metrics Grid</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <InsightCard title="Nutrition" insight={analysisResult.nutrition} />
                    <InsightCard title="Exercise / Steps" insight={analysisResult.exercise} />
                    <InsightCard title="Sleep" insight={analysisResult.sleep} />
                    <InsightCard title="Water Intake" insight={analysisResult.water} />
                    <InsightCard title="Symptoms / Stress" insight={analysisResult.stress} />
                    
                    {/* Barriers & Actions combined as an extra card inside the grid for clean minimal space */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                      <div>
                        <h4 className="text-sm font-bold text-slate-800 mb-2">Key Barriers</h4>
                        {analysisResult.barriers.length === 0 ? (
                          <p className="text-xs text-slate-400 italic">No barriers identified.</p>
                        ) : (
                          <ul className="list-disc list-inside text-xs text-slate-600 space-y-1">
                            {analysisResult.barriers.map((barrier, i) => (
                              <li key={i}>{barrier}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <div className="border-t border-slate-100 pt-3">
                        <h4 className="text-sm font-bold text-slate-800 mb-2">Pending Actions</h4>
                        {analysisResult.pending_actions.length === 0 ? (
                          <p className="text-xs text-slate-400 italic">No actions pending.</p>
                        ) : (
                          <ul className="list-disc list-inside text-xs text-slate-600 space-y-1">
                            {analysisResult.pending_actions.map((action, i) => (
                              <li key={i}>{action}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Risk Flags */}
                <RiskCard risks={analysisResult.risk_flags} />

                {/* 4. Coach Recommendation */}
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-2">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Coach Recommendation</h3>
                  <h4 className="text-base font-bold text-slate-800">Recommended Next Action</h4>
                  <p className="text-slate-700 leading-relaxed text-sm">{analysisResult.coach_next_action}</p>
                </div>
              </>
            )}

            {/* 5. Human Review Workflow Panel */}
            <HumanReview
              status={reviewStatus}
              onStatusChange={setReviewStatus}
              isEditing={isEditing}
              onToggleEdit={handleToggleEdit}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
