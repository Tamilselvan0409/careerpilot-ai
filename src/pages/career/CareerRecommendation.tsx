import React, { useState } from 'react';
import { Compass, Wand2, Loader2, ChevronRight, BookOpen, Target, TrendingUp, Briefcase, CheckCircle } from 'lucide-react';
import { supabase, geminiAI } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Alert } from '../../components/ui/Alert';

interface CareerPath {
  title: string;
  description: string;
  skills_needed: string[];
  salary: string;
  companies: string[];
  timeline: string;
}

export const CareerRecommendation: React.FC = () => {
  const { user, profile } = useAuth();
  const [result, setResult] = useState<{ careers: CareerPath[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [selected, setSelected] = useState<CareerPath | null>(null);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const generate = async (isRegenerate = false) => {
    if (!profile) { setAlert({ type: 'error', msg: 'Please complete your profile first.' }); return; }
    if (loading || regenerating) return;
    if (isRegenerate) { setRegenerating(true); } else { setLoading(true); }
    setAlert(null);
    try {
      const raw = await geminiAI('career_recommendation', { profile });
      let parsed: { careers: CareerPath[] };
      try {
        const match = raw.match(/\{[\s\S]*\}/);
        parsed = JSON.parse(match?.[0] ?? raw);
      } catch {
        parsed = { careers: [{ title: 'Software Engineer', description: raw, skills_needed: profile.skills ?? [], salary: '8-15 LPA', companies: ['TCS', 'Infosys', 'Wipro'], timeline: '3-6 months' }] };
      }
      setResult(parsed);
      if (user) {
        await supabase.from('career_reports').insert({ report_type: 'career_recommendation', content: parsed });
      }
      if (isRegenerate) setAlert({ type: 'success', msg: 'Fresh recommendations generated!' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate recommendations. Please try again.';
      setAlert({ type: 'error', msg: `Failed to generate recommendations: ${msg}` });
    } finally {
      setLoading(false);
      setRegenerating(false);
    }
  };

  if (selected) {
    return (
      <div className="space-y-4 animate-fade-in">
        <button onClick={() => setSelected(null)} className="btn-ghost text-sm py-2">
          ← Back to Recommendations
        </button>
        <div className="card">
          <h2 className="text-2xl font-bold text-white mb-2">{selected.title}</h2>
          <p className="text-surface-300 leading-relaxed mb-6">{selected.description}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                <Target size={14} className="text-primary-400" /> Required Skills
              </h4>
              <div className="flex flex-wrap gap-2">
                {selected.skills_needed?.map(s => (
                  <span key={s} className="badge-primary text-xs px-2.5 py-1">{s}</span>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                <Briefcase size={14} className="text-accent-400" /> Top Companies
              </h4>
              <div className="flex flex-wrap gap-2">
                {selected.companies?.map(c => (
                  <span key={c} className="badge-success text-xs px-2.5 py-1">{c}</span>
                ))}
              </div>
            </div>

            <div className="card bg-white/5">
              <p className="text-xs text-surface-400 mb-1">Expected Salary</p>
              <p className="text-xl font-bold text-white">{selected.salary}</p>
            </div>

            <div className="card bg-white/5">
              <p className="text-xs text-surface-400 mb-1">Preparation Timeline</p>
              <p className="text-xl font-bold text-white">{selected.timeline}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {alert && <Alert type={alert.type} message={alert.msg} onClose={() => setAlert(null)} />}

      {!result ? (
        <div className="max-w-xl mx-auto text-center space-y-6">
          <div className="card py-10">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-500/20 to-primary-600/10 flex items-center justify-center mx-auto mb-6">
              <Compass size={36} className="text-primary-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">AI Career Recommendations</h2>
            <p className="text-surface-400 mb-6">
              Based on your skills, education, and interests, our AI will suggest the top 5 career paths best suited for you with salary information and roadmaps.
            </p>

            <div className="text-left space-y-2 mb-8">
              {[
                `Branch: ${profile?.branch ?? 'Not set'}`,
                `Skills: ${profile?.skills?.join(', ') ?? 'Not set'}`,
                `Target: ${profile?.target_role ?? 'Not set'}`,
                `CGPA: ${profile?.cgpa ?? 'Not set'}`,
              ].map(item => (
                <div key={item} className="flex items-center gap-2 text-sm text-surface-300">
                  <ChevronRight size={12} className="text-primary-400" /> {item}
                </div>
              ))}
            </div>

            <button onClick={() => generate(false)} disabled={loading} className="btn-primary w-full justify-center text-base py-3.5">
              {loading ? <><Loader2 size={16} className="animate-spin" /> Analyzing Your Profile...</> : <><Wand2 size={16} /> Get AI Career Recommendations</>}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-white font-bold text-xl">Your Career Recommendations</h3>
            <button onClick={() => generate(true)} disabled={loading || regenerating} className="btn-ghost text-sm py-2">
              {regenerating ? <><Loader2 size={12} className="animate-spin" /> Regenerating...</> : <><Wand2 size={12} /> Regenerate</>}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {result.careers?.map((career, i) => (
              <div key={i} onClick={() => setSelected(career)}
                className="card hover:bg-white/10 transition-all hover:-translate-y-1 cursor-pointer group">
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg ${['bg-blue-500/20', 'bg-green-500/20', 'bg-purple-500/20', 'bg-orange-500/20', 'bg-pink-500/20'][i % 5]}`}>
                    {i + 1}
                  </div>
                  <ChevronRight size={14} className="text-surface-500 group-hover:text-primary-400 transition-colors mt-1" />
                </div>
                <h3 className="text-white font-bold mb-1">{career.title}</h3>
                <p className="text-surface-400 text-sm mb-4 line-clamp-2">{career.description}</p>
                <div className="flex items-center justify-between text-xs">
                  <span className="badge-success px-2 py-0.5">{career.salary}</span>
                  <span className="text-surface-500">{career.timeline}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const SkillGapAnalysis: React.FC = () => {
  const { profile } = useAuth();
  const [targetRole, setTargetRole] = useState(profile?.target_role ?? '');
  const [result, setResult] = useState<{
    have: string[]; critical_missing: string[]; nice_to_have: string[];
    learning_order: string[]; resources: Record<string, string[]>;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<string>('');

  const analyze = async () => {
    if (!targetRole) { setAlert('Enter a target role.'); return; }
    setLoading(true); setAlert('');
    try {
      const raw = await geminiAI('skill_gap_analysis', { currentSkills: profile?.skills ?? [], targetRole });
      try {
        const match = raw.match(/\{[\s\S]*\}/);
        setResult(JSON.parse(match?.[0] ?? raw));
      } catch {
        setResult({ have: profile?.skills ?? [], critical_missing: ['Based on AI analysis'], nice_to_have: [], learning_order: [raw], resources: {} });
      }
    } catch { setAlert('Analysis failed. Check your API key.'); }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {alert && <Alert type="error" message={alert} onClose={() => setAlert('')} />}
      
      <div className="max-w-lg mx-auto card space-y-4">
        <div className="text-center mb-2">
          <Target size={28} className="text-primary-400 mx-auto mb-2" />
          <h3 className="text-white font-bold text-xl">Skill Gap Analysis</h3>
          <p className="text-surface-400 text-sm">Discover what skills you need for your dream role</p>
        </div>
        <div>
          <label className="input-label">Target Role</label>
          <input type="text" value={targetRole} onChange={e => setTargetRole(e.target.value)} className="input" placeholder="Software Engineer at Google, ML Engineer..." />
        </div>
        <div>
          <label className="input-label">Your Current Skills</label>
          <div className="flex flex-wrap gap-1.5 p-3 bg-white/5 rounded-xl min-h-[60px]">
            {(profile?.skills ?? []).map(s => <span key={s} className="badge-primary text-xs">{s}</span>)}
            {(!profile?.skills?.length) && <p className="text-surface-500 text-xs">Add skills in your profile</p>}
          </div>
        </div>
        <button onClick={analyze} disabled={loading} className="btn-primary w-full justify-center">
          {loading ? <><Loader2 size={14} className="animate-spin" /> Analyzing...</> : <><Target size={14} /> Analyze Skill Gap</>}
        </button>
      </div>

      {result && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card">
            <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
              <CheckCircle size={16} className="text-accent-400" /> Skills You Have
            </h4>
            <div className="flex flex-wrap gap-2">
              {result.have?.map(s => <span key={s} className="badge-success text-xs">{s}</span>)}
            </div>
          </div>

          <div className="card">
            <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
              <TrendingUp size={16} className="text-red-400" /> Critical Missing Skills
            </h4>
            <div className="flex flex-wrap gap-2">
              {result.critical_missing?.map(s => <span key={s} className="badge-danger text-xs">{s}</span>)}
            </div>
          </div>

          <div className="card">
            <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
              <BookOpen size={16} className="text-yellow-400" /> Learning Order
            </h4>
            <ol className="space-y-1.5">
              {result.learning_order?.map((s, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-surface-300">
                  <span className="w-5 h-5 rounded-full bg-primary-600/20 text-primary-400 text-xs flex items-center justify-center">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
          </div>

          <div className="card">
            <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
              <Briefcase size={16} className="text-primary-400" /> Nice to Have
            </h4>
            <div className="flex flex-wrap gap-2">
              {result.nice_to_have?.map(s => <span key={s} className="badge-info text-xs">{s}</span>)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


