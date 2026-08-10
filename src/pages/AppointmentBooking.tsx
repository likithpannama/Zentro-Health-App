import React, { useState, useEffect } from 'react';
import { Calendar, UserCheck, CreditCard, Clock, MapPin, Star, Plus, Loader2, CheckCircle2, Bell } from 'lucide-react';
import { createSupabaseBrowserClient } from '../lib/supabase-browser';
import { useAuth } from '../contexts/AuthContext';

interface Doctor {
  id: number;
  fullName: string;
  specialty: string;
  location: string;
  hospital: string;
  rating: number;
  fee: string;
  availableTimes: string;
  reviewSnippet: string;
  isBooked?: boolean;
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
  {
    id: 1,
    fullName: "Dr. Anil Kumar Naralasetty",
    specialty: "Cardiologist",
    location: "Vijayawada",
    hospital: "Sentini City Hospital",
    rating: 4.9,
    fee: "₹1000",
    availableTimes: "10:00 AM - 2:00 PM",
    reviewSnippet: "Exceptional heart specialist. Explained the procedure very clearly."
  },
  {
    id: 2,
    fullName: "Dr. B.V. Gurunadh Sarma",
    specialty: "Orthopedic Surgeon",
    location: "Vijayawada",
    hospital: "Sentini Hospitals",
    rating: 4.8,
    fee: "₹800",
    availableTimes: "9:00 AM - 1:00 PM",
    reviewSnippet: "Best joint replacement surgeon in the city.",
    isBooked: true
  },
  {
    id: 3,
    fullName: "Dr. P. Ramesh Kumar",
    specialty: "Pediatrician",
    location: "Vijayawada",
    hospital: "Rainbow Children's Hospital",
    rating: 4.9,
    fee: "₹700",
    availableTimes: "11:00 AM - 4:00 PM",
    reviewSnippet: "Amazing with kids, highly recommend for intensive care."
  },
  {
    id: 4,
    fullName: "Dr. Sri Nayana Kolli",
    specialty: "Gynecologist",
    location: "Vijayawada",
    hospital: "Aster Ramesh Hospitals",
    rating: 4.7,
    fee: "₹900",
    availableTimes: "5:00 PM - 8:00 PM",
    reviewSnippet: "Very compassionate and highly experienced in women's health."
  },
  {
    id: 5,
    fullName: "Dr. Manoj Kumar Agarwala",
    specialty: "Cardiologist",
    location: "Hyderabad",
    hospital: "Apollo Hospitals, Jubilee Hills",
    rating: 4.8,
    fee: "₹1500",
    availableTimes: "11:00 AM - 4:00 PM",
    reviewSnippet: "Top tier cardiologist with decades of experience.",
    isBooked: true
  },
  {
    id: 6,
    fullName: "Dr. Sunil Dachepalli",
    specialty: "Orthopedic Surgeon",
    location: "Hyderabad",
    hospital: "Yashoda Hospitals, Hitech City",
    rating: 4.9,
    fee: "₹1200",
    availableTimes: "4:00 PM - 8:00 PM",
    reviewSnippet: "Expert in sports injuries and joint replacements."
  },
  {
    id: 7,
    fullName: "Dr. G.V. Subbaiah Choudhary",
    specialty: "Neurologist",
    location: "Hyderabad",
    hospital: "Yashoda Hospitals",
    rating: 4.8,
    fee: "₹1000",
    availableTimes: "10:00 AM - 2:00 PM",
    reviewSnippet: "Excellent diagnosis and patient care."
  },
  {
    id: 8,
    fullName: "Dr. Vimee Bindra Basu",
    specialty: "Gynecologist",
    location: "Hyderabad",
    hospital: "Apollo Hospitals",
    rating: 4.7,
    fee: "₹2000",
    availableTimes: "1:00 PM - 5:00 PM",
    reviewSnippet: "Best minimally invasive surgeon in the area."
  }
];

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
  const [notifiedDoctors, setNotifiedDoctors] = useState<Set<number>>(new Set());
  const [notifyingLoading, setNotifyingLoading] = useState<number | null>(null);

  const supabase = createSupabaseBrowserClient();

  const [currentCity, setCurrentCity] = useState('Vijayawada');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [minimumRating, setMinimumRating] = useState('All');

  const filteredDoctors = React.useMemo(() => {
    return MOCK_DOCTORS.filter(doc => {
      const matchCity = doc.location === currentCity;
      const matchSpecialty = selectedSpecialty === 'All' || doc.specialty === selectedSpecialty;
      const matchRating = minimumRating === 'All' || doc.rating >= parseFloat(minimumRating);
      return matchCity && matchSpecialty && matchRating;
    });
  }, [currentCity, selectedSpecialty, minimumRating]);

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
      doctor_name: selectedDoctor.fullName,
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
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Location</label>
              <select
                value={currentCity}
                onChange={(e) => setCurrentCity(e.target.value)}
                className="w-full text-sm border border-[#D4D4CE] dark:border-zinc-700 rounded-lg px-3 py-2.5 bg-white dark:bg-white focus:ring-2 focus:ring-[#287094] outline-none font-medium"
              >
                <option value="Vijayawada">Vijayawada</option>
                <option value="Hyderabad">Hyderabad</option>
              </select>
            </div>
            
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Specialty</label>
              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="w-full text-sm border border-[#D4D4CE] dark:border-zinc-700 rounded-lg px-3 py-2.5 bg-white dark:bg-white focus:ring-2 focus:ring-[#287094] outline-none"
              >
                <option value="All">All Specialties</option>
                <option value="Cardiologist">Cardiologist</option>
                <option value="Orthopedic Surgeon">Orthopedic Surgeon</option>
                <option value="Pediatrician">Pediatrician</option>
                <option value="Gynecologist">Gynecologist</option>
                <option value="Neurologist">Neurologist</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Minimum Rating</label>
              <select
                value={minimumRating}
                onChange={(e) => setMinimumRating(e.target.value)}
                className="w-full text-sm border border-[#D4D4CE] dark:border-zinc-700 rounded-lg px-3 py-2.5 bg-white dark:bg-white focus:ring-2 focus:ring-[#287094] outline-none"
              >
                <option value="All">All Ratings</option>
                <option value="4.5">4.5+ Rating</option>
                <option value="4.8">4.8+ Rating</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            {filteredDoctors.map((doctor) => (
              <div key={doctor.id} className="bg-white dark:bg-white rounded-2xl border border-[#D4D4CE] dark:border-[#D4D4CE] p-5 shadow-lg hover:border-[#287094]/50 transition-all duration-300 hover:scale-[1.02] flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-lg text-[#023246] dark:text-[#023246]">{doctor.fullName}</h3>
                      <p className="text-[#287094] dark:text-[#287094] text-sm font-medium">{doctor.specialty}</p>
                    </div>
                    <div className="flex items-center gap-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-500 px-2.5 py-1 rounded-lg text-sm font-bold shadow-sm">
                      <Star className="w-4 h-4 fill-current" /> {doctor.rating}
                    </div>
                  </div>
                  
                  <div className="space-y-2 mt-4 mb-4 text-sm text-slate-600 dark:text-slate-600 font-medium">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 shrink-0 text-slate-400" /> 
                      <span className="truncate">{doctor.hospital}, {doctor.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 shrink-0 text-slate-400" /> 
                      <span>{doctor.availableTimes}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 shrink-0 text-slate-400" /> {doctor.fee} Consultation Fee
                    </div>
                  </div>

                  <div className="bg-[#F6F6F6] dark:bg-slate-50 p-3 rounded-lg text-xs italic text-slate-600 border border-slate-100 mb-6">
                    "{doctor.reviewSnippet}"
                  </div>
                </div>

                {doctor.isBooked ? (
                  <button
                    onClick={() => handleNotifyToggle(doctor)}
                    disabled={notifyingLoading === doctor.id}
                    className={`w-full py-2.5 rounded-xl font-semibold transition-all duration-300 shadow-md flex items-center justify-center gap-2 mt-auto ${
                      notifiedDoctors.has(doctor.id) 
                        ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 border border-amber-200' 
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                    }`}
                  >
                    {notifyingLoading === doctor.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Bell className={`w-4 h-4 ${notifiedDoctors.has(doctor.id) ? 'fill-current' : ''}`} />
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
                )}
              </div>
            ))}
          </div>
          {filteredDoctors.length === 0 && (
            <div className="text-center py-12 text-slate-500 font-medium">
              No doctors found matching your criteria.
            </div>
          )}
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
              <p className="text-slate-600 mt-1">with {selectedDoctor.fullName}</p>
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
