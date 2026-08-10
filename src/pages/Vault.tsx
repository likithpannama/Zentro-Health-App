import React, { useState, useEffect, useRef } from 'react';
import { UploadCloud, FolderLock, FileText, Download, Trash2, ShieldCheck, Loader2 } from 'lucide-react';
import { createSupabaseBrowserClient } from '../lib/supabase-browser';
import { useAuth } from '../contexts/AuthContext';

interface MedicalRecord {
  id: string;
  file_name: string;
  file_path: string;
  file_type: string;
  category: string;
  created_at: string;
}

const CATEGORIES = ["Prescription", "Lab Report", "Scan/X-Ray", "Vaccination", "Discharge Summary", "Other"];

export const Vault = () => {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Upload State
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const supabase = createSupabaseBrowserClient();

  const fetchRecords = async (userId: string) => {
    const { data, error } = await supabase
      .from('vault_records')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setRecords(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      fetchRecords(user.id);
    } else {
      setRecords([]);
      setLoading(false);
    }
  }, [user]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedFile) return;

    setIsUploading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const { data: { user: authUser } } = await supabase.auth.getUser();
      const activeUserId = authUser?.id || session?.user?.id || user?.id;

      if (!activeUserId) {
        alert("Session expired. Please sign in again.");
        setIsUploading(false);
        return;
      }

      const fileName = `${Date.now()}_${selectedFile.name.replace(/[^a-zA-Z0-9.\-_]/g, '_')}`;
      const filePath = `${activeUserId}/${fileName}`;

      // 1. Upload file to Supabase Storage bucket 'medical_vault'
      const { error: uploadError } = await supabase.storage
        .from('medical_vault')
        .upload(filePath, selectedFile);

      if (uploadError) throw uploadError;

      // 2. Save metadata to 'vault_records' table
      const { data: dbData, error: dbError } = await supabase.from('vault_records').insert({
        user_id: activeUserId,
        file_name: selectedFile.name,
        file_path: filePath,
        file_type: selectedFile.type,
        category: selectedCategory,
      }).select().single();

      if (dbError) throw dbError;

      // 3. Reset state & refresh
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (dbData) {
        setRecords(prev => [dbData, ...prev]);
      } else {
        await fetchRecords(activeUserId);
      }
      
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Failed to upload file. Please ensure you have permission and the file is valid.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: string, filePath: string) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;

    try {
      // 1. Delete file from storage
      const { error: storageError } = await supabase.storage
        .from('medical_vault')
        .remove([filePath]);

      if (storageError) throw storageError;

      // 2. Delete metadata from DB
      const { error: dbError } = await supabase.from('vault_records').delete().eq('id', id);
      if (dbError) throw dbError;

      // 3. Refresh records
      if (user) await fetchRecords(user.id);
      
    } catch (error) {
      console.error('Error deleting record:', error);
      alert('Failed to delete the record.');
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
        <FolderLock className="w-16 h-16 text-[#287094] opacity-50" />
        <h2 className="text-2xl font-bold tracking-tight">Secure Medical Vault</h2>
        <p className="text-slate-600 dark:text-slate-600">Please sign in to access your secure documents.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#287094]" />
            Medical Vault
          </h2>
          <p className="text-slate-600 dark:text-slate-600 mt-1">
            End-to-end encrypted medical record storage.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Section */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white dark:bg-white p-6 rounded-2xl border border-[#D4D4CE] dark:border-[#D4D4CE] shadow-lg">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-[#287094]" /> Upload Document
            </h3>
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#023246] dark:text-[#023246] mb-1">File</label>
                <input
                  type="file"
                  required
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#F6F6F6] file:text-[#287094] hover:file:bg-[#287094] dark:file:bg-[#287094]/30 dark:file:text-[#287094] cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#023246] dark:text-[#023246] mb-1">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-4 py-2 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg bg-transparent focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={isUploading || !selectedFile}
                className="w-full py-3 mt-2 rounded-xl bg-[#287094] hover:bg-[#023246] text-white font-medium transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 flex justify-center items-center gap-2"
              >
                {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Upload'}
              </button>
            </form>
          </div>
        </div>

        {/* Records List Section */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-white p-6 rounded-2xl border border-[#D4D4CE] dark:border-[#D4D4CE] shadow-lg min-h-[400px]">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <FolderLock className="w-5 h-5 text-slate-600" /> Saved Records
            </h3>
            
            {records.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-slate-600">
                <FileText className="w-12 h-12 mb-3 opacity-20" />
                <p>No medical records uploaded yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {records.map((record) => (
                  <div key={record.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-[#D4D4CE] dark:border-[#D4D4CE] hover:border-[#D4D4CE] dark:hover:border-zinc-700 transition-all duration-300 hover:scale-[1.02] gap-4">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-[#F6F6F6] dark:bg-[#F6F6F6] rounded-xl shrink-0">
                        <FileText className="w-6 h-6 text-slate-600 dark:text-slate-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-[#023246] dark:text-[#023246] truncate max-w-[200px] sm:max-w-[300px]">
                          {record.file_name}
                        </p>
                        <div className="flex items-center gap-3 mt-1 text-sm">
                          <span className="text-slate-600">{new Date(record.created_at).toLocaleDateString()}</span>
                          <span className="px-2 py-0.5 rounded-full bg-[#F6F6F6] dark:bg-[#F6F6F6] text-slate-600 dark:text-[#023246] text-xs font-medium">
                            {record.category}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:shrink-0">
                      <a
                        href={supabase.storage.from('medical_vault').getPublicUrl(record.file_path).data.publicUrl}
                        download={record.file_name}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-[#287094] bg-[#F6F6F6] hover:bg-[#023246] hover:text-white rounded-lg transition-all duration-300 hover:scale-[1.02]"
                      >
                        <Download className="w-4 h-4" /> View
                      </a>
                      <button
                        onClick={() => handleDelete(record.id, record.file_path)}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all duration-300 hover:scale-[1.02]"
                        title="Delete record"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
