import React, { useState, useEffect } from 'react';
import { TrendingUp, Plus, Trash2, CheckCircle, Clock, X, Save, Target, Award, BookOpen, Code, Brain, BarChart3 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Alert } from '../../components/ui/Alert';
import { ProgressBar } from '../../components/ui/Progress';
import { LoadingSpinner } from '../../components/ui/Loading';
import type { Progress as ProgressType } from '../../lib/types';

const categoryIcons: Record<string, { icon: typeof Target; color: string; iconColor: string }> = {
  interview: { icon: Brain, color: 'from-blue-600/20 to-blue-700/5', iconColor: 'text-blue-400' },
  quiz: { icon: BarChart3, color: 'from-purple-600/20 to-purple-700/5', iconColor: 'text-purple-400' },
  skill: { icon: Code, color: 'from-green-600/20 to-green-700/5', iconColor: 'text-green-400' },
  learning: { icon: BookOpen, color: 'from-cyan-600/20 to-cyan-700/5', iconColor: 'text-cyan-400' },
  certification: { icon: Award, color: 'from-yellow-600/20 to-yellow-700/5', iconColor: 'text-yellow-400' },
  other: { icon: Target, color: 'from-primary-600/20 to-primary-700/5', iconColor: 'text-primary-400' },
};

const statusConfig: Record<string, { label: string; badge: string; icon: typeof Clock }> = {
  not_started: { label: 'Not Started', badge: 'badge-warning', icon: Clock },
  in_progress: { label: 'In Progress', badge: 'badge-info', icon: TrendingUp },
  completed: { label: 'Completed', badge: 'badge-success', icon: CheckCircle },
};

export const ProgressPage: React.FC = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<ProgressType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<string>('all');
  const [form, setForm] = useState({ category: 'skill', item_name: '', status: 'not_started', notes: '', score: '' });
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  useEffect(() => { loadItems(); }, [user]);

  const loadItems = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('progress')
      .select('*')
      .eq('user_id', user.id)
      .neq('category', 'portfolio_project')
      .order('updated_at', { ascending: false });
    setItems((data as ProgressType[]) ?? []);
    setLoading(false);
  };

  const save = async () => {
    if (!form.item_name) { setAlert({ type: 'error', msg: 'Item name is required.' }); return; }
    setSaving(true);
    setAlert(null);
    try {
      await supabase.from('progress').insert({
        user_id: user!.id,
        category: form.category,
        item_name: form.item_name,
        status: form.status,
        notes: form.notes || null,
        score: form.score ? parseInt(form.score) : null,
      });
      setForm({ category: 'skill', item_name: '', status: 'not_started', notes: '', score: '' });
      setShowForm(false);
      await loadItems();
      setAlert({ type: 'success', msg: 'Progress item added!' });
    } catch {
      setAlert({ type: 'error', msg: 'Failed to save progress item.' });
    }
    setSaving(false);
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('progress').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
    loadItems();
  };

  const del = async (id: string) => {
    await supabase.from('progress').delete().eq('id', id);
    loadItems();
  };

  const filtered = filter === 'all' ? items : items.filter(i => i.category === filter);

  const stats = {
    total: items.length,
    completed: items.filter(i => i.status === 'completed').length,
    inProgress: items.filter(i => i.status === 'in_progress').length,
    notStarted: items.filter(i => i.status === 'not_started').length,
  };
  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {alert && <Alert type={alert.type} message={alert.msg} onClose={() => setAlert(null)} />}

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-600/20 flex items-center justify-center">
            <TrendingUp size={20} className="text-primary-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Progress Tracker</h2>
            <p className="text-sm text-surface-400">Track your learning and preparation milestones</p>
          </div>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary text-sm">
          <Plus size={16} /> Add Item
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="text-xs text-surface-400 mb-1">Total Items</div>
          <div className="text-2xl font-bold text-white">{stats.total}</div>
        </div>
        <div className="card">
          <div className="text-xs text-surface-400 mb-1">Completed</div>
          <div className="text-2xl font-bold text-accent-400">{stats.completed}</div>
        </div>
        <div className="card">
          <div className="text-xs text-surface-400 mb-1">In Progress</div>
          <div className="text-2xl font-bold text-blue-400">{stats.inProgress}</div>
        </div>
        <div className="card">
          <div className="text-xs text-surface-400 mb-1">Completion Rate</div>
          <div className="text-2xl font-bold text-primary-400">{completionRate}%</div>
        </div>
      </div>

      {/* Overall Progress */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-white font-semibold">Overall Progress</h3>
          <span className="text-sm text-surface-400">{stats.completed} / {stats.total} completed</span>
        </div>
        <ProgressBar value={completionRate} size="lg" showValue={false} />
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'skill', 'interview', 'quiz', 'learning', 'certification'].map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all capitalize ${filter === cat ? 'bg-primary-600 text-white' : 'glass text-surface-300 hover:text-white hover:bg-white/10'}`}
          >
            {cat === 'all' ? 'All Items' : cat}
          </button>
        ))}
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="card border border-primary-500/20">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Add Progress Item</h3>
            <button onClick={() => setShowForm(false)} className="text-surface-400 hover:text-white">
              <X size={18} />
            </button>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="input-label">Category</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="select">
                  <option value="skill">Skill</option>
                  <option value="interview">Interview</option>
                  <option value="quiz">Quiz</option>
                  <option value="learning">Learning</option>
                  <option value="certification">Certification</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="input-label">Status</label>
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="select">
                  <option value="not_started">Not Started</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
            <div>
              <label className="input-label">Item Name</label>
              <input type="text" value={form.item_name} onChange={e => setForm({ ...form, item_name: e.target.value })} className="input" placeholder="e.g., Learn React, Practice DSA, Complete AWS Certification" />
            </div>
            <div>
              <label className="input-label">Notes (optional)</label>
              <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="textarea" rows={2} placeholder="Additional notes..." />
            </div>
            <div>
              <label className="input-label">Score (optional)</label>
              <input type="number" value={form.score} onChange={e => setForm({ ...form, score: e.target.value })} className="input" placeholder="e.g., 85" />
            </div>
            <button onClick={save} disabled={saving} className="btn-primary w-full justify-center">
              {saving ? <LoadingSpinner size="sm" /> : <Save size={16} />}
              Add Item
            </button>
          </div>
        </div>
      )}

      {/* Items List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-20 rounded-2xl" />)}
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map(item => {
            const cfg = categoryIcons[item.category] ?? categoryIcons.other;
            const Icon = cfg.icon;
            const status = statusConfig[item.status] ?? statusConfig.not_started;
            const StatusIcon = status.icon;
            return (
              <div key={item.id} className="card hover:bg-white/5 transition-all group">
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cfg.color} flex items-center justify-center shrink-0`}>
                    <Icon size={18} className={cfg.iconColor} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="text-white font-semibold text-sm">{item.item_name}</h3>
                      <span className={status.badge}>
                        <StatusIcon size={10} className="mr-0.5" /> {status.label}
                      </span>
                    </div>
                    {item.notes && <p className="text-surface-400 text-xs mb-2">{item.notes}</p>}
                    {item.score !== null && (
                      <div className="mt-2">
                        <ProgressBar value={item.score} size="sm" label="Score" />
                      </div>
                    )}
                    <div className="flex gap-1 mt-2">
                      {item.status !== 'completed' && (
                        <button onClick={() => updateStatus(item.id, 'completed')} className="text-xs text-accent-400 hover:text-accent-300 flex items-center gap-1">
                          <CheckCircle size={12} /> Mark Complete
                        </button>
                      )}
                      {item.status === 'not_started' && (
                        <button onClick={() => updateStatus(item.id, 'in_progress')} className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 ml-3">
                          <TrendingUp size={12} /> Start
                        </button>
                      )}
                      <button onClick={() => del(item.id)} className="text-xs text-surface-500 hover:text-red-400 flex items-center gap-1 ml-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 size={12} /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card text-center py-12">
          <Target size={40} className="text-surface-600 mx-auto mb-4" />
          <p className="text-surface-400 mb-4">No progress items yet. Start tracking your preparation journey.</p>
          <button onClick={() => setShowForm(true)} className="btn-primary text-sm">
            <Plus size={16} /> Add Your First Item
          </button>
        </div>
      )}
    </div>
  );
};
