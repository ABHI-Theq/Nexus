'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import ResearchDrawer from '@/components/ResearchDrawer';
import ScrollReveal from '@/components/ScrollReveal';
import { Search, Grid, SlidersHorizontal, ChevronLeft, ChevronRight, User, Briefcase, Activity, Calendar } from 'lucide-react';

export default function NetworkDirectory() {
  const [user, setUser] = useState<any>(null);
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [sort, setSort] = useState('name_asc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalContacts, setTotalContacts] = useState(0);
  const [activeResearch, setActiveResearch] = useState<any | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user: currentUser } }) => {
      if (currentUser) {
        setUser(currentUser);
      }
    });
  }, []);

  useEffect(() => {
    if (user) {
      fetchContacts();
    }
  }, [user, page, sort, company, position]);

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        userId: user.id,
        page: String(page),
        limit: '12',
        sort,
        search,
        company,
        position,
      });

      const res = await fetch(`/api/contacts?${queryParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setContacts(data.contacts || []);
        setTotalPages(data.pagination.totalPages || 1);
        setTotalContacts(data.pagination.total || 0);
      }
    } catch (err) {
      console.error('Directory fetch exception:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchContacts();
  };

  const handleResetFilters = () => {
    setSearch('');
    setCompany('');
    setPosition('');
    setSort('name_asc');
    setPage(1);
  };

  return (
    <div className="space-y-8 select-none">
      
      {/* Title block */}
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-[10px] font-mono text-badge-text uppercase tracking-widest bg-badge-bg px-2.5 py-1 rounded-md border border-badge-border w-fit">
          <Grid size={11} />
          Directory
        </div>
        <h2 className="text-lg font-bold text-slate-850 dark:text-white">
          Connections Directory
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-light">
          Browse, filter, and search through all your imported LinkedIn connections.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <ScrollReveal delay={100}>
        <form onSubmit={handleSearchSubmit} className="bg-bg-card border border-border-card p-6 rounded-3xl space-y-4 shadow-sm dark:shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, role..."
                className="w-full bg-bg-hover border border-border-card focus:border-primary/30 p-3 pl-9 rounded-xl text-xs placeholder-slate-450 dark:placeholder-slate-700 text-slate-800 dark:text-slate-200 outline-none transition"
              />
              <Search className="absolute left-3 top-3.5 text-slate-400 dark:text-slate-700" size={13} />
            </div>

            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Filter by company..."
              className="w-full bg-bg-hover border border-border-card focus:border-primary/30 p-3 rounded-xl text-xs placeholder-slate-450 dark:placeholder-slate-700 text-slate-800 dark:text-slate-200 outline-none transition"
            />

            <input
              type="text"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              placeholder="Filter by position..."
              className="w-full bg-bg-hover border border-border-card focus:border-primary/30 p-3 rounded-xl text-xs placeholder-slate-450 dark:placeholder-slate-700 text-slate-800 dark:text-slate-200 outline-none transition"
            />

            <select
              value={sort}
              onChange={(e) => { setSort(e.target.value); setPage(1); }}
              className="w-full bg-bg-hover border border-border-card focus:border-primary/30 p-3 rounded-xl text-xs text-slate-600 dark:text-slate-400 outline-none transition cursor-pointer"
            >
              <option value="name_asc">Name (A-Z)</option>
              <option value="name_desc">Name (Z-A)</option>
              <option value="date_desc">Connected: Newest</option>
              <option value="date_asc">Connected: Oldest</option>
            </select>

          </div>

          <div className="flex justify-between items-center pt-2">
            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase">
              Total connections matching: {totalContacts}
            </span>
            <div className="flex gap-2">
              <button 
                type="button"
                onClick={handleResetFilters}
                className="bg-transparent border border-secondary-border text-secondary-text hover:bg-bg-hover text-xs font-mono py-2 px-4 rounded-xl transition cursor-pointer"
              >
                Reset
              </button>
              <button 
                type="submit"
                className="bg-primary hover:bg-primary-hover text-primary-text font-bold text-xs font-mono py-2 px-5 rounded-xl transition cursor-pointer shadow-sm"
              >
                Apply filters
              </button>
            </div>
          </div>
        </form>
      </ScrollReveal>

      {/* Directory Grid */}
      <ScrollReveal delay={200}>
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-20 text-xs text-slate-500 animate-pulse">
              Loading directory...
            </div>
          ) : contacts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {contacts.map((item) => (
                <div 
                  key={item.id} 
                  className="bg-bg-card hover:bg-bg-hover border border-border-card p-5 rounded-3xl flex flex-col justify-between gap-4 transition-all duration-300 shadow-sm dark:shadow-md group relative overflow-hidden"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-border-card group-hover:bg-primary transition duration-300"></div>
                  
                  <div className="space-y-2">
                    <div className="space-y-0.5">
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 tracking-tight group-hover:text-slate-900 dark:group-hover:text-white transition">
                        {item.firstName} {item.lastName}
                      </h4>
                      <p className="text-xs text-slate-555 dark:text-slate-400 font-light leading-relaxed flex items-center gap-1.5">
                        <Briefcase size={12} className="text-slate-400 dark:text-slate-650 shrink-0" />
                        <span className="truncate">{item.position}</span>
                      </p>
                      <p className="text-[11px] text-slate-450 dark:text-slate-500 font-light truncate">
                        at <span className="text-slate-600 dark:text-slate-300 font-medium">{item.company}</span>
                      </p>
                    </div>

                    {item.email && (
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate hover:text-slate-700 dark:hover:text-slate-300 transition">
                        {item.email}
                      </p>
                    )}
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-border-card select-none">
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 font-mono flex items-center gap-1">
                      <Calendar size={11} className="text-slate-350 dark:text-slate-700" />
                      {item.connectedOn || 'Linked'}
                    </span>
                    <button 
                      onClick={() => setActiveResearch(item)}
                      className="text-[10px] font-mono font-bold bg-secondary-bg hover:bg-secondary-hover border border-secondary-border text-secondary-text px-3.5 py-1.5 rounded-xl transition cursor-pointer active:scale-95 shadow-sm"
                    >
                      Details
                    </button>
                  </div>

                </div>
              ))}
            </div>
          ) : (
            <div className="bg-bg-card border border-border-card p-20 rounded-3xl text-center space-y-2 select-none shadow-sm">
              <User size={28} className="mx-auto text-slate-300 dark:text-slate-800" />
              <p className="text-xs text-slate-500 dark:text-slate-605">
                No connections found matching your search criteria.
              </p>
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 pt-6">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 border border-border-card rounded-xl bg-bg-card hover:bg-bg-hover text-slate-500 dark:text-slate-450 hover:text-foreground disabled:text-slate-300 dark:disabled:text-slate-800 disabled:border-transparent transition-all cursor-pointer disabled:cursor-not-allowed shadow-sm"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs font-mono text-slate-550 dark:text-slate-450 tracking-widest">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 border border-border-card rounded-xl bg-bg-card hover:bg-bg-hover text-slate-500 dark:text-slate-450 hover:text-foreground disabled:text-slate-300 dark:disabled:text-slate-800 disabled:border-transparent transition-all cursor-pointer disabled:cursor-not-allowed shadow-sm"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}

        </div>
      </ScrollReveal>

      {/* Side deep research drawer */}
      <ResearchDrawer contact={activeResearch} onClose={() => setActiveResearch(null)} />

    </div>
  );
}
