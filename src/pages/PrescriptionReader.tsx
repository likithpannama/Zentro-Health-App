import React, { useState, useRef } from 'react';
import { Camera, Loader2, Pill, Sparkles } from 'lucide-react';
import { PersonalizedPlannerModal } from '../components/PersonalizedPlannerModal';

interface Medicine {
  name: string;
  dosage: string;
  frequency: string;
  instructions?: string;
}

export const PrescriptionReader = () => {
  const [loading, setLoading] = useState(false);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Planner State
  const [isPlannerOpen, setIsPlannerOpen] = useState(false);
  const [detectedCondition, setDetectedCondition] = useState('');

  const handleCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));
    setLoading(true);
    setError(null);
    setMedicines([]);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          let base64String = reader.result as string;
          if (base64String.includes(',')) {
            base64String = base64String.split(',')[1];
          }
          
          console.log("Sending image to API...", { mimeType: file.type, base64Length: base64String.length });
          
          const response = await fetch('/api/vision/read-prescription', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              imageBase64: base64String,
              mimeType: file.type,
            }),
          });

          if (!response.ok) {
            const errText = await response.text();
            console.error("Server returned an error:", response.status, errText);
            throw new Error(`Server returned ${response.status}`);
          }
          const data = await response.json();

          if (data.success && data.medicines) {
            setMedicines(data.medicines);
            // Automatically save to Supabase
            await fetch('/api/prescriptions/save', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ medicines: data.medicines }),
            });
          } else {
            console.error("Error from API:", data.error);
            setError("Servers are busy, please try again.");
          }
        } catch (err: any) {
          console.error("Failed to process API response:", err);
          setError(err.message || "Servers are busy, please try again.");
        } finally {
          setLoading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (error: any) {
      console.error("Failed to process image:", error);
      setError(error.message || "Failed to read image file.");
      setLoading(false);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="rounded-xl border border-[#D4D4CE] dark:border-[#D4D4CE] bg-white dark:bg-white shadow-lg overflow-hidden">
        <div className="p-6 border-b border-[#D4D4CE] dark:border-[#D4D4CE]">
          <h2 className="text-2xl font-bold tracking-tight">AI Prescription Scanner</h2>
        </div>
        <div className="p-6 flex flex-col items-center gap-4">
          <input 
            type="file" 
            accept="image/*" 
            capture="environment"
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleCapture} 
          />
          
          <button 
            onClick={handleUploadClick}
            disabled={loading}
            className="w-full flex justify-center items-center gap-2 px-4 py-3 rounded-lg bg-white dark:bg-[#F6F6F6] text-white dark:text-[#023246] font-medium hover:bg-[#F6F6F6] dark:hover:bg-[#F6F6F6] transition-all duration-300 hover:scale-[1.02] cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Camera className="w-5 h-5" />
            )}
            {loading ? "Analyzing Handwriting..." : "Scan Prescription"}
          </button>

          {error && (
            <div className="w-full p-4 mt-2 text-sm text-red-600 bg-red-50 dark:bg-red-900/10 dark:text-red-400 rounded-lg border border-red-200 dark:border-red-900/50">
              <span className="font-semibold">Error:</span> {error}
            </div>
          )}
          {preview && (
            <img 
              src={preview} 
              alt="Prescription preview" 
              className="rounded-lg max-h-64 object-cover mt-4 opacity-70 border border-[#D4D4CE] dark:border-[#D4D4CE]"
            />
          )}
        </div>
      </div>

      {medicines.length > 0 && (
        <div className="grid gap-4">
          <h3 className="text-lg font-semibold tracking-tight">Extracted Medications saved to your Profile</h3>
          {medicines.map((med, idx) => (
            <div key={idx} className="rounded-xl border border-[#D4D4CE] dark:border-[#D4D4CE] bg-white dark:bg-white shadow-lg p-4">
              <div className="flex items-start gap-4">
                <div className="bg-[#F6F6F6] dark:bg-white p-3 rounded-full flex-shrink-0">
                  <Pill className="h-6 w-6 text-[#023246] dark:text-[#023246]" />
                </div>
                <div>
                  <h4 className="font-bold text-lg">{med.name} - {med.dosage}</h4>
                  <p className="text-sm text-slate-600 dark:text-slate-600">{med.frequency}</p>
                  {med.instructions && <p className="text-sm mt-1 text-[#023246] dark:text-[#023246]">{med.instructions}</p>}
                </div>
              </div>
            </div>
          ))}

          <div className="mt-4 pt-4 border-t border-[#D4D4CE] dark:border-[#D4D4CE]">
            <button
              onClick={() => {
                const meds = medicines.map(m => m.name).join(", ");
                setDetectedCondition(`Prescribed Medications: ${meds}. Needs recovery plan.`);
                setIsPlannerOpen(true);
              }}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-indigo-500 to-teal-500 hover:from-indigo-600 hover:to-teal-600 text-white rounded-xl font-medium transition-all shadow-lg shadow-indigo-500/20"
            >
              <Sparkles className="w-5 h-5" />
              Personalize Health & Diet Planner
            </button>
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
