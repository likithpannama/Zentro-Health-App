import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { 
  Activity, 
  FileText, 
  TestTube, 
  Bell, 
  DollarSign, 
  AlertTriangle, 
  MapPin, 
  Mic, 
  Users, 
  Shield, 
  LineChart,
  TrendingUp,
  LogOut,
  User,
  Receipt,
  Calendar,
  FolderLock,
  Bot
} from 'lucide-react';
import { AuthModal } from '../AuthModal';
import { createSupabaseBrowserClient } from '../../lib/supabase-browser';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';

const navItems = [
  { path: '/', icon: Activity, label: 'Dashboard' },
  { path: '/prescription-reader', icon: FileText, label: 'Prescription Reader' },
  { path: '/lab-explainer', icon: TestTube, label: 'Lab Explainer' },
  { path: '/chatbot', icon: Bot, label: 'Medical Assistant' },
  { path: '/reminders', icon: Bell, label: 'Reminders' },
  { path: '/appointments', icon: Calendar, label: 'Appointments' },
  { path: '/pharmacies', icon: MapPin, label: 'Pharmacy & Prices' },
  { path: '/interactions', icon: AlertTriangle, label: 'Interactions' },
  { path: '/family', icon: Users, label: 'Family Profile' },
  { path: '/vault', icon: FolderLock, label: 'Medical Vault' },
  { path: '/insights', icon: TrendingUp, label: 'Insights & Trends' },
];

export const Layout: React.FC = () => {
  const location = useLocation();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const { user } = useAuth();
  const supabase = createSupabaseBrowserClient();
  const { t } = useLanguage();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="flex h-screen bg-[#F6F6F6] dark:bg-[#F6F6F6] text-[#023246] dark:text-[#023246] transition-colors">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-[#D4D4CE] dark:border-[#D4D4CE]/80 bg-white/80 dark:bg-white/80 backdrop-blur-md flex flex-col hidden md:flex">
        <div className="p-6 border-b border-[#D4D4CE] dark:border-[#D4D4CE] flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#287094] flex items-center justify-center text-white shadow-lg">
            <Activity className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg tracking-tight">Zentro</span>
        </div>
        
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 hover:scale-[1.02] ${
                location.pathname === item.path
                  ? 'bg-[#F6F6F6] dark:bg-[#287094]/10 text-[#287094] dark:text-[#287094]'
                  : 'text-slate-600 dark:text-slate-600 hover:bg-[#F6F6F6] dark:hover:bg-[#F6F6F6]/50 hover:text-[#023246] dark:hover:text-[#023246]'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {t(item.label)}
            </Link>
          ))}
        </nav>
        
        <div className="p-4 border-t border-[#D4D4CE] dark:border-[#D4D4CE]">
          {user ? (
            <div className="flex items-center justify-between group">
              <div className="flex items-center gap-3 flex-1 overflow-hidden">
                <div className="w-10 h-10 rounded-full bg-[#287094] dark:bg-[#287094]/30 flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-[#287094] dark:text-[#287094]" />
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-medium truncate">{user.email}</p>
                  <p className="text-xs text-[#287094] dark:text-[#287094]">Signed In</p>
                </div>
              </div>
              <button 
                onClick={handleSignOut}
                title="Sign Out"
                className="p-2 text-slate-600 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-300 hover:scale-[1.02] opacity-0 group-hover:opacity-100"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setIsAuthOpen(true)}
              className="w-full py-2.5 rounded-lg bg-[#287094] hover:bg-[#023246] text-white font-medium transition-all duration-300 hover:scale-[1.02] text-sm shadow-lg"
            >
              Sign In / Register
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b border-[#D4D4CE] dark:border-[#D4D4CE]/80 bg-white/80 dark:bg-white/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-[#287094] flex items-center justify-center text-white shadow-lg">
               <Activity className="w-5 h-5" />
             </div>
             <span className="font-bold text-lg tracking-tight">Zentro</span>
          </div>
          {!user ? (
            <button 
              onClick={() => setIsAuthOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-[#287094] hover:bg-[#023246] text-white font-medium transition-all duration-300 hover:scale-[1.05] text-xs shadow-lg"
            >
              Sign In
            </button>
          ) : (
            <button 
              onClick={handleSignOut}
              className="p-1.5 text-slate-600 hover:text-red-500 transition-all duration-300 hover:scale-[1.02]"
            >
              <LogOut className="w-5 h-5" />
            </button>
          )}
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </div>
      </main>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </div>
  );
};
