const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// Add createClient import if not there
if (!code.includes("import { createClient } from '@supabase/supabase-js';")) {
  code = code.replace(
    'import { createSupabaseServerClient } from "./src/lib/supabase-server";',
    'import { createSupabaseServerClient } from "./src/lib/supabase-server";\nimport { createClient } from "@supabase/supabase-js";'
  );
}

// Replace the three reminder routes completely
const routesRegex = /app\.get\("\/api\/reminders", async \(req, res\) => \{[\s\S]*?\}\);\n\napp\.post\("\/api\/reminders", async \(req, res\) => \{[\s\S]*?\}\);\n\napp\.patch\("\/api\/reminders\/:id\/take", async \(req, res\) => \{[\s\S]*?\}\);/m;

const newRoutes = `app.get("/api/reminders", async (req, res) => {
  try {
    const supabase = createSupabaseServerClient(req, res);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const adminSupabase = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    const { data, error } = await adminSupabase
      .from("reminders")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/api/reminders", async (req, res) => {
  try {
    const { medicineName, dosage, time, frequency } = req.body;
    const supabase = createSupabaseServerClient(req, res);
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const adminSupabase = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    const { data, error } = await adminSupabase
      .from("reminders")
      .insert({
        user_id: user.id,
        medicine_name: medicineName,
        dosage: dosage,
        reminder_time: time,
        frequency: frequency || 'Daily',
        is_active: true,
      })
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.patch("/api/reminders/:id/take", async (req, res) => {
  try {
    const { id } = req.params;
    const { taken } = req.body;
    const supabase = createSupabaseServerClient(req, res);
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const adminSupabase = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    const { error } = await adminSupabase
      .from("reminders")
      .update({ is_active: !taken })
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});`;

code = code.replace(routesRegex, newRoutes);

fs.writeFileSync('server.ts', code);
