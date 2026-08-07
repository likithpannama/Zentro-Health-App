import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { PrescriptionReader } from './pages/PrescriptionReader';
import { LabExplainer } from './pages/LabExplainer';
import { Vault } from './pages/Vault';
import { MedicineReminders } from './pages/MedicineReminders';
import { InteractionChecker } from './pages/InteractionChecker';
import { PharmacyAndPrices } from './pages/PharmacyAndPrices';
import { AppointmentBooking } from './pages/AppointmentBooking';
import { HealthInsights } from './pages/HealthInsights';
import { FamilyDashboard } from './pages/FamilyDashboard';
import { LanguageProvider } from './contexts/LanguageContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { MedicalChatbot } from './pages/MedicalChatbot';
import { AuthPage } from './pages/AuthPage';
import MouseEffects from './components/MouseEffects';

const AppContent = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-white"><div className="w-8 h-8 border-4 border-zinc-800 border-t-white rounded-full animate-spin"></div></div>;
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <BrowserRouter>
      <div className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden">
        <MouseEffects 
          color="#287094" 
          showLabel={false} 
          interactionMode="burst" 
        />
      </div>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="prescription-reader" element={<PrescriptionReader />} />
          <Route path="lab-explainer" element={<LabExplainer />} />
          <Route path="vault" element={<Vault />} />
          <Route path="reminders" element={<MedicineReminders />} />
          <Route path="appointments" element={<AppointmentBooking />} />
          <Route path="pharmacies" element={<PharmacyAndPrices />} />
          <Route path="interactions" element={<InteractionChecker />} />
          <Route path="family" element={<FamilyDashboard />} />
          <Route path="insights" element={<HealthInsights />} />
          <Route path="chatbot" element={<MedicalChatbot />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </AuthProvider>
  );
}
