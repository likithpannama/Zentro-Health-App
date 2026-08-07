import React, { useState, useEffect } from 'react';
import { TrendingUp, Activity, Plus, Loader2, Brain, AlertCircle } from 'lucide-react';
import { createSupabaseBrowserClient } from '../lib/supabase-browser';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../contexts/AuthContext';

interface Metric {
  id: string;
  metric_type: string;
  value: number;
  unit: string;
  recorded_at: string;
}

interface TrendAnalysis {
  trendSummary: string;
  status: 'Improving' | 'Stable' | 'Needs Attention';
  keyInsights: string[];
  recommendations: string[];
}

export const HealthInsights = () => {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Form State
  const [metricType, setMetricType] = useState('Blood Sugar');
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState('mg/dL');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [submitting, setSubmitting] = useState(false);

  // AI Analysis State
  const [analysis, setAnalysis] = useState<TrendAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState('');

  const supabase = createSupabaseBrowserClient();

  const fetchMetrics = async (userId: string) => {
    const { data, error } = await supabase
      .from('health_metrics')
      .select('*')
      .eq('user_id', userId)
      .order('recorded_at', { ascending: true });

    if (!error && data) {
      setMetrics(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      fetchMetrics(user.id);
    } else {
      setMetrics([]);
      setLoading(false);
    }
  }, [user]);

  const handleMetricTypeChange = (type: string) => {
    setMetricType(type);
    if (type === 'Blood Sugar') setUnit('mg/dL');
    else if (type === 'Blood Pressure (Systolic)') setUnit('mmHg');
    else if (type === 'Blood Pressure (Diastolic)') setUnit('mmHg');
    else if (type === 'Weight') setUnit('kg');
    else if (type === 'Heart Rate') setUnit('bpm');
  };

  const handleLogMetric = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !value) return;

    setSubmitting(true);
    const { error } = await supabase.from('health_metrics').insert({
      user_id: user.id,
      metric_type: metricType,
      value: parseFloat(value),
      unit,
      recorded_at: date || new Date().toISOString().split('T')[0],
    });

    if (!error) {
      setValue('');
      setDate(new Date().toISOString().split('T')[0]);
      await fetchMetrics(user.id);
      // Clear old analysis when new data is added
      setAnalysis(null);
    } else {
      console.error('Error logging metric:', error);
    }
    setSubmitting(false);
  };

  const handleAnalyzeTrends = async () => {
    if (metrics.length === 0) return;
    setAnalyzing(true);
    setAnalysisError('');
    try {
      const response = await fetch('/api/analyze-trends', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ metrics }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze trends');
      }

      const data = await response.json();
      setAnalysis(data);
    } catch (error: any) {
      setAnalysisError(error.message);
    } finally {
      setAnalyzing(false);
    }
  };

  // Group metrics by type for charts
  const groupedMetrics = metrics.reduce((acc, curr) => {
    if (!acc[curr.metric_type]) {
      acc[curr.metric_type] = [];
    }
    acc[curr.metric_type].push(curr);
    return acc;
  }, {} as Record<string, Metric[]>);

  const metricTypes = Object.keys(groupedMetrics);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto flex flex-col items-center justify-center h-[50vh] space-y-4 animate-in fade-in duration-500">
        <TrendingUp className="w-16 h-16 text-blue-500 opacity-50" />
        <h2 className="text-2xl font-bold tracking-tight">Insights & Trends</h2>
        <p className="text-slate-600 dark:text-slate-600">Please sign in to track and analyze your health metrics.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Insights & Trends</h2>
          <p className="text-slate-600 dark:text-slate-600 mt-1">
            Log your health metrics and get AI-powered insights on your progress.
          </p>
        </div>
        <button
          onClick={handleAnalyzeTrends}
          disabled={analyzing || metrics.length === 0}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
        >
          {analyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Brain className="w-5 h-5" />}
          Analyze Trends with AI
        </button>
      </div>

      {analysisError && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-xl flex items-start gap-3 border border-red-200 dark:border-red-800">
          <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
          <p>{analysisError}</p>
        </div>
      )}

      {analysis && (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 border border-blue-200 dark:border-blue-800 p-6 rounded-2xl animate-in slide-in-from-top-4 duration-500">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-white dark:bg-white rounded-lg shadow-lg">
              <Brain className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#023246] dark:text-[#023246]">AI Health Analysis</h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm text-slate-600">Status:</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  analysis.status === 'Improving' ? 'bg-[#287094] text-[#287094] dark:bg-[#287094]/30 dark:text-[#287094]' :
                  analysis.status === 'Needs Attention' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                  'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                }`}>
                  {analysis.status}
                </span>
              </div>
            </div>
          </div>
          
          <p className="text-[#023246] dark:text-[#023246] font-medium mb-6">
            {analysis.trendSummary}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-semibold text-[#023246] dark:text-[#023246] flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-500" /> Key Insights
              </h4>
              <ul className="space-y-2">
                {analysis.keyInsights.map((insight, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-600">
                    <span className="text-blue-500 mt-1">•</span>
                    {insight}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold text-[#023246] dark:text-[#023246] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#287094]" /> Recommendations
              </h4>
              <ul className="space-y-2">
                {analysis.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-600">
                    <span className="text-[#287094] mt-1">•</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Log Metric Form */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white dark:bg-white p-6 rounded-2xl border border-[#D4D4CE] dark:border-[#D4D4CE] shadow-lg">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-500" /> Log Metric
            </h3>
            <form onSubmit={handleLogMetric} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#023246] dark:text-[#023246] mb-1">Metric Type</label>
                <select
                  value={metricType}
                  onChange={(e) => handleMetricTypeChange(e.target.value)}
                  className="w-full px-4 py-2 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg bg-transparent focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="Blood Sugar">Blood Sugar</option>
                  <option value="Blood Pressure (Systolic)">Blood Pressure (Systolic)</option>
                  <option value="Blood Pressure (Diastolic)">Blood Pressure (Diastolic)</option>
                  <option value="Weight">Weight</option>
                  <option value="Heart Rate">Heart Rate</option>
                </select>
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-[#023246] dark:text-[#023246] mb-1">Value</label>
                  <input
                    type="number"
                    required
                    step="0.1"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="0.0"
                    className="w-full px-4 py-2 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg bg-transparent focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div className="w-24">
                  <label className="block text-sm font-medium text-[#023246] dark:text-[#023246] mb-1">Unit</label>
                  <input
                    type="text"
                    disabled
                    value={unit}
                    className="w-full px-4 py-2 border border-[#D4D4CE] dark:border-[#D4D4CE] rounded-lg bg-[#F6F6F6] dark:bg-white text-slate-600 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#023246] dark:text-[#023246] mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-2 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg bg-transparent focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 mt-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 flex justify-center items-center gap-2"
              >
                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Log Reading'}
              </button>
            </form>
          </div>
        </div>

        {/* Trend Charts */}
        <div className="lg:col-span-2 space-y-6">
          {metricTypes.length === 0 ? (
            <div className="bg-white dark:bg-white p-6 rounded-2xl border border-[#D4D4CE] dark:border-[#D4D4CE] shadow-lg min-h-[400px] flex flex-col items-center justify-center text-slate-600">
              <Activity className="w-12 h-12 mb-4 opacity-20" />
              <p>No health metrics logged yet.</p>
              <p className="text-sm mt-1">Start logging to see your trend charts.</p>
            </div>
          ) : (
            metricTypes.map(type => {
              const data = groupedMetrics[type].map(m => ({
                date: new Date(m.recorded_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
                value: m.value
              }));
              
              const latestValue = data[data.length - 1].value;
              const unit = groupedMetrics[type][0].unit;

              return (
                <div key={type} className="bg-white dark:bg-white p-6 rounded-2xl border border-[#D4D4CE] dark:border-[#D4D4CE] shadow-lg">
                  <div className="flex justify-between items-end mb-6">
                    <div>
                      <h3 className="font-bold text-lg text-[#023246] dark:text-[#023246]">{type}</h3>
                      <p className="text-sm text-slate-600">Historical Trends</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-600 font-medium mb-1 uppercase tracking-wider">Latest</p>
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {latestValue} <span className="text-sm text-slate-600 font-normal">{unit}</span>
                      </p>
                    </div>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#52525b" opacity={0.2} />
                        <XAxis 
                          dataKey="date" 
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#71717a', fontSize: 12 }}
                          dy={10}
                        />
                        <YAxis 
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#71717a', fontSize: 12 }}
                          dx={-10}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#18181b', 
                            border: '1px solid #27272a',
                            borderRadius: '8px',
                            color: '#f4f4f5'
                          }}
                          itemStyle={{ color: '#60a5fa' }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="value" 
                          stroke="#3b82f6" 
                          strokeWidth={3}
                          dot={{ r: 4, fill: '#3b82f6', strokeWidth: 0 }}
                          activeDot={{ r: 6, fill: '#2563eb', strokeWidth: 0 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
