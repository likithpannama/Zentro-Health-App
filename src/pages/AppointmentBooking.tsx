import React, { useState, useEffect } from 'react';
import { Calendar, UserCheck, CreditCard, Clock, MapPin, Star, Plus, Loader2, CheckCircle2 } from 'lucide-react';
import { createSupabaseBrowserClient } from '../lib/supabase-browser';
import { useAuth } from '../contexts/AuthContext';

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
  fee: number;
  rating: number;
  lat: number;
  lng: number;
  distance?: number;
}

interface Appointment {
  id: string;
  doctor_name: string;
  hospital_name: string;
  appointment_date: string;
  appointment_time: string;
  visit_type: string;
  payment_method: string;
  status: string;
}

const MOCK_DOCTORS: Doctor[] = [
  { id: 'd1', name: 'Dr. Sarah Jenkins', specialty: 'Cardiologist', hospital: 'City General Hospital', fee: 1200, rating: 4.9, lat: 40.7128, lng: -74.0060 },
  { id: 'd2', name: 'Dr. Ramesh Kumar', specialty: 'General Physician', hospital: 'Apollo Clinic', fee: 600, rating: 4.7, lat: 34.0522, lng: -118.2437 },
  { id: 'd3', name: 'Dr. Emily Chen', specialty: 'Dermatologist', hospital: 'Skin Care Center', fee: 800, rating: 4.8, lat: 51.5074, lng: -0.1278 },
  { id: 'd4', name: 'Dr. Michael Brown', specialty: 'Orthopedic', hospital: 'Bone & Joint Hospital', fee: 1500, rating: 4.6, lat: 28.6139, lng: 77.2090 },
];

const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;  
  const dLon = (lon2 - lon1) * Math.PI / 180; 
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2)
    ; 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  const d = R * c; 
  return d;
};

export const AppointmentBooking = () => {
  const [activeTab, setActiveTab] = useState<'book' | 'my-appointments'>('book');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Booking Modal State
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [visitType, setVisitType] = useState('First Consultation');
  const [paymentMethod, setPaymentMethod] = useState('Pay Online (UPI / Card)');
  const [bookingLoading, setBookingLoading] = useState(false);

  const supabase = createSupabaseBrowserClient();

  const [sortedDoctors, setSortedDoctors] = useState<Doctor[]>(MOCK_DOCTORS);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setUserLocation({ lat, lng });
          
          const doctorsWithDistance = MOCK_DOCTORS.map(doc => ({
            ...doc,
            distance: calculateDistance(lat, lng, doc.lat, doc.lng)
          })).sort((a, b) => (a.distance || 0) - (b.distance || 0));
          
          setSortedDoctors(doctorsWithDistance);
        },
        (error) => {
          console.warn("Geolocation failed", error);
        }
      );
    }
  }, []);

  const fetchAppointments = async (userId: string) => {
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('user_id', userId)
      .order('appointment_date', { ascending: true });

    if (!error && data) {
      setAppointments(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      fetchAppointments(user.id);
    } else {
      setAppointments([]);
      setLoading(false);
    }
  }, [user]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctor) return;

    setBookingLoading(true);

    const { data: { session } } = await supabase.auth.getSession();
    const { data: { user: supabaseUser } } = await supabase.auth.getUser();
    const activeUserId = supabaseUser?.id || session?.user?.id || user?.id;

    if (!activeUserId) {
      alert("Please sign in to book an appointment.");
      setBookingLoading(false);
      return;
    }

    const { error } = await supabase.from('appointments').insert({
      user_id: activeUserId,
      doctor_name: selectedDoctor.name,
      hospital_name: selectedDoctor.hospital,
      appointment_date: date,
      appointment_time: time,
      visit_type: visitType,
      payment_method: paymentMethod,
      status: 'Confirmed',
    });

    if (!error) {
      setSelectedDoctor(null);
      setDate('');
      setTime('');
      setVisitType('First Consultation');
      setPaymentMethod('Pay Online (UPI / Card)');
      await fetchAppointments(activeUserId);
      setActiveTab('my-appointments');
    } else {
      console.error('Error booking appointment:', error);
      alert('Failed to book appointment. Please try again.');
    }
    setBookingLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[#287094]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto flex flex-col items-center justify-center h-[50vh] space-y-4 animate-in fade-in duration-500">
        <Calendar className="w-16 h-16 text-[#287094] opacity-50" />
        <h2 className="text-2xl font-bold tracking-tight">Appointments</h2>
        <p className="text-slate-600 dark:text-slate-600">Please sign in to book and manage appointments.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Appointment Booking</h2>
        <p className="text-slate-600 dark:text-slate-600 mt-1">
          Find and book appointments with top doctors.
        </p>
      </div>

      <div className="flex bg-[#F6F6F6] dark:bg-white p-1 rounded-xl w-full max-w-md">
        <button
          onClick={() => setActiveTab('book')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'book'
              ? 'bg-white dark:bg-[#F6F6F6] text-[#023246] dark:text-[#023246] shadow-lg'
              : 'text-slate-600 hover:text-[#023246] dark:hover:text-[#023246]'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          Book Appointment
        </button>
        <button
          onClick={() => setActiveTab('my-appointments')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'my-appointments'
              ? 'bg-white dark:bg-[#F6F6F6] text-[#023246] dark:text-[#023246] shadow-lg'
              : 'text-slate-600 hover:text-[#023246] dark:hover:text-[#023246]'
          }`}
        >
          <Calendar className="w-4 h-4" />
          My Appointments
        </button>
      </div>

      {activeTab === 'book' && (
        <div className="space-y-6">
          {userLocation && (
            <div className="bg-blue-50 dark:bg-blue-900/20 text-[#287094] px-4 py-3 rounded-lg flex items-center gap-2 text-sm font-medium border border-blue-100 dark:border-blue-800">
              <MapPin className="w-4 h-4" />
              Showing doctors sorted by proximity to your current location
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedDoctors.map((doctor) => (
              <div key={doctor.id} className="bg-white dark:bg-white rounded-2xl border border-[#D4D4CE] dark:border-[#D4D4CE] p-5 shadow-lg hover:border-[#287094]/50 transition-all duration-300 hover:scale-[1.02]">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-[#023246] dark:text-[#023246]">{doctor.name}</h3>
                    <p className="text-[#287094] dark:text-[#287094] text-sm font-medium">{doctor.specialty}</p>
                  </div>
                  <div className="flex items-center gap-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-500 px-2 py-1 rounded-lg text-sm font-bold">
                    <Star className="w-3.5 h-3.5 fill-current" /> {doctor.rating}
                  </div>
                </div>
                
                <div className="space-y-2 mb-6">
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-600">
                    <MapPin className="w-4 h-4 shrink-0" /> 
                    <span className="truncate">{doctor.hospital}</span>
                    {doctor.distance !== undefined && (
                      <span className="text-xs font-semibold bg-[#F6F6F6] px-2 py-0.5 rounded-full ml-auto text-[#023246] whitespace-nowrap">
                        {doctor.distance.toFixed(1)} km
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-600">
                    <CreditCard className="w-4 h-4" /> ₹{doctor.fee} Consultation Fee
                  </div>
                </div>

              <button
                onClick={() => setSelectedDoctor(doctor)}
                className="w-full py-2.5 bg-[#F6F6F6] hover:bg-[#F6F6F6] dark:bg-white dark:hover:bg-[#F6F6F6] text-[#023246] dark:text-[#023246] rounded-xl font-medium transition-all duration-300 hover:scale-[1.02]"
              >
                Book Visit
              </button>
            </div>
          ))}
        </div>
        </div>
      )}

      {activeTab === 'my-appointments' && (
        <div className="bg-white dark:bg-white rounded-2xl border border-[#D4D4CE] dark:border-[#D4D4CE] shadow-lg overflow-hidden">
          {appointments.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center text-slate-600">
              <Calendar className="w-12 h-12 mb-4 opacity-20" />
              <p>No appointments booked yet.</p>
              <button 
                onClick={() => setActiveTab('book')}
                className="mt-4 text-[#287094] font-medium hover:underline"
              >
                Find a Doctor
              </button>
            </div>
          ) : (
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {appointments.map((apt) => (
                <div key={apt.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-lg text-[#023246] dark:text-[#023246]">{apt.doctor_name}</h3>
                    <p className="text-slate-600 text-sm flex items-center gap-2 mt-1">
                      <MapPin className="w-4 h-4" /> {apt.hospital_name}
                    </p>
                    <div className="flex items-center gap-3 mt-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        apt.visit_type.includes('Follow-up') 
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                          : 'bg-[#287094] text-[#287094] dark:bg-[#287094]/30 dark:text-[#287094]'
                      }`}>
                        {apt.visit_type}
                      </span>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        apt.payment_method.includes('Online')
                          ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                          : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                      }`}>
                        {apt.payment_method.includes('Online') ? 'Paid Online' : 'Pay at Hospital'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 bg-[#F6F6F6] dark:bg-white/50 p-4 rounded-xl">
                    <div className="text-center">
                      <p className="text-xs text-slate-600 font-medium mb-1 uppercase tracking-wider">Date</p>
                      <p className="font-bold text-[#023246] dark:text-[#023246]">{new Date(apt.appointment_date).toLocaleDateString()}</p>
                    </div>
                    <div className="w-px h-8 bg-[#F6F6F6] dark:bg-[#F6F6F6]"></div>
                    <div className="text-center">
                      <p className="text-xs text-slate-600 font-medium mb-1 uppercase tracking-wider">Time</p>
                      <p className="font-bold text-[#023246] dark:text-[#023246]">{apt.appointment_time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Booking Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#F6F6F6]/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-white rounded-2xl max-w-md w-full shadow-xl border border-[#D4D4CE] dark:border-[#D4D4CE] overflow-hidden">
            <div className="p-6 border-b border-[#D4D4CE] dark:border-[#D4D4CE]">
              <h3 className="text-xl font-bold">Book Appointment</h3>
              <p className="text-slate-600 mt-1">with {selectedDoctor.name}</p>
            </div>
            
            <form onSubmit={handleBook} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#023246] dark:text-[#023246] mb-1">Visit Purpose</label>
                <select
                  value={visitType}
                  onChange={(e) => setVisitType(e.target.value)}
                  className="w-full px-4 py-2 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg bg-transparent focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="First Consultation">First Consultation</option>
                  <option value="Follow-up (Post-Treatment)">Follow-up (Post-Treatment)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#023246] dark:text-[#023246] mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg bg-transparent focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#023246] dark:text-[#023246] mb-1">Time</label>
                  <input
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-4 py-2 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg bg-transparent focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#023246] dark:text-[#023246] mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-4 py-2 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg bg-transparent focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="Pay Online (UPI / Card)">Pay Online (UPI / Card)</option>
                  <option value="Pay Offline at Hospital / Counter">Pay Offline at Hospital / Counter</option>
                </select>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedDoctor(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[#D4D4CE] dark:border-zinc-700 hover:bg-[#F6F6F6] dark:hover:bg-[#F6F6F6] font-medium transition-all duration-300 hover:scale-[1.02]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="flex-1 py-2.5 rounded-xl bg-[#287094] hover:bg-[#023246] text-white font-medium transition-all duration-300 hover:scale-[1.02] flex justify-center items-center gap-2"
                >
                  {bookingLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
