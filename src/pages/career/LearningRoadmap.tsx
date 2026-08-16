import React, { useState, useEffect } from 'react';
import { BookOpen, Wand2, Loader2, ChevronDown, ChevronUp, CheckCircle as CheckCircleIcon, Target } from 'lucide-react';
import { supabase, geminiAI } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Alert } from '../../components/ui/Alert';
import type { LearningRoadmap } from '../../lib/types';

interface Phase {
  phase: number;
  title: string;
  duration: string;
  topics: string[];
  projects: string[];
  resources: string[];
  milestone: string;
}

export const LearningRoadmapPage: React.FC = () => {
  const { user, profile } = useAuth();
  const [roadmaps, setRoadmaps] = useState<LearningRoadmap[]>([]);
  const [activeRoadmap, setActiveRoadmap] = useState<LearningRoadmap | null>(null);
  const [config, setConfig] = useState({ targetRole: profile?.target_role ?? '', timeframe: '6-month' });
  const [generating, setGenerating] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [openPhase, setOpenPhase] = useState<number | null>(0);
  const [view, setView] = useState<'list' | 'generate'>('list');

  useEffect(() => { loadRoadmaps(); }, [user]);

  const loadRoadmaps = async () => {
    if (!user) return;
    const { data } = await supabase.from('learning_roadmaps').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    setRoadmaps(data ?? []);
    if (data && data.length > 0) setActiveRoadmap(data[0]);
  };

  const generate = async () => {
    if (!config.targetRole) { setAlert({ type: 'error', msg: 'Enter a target role.' }); return; }
    setGenerating(true); setAlert(null);
    try {
      const raw = await geminiAI('generate_roadmap', {
        targetRole: config.targetRole,
        currentSkills: profile?.skills ?? [],
        timeframe: config.timeframe,
      });
      let parsed: { phases: Phase[] };
      try {
        const match = raw.match(/\{[\s\S]*\}/);
        parsed = JSON.parse(match?.[0] ?? raw);
      } catch {
        parsed = { phases: [{ phase: 1, title: 'Foundation', duration: '4 weeks', topics: ['Core concepts'], projects: ['Mini project'], resources: [raw], milestone: 'Complete basics' }] };
      }

      if (user) {
        const { data } = await supabase.from('learning_roadmaps').insert({
          title: `${config.targetRole} Roadmap - ${config.timeframe}`,
          target_role: config.targetRole,
          content: parsed,
        }).select().single();
        if (data) { setActiveRoadmap(data); setRoadmaps(prev => [data, ...prev]); }
        setAlert({ type: 'success', msg: 'Roadmap generated!' });
        setView('list');
      }
    } catch {
      setAlert({ type: 'error', msg: 'Generation failed. Check your API key.' });
    }
    setGenerating(false);
  };

  const phases = activeRoadmap?.content?.phases ?? [];

  return (
    <div className="space-y-6">
      {alert && <Alert type={alert.type} message={alert.msg} onClose={() => setAlert(null)} />}

      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button onClick={() => setView('list')} className={view === 'list' ? 'btn-primary text-sm py-2' : 'btn-ghost text-sm py-2'}>
            <BookOpen size={14} /> My Roadmaps ({roadmaps.length})
          </button>
          <button onClick={() => setView('generate')} className={view === 'generate' ? 'btn-primary text-sm py-2' : 'btn-ghost text-sm py-2'}>
            <Wand2 size={14} /> Generate New
          </button>
        </div>
      </div>

      {view === 'generate' ? (
        <div className="max-w-lg mx-auto card space-y-4">
          <div className="text-center mb-2">
            <BookOpen size={28} className="text-primary-400 mx-auto mb-2" />
            <h3 className="text-white font-bold text-xl">Generate Learning Roadmap</h3>
            <p className="text-surface-400 text-sm">Get a personalized week-by-week study plan</p>
          </div>
          <div>
            <label className="input-label">Target Role</label>
            <input type="text" value={config.targetRole} onChange={e => setConfig(p => ({ ...p, targetRole: e.target.value }))}
              className="input" placeholder="Software Engineer, Data Scientist, ML Engineer..." />
          </div>
          <div>
            <label className="input-label">Timeframe</label>
            <div className="flex gap-2">
              {['3-month', '6-month', '1-year'].map(t => (
                <button key={t} onClick={() => setConfig(p => ({ ...p, timeframe: t }))}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${config.timeframe === t ? 'bg-primary-600 text-white' : 'bg-white/5 text-surface-300 hover:bg-white/10'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <button onClick={generate} disabled={generating} className="btn-primary w-full justify-center">
            {generating ? <><Loader2 size={14} className="animate-spin" /> Generating...</> : <><Wand2 size={14} /> Generate Roadmap</>}
          </button>
        </div>
      ) : (
        <div>
          {roadmaps.length > 1 && (
            <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
              {roadmaps.map(r => (
                <button key={r.id} onClick={() => setActiveRoadmap(r)}
                  className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${activeRoadmap?.id === r.id ? 'bg-primary-600 text-white' : 'bg-white/5 text-surface-300 hover:bg-white/10'}`}>
                  {r.title}
                </button>
              ))}
            </div>
          )}

          {activeRoadmap && phases.length > 0 ? (
            <div className="space-y-3">
              <div className="card mb-4">
                <h2 className="text-xl font-bold text-white">{activeRoadmap.title}</h2>
                <p className="text-surface-400 text-sm">Target: {activeRoadmap.target_role}</p>
                <div className="flex gap-2 mt-3">
                  <span className="badge-primary">{phases.length} Phases</span>
                  <span className="badge-info">{activeRoadmap.content?.phases?.reduce((a, p) => a + ' ' + p.duration, '').trim() || 'Custom Timeline'}</span>
                </div>
              </div>

              <div className="relative">
                <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-white/10" />
                {phases.map((phase, i) => (
                  <div key={i} className="relative pl-14 mb-4">
                    <div className="absolute left-3 top-3 w-5 h-5 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-bold z-10">
                      {phase.phase}
                    </div>
                    <div className="card hover:bg-white/10 transition-all">
                      <button className="w-full text-left" onClick={() => setOpenPhase(openPhase === i ? null : i)}>
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-white font-bold">{phase.title}</h3>
                            <p className="text-primary-400 text-xs">{phase.duration}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="badge-success text-xs">{phase.milestone}</span>
                            {openPhase === i ? <ChevronUp size={14} className="text-surface-400" /> : <ChevronDown size={14} className="text-surface-400" />}
                          </div>
                        </div>
                      </button>

                      {openPhase === i && (
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-white/10 pt-4">
                          <div>
                            <p className="text-xs font-semibold text-surface-400 mb-2 uppercase tracking-wide">Topics</p>
                            <ul className="space-y-1">
                              {phase.topics?.map((t, j) => (
                                <li key={j} className="text-xs text-surface-300 flex items-center gap-1.5">
                                  <Target size={10} className="text-primary-400" /> {t}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-surface-400 mb-2 uppercase tracking-wide">Projects</p>
                            <ul className="space-y-1">
                              {phase.projects?.map((p, j) => (
                                <li key={j} className="text-xs text-surface-300 flex items-center gap-1.5">
                                  <CheckCircleIcon size={10} className="text-accent-400" /> {p}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-surface-400 mb-2 uppercase tracking-wide">Resources</p>
                            <ul className="space-y-1">
                              {phase.resources?.map((r, j) => (
                                <li key={j} className="text-xs text-surface-300 flex items-center gap-1.5">
                                  <BookOpen size={10} className="text-cyan-400" /> {r}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="card text-center py-16">
              <BookOpen size={48} className="text-surface-600 mx-auto mb-4" />
              <h3 className="text-white font-bold text-xl mb-2">No Roadmaps Yet</h3>
              <p className="text-surface-400 mb-6">Generate your first personalized learning roadmap</p>
              <button onClick={() => setView('generate')} className="btn-primary">
                <Wand2 size={16} /> Generate Roadmap
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

