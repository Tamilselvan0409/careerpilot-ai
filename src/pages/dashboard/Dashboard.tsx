import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard, FileText, Brain, Target, TrendingUp, Star,
  Award, Briefcase, Code, Clock, ArrowRight, ChevronRight,
  BookOpen, BarChart3, Plus, Zap, Bell,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { ProgressBar, ScoreCircle } from '../../components/ui/Progress';
import { LoadingSpinner } from '../../components/ui/Loading';
import type { NavPage, QuizResult, InterviewResult } from '../../lib/types';

interface DashboardStats {
  resumeCount: number;
  interviewCount: number;
  quizCount: number;
  certificateCount: number;
  avgQuizScore: number;
  avgInterviewScore: number;
}

interface DashboardProps {
  onNavigate: (page: NavPage) => void;
}

const quickActions = [
  { id: 'chatbot' as NavPage, label: 'AI Chat', icon: Brain, color: 'from-blue-600/30 to-blue-700/10', iconColor: 'text-blue-400' },
  { id: 'resume-builder' as NavPage, label: 'Build Resume', icon: FileText, color: 'from-green-600/30 to-green-700/10', iconColor: 'text-green-400' },
  { id: 'ats-analyzer' as NavPage, label: 'Analyze ATS', icon: Target, color: 'from-purple-600/30 to-purple-700/10', iconColor: 'text-purple-400' },
  { id: 'hr-interview' as NavPage, label: 'HR Interview', icon: Code, color: 'from-orange-600/30 to-orange-700/10', iconColor: 'text-orange-400' },
  { id: 'technical-interview' as NavPage, label: 'Tech Interview', icon: Code, color: 'from-cyan-600/30 to-cyan-700/10', iconColor: 'text-cyan-400' },
  { id: 'roadmap' as NavPage, label: 'My Roadmap', icon: BookOpen, color: 'from-pink-600/30 to-pink-700/10', iconColor: 'text-pink-400' },
  { id: 'aptitude-quiz' as NavPage, label: 'Aptitude Test', icon: BarChart3, color: 'from-yellow-600/30 to-yellow-700/10', iconColor: 'text-yellow-400' },
  { id: 'placement-score' as NavPage, label: 'My Score', icon: Star, color: 'from-red-600/30 to-red-700/10', iconColor: 'text-red-400' },
];

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<Array<{ type: string; label: string; time: string; score?: number }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    loadStats();
  }, [user]);

  const loadStats = async () => {
    if (!user) return;
    setLoading(true);

    const [resumes, interviews, quizzes, certs] = await Promise.all([
      supabase.from('resumes').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
      supabase.from('interview_results').select('overall_score').eq('user_id', user.id),
      supabase.from('quiz_results').select('score, created_at').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('certificates').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
    ]);

    const interviewData = (interviews.data ?? []) as InterviewResult[];
    const quizData = (quizzes.data ?? []) as QuizResult[];

    const avgInterview = interviewData.length > 0
      ? Math.round(interviewData.reduce((s, i) => s + i.overall_score, 0) / interviewData.length)
      : 0;

    const avgQuiz = quizData.length > 0
      ? Math.round(quizData.reduce((s, q) => s + q.score, 0) / quizData.length)
      : 0;

    setStats({
      resumeCount: resumes.count ?? 0,
      interviewCount: interviewData.length,
      quizCount: quizData.length,
      certificateCount: certs.count ?? 0,
      avgQuizScore: avgQuiz,
      avgInterviewScore: avgInterview,
    });

    // Build recent activity
    const activity: Array<{ type: string; label: string; time: string; score?: number }> = [];
    
    const { data: recentInterviews } = await supabase
      .from('interview_results')
      .select('interview_type, overall_score, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(3);

    const { data: recentQuizzes } = await supabase
      .from('quiz_results')
      .select('quiz_type, score, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(3);

    recentInterviews?.forEach(i => activity.push({
      type: 'interview', label: `${i.interview_type} Interview`,
      time: new Date(i.created_at).toLocaleDateString(), score: i.overall_score,
    }));
    recentQuizzes?.forEach(q => activity.push({
      type: 'quiz', label: `${q.quiz_type} Quiz`,
      time: new Date(q.created_at).toLocaleDateString(), score: q.score,
    }));

    activity.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
    setRecentActivity(activity.slice(0, 5));
    setLoading(false);
  };

  const skillProgress = profile?.skills?.slice(0, 5).map((skill, i) => ({
    skill, level: [75, 60, 85, 50, 70][i % 5],
  })) ?? [];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const firstName = profile?.full_name?.split(' ')[0] ?? 'Student';

  const placementScore = Math.min(100, Math.round(
    (stats ? (stats.avgInterviewScore + stats.avgQuizScore) / 2 : 0) * 0.6 +
    (profile?.skills?.length ?? 0) * 2 +
    (stats?.certificateCount ?? 0) * 5 +
    (stats?.resumeCount ?? 0) * 10
  ));

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="relative glass rounded-2xl p-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-600/10 via-transparent to-accent-600/5 pointer-events-none" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-sm text-primary-400 font-medium mb-1 flex items-center gap-2">
              <Zap size={12} /> Powered by AI
            </div>
            <h2 className="text-2xl font-bold text-white">{greeting}, {firstName}! 👋</h2>
            <p className="text-surface-400 mt-1">
              {profile?.target_role ? `Working toward: ${profile.target_role}` : 'Set your target role to get personalized guidance'}
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {profile?.college && (
                <span className="tag"><Briefcase size={10} /> {profile.college}</span>
              )}
              {profile?.branch && <span className="tag">{profile.branch}</span>}
              {profile?.year && <span className="tag">Year {profile.year}</span>}
              {profile?.cgpa && <span className="tag">CGPA: {profile.cgpa}</span>}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <ScoreCircle score={placementScore} size={90} label="Readiness" />
            </div>
            <div className="space-y-2">
              <button onClick={() => onNavigate('placement-score')} className="btn-primary text-sm py-2 px-4 w-full justify-center">
                <Star size={14} /> Full Score
              </button>
              <button onClick={() => onNavigate('profile')} className="btn-secondary text-sm py-2 px-4 w-full justify-center">
                Update Profile
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Resumes Created', value: stats?.resumeCount ?? 0, icon: FileText, color: 'text-blue-400', bg: 'from-blue-500/20 to-blue-600/5', action: 'resume-builder' as NavPage },
            { label: 'Interviews Done', value: stats?.interviewCount ?? 0, icon: Brain, color: 'text-green-400', bg: 'from-green-500/20 to-green-600/5', action: 'hr-interview' as NavPage },
            { label: 'Quizzes Taken', value: stats?.quizCount ?? 0, icon: BarChart3, color: 'text-purple-400', bg: 'from-purple-500/20 to-purple-600/5', action: 'aptitude-quiz' as NavPage },
            { label: 'Certificates', value: stats?.certificateCount ?? 0, icon: Award, color: 'text-yellow-400', bg: 'from-yellow-500/20 to-yellow-600/5', action: 'certificates' as NavPage },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button key={card.label} onClick={() => onNavigate(card.action)}
                className={`stat-card bg-gradient-to-br ${card.bg} border border-white/10 hover:border-white/20 hover:-translate-y-1 transition-all cursor-pointer`}>
                <Icon size={20} className={card.color} />
                <div className="text-3xl font-bold text-white">{card.value}</div>
                <div className="text-xs text-surface-400">{card.label}</div>
              </button>
            );
          })}
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold text-lg">Quick Actions</h3>
        </div>
        <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button key={action.id} onClick={() => onNavigate(action.id)}
                className="flex flex-col items-center gap-2 p-3 glass rounded-xl hover:bg-white/10 transition-all hover:-translate-y-1 group">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <Icon size={18} className={action.iconColor} />
                </div>
                <span className="text-xs text-surface-300 font-medium text-center leading-tight">{action.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Skills Progress */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-white font-bold">Skills Overview</h3>
            <button onClick={() => onNavigate('profile')} className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">
              Edit <ChevronRight size={12} />
            </button>
          </div>
          {profile?.skills && profile.skills.length > 0 ? (
            <div className="space-y-4">
              {skillProgress.map(({ skill, level }) => (
                <ProgressBar key={skill} label={skill} value={level} size="sm" />
              ))}
              {profile.skills.length > 5 && (
                <p className="text-xs text-surface-400 text-center">+{profile.skills.length - 5} more skills</p>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <Target size={32} className="text-surface-600 mx-auto mb-3" />
              <p className="text-surface-400 text-sm">Add your skills in Profile to see progress</p>
              <button onClick={() => onNavigate('profile')} className="btn-primary text-xs py-1.5 px-4 mt-3">
                <Plus size={12} /> Add Skills
              </button>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-white font-bold">Recent Activity</h3>
            <button onClick={() => onNavigate('analytics')} className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">
              View All <ChevronRight size={12} />
            </button>
          </div>
          {recentActivity.length > 0 ? (
            <div className="space-y-3">
              {recentActivity.map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.type === 'interview' ? 'bg-blue-500/20' : 'bg-purple-500/20'}`}>
                    {item.type === 'interview' ? <Brain size={14} className="text-blue-400" /> : <BarChart3 size={14} className="text-purple-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{item.label}</p>
                    <p className="text-xs text-surface-400">{item.time}</p>
                  </div>
                  {item.score !== undefined && (
                    <span className={`badge text-xs ${item.score >= 70 ? 'badge-success' : item.score >= 50 ? 'badge-warning' : 'badge-danger'}`}>
                      {item.score}%
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Clock size={32} className="text-surface-600 mx-auto mb-3" />
              <p className="text-surface-400 text-sm">No activity yet. Start practicing!</p>
              <button onClick={() => onNavigate('hr-interview')} className="btn-primary text-xs py-1.5 px-4 mt-3">
                <Zap size={12} /> Practice Now
              </button>
            </div>
          )}
        </div>

        {/* Readiness Breakdown */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-white font-bold">Readiness Breakdown</h3>
            <button onClick={() => onNavigate('placement-score')} className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">
              Details <ChevronRight size={12} />
            </button>
          </div>
          <div className="space-y-4">
            {[
              { label: 'Technical Skills', value: stats?.avgInterviewScore ?? 0, color: 'from-blue-600 to-blue-400' },
              { label: 'Aptitude', value: stats?.avgQuizScore ?? 0, color: 'from-purple-600 to-purple-400' },
              { label: 'Profile Completeness', value: getProfileCompletion(profile), color: 'from-green-600 to-green-400' },
              { label: 'Certifications', value: Math.min(100, (stats?.certificateCount ?? 0) * 25), color: 'from-yellow-600 to-yellow-400' },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-sm text-surface-400">{item.label}</span>
                  <span className="text-sm font-semibold text-white">{item.value}%</span>
                </div>
                <div className="h-2 bg-surface-700 rounded-full overflow-hidden">
                  <div className={`h-full bg-gradient-to-r ${item.color} rounded-full transition-all duration-700`} style={{ width: `${item.value}%` }} />
                </div>
              </div>
            ))}
          </div>

          <button onClick={() => onNavigate('skill-gap')} className="w-full mt-5 btn-primary text-sm py-2.5 justify-center">
            <Target size={14} /> Analyze Skill Gaps
          </button>
        </div>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            title: 'Generate Your Resume',
            desc: 'AI creates an ATS-optimized resume tailored to your target role.',
            icon: FileText, action: 'resume-builder' as NavPage, color: 'from-blue-600/20 to-blue-700/5', iconColor: 'text-blue-400', cta: 'Build Resume',
          },
          {
            title: 'Start AI Interview',
            desc: 'Practice with realistic HR and technical interview simulations.',
            icon: Brain, action: 'hr-interview' as NavPage, color: 'from-green-600/20 to-green-700/5', iconColor: 'text-green-400', cta: 'Start Interview',
          },
          {
            title: 'Get Learning Roadmap',
            desc: 'Get a personalized week-by-week roadmap to your dream role.',
            icon: BookOpen, action: 'roadmap' as NavPage, color: 'from-purple-600/20 to-purple-700/5', iconColor: 'text-purple-400', cta: 'View Roadmap',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className={`card bg-gradient-to-br ${item.color} hover:bg-white/10 transition-all hover:-translate-y-1 cursor-pointer group`}
              onClick={() => onNavigate(item.action)}>
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <Icon size={22} className={item.iconColor} />
                </div>
                <div className="flex-1">
                  <h3 className="text-white font-semibold mb-1">{item.title}</h3>
                  <p className="text-surface-400 text-sm mb-4">{item.desc}</p>
                  <div className={`flex items-center gap-1 text-sm font-medium ${item.iconColor}`}>
                    {item.cta} <ArrowRight size={14} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

function getProfileCompletion(profile: { full_name?: string | null; college?: string | null; branch?: string | null; skills?: string[]; bio?: string | null; linkedin_url?: string | null; github_url?: string | null; target_role?: string | null } | null): number {
  if (!profile) return 0;
  const fields = [profile.full_name, profile.college, profile.branch, profile.bio, profile.linkedin_url, profile.github_url, profile.target_role];
  const filled = fields.filter(Boolean).length;
  const skillsScore = Math.min(30, (profile.skills?.length ?? 0) * 5);
  return Math.round((filled / fields.length) * 70 + skillsScore);
}
