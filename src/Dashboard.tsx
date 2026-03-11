import React, { useState, useEffect } from 'react';
import { collection, doc, setDoc, getDocs, addDoc } from 'firebase/firestore';
import { Folder as FolderIcon, File as FileIcon, FileText, Users, Plus, X, LogOut, LayoutDashboard, Loader2 } from 'lucide-react';

export default function Dashboard({ user, db, onLogout }: { user: any, db: any, onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState('files');
  const [folders, setFolders] = useState<any[]>([]);
  const [files, setFiles] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [modalType, setModalType] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetchData();
  }, [user]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const uid = user.uid;
      await setDoc(doc(db, 'users', uid), {
        email: user.email,
        lastLogin: new Date().toISOString()
      }, { merge: true });

      const [foldersSnap, filesSnap, notesSnap, membersSnap] = await Promise.all([
        getDocs(collection(db, `users/${uid}/folders`)),
        getDocs(collection(db, `users/${uid}/files`)),
        getDocs(collection(db, `users/${uid}/notes`)),
        getDocs(collection(db, `users/${uid}/teamMembers`))
      ]);

      setFolders(foldersSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      setFiles(filesSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      setNotes(notesSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      setMembers(membersSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const uid = user.uid;
      const createdAt = new Date().toISOString();
      
      if (modalType === 'folder') {
        if (!formData.name) return;
        const docRef = await addDoc(collection(db, `users/${uid}/folders`), { name: formData.name, createdAt });
        setFolders([...folders, { id: docRef.id, name: formData.name, createdAt }]);
      } else if (modalType === 'file') {
        if (!formData.name) return;
        const docRef = await addDoc(collection(db, `users/${uid}/files`), { 
          name: formData.name, 
          folderId: formData.folderId || '', 
          size: formData.size || '0 KB', 
          createdAt 
        });
        setFiles([...files, { id: docRef.id, name: formData.name, folderId: formData.folderId || '', size: formData.size || '0 KB', createdAt }]);
      } else if (modalType === 'note') {
        if (!formData.title) return;
        const docRef = await addDoc(collection(db, `users/${uid}/notes`), { title: formData.title, content: formData.content || '', createdAt });
        setNotes([...notes, { id: docRef.id, title: formData.title, content: formData.content || '', createdAt }]);
      } else if (modalType === 'member') {
        if (!formData.name) return;
        const docRef = await addDoc(collection(db, `users/${uid}/teamMembers`), { name: formData.name, role: formData.role || '', createdAt });
        setMembers([...members, { id: docRef.id, name: formData.name, role: formData.role || '', createdAt }]);
      }
      setModalType(null);
      setFormData({});
    } catch (error) {
      console.error("Error saving:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const renderModal = () => {
    if (!modalType) return null;
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-[text-emerge_0.2s_ease-out]">
        <div className="bg-[#0f172a] border border-white/10 rounded-3xl p-8 w-full max-w-md shadow-2xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-black text-white uppercase italic tracking-tight">
              {modalType === 'folder' && 'New Folder'}
              {modalType === 'file' && 'Add File'}
              {modalType === 'note' && 'New Note'}
              {modalType === 'member' && 'Add Member'}
            </h3>
            <button onClick={() => setModalType(null)} className="text-slate-400 hover:text-white transition-colors">
              <X size={24} />
            </button>
          </div>
          
          <div className="space-y-4">
            {modalType === 'folder' && (
              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Folder Name</label>
                <input type="text" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-xl py-3 px-4 text-white text-sm outline-none focus:border-emerald-500 mt-1" placeholder="e.g. Project Assets" />
              </div>
            )}
            {modalType === 'file' && (
              <>
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">File Name</label>
                  <input type="text" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-xl py-3 px-4 text-white text-sm outline-none focus:border-emerald-500 mt-1" placeholder="e.g. document.pdf" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Folder (Optional)</label>
                  <select value={formData.folderId || ''} onChange={e => setFormData({...formData, folderId: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-xl py-3 px-4 text-white text-sm outline-none focus:border-emerald-500 mt-1 appearance-none">
                    <option value="">None</option>
                    {folders.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Size</label>
                  <input type="text" value={formData.size || ''} onChange={e => setFormData({...formData, size: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-xl py-3 px-4 text-white text-sm outline-none focus:border-emerald-500 mt-1" placeholder="e.g. 2.4 MB" />
                </div>
              </>
            )}
            {modalType === 'note' && (
              <>
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Title</label>
                  <input type="text" value={formData.title || ''} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-xl py-3 px-4 text-white text-sm outline-none focus:border-emerald-500 mt-1" placeholder="Note title" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Content</label>
                  <textarea value={formData.content || ''} onChange={e => setFormData({...formData, content: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-xl py-3 px-4 text-white text-sm outline-none focus:border-emerald-500 mt-1 h-32 resize-none" placeholder="Write your note here..." />
                </div>
              </>
            )}
            {modalType === 'member' && (
              <>
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Name</label>
                  <input type="text" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-xl py-3 px-4 text-white text-sm outline-none focus:border-emerald-500 mt-1" placeholder="e.g. Jane Doe" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Role</label>
                  <input type="text" value={formData.role || ''} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-xl py-3 px-4 text-white text-sm outline-none focus:border-emerald-500 mt-1" placeholder="e.g. Developer" />
                </div>
              </>
            )}
          </div>

          <div className="flex gap-3 mt-8">
            <button onClick={() => setModalType(null)} className="flex-1 py-3 rounded-xl font-black text-xs uppercase bg-white/5 text-white hover:bg-white/10 transition-colors">Cancel</button>
            <button onClick={handleSave} disabled={isSaving} className="flex-1 py-3 rounded-xl font-black text-xs uppercase bg-emerald-500 text-black hover:bg-emerald-400 transition-colors flex items-center justify-center">
              {isSaving ? <Loader2 size={16} className="animate-spin" /> : 'Create'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#060a11] text-white flex flex-col">
      <header className="border-b border-white/5 bg-[#0f172a] px-8 py-4 flex justify-between items-center sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500">
            <LayoutDashboard size={20} />
          </div>
          <div>
            <h1 className="text-xl font-black italic tracking-tight uppercase">Dashboard</h1>
            <p className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">{user.email}</p>
          </div>
        </div>
        <button onClick={onLogout} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors text-xs font-black uppercase tracking-widest">
          <LogOut size={14} /> Logout
        </button>
      </header>

      <div className="flex-1 flex max-w-7xl w-full mx-auto p-8 gap-8 flex-col md:flex-row">
        {/* Sidebar */}
        <div className="w-full md:w-64 space-y-2 shrink-0">
          <button onClick={() => setActiveTab('files')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeTab === 'files' ? 'bg-emerald-500/10 text-emerald-400' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
            <FolderIcon size={18} /> My Files
          </button>
          <button onClick={() => setActiveTab('notes')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeTab === 'notes' ? 'bg-blue-500/10 text-blue-400' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
            <FileText size={18} /> My Notes
          </button>
          <button onClick={() => setActiveTab('members')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeTab === 'members' ? 'bg-purple-500/10 text-purple-400' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
            <Users size={18} /> Team Members
          </button>
        </div>

        {/* Main Content */}
        <div className="flex-1 bg-[#0f172a] border border-white/5 rounded-3xl p-8 shadow-2xl min-h-[600px]">
          {isLoading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 size={32} className="text-emerald-500 animate-spin" />
            </div>
          ) : (
            <>
              {activeTab === 'files' && (
                <div className="animate-[text-emerge_0.4s_ease-out]">
                  <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-black italic uppercase tracking-tight">My Files</h2>
                    <div className="flex gap-3">
                      <button onClick={() => setModalType('folder')} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-black uppercase tracking-widest transition-colors">
                        <Plus size={14} /> New Folder
                      </button>
                      <button onClick={() => setModalType('file')} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black uppercase tracking-widest transition-colors">
                        <Plus size={14} /> Add File
                      </button>
                    </div>
                  </div>

                  {folders.length === 0 && files.length === 0 ? (
                    <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-2xl">
                      <FolderIcon size={48} className="mx-auto text-slate-600 mb-4" />
                      <p className="text-slate-400 font-medium">No files or folders yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-8">
                      {folders.length > 0 && (
                        <div>
                          <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Folders</h3>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {folders.map(f => (
                              <div key={f.id} className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors flex items-center gap-3">
                                <FolderIcon className="text-emerald-500" size={24} />
                                <span className="font-bold text-sm truncate">{f.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {files.length > 0 && (
                        <div>
                          <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Files</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {files.map(f => (
                              <div key={f.id} className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors flex items-center justify-between">
                                <div className="flex items-center gap-3 overflow-hidden">
                                  <FileIcon className="text-blue-500 shrink-0" size={24} />
                                  <div className="truncate">
                                    <p className="font-bold text-sm truncate">{f.name}</p>
                                    <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">{f.size}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'notes' && (
                <div className="animate-[text-emerge_0.4s_ease-out]">
                  <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-black italic uppercase tracking-tight">My Notes</h2>
                    <button onClick={() => setModalType('note')} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500 hover:bg-blue-400 text-white text-xs font-black uppercase tracking-widest transition-colors">
                      <Plus size={14} /> New Note
                    </button>
                  </div>

                  {notes.length === 0 ? (
                    <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-2xl">
                      <FileText size={48} className="mx-auto text-slate-600 mb-4" />
                      <p className="text-slate-400 font-medium">No notes created yet.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {notes.map(n => (
                        <div key={n.id} className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors">
                          <h3 className="font-bold text-lg mb-2 text-blue-400">{n.title}</h3>
                          <p className="text-sm text-slate-400 line-clamp-3 leading-relaxed">{n.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'members' && (
                <div className="animate-[text-emerge_0.4s_ease-out]">
                  <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-black italic uppercase tracking-tight">Team Members</h2>
                    <button onClick={() => setModalType('member')} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-xs font-black uppercase tracking-widest transition-colors">
                      <Plus size={14} /> Add Member
                    </button>
                  </div>

                  {members.length === 0 ? (
                    <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-2xl">
                      <Users size={48} className="mx-auto text-slate-600 mb-4" />
                      <p className="text-slate-400 font-medium">No team members added yet.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {members.map(m => (
                        <div key={m.id} className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center font-black text-lg">
                            {m.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="font-bold text-sm">{m.name}</h3>
                            <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">{m.role}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
      {renderModal()}
    </div>
  );
}
