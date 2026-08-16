import React, { useState } from 'react';
import { Building, Wand2, Loader2, ChevronRight, Users, Code, HelpCircle, Lightbulb, DollarSign } from 'lucide-react';
import { geminiAI } from '../../lib/supabase';
import { Alert } from '../../components/ui/Alert';

interface CompanyGuide {
  overview: string;
  culture: string;
  process: string[];
  technical_topics: string[];
  hr_questions: string[];
  coding_topics: string[];
  tips: string[];
  salary: string;
}

const popularCompanies = ['Google', 'Amazon', 'Microsoft', 'Flipkart', 'Zomato', 'Swiggy', 'Infosys', 'TCS', 'Wipro', 'HCL', 'Accenture', 'Deloitte'];

export const CompanyPrep: React.FC = () => {
  const [company, setCompany] = useState('');
  const [guide, setGuide] = useState<CompanyGuide | null>(null);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<string>('');
  const [tab, setTab] = useState('overview');

  const search = async (name: string) => {
    const c = name || company;
    if (!c) { setAlert('Enter a company name.'); return; }
    setCompany(c);
    setLoading(true); setAlert('');
    try {
      const raw = await geminiAI('company_prep', { company: c });
      try {
        const match = raw.match(/\{[\s\S]*\}/);
        setGuide(JSON.parse(match?.[0] ?? raw));
      } catch {
        setGuide({ overview: raw, culture: '', process: [], technical_topics: [], hr_questions: [], coding_topics: [], tips: [], salary: '' });
      }
      setTab('overview');
    } catch { setAlert('Failed to get company guide. Check your API key.'); }
    setLoading(false);
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Building },
    { id: 'process', label: 'Process', icon: ChevronRight },
    { id: 'technical', label: 'Technical', icon: Code },
    { id: 'hr', label: 'HR Questions', icon: HelpCircle },
    { id: 'tips', label: 'Tips', icon: Lightbulb },
  ];

  return (
    <div className="space-y-6">
      {alert && <Alert type="error" message={alert} onClose={() => setAlert('')} />}

      <div className="card space-y-4">
        <h3 className="text-white font-bold text-lg">Company Preparation Guide</h3>
        <div className="flex gap-3">
          <input type="text" value={company} onChange={e => setCompany(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') search(''); }}
            className="input flex-1" placeholder="Enter company name (e.g. Google, Amazon, Infosys...)" />
          <button onClick={() => search('')} disabled={loading} className="btn-primary px-6">
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
          </button>
        </div>

        <div>
          <p className="text-xs text-surface-500 mb-2">Popular companies:</p>
          <div className="flex flex-wrap gap-2">
            {popularCompanies.map(c => (
              <button key={c} onClick={() => search(c)}
                className="px-2.5 py-1 text-xs bg-white/5 hover:bg-primary-600/20 hover:text-primary-300 border border-white/10 hover:border-primary-500/30 rounded-full text-surface-300 transition-all">
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {guide && (
        <div className="space-y-4">
          <div className="card">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center">
                <Building size={22} className="text-primary-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{company} Placement Guide</h2>
                {guide.salary && (
                  <div className="flex items-center gap-1 text-sm text-accent-400">
                    <DollarSign size={12} /> {guide.salary}
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-1 border-b border-white/10 pb-3 overflow-x-auto">
              {tabs.map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => setTab(id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-all ${tab === id ? 'bg-primary-600 text-white' : 'text-surface-400 hover:text-white hover:bg-white/10'}`}>
                  <Icon size={12} /> {label}
                </button>
              ))}
            </div>

            <div className="pt-4">
              {tab === 'overview' && (
                <div className="space-y-3">
                  <p className="text-surface-300 leading-relaxed">{guide.overview}</p>
                  {guide.culture && (
                    <>
                      <h4 className="text-white font-semibold">Culture</h4>
                      <p className="text-surface-300 leading-relaxed">{guide.culture}</p>
                    </>
                  )}
                </div>
              )}
              {tab === 'process' && (
                <div className="space-y-3">
                  {guide.process?.map((step, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-white/5 rounded-xl">
                      <span className="w-6 h-6 rounded-full bg-primary-600 text-white text-xs flex items-center justify-center font-bold shrink-0">{i + 1}</span>
                      <p className="text-surface-300 text-sm">{step}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'technical' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-white font-semibold mb-3">Technical Topics</h4>
                    <div className="flex flex-wrap gap-2">
                      {guide.technical_topics?.map(t => <span key={t} className="badge-primary text-xs">{t}</span>)}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold mb-3">Coding Topics</h4>
                    <div className="flex flex-wrap gap-2">
                      {guide.coding_topics?.map(t => <span key={t} className="badge-info text-xs">{t}</span>)}
                    </div>
                  </div>
                </div>
              )}
              {tab === 'hr' && (
                <div className="space-y-2">
                  {guide.hr_questions?.map((q, i) => (
                    <div key={i} className="p-3 bg-white/5 rounded-xl text-sm text-surface-300">
                      <span className="text-primary-400 font-medium">Q{i + 1}.</span> {q}
                    </div>
                  ))}
                </div>
              )}
              {tab === 'tips' && (
                <div className="space-y-2">
                  {guide.tips?.map((tip, i) => (
                    <div key={i} className="flex items-start gap-2 p-3 bg-accent-500/5 border border-accent-500/10 rounded-xl text-sm text-surface-300">
                      <Lightbulb size={14} className="text-yellow-400 mt-0.5 shrink-0" /> {tip}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
