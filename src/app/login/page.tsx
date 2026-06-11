'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { ShieldCheck, Zap, Sun, Moon } from 'lucide-react';

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" className="mr-2">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
  </svg>
);

export default function Login() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    // Sync UI icon state with active theme
    const isDark = document.documentElement.classList.contains('dark');
    setTheme(isDark ? 'dark' : 'light');

    // If user is already authenticated, redirect them to dashboard
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        router.push('/dashboard');
      }
    });
  }, [router]);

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

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMsg('');
    
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
    }
  };

  const handleDeveloperBypass = async () => {
    setLoading(true);
    setErrorMsg('');
    const devEmail = 'developer@nexus.ai';
    const devPassword = 'developer-auth-pass-999';

    // Try to login standard user
    const { error: loginError } = await supabase.auth.signInWithPassword({
      email: devEmail,
      password: devPassword
    });

    if (loginError) {
      // If account does not exist, register it automatically
      const { error: signUpError } = await supabase.auth.signUp({
        email: devEmail,
        password: devPassword
      });

      if (signUpError) {
        setErrorMsg(signUpError.message);
        setLoading(false);
        return;
      }

      // Re-sign in after registration
      const { error: retryError } = await supabase.auth.signInWithPassword({
        email: devEmail,
        password: devPassword
      });

      if (retryError) {
        setErrorMsg(retryError.message);
        setLoading(false);
        return;
      }
    }

    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4 relative overflow-hidden font-sans bg-grid-pattern">
      {/* Premium ambient light effects */}
      <div className="absolute top-0 -left-4 w-96 h-96 bg-emerald-500/5 dark:bg-emerald-900/10 rounded-full blur-3xl -z-10 animate-pulse"></div>
      <div className="absolute bottom-0 -right-4 w-96 h-96 bg-blue-500/5 dark:bg-blue-900/10 rounded-full blur-3xl -z-10 animate-pulse" style={{ animationDuration: '8s' }}></div>

      {/* Theme Toggle Button */}
      <div className="absolute top-6 right-6">
        <button
          onClick={toggleTheme}
          className="p-2.5 bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-center transition shadow-sm hover:scale-105 active:scale-95 cursor-pointer"
          title="Toggle Theme"
        >
          {theme === 'dark' ? (
            <Sun size={14} className="text-amber-400 animate-pulse" />
          ) : (
            <Moon size={14} className="text-indigo-600" />
          )}
        </button>
      </div>

      <div className="w-full max-w-sm bg-white dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-slate-900 p-8 rounded-3xl space-y-6 shadow-md dark:shadow-[0_0_50px_-12px_rgba(16,185,129,0.15)] transition-all">
        <div className="text-center space-y-2 select-none">
          <div className="inline-flex items-center justify-center p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl mb-2">
            <ShieldCheck size={28} className="text-emerald-500 dark:text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-200 text-center">
            Sign In to Nexus
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
            Access your relationship intelligence dashboard
          </p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 p-3.5 rounded-2xl text-[11px] font-mono text-center leading-relaxed">
            {errorMsg.toUpperCase()}
          </div>
        )}

        <div className="space-y-3 pt-2">
          <button 
            onClick={handleGoogleSignIn} 
            disabled={loading}
            className="w-full bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 font-bold py-3.5 rounded-2xl text-xs transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed uppercase font-mono tracking-wider cursor-pointer shadow-sm hover:border-slate-300 dark:hover:border-slate-700"
          >
            <GoogleIcon />
            {loading ? 'Signing In...' : 'Sign In with Google'}
          </button>

          <button 
            onClick={handleDeveloperBypass} 
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-hover text-primary-text font-bold py-3.5 rounded-2xl text-xs transition-all duration-300 flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed uppercase font-mono tracking-wider cursor-pointer transform active:scale-95"
          >
            <Zap size={14} className="animate-pulse text-amber-300" />
            {loading ? 'Authenticating...' : 'Developer Quick Sign-In'}
          </button>
        </div>

        <div className="text-center select-none pt-4 border-t border-slate-200 dark:border-slate-900">
          <span className="text-[9px] text-slate-400 dark:text-slate-600 font-mono tracking-widest uppercase">
            Workspace Version // 1.1.0
          </span>
        </div>
      </div>
    </div>
  );
}