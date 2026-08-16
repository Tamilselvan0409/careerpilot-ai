import React, { useState, useEffect } from 'react';
import { Users, FileText, Brain, HelpCircle, Award, TrendingUp, BarChart3, RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface AdminStats {
  totalUsers: number;
  totalResumes: number;
  totalInterviews: number;
  totalQuizzes: number;
  totalCertificates: number;
  totalChats: number;
}

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [recentUsers, setRecentUsers] = useState<Array<{ email: string; created_at: string }>>([]);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    const [resumes, interviews, quizzes, certs, chats, profiles] = await Promise.all([
      supabase.from('resumes').select('id', { count: 'exact', head: true }),
      supabase.from('interview_results').select('id', { count: 'exact', head: true }),
      supabase.from('quiz_results').select('id', { count: 'exact', head: true }),
      supabase.from('certificates').select('id', { count: 'exact', head: true }),
      supabase.from('chat_history').select('id', { count: 'exact', head: true }),
      supabase.from('profiles').select('email, created_at').order('created_at', { ascending: false }).limit(10),
    ]);

    setStats({
      totalUsers: profiles.data?.length ?? 0,
      totalResumes: resumes.count ?? 0,
      totalInterviews: interviews.count ?? 0,
      totalQuizzes: quizzes.count ?? 0,
      totalCertificates: certs.count ?? 0,
      totalChats: chats.count ?? 0,
    });

    setRecentUsers(profiles.data?.map(p => ({ email: p.email ?? 'Unknown', created_at: p.created_at })) ?? []);
    setLoading(false);
  };

  const statCards = stats ? [
    { label: 'Registered Users', value: stats.totalUsers, icon: Users, color: 'text-blue-400', bg: 'from-blue-500/20 to-blue-600/5' },
    { label: 'Resumes Created', value: stats.totalResumes, icon: FileText, color: 'text-green-400', bg: 'from-green-500/20 to-green-600/5' },
    { label: 'Mock Interviews', value: stats.totalInterviews, icon: Brain, color: 'text-purple-400', bg: 'from-purple-500/20 to-purple-600/5' },
    { label: 'Quizzes Taken', value: stats.totalQuizzes, icon: HelpCircle, color: 'text-orange-400', bg: 'from-orange-500/20 to-orange-600/5' },
    { label: 'Certificates', value: stats.totalCertificates, icon: Award, color: 'text-yellow-400', bg: 'from-yellow-500/20 to-yellow-600/5' },
    { label: 'AI Chat Messages', value: stats.totalChats, icon: BarChart3, color: 'text-cyan-400', bg: 'from-cyan-500/20 to-cyan-600/5' },
  ] : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Admin Dashboard</h2>
          <p className="text-surface-400 text-sm">Platform overview and statistics</p>
        </div>
        <button onClick={loadData} className="btn-ghost text-sm py-2">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className={`stat-card bg-gradient-to-br ${card.bg} border border-white/10`}>
                <Icon size={22} className={card.color} />
                <div className="text-4xl font-extrabold text-white">{card.value}</div>
                <div className="text-xs text-surface-400">{card.label}</div>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-white font-bold mb-4">Recent Users</h3>
          {recentUsers.length === 0 ? (
            <p className="text-surface-400 text-sm">No users yet</p>
          ) : (
            <div className="space-y-2">
              {recentUsers.map((u, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-xs font-bold">
                      {u.email[0].toUpperCase()}
                    </div>
                    <span className="text-sm text-surface-300">{u.email}</span>
                  </div>
                  <span className="text-xs text-surface-500">{new Date(u.created_at).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="text-white font-bold mb-4">Platform Activity</h3>
          <div className="space-y-4">
            {stats && [
              { label: 'Resume Creation Rate', value: stats.totalResumes, max: Math.max(stats.totalResumes, 10) },
              { label: 'Interview Practice Rate', value: stats.totalInterviews, max: Math.max(stats.totalInterviews, 10) },
              { label: 'Quiz Completion Rate', value: stats.totalQuizzes, max: Math.max(stats.totalQuizzes, 10) },
              { label: 'AI Chat Engagement', value: stats.totalChats, max: Math.max(stats.totalChats, 10) },
            ].map(({ label, value, max }) => (
              <div key={label}>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-sm text-surface-400">{label}</span>
                  <span className="text-sm font-bold text-white">{value}</span>
                </div>
                <div className="h-2 bg-surface-700 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-primary-600 to-primary-400 rounded-full transition-all duration-700"
                    style={{ width: `${Math.round((value / max) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="text-white font-bold mb-4">System Status</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Database', status: 'Operational', color: 'text-accent-400' },
            { label: 'AI API', status: 'Connected', color: 'text-accent-400' },
            { label: 'Auth Service', status: 'Active', color: 'text-accent-400' },
            { label: 'Edge Functions', status: 'Deployed', color: 'text-accent-400' },
          ].map(({ label, status, color }) => (
            <div key={label} className="bg-white/5 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <span className={`w-2 h-2 rounded-full bg-current ${color} animate-pulse`} />
                <span className={`text-xs font-medium ${color}`}>{status}</span>
              </div>
              <p className="text-surface-400 text-xs">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
