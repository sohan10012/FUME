import React, { useState, useEffect } from 'react';
import { sampleConversation } from './assets/sampleConversation';
import { ClientIntelligence } from './types/analysis';
import { SummaryCard } from './components/SummaryCard';
import { InsightCard } from './components/InsightCard';
import { RiskCard } from './components/RiskCard';
import { HumanReview } from './components/HumanReview';
import { analyzeConversation } from './services/ai';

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
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('fume_api_key') || '');
  const [provider, setProvider] = useState<'gemini' | 'openai'>(() => {
    return (localStorage.getItem('fume_provider') as 'gemini' | 'openai') || 'gemini';
  });
  const [conversationText, setConversationText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ClientIntelligence | null>(null);
  const [reviewStatus, setReviewStatus] = useState<'Pending' | 'Approved' | 'Rejected'>('Pending');
  const [isEditing, setIsEditing] = useState(false);
  
  const [editableData, setEditableData] = useState<ClientIntelligence | null>(null);

  useEffect(() => {
    localStorage.setItem('fume_api_key', apiKey);
  }, [apiKey]);

  useEffect(() => {
    localStorage.setItem('fume_provider', provider);
  }, [provider]);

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
      setError('Please enter an API Key to proceed.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);
    setEditableData(null);
    setReviewStatus('Pending');

    try {
      const result = await analyzeConversation(conversationText, apiKey, provider);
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
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <header className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">FUME – Client Intelligence Portal</h1>
        <p className="text-slate-500 text-sm mt-1">Generate grounded structured client intelligence from conversation transcripts.</p>
      </header>

      <section className="bg-slate-50 border border-slate-200 p-5 rounded-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wider">API Configuration</h2>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-500 font-medium">Provider:</span>
            <select
              id="select-provider"
              value={provider}
              onChange={(e) => setProvider(e.target.value as 'gemini' | 'openai')}
              className="bg-white border border-slate-200 text-xs rounded px-2.5 py-1 text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="gemini">Gemini API</option>
              <option value="openai">OpenAI API</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id="input-api-key"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={`Enter ${provider === 'gemini' ? 'Gemini' : 'OpenAI'} API Key...`}
            className="flex-1 bg-white border border-slate-200 text-sm rounded px-3 py-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"
          />
          <button
            id="btn-load-demo"
            onClick={loadDemoData}
            className="px-4 py-2 border border-slate-200 text-slate-700 bg-white rounded text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            Load Demo Report
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-semibold text-slate-900">Conversation Input</h2>
            <div className="flex items-center space-x-2">
              <button
                id="btn-load-sample"
                onClick={loadSample}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 bg-white px-2.5 py-1.5 rounded transition-colors"
              >
                Load Sample
              </button>
              <label
                htmlFor="file-upload"
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 bg-white px-2.5 py-1.5 rounded cursor-pointer transition-colors"
              >
                Upload File (.txt)
              </label>
              <input
                id="file-upload"
                type="file"
                accept=".txt"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
          </div>

          <textarea
            id="textarea-transcript"
            value={conversationText}
            onChange={(e) => setConversationText(e.target.value)}
            placeholder="Paste client-coach chat transcripts here..."
            className="w-full h-96 p-4 border border-slate-200 rounded-md text-sm text-slate-800 bg-white font-mono placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"
          />

          <div className="flex justify-between items-center">
            <button
              id="btn-clear"
              onClick={() => { setConversationText(''); setError(null); }}
              className="text-sm font-semibold text-slate-500 hover:text-slate-700"
            >
              Clear
            </button>
            <button
              id="btn-analyze"
              disabled={isAnalyzing}
              onClick={handleAnalyze}
              className={`px-5 py-2.5 text-sm font-semibold rounded text-white bg-slate-950 hover:bg-slate-900 disabled:bg-slate-300 transition-colors`}
            >
              {isAnalyzing ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>

          {error && (
            <div id="error-message" className="p-3 bg-rose-50 border border-rose-100 rounded text-rose-700 text-sm font-medium">
              {error}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-semibold text-slate-900">Intelligence Report</h2>
            {isAnalyzing && (
              <span id="loader-analyzing" className="text-sm font-medium text-slate-500">Analyzing...</span>
            )}
          </div>

          {!analysisResult && !isAnalyzing && (
            <div className="border border-dashed border-slate-200 rounded-md p-12 text-center text-slate-400 bg-slate-50/50">
              No report generated yet. Load sample data or paste transcript to begin.
            </div>
          )}

          {analysisResult && !isAnalyzing && editableData && (
            <div className="space-y-6">
              {isEditing ? (
                <div className="bg-white border border-slate-200 p-6 rounded-md shadow-sm space-y-4">
                  <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">Edit Report Contents</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Weekly Summary</label>
                      <textarea
                        value={editableData.weekly_summary}
                        onChange={(e) => handleFieldChange('weekly_summary', e.target.value)}
                        className="w-full p-2 border border-slate-200 rounded text-sm font-sans"
                        rows={4}
                      />
                    </div>

                    <div className="border-t border-slate-100 pt-3">
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Coach Recommendation</label>
                      <textarea
                        value={editableData.coach_next_action}
                        onChange={(e) => handleFieldChange('coach_next_action', e.target.value)}
                        className="w-full p-2 border border-slate-200 rounded text-sm font-sans"
                        rows={2}
                      />
                    </div>

                    <div className="border-t border-slate-100 pt-3 space-y-2">
                      <span className="block text-xs font-bold text-slate-600">Barriers</span>
                      {editableData.barriers.map((barrier, index) => (
                        <input
                          key={index}
                          type="text"
                          value={barrier}
                          onChange={(e) => handleBarrierChange(index, e.target.value)}
                          className="w-full p-2 border border-slate-200 rounded text-sm"
                        />
                      ))}
                    </div>

                    <div className="border-t border-slate-100 pt-3 space-y-2">
                      <span className="block text-xs font-bold text-slate-600">Pending Actions</span>
                      {editableData.pending_actions.map((action, index) => (
                        <input
                          key={index}
                          type="text"
                          value={action}
                          onChange={(e) => handleActionChange(index, e.target.value)}
                          className="w-full p-2 border border-slate-200 rounded text-sm"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <SummaryCard data={analysisResult} />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InsightCard title="Nutrition" insight={analysisResult.nutrition} />
                    <InsightCard title="Exercise / Steps" insight={analysisResult.exercise} />
                    <InsightCard title="Sleep" insight={analysisResult.sleep} />
                    <InsightCard title="Water Intake" insight={analysisResult.water} />
                  </div>

                  <InsightCard title="Symptoms / Stress" insight={analysisResult.stress} />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white border border-slate-200 p-5 rounded-md shadow-sm">
                      <h3 className="text-base font-semibold text-slate-900 mb-3">Key Barriers</h3>
                      {analysisResult.barriers.length === 0 ? (
                        <p className="text-sm text-slate-400 italic">No barriers identified.</p>
                      ) : (
                        <ul className="list-disc list-inside text-sm text-slate-700 space-y-1.5">
                          {analysisResult.barriers.map((barrier, i) => (
                            <li key={i}>{barrier}</li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="bg-white border border-slate-200 p-5 rounded-md shadow-sm">
                      <h3 className="text-base font-semibold text-slate-900 mb-3">Pending Actions</h3>
                      {analysisResult.pending_actions.length === 0 ? (
                        <p className="text-sm text-slate-400 italic">No pending actions.</p>
                      ) : (
                        <div className="space-y-2">
                          {analysisResult.pending_actions.map((action, i) => (
                            <label key={i} className="flex items-start space-x-2 text-sm text-slate-700 cursor-pointer">
                              <input type="checkbox" className="mt-1 rounded border-slate-300 text-slate-900 focus:ring-slate-400" />
                              <span>{action}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <RiskCard risks={analysisResult.risk_flags} />

                  <div className="bg-slate-900 text-white p-5 rounded-md shadow-sm space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Coach Recommendation</span>
                    <h3 className="text-base font-semibold">Recommended Next Action</h3>
                    <p className="text-sm text-slate-200 leading-relaxed">{analysisResult.coach_next_action}</p>
                  </div>
                </>
              )}

              <HumanReview
                status={reviewStatus}
                onStatusChange={setReviewStatus}
                isEditing={isEditing}
                onToggleEdit={handleToggleEdit}
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default App;
