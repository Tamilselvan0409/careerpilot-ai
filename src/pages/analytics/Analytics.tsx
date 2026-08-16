import React, { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Brain, HelpCircle, Target } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import type { InterviewResult, QuizResult } from '../../lib/types';

export const Analytics: React.FC = () => {
  const { user } = useAuth();
  const [interviews, setInterviews] = useState<InterviewResult[]>([]);
  const [quizzes, setQuizzes] = useState<QuizResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase.from('interview_results').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20),
      supabase.from('quiz_results').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20),
    ]).then(([i, q]) => {
      setInterviews(i.data ?? []);
      setQuizzes(q.data ?? []);
      setLoading(false);
    });
  }, [user]);

  const avgInterviewScore = interviews.length ? Math.round(interviews.reduce((a, i) => a + i.overall_score, 0) / interviews.length) : 0;
  const avgQuizScore = quizzes.length ? Math.round(quizzes.reduce((a, q) => a + q.score, 0) / quizzes.length) : 0;
  const hrInterviews = interviews.filter(i => i.interview_type === 'HR').length;
  const techInterviews = interviews.filter(i => i.interview_type === 'Technical').length;

  const scoreBarHeight = (score: number) => `${Math.max(4, score)}%`;

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Interviews', value: interviews.length, icon: Brain, color: 'text-blue-400', bg: 'from-blue-500/20 to-blue-600/5' },
          { label: 'Avg Interview Score', value: `${avgInterviewScore}%`, icon: Target, color: 'text-green-400', bg: 'from-green-500/20 to-green-600/5' },
          { label: 'Total Quizzes', value: quizzes.length, icon: HelpCircle, color: 'text-purple-400', bg: 'from-purple-500/20 to-purple-600/5' },
          { label: 'Avg Quiz Score', value: `${avgQuizScore}%`, icon: TrendingUp, color: 'text-yellow-400', bg: 'from-yellow-500/20 to-yellow-600/5' },
        ].map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className={`stat-card bg-gradient-to-br ${c.bg} border border-white/10`}>
              <Icon size={20} className={c.color} />
              <div className="text-3xl font-bold text-white">{c.value}</div>
              <div className="text-xs text-surface-400">{c.label}</div>
            </div>
          );
        })}
      </div>

      {/* Interview Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-white font-bold mb-4 flex items-center gap-2">
            <Brain size={16} className="text-primary-400" /> Interview Performance
          </h3>
          {interviews.length === 0 ? (
            <div className="text-center py-8 text-surface-400 text-sm">No interview data yet</div>
          ) : (
            <div>
              {/* Bar Chart */}
              <div className="flex items-end gap-1 h-40 mb-2">
                {interviews.slice(0, 10).reverse().map((i, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className={`w-full rounded-t-sm transition-all ${i.overall_score >= 70 ? 'bg-accent-500' : i.overall_score >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                      style={{ height: scoreBarHeight(i.overall_score) }}
                    />
                    <span className="text-xs text-surface-500 transform -rotate-45 origin-left whitespace-nowrap" style={{ fontSize: '9px' }}>
                      {i.interview_type?.[0]}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-surface-500 text-center">Last {Math.min(10, interviews.length)} interviews</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="bg-blue-500/10 rounded-xl p-3 text-center">
              <p className="text-xl font-bold text-white">{hrInterviews}</p>
              <p className="text-xs text-surface-400">HR Interviews</p>
            </div>
            <div className="bg-purple-500/10 rounded-xl p-3 text-center">
              <p className="text-xl font-bold text-white">{techInterviews}</p>
              <p className="text-xs text-surface-400">Technical</p>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-white font-bold mb-4 flex items-center gap-2">
            <HelpCircle size={16} className="text-purple-400" /> Quiz Performance
          </h3>
          {quizzes.length === 0 ? (
            <div className="text-center py-8 text-surface-400 text-sm">No quiz data yet</div>
          ) : (
            <div>
              <div className="flex items-end gap-1 h-40 mb-2">
                {quizzes.slice(0, 10).reverse().map((q, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className={`w-full rounded-t-sm ${q.score >= 70 ? 'bg-accent-500' : q.score >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                      style={{ height: scoreBarHeight(q.score) }}
                    />
                    <span style={{ fontSize: '9px' }} className="text-surface-500 text-xs">Q</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-surface-500 text-center">Last {Math.min(10, quizzes.length)} quizzes</p>
            </div>
          )}

          <div className="mt-4 space-y-2">
            {Object.entries(quizzes.reduce((acc, q) => { const type = q.quiz_type.split(' - ')[0]; acc[type] = (acc[type] ?? 0) + 1; return acc; }, {} as Record<string, number>)).map(([type, count]) => (
              <div key={type} className="flex items-center justify-between text-sm">
                <span className="text-surface-300">{type}</span>
                <span className="badge-primary text-xs">{count} taken</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="card">
        <h3 className="text-white font-bold mb-4">Activity History</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                {['Type', 'Topic', 'Score', 'Date'].map(h => (
                  <th key={h} className="text-left py-2 px-3 text-surface-400 font-medium text-xs">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...interviews.map(i => ({ type: i.interview_type + ' Interview', topic: i.topic ?? '-', score: i.overall_score, date: i.created_at })),
                ...quizzes.map(q => ({ type: 'Quiz', topic: q.quiz_type, score: q.score, date: q.created_at }))
              ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 15).map((row, i) => (
                <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-2.5 px-3 text-surface-300">{row.type}</td>
                  <td className="py-2.5 px-3 text-surface-400">{row.topic}</td>
                  <td className="py-2.5 px-3">
                    <span className={`badge text-xs ${row.score >= 70 ? 'badge-success' : row.score >= 50 ? 'badge-warning' : 'badge-danger'}`}>
                      {row.score}%
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-surface-500 text-xs">{new Date(row.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {interviews.length === 0 && quizzes.length === 0 && (
            <div className="text-center py-8 text-surface-400">No activity recorded yet. Start practicing!</div>
          )}
        </div>
      </div>
    </div>
  );
};
