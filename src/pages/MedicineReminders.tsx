import React, { useState, useEffect } from 'react';
import { Bell, BellRing, Plus, Loader2, CheckCircle2, Circle, Clock, Trash2 } from 'lucide-react';
import { createSupabaseBrowserClient } from '../lib/supabase-browser';
import { useAuth } from '../contexts/AuthContext';

interface Reminder {
  id: string;
  medicine_name: string;
  dosage: string;
  time: string;
  frequency: string;
  taken: boolean;
}

const FREQUENCIES = [
  "Daily", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
];

export const MedicineReminders = () => {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [medicineName, setMedicineName] = useState('');
  const [dosage, setDosage] = useState('');
  const [time, setTime] = useState('');
  const [frequency, setFrequency] = useState(FREQUENCIES[0]);
  
  const { user } = useAuth();
  const supabase = createSupabaseBrowserClient();

  useEffect(() => {
    if (user) {
      fetchReminders(user.id);
    } else {
      setReminders([]);
      setLoading(false);
    }
  }, [user]);

  const fetchReminders = async (userId: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('reminders')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      
      if (data) {
        setReminders(data.map((r: any) => ({ ...r, time: r.reminder_time, taken: !r.is_active })));
      }
    } catch (error) {
      console.error("Failed to fetch reminders:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!medicineName || !time) return;
    
    setSubmitting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const { data: { user: authUser } } = await supabase.auth.getUser();
      const activeUserId = authUser?.id || session?.user?.id || user?.id;

      if (!activeUserId) {
        alert("Session expired. Please sign in again.");
        setSubmitting(false);
        return;
      }

      const { data, error } = await supabase.from('reminders').insert({
        user_id: activeUserId,
        medicine_name: medicineName,
        dosage,
        reminder_time: time,
        frequency: frequency || 'Daily',
        is_active: true
      }).select().single();
      
      if (error) throw error;
      
      if (data) {
        setReminders([{ ...data, time: data.reminder_time, taken: !data.is_active }, ...reminders]);
        setMedicineName('');
        setDosage('');
        setTime('');
        setFrequency(FREQUENCIES[0]);
      }
    } catch (error) {
      console.error("Failed to add reminder:", error);
      alert("Error inserting reminder: " + String(error));
    } finally {
      setSubmitting(false);
    }
  };

  const toggleTaken = async (id: string, currentTaken: boolean) => {
    setReminders(reminders.map(r => r.id === id ? { ...r, taken: !currentTaken } : r));
    
    try {
      const { error } = await supabase
        .from('reminders')
        .update({ is_active: currentTaken })
        .eq('id', id)
        .eq('user_id', user?.id);
        
      if (error) throw error;
    } catch (error) {
      console.error("Failed to update reminder:", error);
      setReminders(reminders.map(r => r.id === id ? { ...r, taken: currentTaken } : r));
    }
  };

  const deleteReminder = async (id: string) => {
    try {
      const { error } = await supabase
        .from('reminders')
        .delete()
        .eq('id', id)
        .eq('user_id', user?.id);
        
      if (error) throw error;
      
      setReminders(reminders.filter(r => r.id !== id));
    } catch (error: any) {
      console.error("Failed to delete reminder:", error);
      alert("Failed to delete reminder: " + String(error));
    }
  };

  const requestNotifications = async () => {
    if (!("Notification" in window)) {
      alert("This browser does not support desktop notification");
    } else if (Notification.permission === "granted") {
      alert("Notifications are already enabled!");
    } else if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        alert("Notifications enabled successfully.");
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#023246]">Medicine Reminders</h2>
          <p className="text-slate-600 mt-1">
            Keep track of your daily medications and schedule.
          </p>
        </div>
        <button 
          onClick={requestNotifications}
          className="flex items-center gap-2 px-4 py-2 bg-[#287094]/10 text-[#287094] font-medium rounded-lg hover:bg-[#287094]/20 transition-all duration-300 hover:scale-[1.02] w-fit"
        >
          <BellRing className="w-4 h-4" />
          Enable Notifications
        </button>
      </div>

      {!user ? (
        <div className="rounded-xl border border-[#D4D4CE] bg-white p-8 text-center shadow-lg">
          <Bell className="w-12 h-12 text-[#023246] mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-[#023246] mb-2">Sign in to manage reminders</h3>
          <p className="text-slate-600 max-w-sm mx-auto">
            You need to be signed in to create and track your daily medicine schedule.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add Reminder Form */}
          <div className="lg:col-span-1">
            <div className="rounded-xl border border-[#D4D4CE] bg-white shadow-lg overflow-hidden">
              <div className="p-4 border-b border-[#D4D4CE] bg-[#F6F6F6]">
                <h3 className="font-semibold text-[#023246] text-lg flex items-center gap-2">
                  <Plus className="w-5 h-5 text-[#287094]" />
                  Add Medicine
                </h3>
              </div>
              
              <form onSubmit={handleAddReminder} className="p-4 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[#023246]">Medicine Name</label>
                  <input
                    type="text"
                    required
                    value={medicineName}
                    onChange={(e) => setMedicineName(e.target.value)}
                    placeholder="e.g. Amoxicillin"
                    className="w-full px-3 py-2 border border-[#D4D4CE] rounded-lg bg-white text-[#023246] focus:ring-2 focus:ring-[#287094] outline-none"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[#023246]">Dosage <span className="text-slate-600 font-normal">(Optional)</span></label>
                  <input
                    type="text"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    placeholder="e.g. 500mg"
                    className="w-full px-3 py-2 border border-[#D4D4CE] rounded-lg bg-white text-[#023246] focus:ring-2 focus:ring-[#287094] outline-none"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[#023246]">Time</label>
                  <input
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-3 py-2 border border-[#D4D4CE] rounded-lg bg-white text-[#023246] focus:ring-2 focus:ring-[#287094] outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[#023246]">Frequency</label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    className="w-full px-3 py-2 border border-[#D4D4CE] rounded-lg bg-white text-[#023246] focus:ring-2 focus:ring-[#287094] outline-none"
                  >
                    {FREQUENCIES.map(freq => (
                      <option key={freq} value={freq}>{freq}</option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex justify-center items-center gap-2 py-2.5 rounded-lg bg-[#287094] hover:bg-[#023246] text-white font-medium transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 pt-2 mt-4"
                >
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Reminder'}
                </button>
              </form>
            </div>
          </div>

          {/* Reminder List */}
          <div className="lg:col-span-2">
            <div className="rounded-xl border border-[#D4D4CE] bg-white shadow-lg overflow-hidden min-h-[400px]">
              <div className="p-4 border-b border-[#D4D4CE] flex justify-between items-center bg-[#F6F6F6]">
                <h3 className="font-semibold text-lg text-[#023246]">All Reminders</h3>
              </div>
              
              <div className="p-4">
                {loading ? (
                  <div className="flex justify-center items-center h-48">
                    <Loader2 className="w-8 h-8 animate-spin text-[#287094]" />
                  </div>
                ) : reminders.length === 0 ? (
                  <div className="flex flex-col justify-center items-center h-48 text-slate-600 space-y-3">
                    <Bell className="w-10 h-10 opacity-20" />
                    <p>No reminders set. Add a medicine to get started.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {reminders.map((reminder) => (
                      <div 
                        key={reminder.id}
                        className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                          reminder.taken 
                            ? 'bg-[#F6F6F6] border-[#D4D4CE] opacity-60' 
                            : 'bg-white border-[#D4D4CE] hover:border-[#287094] shadow-sm'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <button 
                            onClick={() => toggleTaken(reminder.id, reminder.taken)}
                            className="flex-shrink-0 text-[#287094] hover:scale-110 transition-transform"
                          >
                            {reminder.taken ? (
                              <CheckCircle2 className="w-7 h-7" />
                            ) : (
                              <Circle className="w-7 h-7 text-slate-400" />
                            )}
                          </button>
                          
                          <div>
                            <h4 className={`font-bold text-lg ${reminder.taken ? 'line-through text-slate-600' : 'text-[#023246]'}`}>
                              {reminder.medicine_name} {reminder.dosage && <span className="text-sm font-normal text-slate-600 ml-1">{reminder.dosage}</span>}
                            </h4>
                            <div className="flex items-center gap-3 mt-1 text-sm text-slate-600 font-medium">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {reminder.time}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-[#F6F6F6] border border-[#D4D4CE] text-xs">
                                {reminder.frequency || 'Daily'}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleTaken(reminder.id, reminder.taken)}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-300 hover:scale-[1.02] ${
                              reminder.taken
                                ? 'bg-[#F6F6F6] text-[#023246] hover:bg-[#D4D4CE]'
                                : 'bg-[#287094]/10 text-[#287094] hover:bg-[#287094] hover:text-white'
                            }`}
                          >
                            {reminder.taken ? 'Undo' : 'Mark as Taken'}
                          </button>
                          <button
                            onClick={() => deleteReminder(reminder.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-200"
                            title="Delete reminder"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
