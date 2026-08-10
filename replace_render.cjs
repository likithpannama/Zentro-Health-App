const fs = require('fs');
let code = fs.readFileSync('src/pages/AppointmentBooking.tsx', 'utf-8');

// Replace handleBook `doctor_name: selectedDoctor.name` -> `doctor_name: selectedDoctor.fullName`
code = code.replace("doctor_name: selectedDoctor.name,", "doctor_name: selectedDoctor.fullName,");

// Replace the UI inside `activeTab === 'book'`
const renderStart = "{activeTab === 'book' && (";
const renderEndIndex = code.indexOf("{activeTab === 'my-appointments' && (");
if (renderEndIndex === -1) {
  console.log("Could not find my-appointments tab");
  process.exit(1);
}

const originalBookTab = code.slice(code.indexOf(renderStart), renderEndIndex);

const newBookTab = `{activeTab === 'book' && (
        <div className="space-y-6">
          <div className="bg-[#E6F3F7] dark:bg-[#023246]/10 text-[#287094] px-4 py-3 rounded-lg flex items-center gap-2 text-sm font-semibold border border-[#287094]/20 shadow-sm">
            <MapPin className="w-5 h-5 shrink-0" />
            <span>Current Location: Vijayawada</span>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 mb-2">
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

                <button
                  onClick={() => setSelectedDoctor(doctor)}
                  className="w-full py-2.5 bg-[#287094] hover:bg-[#023246] text-white rounded-xl font-semibold transition-all duration-300 shadow-md flex items-center justify-center gap-2 mt-auto"
                >
                  <Calendar className="w-4 h-4" /> Book Visit
                </button>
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

      `;

code = code.replace(originalBookTab, newBookTab);

fs.writeFileSync('src/pages/AppointmentBooking.tsx', code);
