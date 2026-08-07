import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

async function checkInsert() {
  const { data, error } = await supabase.from('reminders').insert({
    user_id: 'a8d5db28-2d88-466d-a602-0e86b039cb01', 
    medicine_name: 'test', 
    dosage: '1 pill', 
    reminder_time: '10:00',
    frequency: 'Daily',
    is_active: true
  }).select();
  
  console.log("Anon Insert error:", error);
}
checkInsert();
