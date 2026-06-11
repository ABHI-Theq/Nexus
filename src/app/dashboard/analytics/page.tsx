'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import ScrollReveal from '@/components/ScrollReveal';
import { BarChart3, TrendingUp, Users, Building2, Briefcase } from 'lucide-react';

interface DistributionItem {
  name: string;
  count: number;
}

interface TimelineItem {
  year: string;
  count: number;
}

export default function NetworkAnalytics() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [companies, setCompanies] = useState<DistributionItem[]>([]);
  const [positions, setPositions] = useState<DistributionItem[]>([]);
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user: currentUser } }) => {
      if (currentUser) {
        setUser(currentUser);
      }
    });
  }, []);

  useEffect(() => {
    if (user) {
      fetchAnalytics();
    }
  }, [user]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setCompanies(data.topCompanies || []);
        setPositions(data.topPositions || []);
        setTimeline(data.timeline || []);
        setTotalCount(data.totalCount || 0);
      }
    } catch (err) {
      console.error('Analytics extraction exception:', err);
    } finally {
      setLoading(false);
    }
  };

  const getMaxCount = (list: any[]) => {
    if (list.length === 0) return 1;
    return Math.max(...list.map(item => item.count));
  };

  return (
    <div className="space-y-8 select-none">
      
      {/* Title block */}
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-[10px] font-mono text-badge-text uppercase tracking-widest bg-badge-bg px-2.5 py-1 rounded-md border border-badge-border w-fit">
          <BarChart3 size={11} />
          Insights
        </div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">
          Network Analytics
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-light">
          Analyze company distributions, job roles, and your network growth over time.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-24 text-xs text-slate-500 animate-pulse bg-grid-pattern">
          Loading analytics...
        </div>
      ) : totalCount > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Core summary metrics card */}
          <ScrollReveal delay={100} className="lg:col-span-2">
            <div className="bg-bg-card border border-border-card rounded-3xl p-6 flex items-center justify-between shadow-sm dark:shadow-xl relative overflow-hidden">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>
              <div className="space-y-1">
                <span className="text-[9px] text-slate-500 dark:text-slate-400 font-mono uppercase tracking-widest flex items-center gap-1">
                  <Users size={12} className="text-badge-text" />
                  Total Connections
                </span>
                <h3 className="text-xl font-bold text-slate-800 dark:text-white leading-none">
                  {totalCount} Connections Mapped
                </h3>
              </div>
              <TrendingUp size={24} className="text-slate-300 dark:text-slate-800 shrink-0" />
            </div>
          </ScrollReveal>

          {/* Top Companies Chart */}
          <ScrollReveal delay={200}>
            <div className="bg-bg-card border border-border-card p-6 rounded-3xl shadow-sm dark:shadow-xl space-y-6 min-h-[360px] flex flex-col justify-between">
              <div className="space-y-1 border-b border-border-card pb-3">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-850 dark:text-slate-200 flex items-center gap-2">
                  <Building2 size={13} className="text-badge-text" />
                  Top Employers
                </h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">Distribution of your connections by current employer.</p>
              </div>

              <div className="space-y-4.5 flex-1 pt-3">
                {companies.map((company, index) => {
                  const max = getMaxCount(companies);
                  const widthPct = Math.max(8, (company.count / max) * 100);

                  return (
                    <div key={company.name} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-700 dark:text-slate-300 font-light truncate max-w-[200px]">{company.name}</span>
                        <span className="text-slate-500 dark:text-slate-400 font-mono font-semibold">{company.count} {company.count === 1 ? 'person' : 'people'}</span>
                      </div>
                      <div className="w-full bg-bg-hover h-2 rounded-full overflow-hidden border border-border-card">
                        <div 
                          className="bg-primary h-full rounded-full transition-all duration-1000 dark:shadow-[0_0_8px_var(--color-primary-glow)]"
                          style={{ width: `${widthPct}%`, transitionDelay: `${index * 100}ms` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </ScrollReveal>

          {/* Top Job Roles Chart */}
          <ScrollReveal delay={300}>
            <div className="bg-bg-card border border-border-card p-6 rounded-3xl shadow-sm dark:shadow-xl space-y-6 min-h-[360px] flex flex-col justify-between">
              <div className="space-y-1 border-b border-border-card pb-3">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-850 dark:text-slate-200 flex items-center gap-2">
                  <Briefcase size={13} className="text-badge-text" />
                  Job Roles
                </h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">Breakdown of connections by job title.</p>
              </div>

              <div className="space-y-4.5 flex-1 pt-3">
                {positions.map((pos, index) => {
                  const max = getMaxCount(positions);
                  const widthPct = Math.max(8, (pos.count / max) * 100);

                  return (
                    <div key={pos.name} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-700 dark:text-slate-300 font-light truncate max-w-[200px]">{pos.name}</span>
                        <span className="text-slate-500 dark:text-slate-400 font-mono font-semibold">{pos.count} {pos.count === 1 ? 'person' : 'people'}</span>
                      </div>
                      <div className="w-full bg-bg-hover h-2 rounded-full overflow-hidden border border-border-card">
                        <div 
                          className="bg-primary h-full rounded-full transition-all duration-1000 dark:shadow-[0_0_8px_var(--color-primary-glow)]"
                          style={{ width: `${widthPct}%`, transitionDelay: `${index * 100}ms` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </ScrollReveal>

          {/* Growth Timeline Chart */}
          <ScrollReveal delay={400} className="lg:col-span-2">
            <div className="bg-bg-card border border-border-card p-6 rounded-3xl shadow-sm dark:shadow-xl space-y-6 min-h-[320px]">
              <div className="space-y-1 border-b border-border-card pb-3">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-850 dark:text-slate-200">
                  Growth Over Time
                </h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">Total connections added by calendar year.</p>
              </div>

              {/* Bar graph alignment */}
              <div className="flex items-end justify-around gap-2 h-44 pt-6 select-none relative">
                {timeline.map((item, index) => {
                  const max = getMaxCount(timeline);
                  const heightPct = Math.max(10, (item.count / max) * 100);

                  return (
                    <div key={item.year} className="flex flex-col items-center gap-2 flex-1 group">
                      <div className="opacity-0 group-hover:opacity-100 transition duration-300 bg-bg-card border border-border-card text-[10px] font-mono text-badge-text py-1 px-2.5 rounded-lg absolute -top-2 shadow-sm z-10">
                        {item.count} {item.count === 1 ? 'Connection' : 'Connections'}
                      </div>
                      <div className="w-full max-w-[28px] bg-bg-hover border border-border-card rounded-lg overflow-hidden h-32 flex items-end">
                        <div 
                          className="bg-primary opacity-30 group-hover:opacity-100 w-full transition-all duration-300"
                          style={{ height: `${heightPct}%`, transitionDelay: `${index * 100}ms` }}
                        ></div>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">{item.year}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </ScrollReveal>

        </div>
      ) : (
        <div className="bg-bg-card border border-border-card p-24 rounded-3xl text-center select-none space-y-2 shadow-sm">
          <Users size={28} className="mx-auto text-slate-300 dark:text-slate-800" />
          <p className="text-xs text-slate-500 dark:text-slate-600">
            Import your contacts to view network charts and insights.
          </p>
        </div>
      )}

    </div>
  );
}

