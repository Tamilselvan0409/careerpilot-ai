import React, { useState, useEffect } from 'react';
import { Folder, Plus, Trash2, ExternalLink, Github, Edit, X, Save, Award, Briefcase, Code } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Alert } from '../../components/ui/Alert';
import { LoadingSpinner } from '../../components/ui/Loading';

interface Project {
  id: string;
  title: string;
  description: string;
  tech_stack: string[];
  github_url: string;
  live_url: string;
}

export const PortfolioPage: React.FC = () => {
  const { user, profile } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', description: '', tech_stack: '', github_url: '', live_url: '' });
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  useEffect(() => { loadProjects(); }, [user]);

  const loadProjects = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('category', 'portfolio_project')
      .order('created_at', { ascending: false });
    
    const mapped: Project[] = (data ?? []).map((item: Record<string, unknown>) => ({
      id: item.id as string,
      title: item.item_name as string,
      description: (item.notes as string) ?? '',
      tech_stack: Array.isArray(item.score) ? (item.score as unknown as string[]) : [],
      github_url: (item.notes as string) ?? '',
      live_url: '',
    }));
    setProjects(mapped);
    setLoading(false);
  };

  const save = async () => {
    if (!form.title) { setAlert({ type: 'error', msg: 'Project title is required.' }); return; }
    setSaving(true);
    setAlert(null);
    try {
      if (editingId) {
        await supabase.from('progress').update({
          item_name: form.title,
          notes: form.description,
        }).eq('id', editingId);
      } else {
        await supabase.from('progress').insert({
          user_id: user!.id,
          category: 'portfolio_project',
          item_name: form.title,
          notes: form.description,
          status: 'completed',
        });
      }
      setForm({ title: '', description: '', tech_stack: '', github_url: '', live_url: '' });
      setShowForm(false);
      setEditingId(null);
      await loadProjects();
      setAlert({ type: 'success', msg: editingId ? 'Project updated!' : 'Project added!' });
    } catch {
      setAlert({ type: 'error', msg: 'Failed to save project.' });
    }
    setSaving(false);
  };

  const edit = (p: Project) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      description: p.description,
      tech_stack: p.tech_stack.join(', '),
      github_url: p.github_url,
      live_url: p.live_url,
    });
    setShowForm(true);
  };

  const del = async (id: string) => {
    await supabase.from('progress').delete().eq('id', id);
    loadProjects();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {alert && <Alert type={alert.type} message={alert.msg} onClose={() => setAlert(null)} />}

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-600/20 flex items-center justify-center">
            <Folder size={20} className="text-primary-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Portfolio Builder</h2>
            <p className="text-sm text-surface-400">Showcase your projects and achievements</p>
          </div>
        </div>
        <button onClick={() => { setEditingId(null); setForm({ title: '', description: '', tech_stack: '', github_url: '', live_url: '' }); setShowForm(true); }} className="btn-primary text-sm">
          <Plus size={16} /> Add Project
        </button>
      </div>

      <div className="card bg-gradient-to-br from-primary-600/10 to-accent-600/5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-xl">
            {profile?.full_name?.[0] ?? 'U'}
          </div>
          <div className="flex-1">
            <h3 className="text-white font-bold text-lg">{profile?.full_name ?? 'Student'}</h3>
            <p className="text-surface-400 text-sm">{profile?.target_role ?? 'Aspiring Software Engineer'}</p>
            <div className="flex flex-wrap gap-2 mt-2">
              {profile?.skills?.slice(0, 5).map(s => (
                <span key={s} className="tag">{s}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="card border border-primary-500/20">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">{editingId ? 'Edit Project' : 'New Project'}</h3>
            <button onClick={() => { setShowForm(false); setEditingId(null); }} className="text-surface-400 hover:text-white">
              <X size={18} />
            </button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="input-label">Project Title</label>
              <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="input" placeholder="E-commerce Platform" />
            </div>
            <div>
              <label className="input-label">Description</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="textarea" rows={3} placeholder="Brief description of your project..." />
            </div>
            <div>
              <label className="input-label">Tech Stack (comma-separated)</label>
              <input type="text" value={form.tech_stack} onChange={e => setForm({ ...form, tech_stack: e.target.value })} className="input" placeholder="React, Node.js, MongoDB" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="input-label">GitHub URL</label>
                <input type="url" value={form.github_url} onChange={e => setForm({ ...form, github_url: e.target.value })} className="input" placeholder="https://github.com/username/project" />
              </div>
              <div>
                <label className="input-label">Live URL</label>
                <input type="url" value={form.live_url} onChange={e => setForm({ ...form, live_url: e.target.value })} className="input" placeholder="https://myproject.com" />
              </div>
            </div>
            <button onClick={save} disabled={saving} className="btn-primary w-full justify-center">
              {saving ? <LoadingSpinner size="sm" /> : <Save size={16} />}
              {editingId ? 'Update Project' : 'Add Project'}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(2)].map((_, i) => <div key={i} className="skeleton h-48 rounded-2xl" />)}
        </div>
      ) : projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map(p => (
            <div key={p.id} className="card hover:bg-white/10 transition-all group">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-primary-600/20 flex items-center justify-center">
                  <Code size={18} className="text-primary-400" />
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => edit(p)} className="p-1.5 text-surface-400 hover:text-white hover:bg-white/10 rounded-lg transition-all">
                    <Edit size={14} />
                  </button>
                  <button onClick={() => del(p.id)} className="p-1.5 text-surface-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <h3 className="text-white font-semibold mb-1">{p.title}</h3>
              <p className="text-surface-400 text-sm mb-3 line-clamp-2">{p.description || 'No description provided.'}</p>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {p.tech_stack.map(t => (
                  <span key={t} className="badge-info">{t}</span>
                ))}
              </div>
              <div className="flex gap-2">
                {p.github_url && (
                  <a href={p.github_url} target="_blank" rel="noopener noreferrer" className="btn-ghost text-xs py-1.5 px-3">
                    <Github size={12} /> Code
                  </a>
                )}
                {p.live_url && (
                  <a href={p.live_url} target="_blank" rel="noopener noreferrer" className="btn-ghost text-xs py-1.5 px-3">
                    <ExternalLink size={12} /> Live
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : !showForm ? (
        <div className="card text-center py-12">
          <Folder size={40} className="text-surface-600 mx-auto mb-4" />
          <p className="text-surface-400 mb-4">No projects yet. Add your first project to build your portfolio.</p>
          <button onClick={() => setShowForm(true)} className="btn-primary text-sm">
            <Plus size={16} /> Add Your First Project
          </button>
        </div>
      ) : null}

      {projects.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <div className="card text-center">
            <Folder size={20} className="text-primary-400 mx-auto mb-2" />
            <div className="text-2xl font-bold text-white">{projects.length}</div>
            <div className="text-xs text-surface-400">Projects</div>
          </div>
          <div className="card text-center">
            <Award size={20} className="text-accent-400 mx-auto mb-2" />
            <div className="text-2xl font-bold text-white">{profile?.skills?.length ?? 0}</div>
            <div className="text-xs text-surface-400">Skills</div>
          </div>
          <div className="card text-center">
            <Briefcase size={20} className="text-blue-400 mx-auto mb-2" />
            <div className="text-2xl font-bold text-white">{profile?.target_role ? '1' : '0'}</div>
            <div className="text-xs text-surface-400">Target Role</div>
          </div>
        </div>
      )}
    </div>
  );
};
