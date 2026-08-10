const fs = require('fs');
let code = fs.readFileSync('src/pages/AppointmentBooking.tsx', 'utf-8');

const oldMockDoctorsStart = code.indexOf("const MOCK_DOCTORS: Doctor[] = [");
const oldMockDoctorsEnd = code.indexOf("];\n\nexport const AppointmentBooking = () => {");
const oldMockDoctorsStr = code.slice(oldMockDoctorsStart, oldMockDoctorsEnd + 2);

const newMockDoctorsStr = `const MOCK_DOCTORS: Doctor[] = [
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
    reviewSnippet: "Best joint replacement surgeon in the city."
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
    reviewSnippet: "Top tier cardiologist with decades of experience."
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
];`;
code = code.replace(oldMockDoctorsStr, newMockDoctorsStr);

const oldStates = `  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [minimumRating, setMinimumRating] = useState('All');

  const filteredDoctors = React.useMemo(() => {
    return MOCK_DOCTORS.filter(doc => {
      const matchSpecialty = selectedSpecialty === 'All' || doc.specialty === selectedSpecialty;
      const matchRating = minimumRating === 'All' || doc.rating >= parseFloat(minimumRating);
      return matchSpecialty && matchRating;
    });
  }, [selectedSpecialty, minimumRating]);`;

const newStates = `  const [currentCity, setCurrentCity] = useState('Vijayawada');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [minimumRating, setMinimumRating] = useState('All');

  const filteredDoctors = React.useMemo(() => {
    return MOCK_DOCTORS.filter(doc => {
      const matchCity = doc.location === currentCity;
      const matchSpecialty = selectedSpecialty === 'All' || doc.specialty === selectedSpecialty;
      const matchRating = minimumRating === 'All' || doc.rating >= parseFloat(minimumRating);
      return matchCity && matchSpecialty && matchRating;
    });
  }, [currentCity, selectedSpecialty, minimumRating]);`;

code = code.replace(oldStates, newStates);

const oldLocationBadgeStart = '<div className="bg-[#E6F3F7] dark:bg-[#023246]/10';
const oldLocationBadgeEnd = '          <div className="flex flex-col sm:flex-row gap-4 mb-2">';
const oldLocationBadgeStr = code.slice(code.indexOf(oldLocationBadgeStart), code.indexOf(oldLocationBadgeEnd));

const newFilterBar = `<div className="flex flex-col sm:flex-row gap-4 mb-6">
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
          </div>`;

// Wait, the original has:
// <div className="space-y-6">
//   <div className="bg-[#E6F3F7]...
//   ...
//   <div className="flex flex-col sm:flex-row gap-4 mb-2">
//     <div className="flex-1"> ... specialty ... </div>
//     <div className="flex-1"> ... rating ... </div>
//   </div>
// We can replace the whole block starting from `<div className="bg-[#E6F3F7]...` down to the end of `</div>` (the one closing the gap-4 flex-row).

const oldFilterBlockStart = code.indexOf('<div className="bg-[#E6F3F7]');
const oldFilterBlockEnd = code.indexOf('<div className="grid grid-cols-1');
const oldFilterBlock = code.slice(oldFilterBlockStart, oldFilterBlockEnd);

code = code.replace(oldFilterBlock, newFilterBar + '\n\n          ');

fs.writeFileSync('src/pages/AppointmentBooking.tsx', code);
