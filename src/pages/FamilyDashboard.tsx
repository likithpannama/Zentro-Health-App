import React, { useState, useEffect } from 'react';
import { Users, UserPlus, HeartPulse, Droplet, Trash2, ShieldAlert, Loader2, Plus } from 'lucide-react';
import { createSupabaseBrowserClient } from '../lib/supabase-browser';
import { useAuth } from '../contexts/AuthContext';

interface FamilyMember {
  id: string;
  name: string;
  relationship: string;
  age: number;
  blood_group: string;
  known_conditions: string;
  created_at: string;
}

const RELATIONSHIPS = ["Spouse", "Child", "Parent", "Sibling", "Other"];
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"];

export const FamilyDashboard = () => {
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [fullName, setFullName] = useState('');
  const [relationship, setRelationship] = useState(RELATIONSHIPS[0]);
  const [age, setAge] = useState('');
  const [bloodGroup, setBloodGroup] = useState(BLOOD_GROUPS[0]);
  const [knownConditions, setKnownConditions] = useState('');

  const supabase = createSupabaseBrowserClient();

  const fetchFamilyMembers = async (userId: string) => {
    const { data, error } = await supabase
      .from('family_members')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (!error && data) {
      setMembers(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      fetchFamilyMembers(user.id);
    } else {
      setMembers([]);
      setLoading(false);
    }
  }, [user]);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!fullName || !age) {
      setError('Please fill in all required fields.');
      return;
    }

    setIsSubmitting(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const { data: { user: authUser } } = await supabase.auth.getUser();
      const activeUserId = authUser?.id || session?.user?.id || user?.id;
      
      if (!activeUserId) {
        setError('Session expired. Please sign in again.');
        setIsSubmitting(false);
        return;
      }

      const { data, error: insertError } = await supabase.from('family_members').insert([
        {
          user_id: activeUserId,
          name: fullName,
          relationship: relationship,
          age: Number(age),
          blood_group: bloodGroup,
          known_conditions: knownConditions
        }
      ]).select();

      if (insertError) {
        setError(insertError.message);
      } else {
        setFullName('');
        setRelationship(RELATIONSHIPS[0]);
        setAge('');
        setBloodGroup(BLOOD_GROUPS[0]);
        setKnownConditions('');
        setIsModalOpen(false);
        if (data && data.length > 0) {
          setMembers(prev => [data[0], ...prev]);
        } else {
          await fetchFamilyMembers(activeUserId);
        }
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    }
    setIsSubmitting(false);
  };

  const handleDeleteMember = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this family member?')) return;
    
    const { error } = await supabase.from('family_members').delete().eq('id', id);
    if (!error && user) {
      await fetchFamilyMembers(user.id);
    } else {
      console.error('Error deleting member:', error);
      alert('Failed to remove family member.');
    }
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
        <Users className="w-16 h-16 text-[#287094] opacity-50" />
        <h2 className="text-2xl font-bold tracking-tight">Family Profile</h2>
        <p className="text-slate-600 dark:text-slate-600">Please sign in to manage your family's health profiles.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-[#287094]" /> Family Profile
          </h2>
          <p className="text-slate-600 dark:text-slate-600 mt-1">
            Manage health information for your dependents and loved ones.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-[#287094] hover:bg-[#023246] text-white rounded-xl font-medium transition-all duration-300 hover:scale-[1.02] shadow-lg"
        >
          <UserPlus className="w-5 h-5" />
          Add Member
        </button>
      </div>

      {members.length === 0 ? (
        <div className="bg-white dark:bg-white rounded-2xl border border-[#D4D4CE] dark:border-[#D4D4CE] p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
          <Users className="w-16 h-16 text-[#023246] dark:text-[#023246] mb-4" />
          <h3 className="text-xl font-bold text-[#023246] dark:text-[#023246] mb-2">No Family Members Added</h3>
          <p className="text-slate-600 mb-6">Keep track of your family's basic medical info in one place.</p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-6 py-2.5 bg-[#F6F6F6] hover:bg-[#F6F6F6] dark:bg-white dark:hover:bg-[#F6F6F6] text-[#023246] dark:text-[#023246] rounded-xl font-medium transition-all duration-300 hover:scale-[1.02]"
          >
            <Plus className="w-5 h-5" /> Add Your First Member
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {members.map(member => (
            <div key={member.id} className="bg-white dark:bg-white rounded-2xl border border-[#D4D4CE] dark:border-[#D4D4CE] p-6 shadow-lg hover:border-[#287094]/50 transition-all duration-300 hover:scale-[1.02] flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-xl text-[#023246] dark:text-[#023246]">{member.name}</h3>
                  <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[#F6F6F6] dark:bg-[#F6F6F6] text-slate-600 dark:text-[#023246] text-xs font-medium border border-[#D4D4CE] dark:border-zinc-700">
                    {member.relationship}
                  </span>
                </div>
                <button
                  onClick={() => handleDeleteMember(member.id)}
                  className="p-2 text-slate-600 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all duration-300 hover:scale-[1.02]"
                  title="Remove Member"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 flex-1">
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-600">
                    <div className="p-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-500">
                      <Droplet className="w-4 h-4 fill-current" />
                    </div>
                    <span className="font-medium">{member.blood_group}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-600">
                    <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-500">
                      <HeartPulse className="w-4 h-4" />
                    </div>
                    <span className="font-medium">{member.age} yrs</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-100 dark:border-[#D4D4CE]/50">
                  <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                    <ShieldAlert className="w-3.5 h-3.5" /> Known Conditions
                  </h4>
                  {member.known_conditions ? (
                    <p className="text-sm text-[#023246] dark:text-[#023246]">
                      {member.known_conditions}
                    </p>
                  ) : (
                    <p className="text-sm text-slate-600 italic">None reported</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Member Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#F6F6F6]/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-white rounded-2xl max-w-md w-full shadow-xl border border-[#D4D4CE] dark:border-[#D4D4CE] overflow-hidden">
            <div className="p-6 border-b border-[#D4D4CE] dark:border-[#D4D4CE] flex justify-between items-center">
              <h3 className="text-xl font-bold">Add Family Member</h3>
            </div>
            
            <form onSubmit={handleAddMember} className="p-6 space-y-4">
              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/10 dark:text-red-400 rounded-lg border border-red-200 dark:border-red-900/50">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-[#023246] dark:text-[#023246] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-2 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg bg-transparent focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. Jane Doe"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#023246] dark:text-[#023246] mb-1">Relationship</label>
                  <select
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    className="w-full px-4 py-2 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg bg-transparent focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    {RELATIONSHIPS.map(rel => (
                      <option key={rel} value={rel}>{rel}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#023246] dark:text-[#023246] mb-1">Age</label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="150"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full px-4 py-2 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg bg-transparent focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="e.g. 35"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#023246] dark:text-[#023246] mb-1">Blood Group</label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full px-4 py-2 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg bg-transparent focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  {BLOOD_GROUPS.map(bg => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#023246] dark:text-[#023246] mb-1">
                  Known Conditions / Allergies <span className="text-slate-600 font-normal">(Optional)</span>
                </label>
                <textarea
                  value={knownConditions}
                  onChange={(e) => setKnownConditions(e.target.value)}
                  className="w-full px-4 py-2 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg bg-transparent focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                  rows={3}
                  placeholder="e.g. Peanut allergy, Type 2 Diabetes"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[#D4D4CE] dark:border-zinc-700 hover:bg-[#F6F6F6] dark:hover:bg-[#F6F6F6] font-medium transition-all duration-300 hover:scale-[1.02]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 rounded-xl bg-[#287094] hover:bg-[#023246] text-white font-medium transition-all duration-300 hover:scale-[1.02] flex justify-center items-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
