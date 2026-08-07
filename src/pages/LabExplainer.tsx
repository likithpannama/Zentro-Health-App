import React, { useState, useRef } from 'react';
import { UploadCloud, Loader2, AlertTriangle, CheckCircle, Info, Sparkles } from 'lucide-react';
import { PersonalizedPlannerModal } from '../components/PersonalizedPlannerModal';

export const LabExplainer = () => {
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Planner State
  const [isPlannerOpen, setIsPlannerOpen] = useState(false);
  const [detectedCondition, setDetectedCondition] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setReportData(null);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = (reader.result as string).split(',')[1];
        
        const validTypes = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
        const mimeType = validTypes.includes(file.type) ? file.type : "application/pdf";

        const res = await fetch("/api/ai/explain-report", { 
          method: "POST", 
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileBase64: base64String,
            mimeType: mimeType,
          }) 
        });
        const json = await res.json();
        
        if (json.success && json.data?.summary) {
          setReportData(json.data);
          
          // Automatically save to Supabase
          await fetch('/api/medical-records/save', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              fileName: file.name,
              fileType: file.type,
              summary: json.data.summary 
            }),
          });
        } else {
          console.error("API Error", json.error);
        }
        setLoading(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Failed to analyze report", error);
      setLoading(false);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="rounded-xl border border-[#D4D4CE] dark:border-[#D4D4CE] bg-white dark:bg-white shadow-lg overflow-hidden">
        <div className="p-6 border-b border-[#D4D4CE] dark:border-[#D4D4CE]">
          <h2 className="text-2xl font-bold tracking-tight">AI Lab Report Explainer</h2>
        </div>
        <div className="p-6 flex flex-col items-center gap-4">
          <input
            type="file"
            accept="image/*,application/pdf"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
          />
          <button 
            onClick={handleUploadClick}
            disabled={loading}
            className="w-full h-32 border-dashed border-2 border-[#D4D4CE] dark:border-zinc-700 rounded-xl flex flex-col items-center justify-center gap-2 hover:bg-[#F6F6F6] dark:hover:bg-white/50 transition-all duration-300 hover:scale-[1.02] disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-8 w-8 animate-spin text-slate-600" /> : <UploadCloud className="h-8 w-8 text-slate-600" />}
            <span className="font-medium text-[#023246] dark:text-[#023246]">
              {loading ? "Reading Medical Data..." : "Upload PDF or Image Lab Report"}
            </span>
          </button>
        </div>
      </div>

      {reportData && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
          <div className="rounded-xl border border-[#287094]/50 dark:border-[#287094]/50 bg-[#F6F6F6]/50 dark:bg-[#287094]/10 p-4 flex gap-4">
            <Info className="h-6 w-6 text-[#287094] dark:text-[#287094] flex-shrink-0" />
            <p className="text-sm font-medium text-[#287094] dark:text-[#287094]">{reportData.summary}</p>
          </div>

          <h3 className="text-xl font-bold tracking-tight">Biomarker Breakdown</h3>
          <div className="grid gap-3">
            {reportData.biomarkers?.map((marker: any, i: number) => (
              <div 
                key={i} 
                className={`rounded-xl border bg-white dark:bg-white shadow-lg p-4 flex items-center justify-between gap-4 ${
                  marker.status !== "Normal" ? "border-red-200 dark:border-red-900/50" : "border-[#D4D4CE] dark:border-[#D4D4CE]"
                }`}
              >
                <div className="flex-1">
                  <h4 className="font-bold flex items-center gap-2 text-[#023246] dark:text-[#023246]">
                    {marker.name}
                    {marker.status !== "Normal" && <AlertTriangle className="h-4 w-4 text-red-500" />}
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-600 mt-1">{marker.explanation}</p>
                </div>
                <div className="text-right flex flex-col items-end gap-1">
                  <p className="font-mono font-bold text-lg text-[#023246] dark:text-[#023246]">{marker.value}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-600">Range: {marker.range}</p>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full mt-1 ${
                    marker.status === "Normal" 
                      ? "bg-[#287094] text-[#287094] dark:bg-[#287094]/30 dark:text-[#287094]" 
                      : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                  }`}>
                    {marker.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#D4D4CE] dark:border-[#D4D4CE] bg-white dark:bg-white shadow-lg">
            <div className="p-4 border-b border-[#D4D4CE] dark:border-[#D4D4CE]">
              <h3 className="text-lg font-bold tracking-tight">Actionable Next Steps</h3>
            </div>
            <div className="p-4">
              <ul className="list-disc pl-5 space-y-2 text-[#023246] dark:text-[#023246]">
                {reportData.recommendations?.map((rec: string, i: number) => (
                  <li key={i} className="text-sm">{rec}</li>
                ))}
              </ul>
              
              {/* Dynamic Health Planner Button */}
              {reportData.biomarkers?.some((m: any) => m.status !== "Normal") && (
                <div className="mt-6 pt-4 border-t border-[#D4D4CE] dark:border-[#D4D4CE]">
                  <button
                    onClick={() => {
                      const abnormalMarker = reportData.biomarkers.find((m: any) => m.status !== "Normal");
                      setDetectedCondition(`Abnormal ${abnormalMarker.name} level (${abnormalMarker.value}) from Lab Report`);
                      setIsPlannerOpen(true);
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-indigo-500 to-teal-500 hover:from-indigo-600 hover:to-teal-600 text-white rounded-xl font-medium transition-all shadow-lg shadow-indigo-500/20"
                  >
                    <Sparkles className="w-5 h-5" />
                    Personalize Health & Diet Planner
                  </button>
                </div>
              )}

              <p className="text-xs text-slate-600 dark:text-slate-600 mt-4 border-t border-[#D4D4CE] dark:border-[#D4D4CE] pt-3">
                *Disclaimer: This AI analysis is for educational purposes only. Please consult your doctor for medical advice.
              </p>
            </div>
          </div>
        </div>
      )}

      <PersonalizedPlannerModal 
        isOpen={isPlannerOpen}
        onClose={() => setIsPlannerOpen(false)}
        detectedCondition={detectedCondition}
      />
    </div>
  );
};
