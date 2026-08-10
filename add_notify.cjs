const fs = require('fs');
let code = fs.readFileSync('src/pages/AppointmentBooking.tsx', 'utf-8');

// Add Bell to lucide imports
code = code.replace(
  "import { Calendar, UserCheck, CreditCard, Clock, MapPin, Star, Plus, Loader2, CheckCircle2 } from 'lucide-react';",
  "import { Calendar, UserCheck, CreditCard, Clock, MapPin, Star, Plus, Loader2, CheckCircle2, Bell } from 'lucide-react';"
);

// Add states
const stateInsert = `  const [notifiedDoctors, setNotifiedDoctors] = useState<Set<number>>(new Set());
  const [notifyingLoading, setNotifyingLoading] = useState<number | null>(null);`;
code = code.replace('const [bookingLoading, setBookingLoading] = useState(false);', 'const [bookingLoading, setBookingLoading] = useState(false);\n' + stateInsert);

// Add handleNotifyToggle before handleBook
const handleNotifyToggleStr = `
  const handleNotifyToggle = async (doctor: Doctor) => {
    const { data: { session } } = await supabase.auth.getSession();
    const { data: { user: supabaseUser } } = await supabase.auth.getUser();
    const activeUserId = supabaseUser?.id || session?.user?.id || user?.id;

    if (!activeUserId) {
      alert("Please sign in to enable notifications.");
      return;
    }

    setNotifyingLoading(doctor.id);
    
    if (notifiedDoctors.has(doctor.id)) {
      setNotifiedDoctors(prev => {
        const newSet = new Set(prev);
        newSet.delete(doctor.id);
        return newSet;
      });
    } else {
      const { error } = await supabase.from('availability_notifications').insert({
        user_id: activeUserId,
        doctor_id: doctor.id,
        doctor_name: doctor.fullName,
        status: 'pending'
      });
      
      if (!error || error.code === '42P01') { 
        setNotifiedDoctors(prev => {
          const newSet = new Set(prev);
          newSet.add(doctor.id);
          return newSet;
        });
      } else {
        console.error('Error enabling notification:', error);
        alert('Failed to enable notification. Please try again.');
      }
    }
    setNotifyingLoading(null);
  };
`;
code = code.replace('  const handleBook = async (e: React.FormEvent) => {', handleNotifyToggleStr + '\n  const handleBook = async (e: React.FormEvent) => {');

// Render replacement
const oldButton = `<button
                  onClick={() => setSelectedDoctor(doctor)}
                  className="w-full py-2.5 bg-[#287094] hover:bg-[#023246] text-white rounded-xl font-semibold transition-all duration-300 shadow-md flex items-center justify-center gap-2 mt-auto"
                >
                  <Calendar className="w-4 h-4" /> Book Visit
                </button>`;

const newButtons = `{doctor.isBooked ? (
                  <button
                    onClick={() => handleNotifyToggle(doctor)}
                    disabled={notifyingLoading === doctor.id}
                    className={\`w-full py-2.5 rounded-xl font-semibold transition-all duration-300 shadow-md flex items-center justify-center gap-2 mt-auto \${
                      notifiedDoctors.has(doctor.id) 
                        ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 border border-amber-200' 
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                    }\`}
                  >
                    {notifyingLoading === doctor.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Bell className={\`w-4 h-4 \${notifiedDoctors.has(doctor.id) ? 'fill-current' : ''}\`} />
                    )}
                    {notifiedDoctors.has(doctor.id) ? 'Notification Enabled' : 'Notify me when available'}
                  </button>
                ) : (
                  <button
                    onClick={() => setSelectedDoctor(doctor)}
                    className="w-full py-2.5 bg-[#287094] hover:bg-[#023246] text-white rounded-xl font-semibold transition-all duration-300 shadow-md flex items-center justify-center gap-2 mt-auto"
                  >
                    <Calendar className="w-4 h-4" /> Book Visit
                  </button>
                )}`;

code = code.replace(oldButton, newButtons);

fs.writeFileSync('src/pages/AppointmentBooking.tsx', code);
