const fs = require('fs');
let code = fs.readFileSync('src/pages/FamilyDashboard.tsx', 'utf-8');

const oldCheck = `      const { data: { session } } = await supabase.auth.getSession();
      const { data: { user } } = await supabase.auth.getUser();
      const activeUserId = user?.id || session?.user?.id;`;

const newCheck = `      const { data: { session } } = await supabase.auth.getSession();
      const { data: { user: authUser } } = await supabase.auth.getUser();
      const activeUserId = authUser?.id || session?.user?.id || user?.id;`;

code = code.replace(oldCheck, newCheck);
fs.writeFileSync('src/pages/FamilyDashboard.tsx', code);
