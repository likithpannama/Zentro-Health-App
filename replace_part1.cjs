const fs = require('fs');
let code = fs.readFileSync('src/pages/AppointmentBooking.tsx', 'utf-8');

const newDoctorInterface = `interface Doctor {
  id: number;
  fullName: string;
  specialty: string;
  location: string;
  hospital: string;
  rating: number;
  fee: string;
  availableTimes: string;
  reviewSnippet: string;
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
    reviewSnippet: "Exceptional heart specialist. Explained the procedure very clearly and provided great preventative care advice."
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
    reviewSnippet: "Best joint replacement surgeon in the city. Very quick recovery for my knee issues."
  },
  {
    id: 3,
    fullName: "Dr. Movva Srinivas",
    specialty: "Cardiologist",
    location: "Hyderabad",
    hospital: "Apollo Hospitals, Jubilee Hills",
    rating: 4.7,
    fee: "₹1500",
    availableTimes: "11:00 AM - 4:00 PM",
    reviewSnippet: "26+ years of experience really shows. Highly recommended for complex cardiac issues and clear communication."
  },
  {
    id: 4,
    fullName: "Dr. Pereddy",
    specialty: "Orthopedic Surgeon",
    location: "Hyderabad",
    hospital: "Yashoda Hospitals",
    rating: 4.9,
    fee: "₹1200",
    availableTimes: "4:00 PM - 8:00 PM",
    reviewSnippet: "Expert in sports injuries and joint replacements. Very compassionate care and modern treatment approach."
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

  const supabase = createSupabaseBrowserClient();

  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [minimumRating, setMinimumRating] = useState('All');

  const filteredDoctors = React.useMemo(() => {
    return MOCK_DOCTORS.filter(doc => {
      const matchSpecialty = selectedSpecialty === 'All' || doc.specialty === selectedSpecialty;
      const matchRating = minimumRating === 'All' || doc.rating >= parseFloat(minimumRating);
      return matchSpecialty && matchRating;
    });
  }, [selectedSpecialty, minimumRating]);`;

// Regex replacement
code = code.replace(/interface Doctor {[\s\S]*?}, \[\]\);/m, newDoctorInterface);

fs.writeFileSync('src/pages/AppointmentBooking.tsx', code);
