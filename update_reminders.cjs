const fs = require('fs');
let code = fs.readFileSync('src/pages/MedicineReminders.tsx', 'utf8');

const regexFetch = /const fetchReminders = async \(\) => \{[\s\S]*?finally \{\s*setLoading\(false\);\s*\}\s*\};/m;
const fetchReminders = `const fetchReminders = async (userId: string) => {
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
  };`;

code = code.replace(regexFetch, fetchReminders);

const regexUseEffect = /useEffect\(\(\) => \{[\s\S]*?fetchReminders\(\);[\s\S]*?\}, \[user\]\);/m;
const useEffectStr = `useEffect(() => {
    if (user) {
      fetchReminders(user.id);
    } else {
      setReminders([]);
      setLoading(false);
    }
  }, [user]);`;

code = code.replace(regexUseEffect, useEffectStr);

const regexHandleAdd = /const handleAddReminder = async \(e: React\.FormEvent\) => \{[\s\S]*?alert\("Error inserting reminder: " \+ String\(error\)\);\s*\}\s*finally \{\s*setSubmitting\(false\);\s*\}\s*\};/m;
const handleAddStr = `const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!medicineName || !time || !user) return;
    
    setSubmitting(true);
    try {
      const { data, error } = await supabase.from('reminders').insert({
        user_id: user.id,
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
  };`;
code = code.replace(regexHandleAdd, handleAddStr);

const regexToggle = /const toggleTaken = async \(id: string, currentTaken: boolean\) => \{[\s\S]*?setReminders\(reminders.map\(r => r.id === id \? \{ \.\.\.r, taken: currentTaken \} : r\)\);\s*\}\s*\};/m;
const toggleStr = `const toggleTaken = async (id: string, currentTaken: boolean) => {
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
  };`;
code = code.replace(regexToggle, toggleStr);

const regexDelete = /const deleteReminder = async \(id: string\) => \{[\s\S]*?alert\("Failed to delete reminder: " \+ String\(error\)\);\s*\}\s*\};/m;
const deleteStr = `const deleteReminder = async (id: string) => {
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
  };`;
code = code.replace(regexDelete, deleteStr);

fs.writeFileSync('src/pages/MedicineReminders.tsx', code);
