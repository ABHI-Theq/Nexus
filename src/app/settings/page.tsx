'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import ScrollReveal from '@/components/ScrollReveal';
import { Settings, Sliders, ShieldAlert, Check, User, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function SettingsPortal() {
  const [user, setUser] = useState<any>(null);
  const [headline, setHeadline] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user: currentUser } }) => {
      if (currentUser) {
        setUser(currentUser);
        fetchUserDetails(currentUser.id);
      }
    });
  }, []);

  const fetchUserDetails = async (userId: string) => {
    try {
      const res = await fetch(`/api/user?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setHeadline(data.user.headline || '');
          setLocation(data.user.location || '');
        }
      }
    } catch (err) {
      console.error('Settings load details error:', err);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    setMessage('');

    try {
      // First update profile database entry
      const putRes = await fetch(`/api/user?userId=${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ headline, location })
      });
      
      const data = await putRes.json();
      if (putRes.ok) {
        setMessage('Identity node updated successfully.');
        setMessageType('success');
      } else {
        throw new Error(data.error || 'Failed to update credentials.');
      }
    } catch (err: any) {
      setMessage(err.message || 'Error occurred.');
      setMessageType('error');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleResetNetwork = async () => {
    if (!user) return;
    const confirmReset = confirm('Are you sure you want to delete all imported contacts and profile details? This action is permanent and cannot be undone.');
    if (!confirmReset) return;

    setResetting(true);
    setMessage('');

    try {
      const res = await fetch(`/api/contacts?userId=${user.id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (res.ok) {
        setHeadline('');
        setLocation('');
        setMessage(`Database reset successful. Removed ${data.count} connections.`);
        setMessageType('success');
      } else {
        throw new Error(data.error || 'Failed to reset connection database.');
      }
    } catch (err: any) {
      setMessage(err.message || 'Error occurred.');
      setMessageType('error');
    } finally {
      setResetting(false);
      setTimeout(() => setMessage(''), 4000);
    }
  };

  return (
    <div className="space-y-8 select-none">
      
      {/* Title block */}
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-[10px] font-mono text-badge-text uppercase tracking-widest bg-badge-bg px-2.5 py-1 rounded-md border border-badge-border w-fit">
          <Settings size={11} />
          Settings
        </div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">
          Account Settings
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-light">
          Update your profile details or reset your connections database.
        </p>
      </div>

      {message && (
        <div className={`p-4 rounded-2xl text-xs font-mono border max-w-xl transition animate-in fade-in duration-300 ${
          messageType === 'success' 
            ? 'bg-badge-bg text-badge-text border-badge-border' 
            : 'bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400 border-red-250 dark:border-red-900/40'
        }`}>
          <div className="flex items-center gap-2 uppercase tracking-wide">
            {messageType === 'success' ? <CheckCircle2 size={14} /> : <ShieldAlert size={14} />}
            <span>{message}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-4xl">
        
        {/* Profile Configuration Form */}
        <ScrollReveal delay={100} className="lg:col-span-2">
          <form onSubmit={handleUpdateProfile} className="bg-bg-card border border-border-card p-6 rounded-3xl shadow-sm dark:shadow-xl space-y-6">
            <div className="space-y-1 border-b border-border-card pb-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-855 dark:text-slate-200 flex items-center gap-2">
                <Sliders size={13} className="text-badge-text" />
                Profile Details
              </h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Update your job headline and current location.</p>
            </div>

            <div className="space-y-4 text-xs font-mono">
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest">Headline Title</label>
                <input 
                  type="text" 
                  value={headline} 
                  onChange={(e) => setHeadline(e.target.value)} 
                  placeholder="e.g. AI Engineering Lead at Google"
                  className="w-full bg-bg-hover border border-border-card focus:border-primary/30 p-3.5 rounded-2xl text-slate-800 dark:text-slate-200 outline-none transition" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest">Hub Location</label>
                <input 
                  type="text" 
                  value={location} 
                  onChange={(e) => setLocation(e.target.value)} 
                  placeholder="e.g. San Francisco Bay Area"
                  className="w-full bg-bg-hover border border-border-card focus:border-primary/30 p-3.5 rounded-2xl text-slate-800 dark:text-slate-200 outline-none transition" 
                />
              </div>
            </div>

            <div className="pt-2">
              <button 
                type="submit" 
                disabled={loading || !user}
                className="bg-primary hover:bg-primary-hover disabled:bg-slate-100 dark:disabled:bg-slate-900 disabled:text-slate-400 dark:disabled:text-slate-650 text-primary-text font-black py-3 px-6 rounded-2xl text-xs font-mono uppercase tracking-wider cursor-pointer transition flex items-center gap-2 shadow-sm"
              >
                {loading ? <RefreshCw size={13} className="animate-spin" /> : <Check size={13} />}
                Save Profile
              </button>
            </div>
          </form>
        </ScrollReveal>

        {/* System & Danger Zone */}
        <ScrollReveal delay={200}>
          <div className="bg-bg-card border border-border-card p-6 rounded-3xl shadow-sm dark:shadow-xl flex flex-col justify-between h-full min-h-[300px]">
            <div className="space-y-4">
              <div className="space-y-1 border-b border-border-card pb-3">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-red-650 dark:text-red-400 flex items-center gap-2">
                  <ShieldAlert size={14} />
                  Reset Database
                </h3>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">This action cannot be undone.</p>
              </div>

              <p className="text-[11px] text-slate-600 dark:text-slate-400 font-light leading-relaxed">
                Deleting all imported contacts will remove all connections and vector embeddings from the database. You will need to upload your connections file again to search.
              </p>
            </div>

            <div className="pt-6">
              <button 
                type="button" 
                onClick={handleResetNetwork}
                disabled={resetting || !user}
                className="w-full bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-900/50 hover:border-red-300 dark:hover:border-red-800 text-red-650 dark:text-red-400 font-bold py-3 rounded-2xl text-xs font-mono uppercase tracking-wider cursor-pointer transition flex items-center justify-center gap-2 shadow-sm"
              >
                {resetting ? <RefreshCw size={13} className="animate-spin" /> : null}
                Delete All Contacts
              </button>
            </div>
          </div>
        </ScrollReveal>

      </div>

    </div>
  );
}
