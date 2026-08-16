import React, { useState } from 'react';
import { FileText, Wand2, Loader2, Copy, Download } from 'lucide-react';
import { geminiAI } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Alert } from '../../components/ui/Alert';

export const CoverLetter: React.FC = () => {
  const { profile } = useAuth();
  const [form, setForm] = useState({ jobTitle: '', company: '', jobDesc: '', tone: 'professional' });
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    if (!form.jobTitle || !form.company) { setAlert({ type: 'error', msg: 'Please enter job title and company name.' }); return; }
    setLoading(true); setAlert(null);
    try {
      const res = await geminiAI('generate_cover_letter', { profile, jobTitle: form.jobTitle, company: form.company });
      setResult(res);
    } catch {
      setAlert({ type: 'error', msg: 'Generation failed. Check your API key.' });
    }
    setLoading(false);
  };

  const copy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const download = () => {
    const blob = new Blob([result], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `cover_letter_${form.company}.txt`;
    a.click();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-4">
        {alert && <Alert type={alert.type} message={alert.msg} onClose={() => setAlert(null)} />}
        <div className="card space-y-4">
          <h3 className="text-white font-bold text-lg">Generate Cover Letter</h3>
          {[
            { key: 'jobTitle', label: 'Job Title', placeholder: 'Software Engineer' },
            { key: 'company', label: 'Company Name', placeholder: 'Google, Microsoft...' },
          ].map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="input-label">{label}</label>
              <input type="text" value={form[key as keyof typeof form]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                className="input" placeholder={placeholder} />
            </div>
          ))}
          <div>
            <label className="input-label">Job Description (Optional)</label>
            <textarea value={form.jobDesc} onChange={e => setForm(p => ({ ...p, jobDesc: e.target.value }))}
              className="textarea" rows={4} placeholder="Paste job description for personalized letter..." />
          </div>
          <div>
            <label className="input-label">Tone</label>
            <select value={form.tone} onChange={e => setForm(p => ({ ...p, tone: e.target.value }))} className="select">
              {['professional', 'enthusiastic', 'formal', 'friendly'].map(t => (
                <option key={t} value={t} className="bg-surface-800">{t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </select>
          </div>
          <button onClick={generate} disabled={loading} className="btn-primary w-full justify-center">
            {loading ? <><Loader2 size={14} className="animate-spin" /> Generating...</> : <><Wand2 size={14} /> Generate Letter</>}
          </button>
        </div>

        <div className="card">
          <h4 className="text-white font-semibold mb-3">Your Profile</h4>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between"><span className="text-surface-400">Name</span><span className="text-white">{profile?.full_name ?? 'Not set'}</span></div>
            <div className="flex justify-between"><span className="text-surface-400">College</span><span className="text-white text-right max-w-[60%] truncate">{profile?.college ?? 'Not set'}</span></div>
            <div className="flex justify-between"><span className="text-surface-400">Branch</span><span className="text-white">{profile?.branch ?? 'Not set'}</span></div>
            <div className="flex justify-between"><span className="text-surface-400">Skills</span><span className="text-white">{profile?.skills?.slice(0, 3).join(', ') ?? 'Not set'}</span></div>
          </div>
        </div>
      </div>

      <div className="card flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold text-lg">Generated Letter</h3>
          {result && (
            <div className="flex gap-2">
              <button onClick={copy} className="btn-ghost text-xs py-1.5 px-3">
                <Copy size={12} /> {copied ? 'Copied!' : 'Copy'}
              </button>
              <button onClick={download} className="btn-ghost text-xs py-1.5 px-3">
                <Download size={12} /> Save
              </button>
            </div>
          )}
        </div>

        {result ? (
          <div className="flex-1 bg-white/5 rounded-xl p-4 overflow-y-auto max-h-[600px]">
            <pre className="text-surface-200 text-sm whitespace-pre-wrap font-sans leading-relaxed">{result}</pre>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-center py-16">
            <div>
              <FileText size={48} className="text-surface-600 mx-auto mb-4" />
              <p className="text-surface-400">Fill the form and click Generate to create your cover letter</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
