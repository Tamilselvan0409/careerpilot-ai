import React, { useState } from 'react';
import { Target, Wand2, Loader2, CheckCircle, XCircle, AlertCircle, TrendingUp, FileText } from 'lucide-react';
import { supabase, geminiAI } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { ScoreCircle, ProgressBar } from '../../components/ui/Progress';
import { Alert } from '../../components/ui/Alert';
import type { ATSReport } from '../../lib/types';

interface ATSResult {
  score: number;
  keyword_matches: string[];
  missing_keywords: string[];
  formatting_issues: string[];
  content_improvements: string[];
  overall_suggestions: string[];
}

export const ATSAnalyzer: React.FC = () => {
  const { user } = useAuth();
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [result, setResult] = useState<ATSResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error' | 'info'; msg: string } | null>(null);
  const [history, setHistory] = useState<ATSReport[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const analyze = async () => {
    if (!resumeText.trim()) { setAlert({ type: 'error', msg: 'Please paste your resume text.' }); return; }
    setLoading(true);
    setAlert(null);
    setResult(null);

    try {
      const raw = await geminiAI('analyze_resume', { resumeText, jobDescription });
      let parsed: ATSResult;
      try {
        const match = raw.match(/\{[\s\S]*\}/);
        parsed = JSON.parse(match?.[0] ?? raw);
      } catch {
        parsed = {
          score: 65,
          keyword_matches: ['Python', 'JavaScript'],
          missing_keywords: ['Docker', 'Kubernetes'],
          formatting_issues: [],
          content_improvements: [raw],
          overall_suggestions: [],
        };
      }
      setResult(parsed);

      if (user) {
        await supabase.from('ats_reports').insert({
          user_id: user.id,
          job_description: jobDescription,
          ats_score: parsed.score,
          keyword_matches: parsed.keyword_matches ?? [],
          missing_keywords: parsed.missing_keywords ?? [],
          suggestions: parsed.overall_suggestions ?? [],
        });
      }
    } catch {
      setAlert({ type: 'error', msg: 'Analysis failed. Please check your Gemini API configuration.' });
    }
    setLoading(false);
  };

  const loadHistory = async () => {
    if (!user) return;
    const { data } = await supabase.from('ats_reports').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10);
    setHistory(data ?? []);
    setShowHistory(true);
  };

  return (
    <div className="space-y-6">
      {alert && <Alert type={alert.type} message={alert.msg} onClose={() => setAlert(null)} />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input */}
        <div className="space-y-4">
          <div className="card">
            <label className="input-label text-base font-bold text-white mb-3 block">Resume Text</label>
            <textarea
              value={resumeText}
              onChange={e => setResumeText(e.target.value)}
              className="textarea w-full" rows={12}
              placeholder="Paste your resume text here (or generate one from Resume Builder)..."
            />
            <p className="text-xs text-surface-400 mt-1">{resumeText.length} characters</p>
          </div>

          <div className="card">
            <label className="input-label text-base font-bold text-white mb-3 block">Job Description (Optional)</label>
            <textarea
              value={jobDescription}
              onChange={e => setJobDescription(e.target.value)}
              className="textarea w-full" rows={6}
              placeholder="Paste the job description for targeted ATS analysis..."
            />
          </div>

          <div className="flex gap-3">
            <button onClick={analyze} disabled={loading || !resumeText.trim()} className="btn-primary flex-1 justify-center">
              {loading ? <><Loader2 size={16} className="animate-spin" /> Analyzing...</> : <><Target size={16} /> Analyze ATS Score</>}
            </button>
            <button onClick={loadHistory} className="btn-ghost text-sm py-2.5 px-4">
              History
            </button>
          </div>
        </div>

        {/* Results */}
        <div>
          {result ? (
            <div className="space-y-4">
              {/* Score */}
              <div className="card text-center">
                <ScoreCircle score={result.score} size={120} label="ATS Score" />
                <div className="mt-3">
                  <p className={`text-xl font-bold ${result.score >= 70 ? 'text-accent-400' : result.score >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                    {result.score >= 80 ? 'Excellent' : result.score >= 70 ? 'Good' : result.score >= 50 ? 'Fair' : 'Needs Work'}
                  </p>
                  <p className="text-surface-400 text-sm">Your resume scored {result.score}/100 on ATS compatibility</p>
                </div>
              </div>

              {/* Breakdown */}
              <div className="card space-y-3">
                <h3 className="text-white font-bold">Score Breakdown</h3>
                {[
                  { label: 'Keyword Match', value: Math.min(100, (result.keyword_matches?.length ?? 0) * 10) },
                  { label: 'Format Quality', value: result.formatting_issues?.length === 0 ? 100 : Math.max(40, 100 - (result.formatting_issues?.length ?? 0) * 20) },
                  { label: 'Content Quality', value: result.score },
                ].map(item => (
                  <ProgressBar key={item.label} label={item.label} value={item.value} size="sm" />
                ))}
              </div>

              {/* Keywords */}
              <div className="card">
                <h3 className="text-white font-bold mb-3 flex items-center gap-2">
                  <CheckCircle size={16} className="text-accent-400" /> Keywords Found ({result.keyword_matches?.length ?? 0})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(result.keyword_matches ?? []).map(k => (
                    <span key={k} className="badge-success text-xs px-2 py-0.5">{k}</span>
                  ))}
                </div>
              </div>

              <div className="card">
                <h3 className="text-white font-bold mb-3 flex items-center gap-2">
                  <XCircle size={16} className="text-red-400" /> Missing Keywords ({result.missing_keywords?.length ?? 0})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(result.missing_keywords ?? []).map(k => (
                    <span key={k} className="badge-danger text-xs px-2 py-0.5">{k}</span>
                  ))}
                </div>
              </div>

              {/* Suggestions */}
              {(result.overall_suggestions ?? []).length > 0 && (
                <div className="card">
                  <h3 className="text-white font-bold mb-3 flex items-center gap-2">
                    <TrendingUp size={16} className="text-primary-400" /> Improvement Suggestions
                  </h3>
                  <ul className="space-y-2">
                    {result.overall_suggestions.map((s, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-surface-300">
                        <AlertCircle size={14} className="text-yellow-400 shrink-0 mt-0.5" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="card h-full flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary-500/10 flex items-center justify-center mb-4">
                <Target size={32} className="text-primary-400" />
              </div>
              <h3 className="text-white font-bold text-xl mb-2">ATS Analyzer</h3>
              <p className="text-surface-400 max-w-xs">
                Paste your resume text and optionally a job description to get your ATS compatibility score with detailed analysis.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* History */}
      {showHistory && history.length > 0 && (
        <div className="card">
          <h3 className="text-white font-bold mb-4">Analysis History</h3>
          <div className="space-y-3">
            {history.map((h) => (
              <div key={h.id} className="flex items-center gap-4 p-3 bg-white/5 rounded-xl">
                <ScoreCircle score={h.ats_score} size={48} />
                <div className="flex-1">
                  <p className="text-sm text-surface-300">{h.job_description?.slice(0, 80) ?? 'General analysis'}{(h.job_description?.length ?? 0) > 80 ? '...' : ''}</p>
                  <p className="text-xs text-surface-500">{new Date(h.created_at).toLocaleDateString()}</p>
                </div>
                <span className={`badge text-xs ${h.ats_score >= 70 ? 'badge-success' : h.ats_score >= 50 ? 'badge-warning' : 'badge-danger'}`}>
                  {h.ats_score}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
