'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Orbit, Search, Grid, BarChart3, Settings, LogOut, ShieldCheck, Database, Sun, Moon } from 'lucide-react';
import Link from 'next/link';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    // Sync UI icon state with active theme
    const isDark = document.documentElement.classList.contains('dark');
    setTheme(isDark ? 'dark' : 'light');
  }, []);

  const toggleTheme = () => {
    if (theme === 'dark') {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setTheme('light');
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setTheme('dark');
    }
  };

  useEffect(() => {
    let active = true;

    async function checkUser() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!active) return;

        if (!session) {
          setAuthenticated(false);
          router.push('/login');
        } else {
          setAuthenticated(true);
          setUserEmail(session.user?.email || '');
          setLoading(false);
        }
      } catch (err) {
        console.error('Session guard verification exception:', err);
        if (active) {
          setAuthenticated(false);
          router.push('/login');
        }
      }
    }

    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'SIGNED_OUT' || !session) {
        setAuthenticated(false);
        router.push('/login');
      } else {
        setAuthenticated(true);
        setUserEmail(session.user?.email || '');
        setLoading(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center space-y-4 text-xs text-slate-500">
        <div className="animate-pulse flex flex-col items-center space-y-3">
          <div className="h-1.5 w-32 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full w-2/3 rounded-full animate-pulse"></div>
          </div>
          <div className="tracking-wide text-xs font-medium text-slate-600 dark:text-slate-400">Loading your workspace...</div>
        </div>
      </div>
    );
  }

  const navLinks = [
    { name: 'Search', href: '/dashboard', icon: Search },
    { name: 'Import Contacts', href: '/dashboard/ingest', icon: Database },
    { name: 'Directory', href: '/dashboard/network', icon: Grid },
    { name: 'Insights', href: '/dashboard/analytics', icon: BarChart3 },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  ];

  return authenticated ? (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row relative font-sans">
      
      {/* Premium ambient light effects */}
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-emerald-500/3 dark:bg-emerald-500/5 rounded-full blur-3xl -z-10 animate-pulse pointer-events-none" style={{ animationDuration: '12s' }}></div>
      <div className="absolute bottom-10 left-1/4 w-[400px] h-[400px] bg-blue-500/3 dark:bg-blue-500/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>

      {/* Sidebar Panel */}
      <aside className="w-full md:w-64 bg-sidebar border-b md:border-b-0 md:border-r border-sidebar-border p-6 flex flex-col justify-between shrink-0 z-20">
        <div className="space-y-8">
          {/* Brand Identity & Theme Toggle */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-bg-card border border-border-card rounded-xl flex items-center justify-center shadow-sm">
                <Orbit size={18} className="text-primary animate-spin" style={{ animationDuration: '20s' }} />
              </div>
              <span className="font-mono text-sm font-black uppercase tracking-widest text-slate-800 dark:text-slate-200">NEXUS</span>
            </div>
            
            <button
              onClick={toggleTheme}
              className="p-2 bg-secondary-bg hover:bg-secondary-hover text-slate-650 dark:text-slate-300 border border-secondary-border rounded-xl flex items-center justify-center transition shadow-sm hover:scale-105 active:scale-95 cursor-pointer"
              title="Toggle Theme"
            >
              {theme === 'dark' ? (
                <Sun size={14} className="text-amber-400 animate-pulse" />
              ) : (
                <Moon size={14} className="text-indigo-600" />
              )}
            </button>
          </div>

          {/* Nav Links */}
          <nav className="space-y-1.5">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;

              return (
                <Link 
                  key={link.name} 
                  href={link.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-mono uppercase tracking-wider transition-all duration-300 ${
                    isActive 
                      ? 'bg-nav-active-bg text-nav-active-text border border-nav-active-border font-bold shadow-sm' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-850 dark:hover:text-slate-200 border border-transparent hover:bg-bg-hover'
                  }`}
                >
                  <Icon size={14} className={isActive ? 'text-nav-active-text' : 'text-slate-400 dark:text-slate-500'} />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Sidebar Actions */}
        <div className="space-y-4 pt-6 border-t border-sidebar-border mt-6 md:mt-0 select-none">
          <div className="space-y-0.5">
            <p className="text-[9px] text-slate-450 dark:text-slate-600 font-mono uppercase tracking-widest">Active User</p>
            <p className="text-xs text-slate-700 dark:text-slate-300 font-medium truncate max-w-[200px]" title={userEmail}>
              {userEmail}
            </p>
          </div>

          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 text-slate-500 dark:text-slate-400 hover:text-red-650 dark:hover:text-red-450 border border-sidebar-border hover:border-red-100 dark:hover:border-red-900/30 py-2.5 rounded-xl bg-secondary-bg hover:bg-red-50 dark:hover:bg-red-950/15 text-xs font-mono uppercase tracking-wider transition-all duration-300 cursor-pointer shadow-sm active:scale-[0.98]"
          >
            <LogOut size={13} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        <main className="flex-1 p-6 md:p-10 pb-16">
          {children}
        </main>
      </div>

    </div>
  ) : null;
}
