import React, { useState } from 'react';
import { AlertTriangle, Plus, X, Loader2, Info, CheckCircle2 } from 'lucide-react';

export const InteractionChecker = () => {
  const [medications, setMedications] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAddMedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !medications.includes(inputValue.trim())) {
      setMedications([...medications, inputValue.trim()]);
      setInputValue('');
      setResult(null); // Clear previous results
      setError(null);
    }
  };

  const removeMedication = (medToRemove: string) => {
    setMedications(medications.filter(med => med !== medToRemove));
    setResult(null);
    setError(null);
  };

  const handleCheck = async () => {
    if (medications.length < 2) {
      setError("Please add at least two medications to check for interactions.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/check-interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ medications })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setResult(data.data);
      } else {
        setError(data.error || "Failed to check interactions");
      }
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred while checking interactions.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Drug Interaction Checker</h2>
        <p className="text-slate-600 dark:text-slate-600 mt-1">
          Add the medications you are taking to check for potential drug-drug interactions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-4">
          <div className="rounded-xl border border-[#D4D4CE] dark:border-[#D4D4CE] bg-white dark:bg-white shadow-lg overflow-hidden">
            <div className="p-4 border-b border-[#D4D4CE] dark:border-[#D4D4CE] bg-[#F6F6F6] dark:bg-white/50">
              <h3 className="font-semibold text-lg">Your Medications</h3>
            </div>
            
            <form onSubmit={handleAddMedication} className="p-4 flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="e.g., Ibuprofen"
                className="flex-1 px-3 py-2 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg bg-white dark:bg-white text-[#023246] dark:text-[#023246] focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              <button
                type="submit"
                disabled={!inputValue.trim()}
                className="p-2 rounded-lg bg-[#287094] hover:bg-[#023246] text-white transition-all duration-300 hover:scale-[1.02] disabled:opacity-50"
              >
                <Plus className="w-5 h-5" />
              </button>
            </form>

            <div className="p-4 pt-0">
              {medications.length === 0 ? (
                <p className="text-sm text-slate-600 text-center py-4">No medications added yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {medications.map((med) => (
                    <div key={med} className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F6F6F6] dark:bg-white border border-[#D4D4CE] dark:border-[#D4D4CE] rounded-full text-sm font-medium">
                      {med}
                      <button 
                        onClick={() => removeMedication(med)}
                        className="text-slate-600 hover:text-red-500 transition-all duration-300 hover:scale-[1.02]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-[#D4D4CE] dark:border-[#D4D4CE] bg-[#F6F6F6] dark:bg-white/50">
              <button
                onClick={handleCheck}
                disabled={medications.length < 2 || loading}
                className="w-full flex justify-center items-center gap-2 py-2.5 rounded-lg bg-[#287094] hover:bg-[#023246] text-white font-medium transition-all duration-300 hover:scale-[1.02] disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                Check Interactions
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {error && (
            <div className="p-4 rounded-xl border border-red-200 bg-red-50 text-red-700 dark:bg-red-900/10 dark:border-red-900/50 dark:text-red-400">
              {error}
            </div>
          )}

          {!result && !loading && !error && (
            <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-[#D4D4CE] dark:border-[#D4D4CE] rounded-xl text-slate-600 dark:text-slate-600">
              <AlertTriangle className="w-12 h-12 mb-4 opacity-20" />
              <p className="max-w-sm">
                Add at least two medications and click "Check Interactions" to see potential risks.
              </p>
            </div>
          )}

          {result && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <div className={`p-4 border rounded-xl flex items-start gap-4 ${
                result.riskLevel === 'High' ? 'bg-red-50 border-red-200 dark:bg-red-900/10 dark:border-red-900/50' : 
                result.riskLevel === 'Moderate' ? 'bg-amber-50 border-amber-200 dark:bg-amber-900/10 dark:border-amber-900/50' : 
                'bg-[#F6F6F6] border-[#287094] dark:bg-[#287094]/10 dark:border-[#287094]/50'
              }`}>
                {result.riskLevel === 'Low' ? (
                  <CheckCircle2 className="w-6 h-6 text-[#287094] dark:text-[#287094] flex-shrink-0" />
                ) : (
                  <AlertTriangle className={`w-6 h-6 flex-shrink-0 ${
                    result.riskLevel === 'High' ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'
                  }`} />
                )}
                <div>
                  <h3 className={`font-bold text-lg mb-1 ${
                    result.riskLevel === 'High' ? 'text-red-900 dark:text-red-300' : 
                    result.riskLevel === 'Moderate' ? 'text-amber-900 dark:text-amber-300' : 
                    'text-[#287094] dark:text-[#287094]'
                  }`}>
                    {result.riskLevel} Risk Detected
                  </h3>
                  <p className={`text-sm ${
                    result.riskLevel === 'High' ? 'text-red-800 dark:text-red-400' : 
                    result.riskLevel === 'Moderate' ? 'text-amber-800 dark:text-amber-400' : 
                    'text-[#287094] dark:text-[#287094]'
                  }`}>
                    {result.summary}
                  </p>
                </div>
              </div>

              {result.interactions && result.interactions.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-semibold text-lg tracking-tight">Detailed Interactions</h4>
                  {result.interactions.map((interaction: any, idx: number) => (
                    <div key={idx} className="p-4 rounded-xl border border-[#D4D4CE] dark:border-[#D4D4CE] bg-white dark:bg-white shadow-lg">
                      <div className="flex justify-between items-start mb-2">
                        <h5 className="font-bold">{interaction.drugsInvolved}</h5>
                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                          interaction.severity === 'Severe' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                          interaction.severity === 'Moderate' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                          'bg-[#F6F6F6] text-[#023246] dark:bg-[#F6F6F6] dark:text-slate-600'
                        }`}>
                          {interaction.severity}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-[#023246] mb-3">{interaction.effect}</p>
                      
                      <div className="bg-[#F6F6F6] dark:bg-white p-3 rounded-lg flex gap-3 items-start border border-zinc-100 dark:border-[#D4D4CE]">
                        <Info className="w-5 h-5 text-[#287094] flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">Recommended Action</p>
                          <p className="text-sm text-slate-600 dark:text-slate-600 mt-1">{interaction.actionRequired}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      <div className="pt-8 border-t border-[#D4D4CE] dark:border-[#D4D4CE]">
        <p className="text-xs text-slate-600 dark:text-slate-600 text-center">
          <strong>Disclaimer:</strong> This AI-generated analysis is for informational purposes only and does not replace professional medical advice. Always consult your doctor or pharmacist before starting, stopping, or changing any medication regimen.
        </p>
      </div>
    </div>
  );
};
