'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import IngestionZone from '@/components/IngestionZone';
import ScrollReveal from '@/components/ScrollReveal';
import { Database, FileText, ArrowRight, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function IngestPage() {
  const [user, setUser] = useState<any>(null);
  const [syncedCount, setSyncedCount] = useState<number | null>(null);
  const [pendingCount, setPendingCount] = useState<number | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user: currentUser } }) => {
      if (currentUser) {
        setUser(currentUser);
        fetchIndexCount(currentUser.id);
      }
    });
  }, []);

  const fetchIndexCount = async (userId: string) => {
    try {
      const res = await fetch(`/api/user?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setSyncedCount(data.embeddedContacts ?? 0);
        setPendingCount(data.pendingContacts ?? 0);
      }
    } catch (err) {
      console.error('Failed to load user count details:', err);
    }
  };

  const handleUploadSuccess = () => {
    if (user) {
      fetchIndexCount(user.id);
    }
  };

  if (!user) {
    return (
      <div className="text-center py-20 text-xs text-slate-500 animate-pulse bg-grid-pattern">
        Loading workspace...
      </div>
    );
  }

  return (
    <div className="space-y-8 select-none max-w-4xl">
      
      {/* Title block */}
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-[10px] font-mono text-badge-text uppercase tracking-widest bg-badge-bg px-2.5 py-1 rounded-md border border-badge-border w-fit">
          <Database size={11} />
          Import Data
        </div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">
          Import Connection Data
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-light">
          Upload and index your LinkedIn connection network to build a searchable relationship graph.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: upload component */}
        <div className="lg:col-span-2 space-y-6">
          <ScrollReveal delay={100}>
            <IngestionZone 
              userId={user.id} 
              userEmail={user.email!} 
              onUploadSuccess={handleUploadSuccess} 
            />
          </ScrollReveal>
        </div>

        {/* Right column: instruction card */}
        <div className="space-y-6">
          <ScrollReveal delay={200}>
            <div className="bg-bg-card border border-border-card p-6 rounded-3xl shadow-sm dark:shadow-xl flex flex-col justify-between h-full min-h-[300px]">
              <div className="space-y-4">
                <div className="space-y-1 border-b border-border-card pb-3">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <FileText size={13} className="text-primary" />
                    LinkedIn Export Guide
                  </h3>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">How to get your CSV files.</p>
                </div>

                <div className="space-y-3.5 text-xs text-slate-650 dark:text-slate-400 font-light leading-relaxed">
                  <p>
                    1. Go to your LinkedIn profile and navigate to **Settings & Privacy** &gt; **Data Privacy** &gt; **Get a copy of your data**.
                  </p>
                  <p>
                    2. Request a **Connections** export archive. You will receive `Connections.csv` in a few minutes.
                  </p>
                  <p>
                    3. Upload `Connections.csv` using the file uploader to build your search index automatically.
                  </p>
                </div>
              </div>

              {((syncedCount !== null && syncedCount > 0) || (pendingCount !== null && pendingCount > 0)) && (
                <div className="pt-6 border-t border-border-card flex flex-col gap-3">
                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase">
                    <span>Index Status</span>
                    <span className="text-primary font-bold">
                      {syncedCount} Synced
                      {pendingCount !== null && pendingCount > 0 ? (
                        <span className="text-amber-500 font-medium"> ({pendingCount} pending)</span>
                      ) : null}
                    </span>
                  </div>
                  <Link 
                    href="/dashboard"
                    className="w-full bg-secondary-bg hover:bg-secondary-hover text-secondary-text text-xs font-mono py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 border border-secondary-border shadow-sm"
                  >
                    Go to Search
                    <ArrowRight size={13} />
                  </Link>
                </div>
              )}
            </div>
          </ScrollReveal>
        </div>

      </div>

    </div>
  );
}
