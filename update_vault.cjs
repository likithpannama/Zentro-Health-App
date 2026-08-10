const fs = require('fs');
let code = fs.readFileSync('src/pages/Vault.tsx', 'utf-8');

const oldCheck = `      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        alert("Session expired. Please sign in again.");
        setIsUploading(false);
        return;
      }`;

const newCheck = `      const { data: { session } } = await supabase.auth.getSession();
      const { data: { user: authUser } } = await supabase.auth.getUser();
      const activeUserId = authUser?.id || session?.user?.id || user?.id;

      if (!activeUserId) {
        alert("Session expired. Please sign in again.");
        setIsUploading(false);
        return;
      }`;

code = code.replace(oldCheck, newCheck);

// Also need to replace session.user.id with activeUserId
code = code.replace(/session\.user\.id/g, 'activeUserId');
// Note: wait, session.user.id might throw if session or session.user is null, but activeUserId will be safe.

fs.writeFileSync('src/pages/Vault.tsx', code);
