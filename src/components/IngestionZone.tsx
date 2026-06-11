'use client';
import { useState, useEffect } from 'react';
import { Database, FileSpreadsheet, UploadCloud } from 'lucide-react';

interface IngestionZoneProps {
  userId: string;
  userEmail: string;
  onUploadSuccess: () => void;
}

export default function IngestionZone({ userId, userEmail, onUploadSuccess }: IngestionZoneProps) {
  const [loading, setLoading] = useState(false);
  const [connectionsFile, setConnectionsFile] = useState<File | null>(null);
  const [profileFile, setProfileFile] = useState<File | null>(null);
  const [status, setStatus] = useState('');
  
  // New states for tracking indexing counts and sync progress
  const [totalContacts, setTotalContacts] = useState(0);
  const [embeddedContacts, setEmbeddedContacts] = useState(0);
  const [pendingContacts, setPendingContacts] = useState(0);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    refreshCounts();
  }, [userId]);

  const refreshCounts = async () => {
    try {
      const res = await fetch(`/api/user?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setTotalContacts(data.totalContacts || 0);
        setEmbeddedContacts(data.embeddedContacts || 0);
        setPendingContacts(data.pendingContacts || 0);
        return {
          total: data.totalContacts || 0,
          pending: data.pendingContacts || 0
        };
      }
    } catch (err) {
      console.error('Failed to refresh counts:', err);
    }
    return { total: 0, pending: 0 };
  };

  const runEmbeddingSync = async (initialPending: number, total: number) => {
    setLoading(true);
    setSyncing(true);
    
    let currentPending = initialPending;
    let consecutiveErrors = 0;
    
    while (currentPending > 0) {
      const currentEmbedded = total - currentPending;
      const progressPercent = Math.min(100, Math.round((currentEmbedded / total) * 100));
      setStatus(`Generating search index vectors: ${currentEmbedded} / ${total} contacts (${progressPercent}%)`);
      
      try {
        const res = await fetch('/api/ingest/embed', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId }),
        });
        
        const data = await res.json();
        
        if (!res.ok) {
          throw new Error(data.error || 'Vector generation failed.');
        }
        
        currentPending = data.remainingCount;
        consecutiveErrors = 0;
        
        // Throttling: Wait 1.5 seconds between successful batches to respect API limits
        if (currentPending > 0) {
          await new Promise(resolve => setTimeout(resolve, 1500));
        }
      } catch (err: any) {
        consecutiveErrors++;
        console.error('Embedding sync error:', err);
        
        if (consecutiveErrors >= 3) {
          alert('Sync paused: Rate limits or network errors occurred multiple times. Please wait a moment and click "Resume Sync".');
          break;
        }
        
        // Rate limit / error retry delay: Wait 8 seconds before retrying this batch
        const retryDelay = 8000;
        let countdown = retryDelay / 1000;
        
        while (countdown > 0) {
          setStatus(`[Rate Limit Hit] Pausing for ${countdown}s before retrying... (Attempt ${consecutiveErrors}/3)`);
          await new Promise(resolve => setTimeout(resolve, 1000));
          countdown--;
        }
      }
    }
    
    const finalCounts = await refreshCounts();
    setSyncing(false);
    setLoading(false);
    
    if (finalCounts.pending === 0) {
      setStatus('LinkedIn connections fully indexed & synchronized!');
      setTimeout(() => {
        onUploadSuccess();
        setConnectionsFile(null);
        setProfileFile(null);
        setStatus('');
      }, 3000);
    } else {
      setStatus('');
    }
  };

  const handleProcessingTrigger = async () => {
    if (!connectionsFile) return alert('Connections.csv file is required!');
    setLoading(true);
    setStatus('Uploading and parsing LinkedIn connection network...');
    
    try {
      const payload = new FormData();
      payload.append('userId', userId);
      payload.append('email', userEmail);
      payload.append('connections', connectionsFile);
      if (profileFile) payload.append('profile', profileFile);
      
      const res = await fetch('/api/ingest', { method: 'POST', body: payload });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Failed to index file.');
      
      // Refresh database counts
      const counts = await refreshCounts();
      
      // Start embedding generator loop
      if (counts.pending > 0) {
        await runEmbeddingSync(counts.pending, counts.total);
      } else {
        setStatus('LinkedIn synchronized');
        setTimeout(() => {
          onUploadSuccess();
          setConnectionsFile(null);
          setProfileFile(null);
          setStatus('');
        }, 3000);
      }
    } catch (err: any) {
      alert(err.message || 'Error occurred during upload.');
      setStatus('');
      setLoading(false);
    }
  };

  return (
    <div className="bg-bg-card backdrop-blur-md border border-border-card p-8 rounded-3xl max-w-2xl mx-auto shadow-sm dark:shadow-xl space-y-6">
      <div className="flex items-center gap-2 select-none">
        <div className="p-2 bg-bg-hover border border-border-card rounded-xl">
          <Database size={16} className="text-primary" />
        </div>
        <div className="space-y-0.5">
          <h2 className="text-sm font-bold tracking-wide text-slate-800 dark:text-white">
            Upload Contacts
          </h2>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono tracking-tight uppercase">
            Import contacts and profile files
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
        {/* Connections.csv Input */}
        <div className="space-y-2">
          <label className="block text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
            Connections File (Required)
          </label>
          <div className="relative group cursor-pointer">
            <input 
              type="file" 
              accept=".csv" 
              onChange={(e) => setConnectionsFile(e.target.files?.[0] || null)} 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
            />
            <div className="w-full text-slate-500 dark:text-slate-400 bg-bg-hover border border-border-card hover:border-primary/30 dark:group-hover:border-primary/30 p-4.5 rounded-2xl flex flex-col items-center justify-center gap-2 text-center transition-all duration-300 min-h-[120px]">
              <UploadCloud size={20} className={connectionsFile ? "text-primary" : "text-slate-400 dark:text-slate-700 group-hover:text-primary transition"} />
              <span className="text-[10px] uppercase font-bold tracking-wider max-w-[150px] truncate">
                {connectionsFile ? connectionsFile.name : 'Select Connections file'}
              </span>
              <span className="text-[9px] text-slate-400 dark:text-slate-600">LinkedIn Connections export format</span>
            </div>
          </div>
        </div>

        {/* Profile.csv Input */}
        <div className="space-y-2">
          <label className="block text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
            Profile File (Optional)
          </label>
          <div className="relative group cursor-pointer">
            <input 
              type="file" 
              accept=".csv" 
              onChange={(e) => setProfileFile(e.target.files?.[0] || null)} 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
            />
            <div className="w-full text-slate-500 dark:text-slate-400 bg-bg-hover border border-border-card hover:border-primary/30 dark:group-hover:border-primary/30 p-4.5 rounded-2xl flex flex-col items-center justify-center gap-2 text-center transition-all duration-300 min-h-[120px]">
              <FileSpreadsheet size={20} className={profileFile ? "text-primary" : "text-slate-400 dark:text-slate-700 group-hover:text-primary transition"} />
              <span className="text-[10px] uppercase font-bold tracking-wider max-w-[150px] truncate">
                {profileFile ? profileFile.name : 'Select Profile file'}
              </span>
              <span className="text-[9px] text-slate-400 dark:text-slate-600">LinkedIn Profile details mapping</span>
            </div>
          </div>
        </div>
      </div>

      {pendingContacts > 0 && !loading && !syncing && (
        <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5 text-left">
            <p className="font-bold text-amber-600 dark:text-amber-500 uppercase tracking-wide">Sync Pending</p>
            <p className="text-slate-600 dark:text-slate-400">
              {pendingContacts} out of {totalContacts} contacts do not have search index vectors.
            </p>
          </div>
          <button 
            onClick={() => runEmbeddingSync(pendingContacts, totalContacts)}
            className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-4 rounded-xl transition text-[10px] uppercase tracking-wider shrink-0 cursor-pointer shadow-sm"
          >
            Resume Sync
          </button>
        </div>
      )}

      {syncing && totalContacts > 0 && (
        <div className="space-y-2">
          <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 font-mono uppercase">
            <span>Syncing Embeddings</span>
            <span>{Math.min(100, Math.round(((totalContacts - pendingContacts) / totalContacts) * 100))}%</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-1.5 overflow-hidden border border-border-card">
            <div 
              className="bg-primary h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, Math.round(((totalContacts - pendingContacts) / totalContacts) * 100))}%` }}
            ></div>
          </div>
        </div>
      )}

      <div className="pt-2">
        <button 
          onClick={handleProcessingTrigger} 
          disabled={loading || !connectionsFile} 
          className="w-full bg-primary hover:bg-primary-hover text-primary-text disabled:bg-slate-100 dark:disabled:bg-slate-900 disabled:text-slate-400 dark:disabled:text-slate-600 font-bold p-3.5 rounded-2xl transition-all duration-300 text-xs font-mono uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer shadow-sm"
        >
          <UploadCloud size={13} />
          {loading ? 'Indexing Connections...' : 'Index Connections'}
        </button>
      </div>

      {status && (
        <div className="bg-badge-bg border border-badge-border p-3 rounded-2xl text-[10px] text-center font-mono text-badge-text animate-pulse tracking-wide uppercase">
          {status}
        </div>
      )}
    </div>
  );
}