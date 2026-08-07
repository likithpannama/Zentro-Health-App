import React, { useState } from 'react';
import { X, Sparkles, Loader2, Info, CheckCircle2, AlertTriangle, Coffee, Sun, Sunset, Apple, Moon } from 'lucide-react';

interface PlannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  detectedCondition: string;
}

interface PlannerResult {
  problemExplanation: string;
  budgetNote: string;
  schedule: {
    morning: string;
    afternoon: string;
    evening: string;
    snacks: string;
    dinner: string;
  };
  keyNutrientsToTarget: string[];
  criticalFoodsToAvoid: string[];
}

export const PersonalizedPlannerModal: React.FC<PlannerModalProps> = ({ isOpen, onClose, detectedCondition }) => {
  const [budgetTier, setBudgetTier] = useState('Budget-Friendly / Low-Cost Local');
  const [dietaryPreference, setDietaryPreference] = useState('Vegetarian');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<PlannerResult | null>(null);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/generate-personalized-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ detectedCondition, budgetTier, dietaryPreference }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate plan.');
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#F6F6F6]/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-[#D4D4CE] dark:border-[#D4D4CE] overflow-hidden max-h-[90vh] flex flex-col">
        <div className="p-6 border-b border-[#D4D4CE] dark:border-[#D4D4CE] flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#F6F6F6] dark:bg-[#287094]/20 rounded-lg text-[#287094] dark:text-[#287094]">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold">Health & Diet Planner</h3>
          </div>
          <button onClick={onClose} className="p-2 text-slate-600 hover:text-slate-600 dark:hover:text-zinc-200 rounded-lg transition-all duration-300 hover:scale-[1.02]">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto flex-1">
          {!result ? (
            <div className="space-y-6">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-900/30 text-sm text-blue-800 dark:text-blue-300">
                <p className="font-medium flex items-center gap-2">
                  <Info className="w-4 h-4" /> Detected Condition:
                </p>
                <p className="mt-1 ml-6">{detectedCondition}</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#023246] dark:text-[#023246] mb-2">Budget Tier</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {['Budget-Friendly / Low-Cost Local', 'Standard / Flexible'].map((tier) => (
                      <button
                        key={tier}
                        onClick={() => setBudgetTier(tier)}
                        className={`p-3 border rounded-xl text-sm font-medium text-left transition-all duration-300 hover:scale-[1.02] ${
                          budgetTier === tier
                            ? 'border-[#287094] bg-[#F6F6F6] dark:bg-[#287094]/20 text-[#287094] dark:text-[#287094]'
                            : 'border-[#D4D4CE] dark:border-[#D4D4CE] hover:border-[#D4D4CE] dark:hover:border-zinc-700 text-[#023246] dark:text-[#023246]'
                        }`}
                      >
                        {tier}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#023246] dark:text-[#023246] mb-2">Dietary Preference</label>
                  <select
                    value={dietaryPreference}
                    onChange={(e) => setDietaryPreference(e.target.value)}
                    className="w-full px-4 py-3 border border-[#D4D4CE] dark:border-zinc-700 rounded-xl bg-transparent focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    {['Vegetarian', 'Non-Vegetarian', 'Eggetarian', 'Vegan', 'Any'].map(pref => (
                      <option key={pref} value={pref}>{pref}</option>
                    ))}
                  </select>
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-sm">
                  {error}
                </div>
              )}

              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full py-3.5 rounded-xl bg-[#287094] hover:bg-[#023246] text-white font-medium transition-all duration-300 hover:scale-[1.02] flex justify-center items-center gap-2 shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                {isGenerating ? 'Generating Plan...' : 'Generate My Recovery Plan'}
              </button>
            </div>
          ) : (
            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
              <div className="p-4 bg-[#F6F6F6] dark:bg-[#287094]/10 rounded-xl border border-[#287094] dark:border-[#287094]/20">
                <h4 className="font-semibold text-[#287094] dark:text-[#287094] flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-5 h-5" /> Recovery Plan Overview
                </h4>
                <p className="text-sm text-[#287094] dark:text-[#287094] leading-relaxed mb-3">
                  {result.problemExplanation}
                </p>
                <div className="text-xs bg-[#287094] dark:bg-[#287094]/30 text-[#287094] dark:text-[#287094] px-3 py-2 rounded-lg font-medium inline-block">
                  {result.budgetNote}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h4 className="font-semibold text-[#023246] dark:text-[#023246] text-sm uppercase tracking-wider">Key Nutrients to Target</h4>
                  <ul className="space-y-2">
                    {result.keyNutrientsToTarget.map((nutrient, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-[#023246] dark:text-[#023246]">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                        {nutrient}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-3 p-4 bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-100 dark:border-red-900/20">
                  <h4 className="font-semibold text-red-800 dark:text-red-300 text-sm uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" /> Foods to Strictly Avoid
                  </h4>
                  <ul className="space-y-2">
                    {result.criticalFoodsToAvoid.map((food, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-red-700 dark:text-red-400">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                        {food}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-lg mb-4">Daily Schedule</h4>
                <div className="space-y-3">
                  <ScheduleItem icon={Coffee} title="Morning" description={result.schedule.morning} />
                  <ScheduleItem icon={Sun} title="Afternoon" description={result.schedule.afternoon} />
                  <ScheduleItem icon={Sunset} title="Evening" description={result.schedule.evening} />
                  <ScheduleItem icon={Apple} title="Snacks" description={result.schedule.snacks} />
                  <ScheduleItem icon={Moon} title="Dinner" description={result.schedule.dinner} />
                </div>
              </div>

              <button
                onClick={() => setResult(null)}
                className="w-full py-3 rounded-xl border border-[#D4D4CE] dark:border-[#D4D4CE] hover:bg-[#F6F6F6] dark:hover:bg-white font-medium transition-all duration-300 hover:scale-[1.02]"
              >
                Start Over
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ScheduleItem = ({ icon: Icon, title, description }: { icon: any, title: string, description: string }) => (
  <div className="flex gap-4 p-4 rounded-xl border border-[#D4D4CE] dark:border-[#D4D4CE] bg-white dark:bg-white">
    <div className="p-2.5 bg-[#F6F6F6] dark:bg-[#F6F6F6] rounded-lg shrink-0 h-fit">
      <Icon className="w-5 h-5 text-slate-600 dark:text-slate-600" />
    </div>
    <div>
      <h5 className="font-semibold text-[#023246] dark:text-[#023246] mb-1">{title}</h5>
      <p className="text-sm text-slate-600 dark:text-slate-600 leading-relaxed">{description}</p>
    </div>
  </div>
);
