'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Orbit, ShieldCheck, Database, Search, ArrowRight, Activity, Compass } from 'lucide-react';
import ScrollReveal from '@/components/ScrollReveal';

export default function Home() {
  const router = useRouter();
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
      setLoading(false);
    });
  }, []);

  const handleCTA = () => {
    if (session) {
      router.push('/dashboard');
    } else {
      router.push('/login');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-emerald-950 selection:text-emerald-300 relative overflow-hidden font-sans flex flex-col justify-between bg-grid-pattern">
      {/* Ambient backgrounds */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-3xl -z-10 animate-pulse" style={{ animationDuration: '12s' }}></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl -z-10"></div>
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl -z-10"></div>

      {/* Header navbar */}
      <header className="max-w-6xl mx-auto w-full px-6 py-6 flex justify-between items-center select-none z-10">
        <div className="flex items-center gap-2">
          <Orbit size={20} className="text-emerald-400 animate-spin" style={{ animationDuration: '10s' }} />
          <span className="font-mono text-sm font-black uppercase tracking-widest text-slate-200">NEXUS</span>
        </div>
        <button 
          onClick={handleCTA}
          className="text-xs font-mono font-bold uppercase tracking-wider px-4 py-2 border border-slate-900 hover:border-slate-800 rounded-xl bg-slate-900/40 hover:bg-slate-900/80 transition-all cursor-pointer"
        >
          {loading ? 'Initializing...' : session ? 'Console' : 'Secure Log In'}
        </button>
      </header>

      {/* Main hero section */}
      <main className="max-w-6xl mx-auto w-full px-6 py-16 flex-1 flex flex-col items-center justify-center text-center space-y-16 relative z-10">
        
        {/* Animated main titles */}
        <div className="space-y-6 max-w-3xl">
          <ScrollReveal delay={100} className="inline-flex justify-center">
            <div className="inline-flex items-center gap-2 bg-slate-900/60 border border-slate-900 px-4 py-1.5 rounded-full text-[10px] font-mono uppercase tracking-widest text-emerald-400 select-none shadow-sm">
              <Compass size={11} className="animate-spin" style={{ animationDuration: '6s' }} />
              Next-Gen Relationship RAG Platform
            </div>
          </ScrollReveal>

          <ScrollReveal delay={300}>
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-tight select-none">
              Transform Raw Connections into <br />
              <span className="bg-gradient-to-r from-emerald-400 via-emerald-300 to-cyan-400 bg-clip-text text-transparent">
                Relationship Intelligence
              </span>
            </h1>
          </ScrollReveal>

          <ScrollReveal delay={450}>
            <p className="text-sm md:text-base text-slate-400 font-light max-w-xl mx-auto leading-relaxed">
              Ingest LinkedIn profile metrics and connection files, synthesize semantic vectors with Gemini, and execute instant conceptual graph queries.
            </p>
          </ScrollReveal>
        </div>

        {/* CTA buttons */}
        <ScrollReveal delay={600}>
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
            <button 
              onClick={handleCTA}
              className="px-8 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-2xl text-xs transition-all duration-300 shadow-[0_0_30px_rgba(16,185,129,0.25)] flex items-center gap-2 uppercase font-mono tracking-wider cursor-pointer transform hover:-translate-y-0.5 active:scale-95"
            >
              {session ? 'Enter Dashboard' : 'Deploy Local Graph'}
              <ArrowRight size={14} />
            </button>
          </div>
        </ScrollReveal>

        {/* Dense visual feature cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl text-left pt-8">
          
          <ScrollReveal delay={700}>
            <div className="bg-slate-900/20 backdrop-blur-sm border border-slate-900 hover:border-slate-800/80 p-6 rounded-3xl transition-all duration-300 space-y-3.5 group cursor-default min-h-[170px] flex flex-col justify-between">
              <div className="h-10 w-10 bg-slate-950 border border-slate-900 rounded-xl flex items-center justify-center text-emerald-400 group-hover:border-slate-800 transition">
                <Database size={16} />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-200 font-mono uppercase tracking-wide">Secure Ingestion</h3>
                <p className="text-[11px] text-slate-500 leading-relaxed font-light">
                  Line-by-line parsing decoder for connection networks and optional profile identities.
                </p>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={850}>
            <div className="bg-slate-900/20 backdrop-blur-sm border border-slate-900 hover:border-slate-800/80 p-6 rounded-3xl transition-all duration-300 space-y-3.5 group cursor-default min-h-[170px] flex flex-col justify-between">
              <div className="h-10 w-10 bg-slate-950 border border-slate-900 rounded-xl flex items-center justify-center text-emerald-400 group-hover:border-slate-800 transition">
                <Activity size={16} className="animate-pulse" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-200 font-mono uppercase tracking-wide">Spatial Embedding</h3>
                <p className="text-[11px] text-slate-500 leading-relaxed font-light">
                  Direct 768-dimension vectors calculated securely via Google Gen AI's Gemini embedder.
                </p>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={1000}>
            <div className="bg-slate-900/20 backdrop-blur-sm border border-slate-900 hover:border-slate-800/80 p-6 rounded-3xl transition-all duration-300 space-y-3.5 group cursor-default min-h-[170px] flex flex-col justify-between">
              <div className="h-10 w-10 bg-slate-950 border border-slate-900 rounded-xl flex items-center justify-center text-emerald-400 group-hover:border-slate-800 transition">
                <Search size={16} />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-200 font-mono uppercase tracking-wide">Cosine Similarity</h3>
                <p className="text-[11px] text-slate-500 leading-relaxed font-light">
                  High-performance raw SQL queries mapping proximity distances directly inside pgvector.
                </p>
              </div>
            </div>
          </ScrollReveal>

        </div>
      </main>

      {/* Footer info */}
      <footer className="max-w-6xl mx-auto w-full px-6 py-6 border-t border-slate-900 flex flex-col sm:flex-row justify-between items-center text-[10px] font-mono text-slate-600 gap-4 select-none z-10">
        <div className="flex items-center gap-2">
          <ShieldCheck size={12} className="text-slate-500" />
          <span>SECURITY COMPLIANCE SECURED // Supabase & Next.js 14+</span>
        </div>
        <div>
          <span>NEXUS RELATIONSHIP INTELLIGENCE PLATFORM MVP</span>
        </div>
      </footer>
    </div>
  );
}