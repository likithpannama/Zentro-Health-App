import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  TestTube, 
  Bell, 
  AlertTriangle, 
  MapPin, 
  Users, 
  Shield, 
  LineChart,
  Calendar,
  Bot
} from 'lucide-react';

const modules = [
  { path: '/prescription-reader', icon: FileText, title: 'AI Prescription Reader', desc: 'Scan and digitize written prescriptions using OCR.' },
  { path: '/lab-explainer', icon: TestTube, title: 'Lab Report Explainer', desc: 'Understand your blood work and tests in plain English.' },
  { path: '/chatbot', icon: Bot, title: 'Medical Assistant', desc: 'Chat with our AI for quick medical assistance.' },
  { path: '/reminders', icon: Bell, title: 'Medicine Reminders', desc: 'Never miss a dose with push notifications.' },
  { path: '/appointments', icon: Calendar, title: 'Appointments', desc: 'Book and manage doctor visits.' },
  { path: '/pharmacies', icon: MapPin, title: 'Hospitals & Prices', desc: 'Find hospitals and compare prices.' },
  { path: '/interactions', icon: AlertTriangle, title: 'Drug Interactions', desc: 'Check for adverse reactions between medications.' },
  { path: '/family', icon: Users, title: 'Family Dashboard', desc: 'Track health metrics for dependents and family.' },
  { path: '/vault', icon: Shield, title: 'Secure Vault', desc: 'Safely store and manage medical records.' },
  { path: '/insights', icon: LineChart, title: 'Insights & Trends', desc: 'Visualize your health data over time.' },
];

export const Dashboard: React.FC = () => {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Health Dashboard</h1>
        <p className="text-slate-600 dark:text-slate-600 mt-2">
          Welcome back. Manage your health records, medications, and insights all in one place.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {modules.map((mod) => (
          <Link
            key={mod.path}
            to={mod.path}
            className="group flex flex-col p-6 rounded-2xl border border-[#D4D4CE] dark:border-[#D4D4CE] bg-white dark:bg-white shadow-lg hover:shadow-lg transition-all hover:border-[#287094]/50"
          >
            <div className="w-12 h-12 rounded-xl bg-[#F6F6F6] dark:bg-[#287094]/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <mod.icon className="w-6 h-6 text-[#287094] dark:text-[#287094]" />
            </div>
            <h3 className="font-semibold text-lg mb-1">{mod.title}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-600 line-clamp-2">
              {mod.desc}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
};
