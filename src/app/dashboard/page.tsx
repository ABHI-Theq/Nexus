'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import ResearchDrawer from '@/components/ResearchDrawer';
import ScrollReveal from '@/components/ScrollReveal';
import { Search, Orbit, LogOut, Network, Database, Compass, Activity, MapPin, UserCheck, Briefcase, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface UserMetadata {
  headline?: string | null;
  location?: string | null;
  _count?: {
    contacts: number;
  };
}

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [userMetadata, setUserMetadata] = useState<UserMetadata | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [activeResearch, setActiveResearch] = useState<any | null>(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user: currentUser } }) => {
      if (!currentUser) {
        router.push('/login');
      } else {
        setUser(currentUser);
        fetchUserMetadata(currentUser.id);
      }
    });
  }, [router]);

  const fetchUserMetadata = async (userId: string) => {
    try {
      const res = await fetch(`/api/user?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setUserMetadata(data.user);
        }
      }
    } catch (err) {
      console.error('Relationship user meta client retrieval error:', err);
    }
  };

  const handleSearchExecute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || !user) return;
    setSearching(true);

    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, query }),
      });
      const data = await res.json();
      setResults(data.results || []);
    } catch (err) {
      console.error('Relationship search client core error:', err);
    } finally {
      setSearching(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };


  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-xs text-slate-500 animate-pulse bg-grid-pattern">
        Loading your workspace...
      </div>
    );
  }

  return (
    <div className="space-y-10">
        
        {/* Dynamic User Profile Dashboard Header */}
        <ScrollReveal delay={100}>
          <div className="bg-bg-card border border-border-card rounded-3xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-sm dark:shadow-xl relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-emerald-500 to-cyan-500"></div>
            
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-[10px] font-mono text-badge-text uppercase tracking-widest bg-badge-bg px-2.5 py-1 rounded-md border border-badge-border w-fit">
                <UserCheck size={11} />
                Workspace Active
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white leading-none tracking-tight">{user.email}</h3>
                
                {/* Headline parsed from profile.csv */}
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-light leading-relaxed">
                  <Briefcase size={13} className="text-slate-400 dark:text-slate-650" shrink-0 />
                  <span>{userMetadata?.headline || 'headline not set'}</span>
                </p>
                
                {/* Location parsed from profile.csv */}
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-light leading-relaxed">
                  <MapPin size={13} className="text-slate-400 dark:text-slate-650" shrink-0 />
                  <span>{userMetadata?.location || 'location not specified'}</span>
                </p>
              </div>
            </div>

            <div className="bg-bg-hover border border-border-card px-6 py-4.5 rounded-2xl flex flex-col justify-center items-center text-center shadow-inner min-w-[170px] select-none">
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono uppercase tracking-widest mb-1.5">Imported Contacts</span>
              <span className="text-2xl font-black text-slate-855 dark:text-white bg-gradient-to-r from-emerald-600 to-cyan-600 dark:from-emerald-400 dark:to-cyan-400 bg-clip-text dark:text-transparent">
                {userMetadata?._count?.contacts ?? 0}
              </span>
              <span className="text-[9px] text-slate-400 dark:text-slate-650 font-mono uppercase tracking-tighter mt-1">Total Connections</span>
            </div>
          </div>
        </ScrollReveal>

        {/* Central Search Query Area */}
        <ScrollReveal delay={300}>
          <section className="bg-bg-card border border-border-card rounded-3xl p-8 max-w-2xl mx-auto shadow-sm dark:shadow-xl space-y-6">
            <div className="space-y-2 select-none">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-mono text-badge-text uppercase tracking-widest bg-badge-bg px-2.5 py-1 rounded-md border border-badge-border">
                <Compass size={11} className="animate-pulse" />
                Intelligent Search
              </div>
              <h2 className="text-base font-bold text-slate-850 dark:text-slate-200">
                Search your connections using natural language...
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-light">
                Find specific skills, job roles, industries, or city locations in plain English.
              </p>
            </div>

            <form onSubmit={handleSearchExecute} className="relative">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. developers in Delhi with AI systems expertise..."
                className="w-full bg-bg-hover border border-border-card focus:border-primary/50 p-4 pl-12 pr-28 rounded-2xl text-xs placeholder-slate-400 dark:placeholder-slate-700 text-slate-800 dark:text-slate-200 outline-none transition-all duration-300 shadow-inner"
              />
              <Search className="absolute left-4 top-4 text-slate-400 dark:text-slate-700" size={16} />
              <button 
                type="submit" 
                disabled={searching}
                className="absolute right-3 top-2.5 bg-primary hover:bg-primary-hover text-primary-text disabled:bg-secondary-bg disabled:text-slate-400 text-[11px] font-bold px-4 py-1.5 rounded-xl transition-all duration-300 font-mono uppercase tracking-wide cursor-pointer shadow-sm"
              >
                {searching ? 'Searching...' : 'Search'}
              </button>
            </form>
          </section>
        </ScrollReveal>

        {/* Results layout */}
        <ScrollReveal delay={400}>
          <section className="max-w-2xl mx-auto space-y-3.5">
            <div className="flex justify-between items-center px-2 select-none">
              <span className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 tracking-wider">
                {results.length > 0 ? `Search Results: ${results.length} matching contacts` : 'Search Results'}
              </span>
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-450 dark:text-slate-600">
                <Activity size={10} className="text-emerald-500 animate-pulse" />
                <span>Relevance Threshold &gt; 20%</span>
              </div>
            </div>

            <div className="grid gap-3">
              {results.map((item) => {
                const similarityPct = item.similarity * 100;
                const isMatchHigh = similarityPct > 55;

                return (
                  <div 
                    key={item.id} 
                    className="bg-bg-card hover:bg-bg-hover border border-border-card p-4.5 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 transition-all duration-300 shadow-sm dark:shadow-md group relative overflow-hidden"
                  >
                    <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary/20 group-hover:bg-primary transition duration-300"></div>
                    
                    <div className="space-y-1 select-none">
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 tracking-tight group-hover:text-slate-900 dark:group-hover:text-white transition">
                        {item.firstName} {item.lastName}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-light leading-relaxed">
                        {item.position} at <span className="text-slate-700 dark:text-slate-200 font-medium">{item.company}</span>
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-3 self-end sm:self-auto">
                      <span 
                        className={`text-[9px] uppercase font-mono font-bold px-2.5 py-1 rounded-lg border tracking-wider transition ${
                          isMatchHigh 
                            ? 'bg-badge-bg text-badge-text border-badge-border shadow-sm' 
                            : 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/40'
                        }`}
                      >
                        {similarityPct.toFixed(0)}% Match
                      </span>
                      
                      <button 
                        onClick={() => setActiveResearch(item)} 
                        className="text-[11px] font-mono font-bold bg-secondary-bg hover:bg-secondary-hover border border-secondary-border text-secondary-text px-4 py-2 rounded-xl transition-all duration-300 uppercase tracking-wider cursor-pointer transform active:scale-95 shadow-sm"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                );
              })}

              {userMetadata?._count?.contacts === 0 ? (
                <div className="bg-bg-card border border-border-card p-12 rounded-3xl text-center select-none space-y-4 flex flex-col justify-center items-center shadow-sm">
                  <Network size={28} className="text-primary" />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-slate-850 dark:text-slate-300">
                      Your Relationship Index is Empty
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto font-light leading-relaxed">
                      Upload your LinkedIn connections and profile files to get started with natural search queries.
                    </p>
                  </div>
                  <Link 
                    href="/dashboard/ingest" 
                    className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary-hover text-primary-text font-bold font-mono px-5 py-2.5 rounded-xl text-[11px] transition uppercase tracking-wider mx-auto cursor-pointer shadow-sm"
                  >
                    Import Contacts
                    <ArrowRight size={13} />
                  </Link>
                </div>
              ) : results.length === 0 && !searching ? (
                <div className="bg-bg-card border border-border-card p-12 rounded-3xl text-center select-none space-y-2 shadow-sm">
                  <Network size={28} className="mx-auto text-slate-300 dark:text-slate-800" />
                  <p className="text-xs text-slate-450 dark:text-slate-600 tracking-wider">
                    Ready to search. Describe what skills or companies you want to find.
                  </p>
                </div>
              ) : null}
            </div>
          </section>
        </ScrollReveal>
      <ResearchDrawer contact={activeResearch} onClose={() => setActiveResearch(null)} />
    </div>
  );
}