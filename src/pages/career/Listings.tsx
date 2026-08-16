import React, { useState, useEffect } from 'react';
import { Briefcase, MapPin, DollarSign, ExternalLink, Filter, Search, Building, Clock } from 'lucide-react';
import { supabase, geminiAI } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import type { Job, Internship } from '../../lib/types';

type ListType = 'jobs' | 'internships';

interface ListingsProps {
  type: ListType;
}

export const Listings: React.FC<ListingsProps> = ({ type }) => {
  const { profile } = useAuth();
  const [items, setItems] = useState<(Job | Internship)[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [aiRecs, setAiRecs] = useState('');
  const [gettingRecs, setGettingRecs] = useState(false);

  useEffect(() => { loadItems(); }, [type]);

  const loadItems = async () => {
    setLoading(true);
    const { data } = await supabase.from(type).select('*').eq('is_active', true).order('created_at', { ascending: false });
    setItems(data ?? []);
    setLoading(false);
  };

  const getAIRecs = async () => {
    setGettingRecs(true);
    try {
      const result = await geminiAI('internship_recommendation', { profile });
      setAiRecs(result);
    } catch { setAiRecs('AI recommendations unavailable. Check your API key.'); }
    setGettingRecs(false);
  };

  const filtered = items.filter(item => {
    const q = search.toLowerCase();
    return !q || item.title.toLowerCase().includes(q) || item.company.toLowerCase().includes(q) || (item.location ?? '').toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} className="input pl-9" placeholder={`Search ${type}...`} />
        </div>
        <button onClick={getAIRecs} disabled={gettingRecs} className="btn-primary text-sm py-2.5">
          {gettingRecs ? 'Getting Recommendations...' : 'AI Recommendations'}
        </button>
      </div>

      {/* AI Recommendations */}
      {aiRecs && (
        <div className="card bg-primary-500/5 border-primary-500/20">
          <p className="text-xs font-semibold text-primary-400 mb-2">AI Personalized Recommendations</p>
          <p className="text-sm text-surface-300 whitespace-pre-wrap">{aiRecs.slice(0, 800)}{aiRecs.length > 800 ? '...' : ''}</p>
        </div>
      )}

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm text-surface-400">
        <span>{filtered.length} {type} found</span>
        <span>|</span>
        <span>Active listings only</span>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-48 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const isJob = type === 'jobs';
            const job = isJob ? item as Job : null;
            const intern = !isJob ? item as Internship : null;
            return (
              <div key={item.id} className="card hover:bg-white/10 transition-all hover:-translate-y-1 group">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500/20 to-primary-600/10 flex items-center justify-center">
                    <Building size={18} className="text-primary-400" />
                  </div>
                  <span className={`badge text-xs ${isJob ? 'badge-info' : 'badge-success'}`}>
                    {isJob ? job?.job_type?.replace('_', ' ') : `${intern?.duration}`}
                  </span>
                </div>
                <h3 className="text-white font-bold mb-1">{item.title}</h3>
                <p className="text-primary-400 font-medium text-sm mb-3">{item.company}</p>

                <div className="space-y-1.5 mb-4">
                  {item.location && (
                    <div className="flex items-center gap-1.5 text-xs text-surface-400">
                      <MapPin size={10} /> {item.location}
                    </div>
                  )}
                  {isJob && job?.salary_range && (
                    <div className="flex items-center gap-1.5 text-xs text-accent-400">
                      <DollarSign size={10} /> {job.salary_range}
                    </div>
                  )}
                  {!isJob && intern?.stipend && (
                    <div className="flex items-center gap-1.5 text-xs text-accent-400">
                      <DollarSign size={10} /> {intern.stipend}
                    </div>
                  )}
                  {isJob && job?.experience_level && (
                    <div className="flex items-center gap-1.5 text-xs text-surface-400">
                      <Clock size={10} /> {job.experience_level} level
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-1 mb-4">
                  {item.requirements?.slice(0, 3).map(r => (
                    <span key={r} className="tag text-xs">{r}</span>
                  ))}
                  {(item.requirements?.length ?? 0) > 3 && (
                    <span className="tag text-xs">+{item.requirements.length - 3}</span>
                  )}
                </div>

                <p className="text-surface-400 text-xs mb-4 line-clamp-2">{item.description}</p>

                {item.apply_url && (
                  <a href={item.apply_url} target="_blank" rel="noreferrer"
                    className="btn-primary w-full justify-center text-xs py-2">
                    <ExternalLink size={12} /> Apply Now
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="card text-center py-12">
          <Briefcase size={40} className="text-surface-600 mx-auto mb-3" />
          <p className="text-surface-400">No {type} found matching your search</p>
        </div>
      )}
    </div>
  );
};
