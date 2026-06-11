'use client';
import { X, User, Briefcase, MapPin, Mail, Calendar, Activity, Database, Link } from 'lucide-react';

interface ResearchDrawerProps {
  contact: any | null;
  onClose: () => void;
}

export default function ResearchDrawer({ contact, onClose }: ResearchDrawerProps) {
  if (!contact) return null;

  const similarityPct = contact.similarity * 100;
  const isMatchHigh = similarityPct > 55;

  return (
    <>
      {/* Backdrop overlay for smooth focus */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 transition-opacity duration-300"
      />
      
      {/* Drawer content */}
      <div className="fixed inset-y-0 right-0 w-full sm:w-[420px] bg-bg-card border-l border-border-card p-6 shadow-xl z-50 text-slate-800 dark:text-slate-100 flex flex-col transition-all duration-300 transform animate-in slide-in-from-right selection:bg-primary/20 dark:selection:bg-primary/20 select-none">
        <div className="flex justify-between items-center pb-4.5 border-b border-border-card select-none">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-mono text-xs uppercase tracking-wider">
            <Activity size={14} className="text-badge-text animate-pulse" />
            <span>Contact Details</span>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 hover:bg-bg-hover text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-xl transition-all duration-300 cursor-pointer"
          >
            <X size={16}/>
          </button>
        </div>

        <div className="mt-6 flex-1 overflow-y-auto space-y-6 select-none pr-1">
          {/* Identity header */}
          <div className="space-y-1.5">
            <div className="inline-flex items-center justify-center p-2.5 bg-bg-hover border border-border-card rounded-xl mb-1.5">
              <User size={20} className="text-badge-text" />
            </div>
            <h2 className="text-lg font-bold tracking-tight text-slate-800 dark:text-white">{contact.firstName} {contact.lastName}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-light leading-relaxed">
              <Briefcase size={13} className="text-slate-400 dark:text-slate-650" /> 
              <span>{contact.position} at <span className="text-slate-700 dark:text-slate-200 font-semibold">{contact.company}</span></span>
            </p>
          </div>

          {/* Contact Details Grid */}
          <div className="space-y-3 bg-bg-hover border border-border-card p-4 rounded-2xl text-xs text-slate-600 dark:text-slate-400 font-mono">
            <p className="flex items-center gap-2.5">
              <MapPin size={14} className="text-slate-400 dark:text-slate-650" /> 
              <span>{contact.location || 'Location not specified'}</span>
            </p>
            {contact.email && (
              <p className="flex items-center gap-2.5 hover:text-slate-900 dark:hover:text-slate-200 transition">
                <Mail size={14} className="text-slate-400 dark:text-slate-650" /> 
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </p>
            )}
            {contact.url && (
              <p className="flex items-center gap-2.5 hover:text-slate-900 dark:hover:text-slate-200 transition">
                <Link size={14} className="text-slate-400 dark:text-slate-650" /> 
                <a href={contact.url} target="_blank" rel="noopener noreferrer" className="underline truncate max-w-[280px]">
                  {contact.url}
                </a>
              </p>
            )}
            <p className="flex items-center gap-2.5">
              <Calendar size={14} className="text-slate-400 dark:text-slate-650" /> 
              <span>Connected: {contact.connectedOn || 'Date not specified'}</span>
            </p>
          </div>

          {/* Similarity score meter */}
          <div className="space-y-2">
            <h4 className="text-[9px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono">
              Search Relevance
            </h4>
            <div className="bg-bg-hover border border-border-card p-3.5 rounded-2xl space-y-2">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-slate-400 dark:text-slate-500 text-[10px] uppercase">Match Relevancy</span>
                <span className={`font-bold ${isMatchHigh ? 'text-badge-text' : 'text-amber-600 dark:text-amber-400'}`}>
                  {similarityPct.toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-bg-hover h-1.5 rounded-full overflow-hidden border border-border-card">
                <div 
                  className={`h-full transition-all duration-1000 ${
                    isMatchHigh 
                      ? 'bg-primary' 
                      : 'bg-amber-500'
                  }`} 
                  style={{ width: `${Math.min(similarityPct, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Compiled description block */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono">
              <Database size={11} className="text-slate-400 dark:text-slate-650" />
              <span>AI Summary</span>
            </div>
            <p className="text-xs font-sans bg-bg-hover p-4 rounded-2xl text-slate-750 dark:text-slate-300 leading-relaxed border border-border-card font-light select-text">
              {contact.semanticDescription}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-border-card text-center select-none">
          <span className="text-[9px] text-slate-400 dark:text-slate-600 font-mono uppercase tracking-widest">
            Reference ID // {contact.id}
          </span>
        </div>
      </div>
    </>
  );
}