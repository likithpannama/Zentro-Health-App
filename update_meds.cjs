const fs = require('fs');
let code = fs.readFileSync('src/pages/MedicineReminders.tsx', 'utf-8');

const oldCheck = `    if (!medicineName || !time || !user) return;
    
    setSubmitting(true);
    try {
      const { data, error } = await supabase.from('reminders').insert({
        user_id: user.id,`;

const newCheck = `    if (!medicineName || !time) return;
    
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
        user_id: activeUserId,`;

code = code.replace(oldCheck, newCheck);
fs.writeFileSync('src/pages/MedicineReminders.tsx', code);
