import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Plus,
  Trash2,
  Edit3,
  Wand2,
  Loader2,
  CheckCircle,
  RefreshCw
} from 'lucide-react';

import { supabase, geminiAI } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import type { Resume, NavPage } from '../../lib/types';
import { Alert } from '../../components/ui/Alert';

interface ResumeBuilderProps {
  onNavigate: (page: NavPage) => void;
}

interface ResumeContent {
  summary?: string;

  education?: Array<{
    degree: string;
    institution: string;
    year: string;
    cgpa?: string;
  }>;

  skills?: string[];

  projects?: Array<{
    name: string;
    description: string;
    tech: string;
    link?: string;
  }>;

  experience?: Array<{
    role: string;
    company: string;
    duration: string;
    responsibilities: string[];
  }>;

  achievements?: string[];
}

export const ResumeBuilder: React.FC<ResumeBuilderProps> = ({
  onNavigate
}) => {
  const { user, profile } = useAuth();

  const [resumes, setResumes] = useState<Resume[]>([]);
  const [activeResume, setActiveResume] = useState<Resume | null>(null);
  const [content, setContent] = useState<ResumeContent>({});
  const [targetRole, setTargetRole] = useState(profile?.target_role ?? '');
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);

  const [alert, setAlert] = useState<{
    type: 'success' | 'error' | 'info';
    msg: string;
  } | null>(null);

  const [tab, setTab] = useState<'list' | 'editor'>('list');

  useEffect(() => {
    loadResumes();
  }, [user]);

  useEffect(() => {
    setTargetRole(profile?.target_role ?? '');
  }, [profile]);

  // =========================================================
  // LOAD RESUMES
  // =========================================================

  const loadResumes = async () => {
    if (!user) {
      setResumes([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('resumes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Load resumes error:', error);
        setAlert({
          type: 'error',
          msg: 'Failed to load resumes.'
        });
        return;
      }

      setResumes(data ?? []);
    } catch (error) {
      console.error('Load resumes error:', error);

      setAlert({
        type: 'error',
        msg: 'Failed to load resumes.'
      });
    }
  };

  // =========================================================
  // GENERATE RESUME WITH AI
  // =========================================================

  const generateWithAI = async () => {
    if (!profile) {
      setAlert({
        type: 'error',
        msg: 'Please complete your profile first.'
      });
      return;
    }

    setGenerating(true);
    setAlert(null);

    try {
      const result = await geminiAI(
        'generate_resume',
        {
          profile,
          targetRole
        }
      );

      setContent({
        summary: result
      });

      setAlert({
        type: 'success',
        msg: 'AI resume generated! Review and edit the content below.'
      });

      setTab('editor');
    } catch (error) {
      console.error('AI resume generation error:', error);

      setAlert({
        type: 'error',
        msg: 'AI generation failed. Please try again.'
      });
    }

    setGenerating(false);
  };

  // =========================================================
  // SAVE RESUME
  // =========================================================

  const saveResume = async () => {
    if (!user) {
      setAlert({
        type: 'error',
        msg: 'You must be logged in to save a resume.'
      });
      return;
    }

    setSaving(true);
    setAlert(null);

    try {
      // =====================================================
      // UPDATE EXISTING RESUME
      // =====================================================

      if (activeResume) {
        const { error } = await supabase
          .from('resumes')
          .update({
            content,
            title: activeResume.title,
            version: (activeResume.version ?? 1) + 1,
            updated_at: new Date().toISOString()
          })
          .eq('id', activeResume.id)
          .eq('user_id', user.id);

        if (error) {
          console.error('Resume update error:', error);
          throw error;
        }

        setAlert({
          type: 'success',
          msg: 'Resume saved successfully!'
        });
      }

      // =====================================================
      // CREATE NEW RESUME
      // =====================================================

      else {
        const { data, error } = await supabase
          .from('resumes')
          .insert({
            user_id: user.id,
            title: `Resume ${resumes.length + 1}`,
            content,
            version: 1
          })
          .select()
          .single();

        if (error) {
          console.error('Resume insert error:', error);
          throw error;
        }

        if (data) {
          setActiveResume(data);
        }

        setAlert({
          type: 'success',
          msg: 'Resume created successfully!'
        });
      }

      await loadResumes();

    } catch (error) {
      console.error('Failed to save resume:', error);

      const message =
        error && typeof error === 'object' && 'message' in error
          ? String((error as { message?: unknown }).message)
          : 'Failed to save resume.';

      setAlert({
        type: 'error',
        msg: message
      });
    } finally {
      setSaving(false);
    }
  };

  // =========================================================
  // DELETE RESUME
  // =========================================================

  const deleteResume = async (id: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('resumes')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        console.error('Delete resume error:', error);
        throw error;
      }

      if (activeResume?.id === id) {
        setActiveResume(null);
        setContent({});
        setTab('list');
      }

      setAlert({
        type: 'success',
        msg: 'Resume deleted successfully.'
      });

      await loadResumes();

    } catch (error) {
      console.error('Failed to delete resume:', error);

      setAlert({
        type: 'error',
        msg: 'Failed to delete resume.'
      });
    }
  };

  // =========================================================
  // OPEN RESUME
  // =========================================================

  const openResume = (resume: Resume) => {
    setActiveResume(resume);

    setContent(
      resume.content as ResumeContent
    );

    setTab('editor');
  };

  // =========================================================
  // CREATE NEW RESUME
  // =========================================================

  const createNewResume = () => {
    setActiveResume(null);
    setContent({});
    setAlert(null);
    setTab('editor');
  };

  // =========================================================
  // DOWNLOAD RESUME
  // =========================================================

  const downloadResume = () => {
    if (!profile) return;

    const html = generateResumeHTML(
      profile,
      content
    );

    const blob = new Blob(
      [html],
      {
        type: 'text/html'
      }
    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');

    a.href = url;

    a.download =
      `${profile.full_name ?? 'resume'}_resume.html`;

    document.body.appendChild(a);

    a.click();

    document.body.removeChild(a);

    URL.revokeObjectURL(url);
  };

  // =========================================================
  // RETURN UI
  // =========================================================

  return (
    <div className="space-y-6">

      {alert && (
        <Alert
          type={alert.type}
          message={alert.msg}
          onClose={() => setAlert(null)}
        />
      )}

      {/* TOP NAVIGATION */}

      <div className="flex items-center gap-3">

        <button
          onClick={() => setTab('list')}
          className={
            tab === 'list'
              ? 'btn-primary text-sm py-2'
              : 'btn-ghost text-sm py-2'
          }
        >
          <FileText size={14} />

          My Resumes ({resumes.length})
        </button>

        <button
          onClick={createNewResume}
          className={
            tab === 'editor' && !activeResume
              ? 'btn-primary text-sm py-2'
              : 'btn-ghost text-sm py-2'
          }
        >
          <Plus size={14} />

          New Resume
        </button>

        {activeResume && (
          <button
            onClick={() => setTab('editor')}
            className={
              tab === 'editor'
                ? 'btn-primary text-sm py-2'
                : 'btn-ghost text-sm py-2'
            }
          >
            <Edit3 size={14} />

            Editing: {activeResume.title}
          </button>
        )}

      </div>

      {/* =====================================================
          RESUME LIST
      ===================================================== */}

      {tab === 'list' ? (

        <div>

          <div className="flex items-center justify-between mb-6">

            <h3 className="text-white font-bold text-lg">
              My Resumes
            </h3>

          </div>

          {resumes.length === 0 ? (

            <div className="card text-center py-16">

              <FileText
                size={48}
                className="text-surface-600 mx-auto mb-4"
              />

              <h3 className="text-white font-bold text-xl mb-2">
                No Resumes Yet
              </h3>

              <p className="text-surface-400 mb-6">
                Create your first AI-powered ATS resume
              </p>

              <div className="flex justify-center gap-3">

                <button
                  onClick={generateWithAI}
                  disabled={generating}
                  className="btn-primary"
                >

                  {generating ? (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  ) : (
                    <Wand2 size={16} />
                  )}

                  Generate with AI

                </button>

                <button
                  onClick={createNewResume}
                  className="btn-secondary"
                >
                  <Plus size={16} />

                  Build Manually
                </button>

              </div>

            </div>

          ) : (

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

              {resumes.map((r) => (

                <div
                  key={r.id}
                  className="card hover:bg-white/10 transition-all"
                >

                  <div className="flex items-start justify-between mb-3">

                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">

                      <FileText
                        size={18}
                        className="text-blue-400"
                      />

                    </div>

                    <div className="flex items-center gap-1">

                      <button
                        onClick={() => openResume(r)}
                        className="p-1.5 text-surface-400 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                      >
                        <Edit3 size={14} />
                      </button>

                      <button
                        onClick={() => deleteResume(r.id)}
                        className="p-1.5 text-surface-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                      >
                        <Trash2 size={14} />
                      </button>

                    </div>

                  </div>

                  <h3 className="text-white font-semibold mb-1">
                    {r.title}
                  </h3>

                  <p className="text-surface-400 text-xs mb-3">

                    Version {r.version ?? 1}
                    {' · '}
                    {new Date(
                      r.updated_at
                    ).toLocaleDateString()}

                  </p>

                  <div className="flex gap-2">

                    <button
                      onClick={() => {
                        openResume(r);
                        onNavigate('ats-analyzer');
                      }}
                      className="btn-ghost text-xs py-1.5 px-3"
                    >
                      <CheckCircle size={12} />

                      ATS Score
                    </button>

                    <button
                      onClick={() => {
                        openResume(r);
                        downloadResume();
                      }}
                      className="btn-ghost text-xs py-1.5 px-3"
                    >
                      <Download size={12} />

                      Export
                    </button>

                  </div>

                </div>

              ))}

              {/* NEW RESUME CARD */}

              <div
                onClick={createNewResume}
                className="card border-dashed border-2 border-white/20 hover:border-primary-500/50 cursor-pointer flex flex-col items-center justify-center py-12 hover:bg-white/5 transition-all"
              >

                <Plus
                  size={24}
                  className="text-surface-500 mb-2"
                />

                <p className="text-surface-400 text-sm">
                  New Resume
                </p>

              </div>

            </div>

          )}

        </div>

      ) : (

        /* =====================================================
           RESUME EDITOR
        ===================================================== */

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* EDITOR */}

          <div className="space-y-4">

            {/* AI GENERATOR */}

            <div className="card">

              <h3 className="text-white font-bold mb-4">
                AI Generator
              </h3>

              <div className="space-y-3">

                <div>

                  <label className="input-label">
                    Target Role
                  </label>

                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) =>
                      setTargetRole(e.target.value)
                    }
                    className="input"
                    placeholder="e.g. Software Engineer, Data Scientist"
                  />

                </div>

                <div className="flex gap-3">

                  <button
                    onClick={generateWithAI}
                    disabled={generating}
                    className="btn-primary flex-1 justify-center"
                  >

                    {generating ? (
                      <>
                        <Loader2
                          size={14}
                          className="animate-spin"
                        />

                        Generating...
                      </>
                    ) : (
                      <>
                        <Wand2 size={14} />

                        Generate with AI
                      </>
                    )}

                  </button>

                  <button
                    onClick={() => setContent({})}
                    className="btn-ghost text-sm"
                  >
                    <RefreshCw size={14} />

                    Reset
                  </button>

                </div>

              </div>

            </div>

            {/* SUMMARY */}

            <div className="card space-y-4">

              <h3 className="text-white font-bold">
                Professional Summary
              </h3>

              <textarea
                value={content.summary ?? ''}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    summary: e.target.value
                  }))
                }
                className="textarea"
                rows={5}
                placeholder="Write a compelling professional summary or generate with AI..."
              />

            </div>

            {/* SKILLS */}

            <div className="card space-y-4">

              <h3 className="text-white font-bold">
                Key Skills
              </h3>

              <input
                type="text"
                value={
                  content.skills?.join(', ') ??
                  profile?.skills?.join(', ') ??
                  ''
                }
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    skills: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)
                  }))
                }
                className="input"
                placeholder="Python, React, Machine Learning, SQL..."
              />

            </div>

            {/* PROJECTS */}

            <div className="card space-y-4">

              <div className="flex items-center justify-between">

                <h3 className="text-white font-bold">
                  Projects
                </h3>

                <button
                  onClick={() =>
                    setContent((prev) => ({
                      ...prev,
                      projects: [
                        ...(prev.projects ?? []),
                        {
                          name: '',
                          description: '',
                          tech: ''
                        }
                      ]
                    }))
                  }
                  className="btn-ghost text-xs py-1 px-2"
                >
                  <Plus size={12} />

                  Add
                </button>

              </div>

              {(content.projects ?? []).map((p, i) => (

                <div
                  key={i}
                  className="bg-white/5 rounded-xl p-4 space-y-2"
                >

                  <div className="flex items-center justify-between">

                    <span className="text-xs text-surface-400 font-medium">
                      Project {i + 1}
                    </span>

                    <button
                      onClick={() =>
                        setContent((prev) => ({
                          ...prev,
                          projects:
                            prev.projects?.filter(
                              (_, j) => j !== i
                            )
                        }))
                      }
                      className="text-red-400 hover:text-red-300 p-1"
                    >
                      <Trash2 size={12} />
                    </button>

                  </div>

                  <input
                    value={p.name}
                    onChange={(e) => {

                      const projects = [
                        ...(content.projects ?? [])
                      ];

                      projects[i] = {
                        ...projects[i],
                        name: e.target.value
                      };

                      setContent((prev) => ({
                        ...prev,
                        projects
                      }));

                    }}
                    className="input text-sm py-2"
                    placeholder="Project Name"
                  />

                  <textarea
                    value={p.description}
                    onChange={(e) => {

                      const projects = [
                        ...(content.projects ?? [])
                      ];

                      projects[i] = {
                        ...projects[i],
                        description: e.target.value
                      };

                      setContent((prev) => ({
                        ...prev,
                        projects
                      }));

                    }}
                    className="textarea text-sm py-2"
                    rows={2}
                    placeholder="Project description..."
                  />

                  <input
                    value={p.tech}
                    onChange={(e) => {

                      const projects = [
                        ...(content.projects ?? [])
                      ];

                      projects[i] = {
                        ...projects[i],
                        tech: e.target.value
                      };

                      setContent((prev) => ({
                        ...prev,
                        projects
                      }));

                    }}
                    className="input text-sm py-2"
                    placeholder="Technologies used"
                  />

                </div>

              ))}

            </div>

            {/* SAVE / EXPORT */}

            <div className="flex gap-3">

              <button
                onClick={saveResume}
                disabled={saving}
                className="btn-primary flex-1 justify-center"
              >

                {saving ? (
                  <Loader2
                    size={14}
                    className="animate-spin"
                  />
                ) : (
                  <CheckCircle size={14} />
                )}

                {saving
                  ? 'Saving...'
                  : 'Save Resume'}

              </button>

              <button
                onClick={downloadResume}
                className="btn-secondary"
              >
                <Download size={14} />

                Export
              </button>

            </div>

          </div>

          {/* =================================================
              PREVIEW
          ================================================= */}

          <div className="card">

            <h3 className="text-white font-bold mb-4">
              Preview
            </h3>

            <div
              className="bg-white text-gray-900 rounded-xl p-6 text-xs overflow-y-auto max-h-[600px]"
              style={{
                fontFamily: 'Georgia, serif'
              }}
            >

              <div className="text-center mb-4">

                <h1 className="text-xl font-bold">
                  {profile?.full_name ?? 'Your Name'}
                </h1>

                <p className="text-gray-600 text-xs">
                  {profile?.email}
                  {' · '}
                  {profile?.phone ?? 'Phone'}
                  {' · '}
                  {profile?.linkedin_url ?? 'LinkedIn'}
                </p>

              </div>

              {/* SUMMARY */}

              {content.summary && (

                <div className="mb-4">

                  <h2 className="text-sm font-bold border-b border-gray-300 pb-1 mb-2 uppercase tracking-wide">
                    Summary
                  </h2>

                  <p className="text-gray-700 leading-relaxed text-xs">
                    {content.summary
                      .split('\n')
                      .slice(0, 8)
                      .join(' ')}
                  </p>

                </div>

              )}

              {/* SKILLS */}

              {content.skills &&
                content.skills.length > 0 && (

                  <div className="mb-4">

                    <h2 className="text-sm font-bold border-b border-gray-300 pb-1 mb-2 uppercase tracking-wide">
                      Skills
                    </h2>

                    <p className="text-gray-700 text-xs">
                      {content.skills.join(' · ')}
                    </p>

                  </div>

                )}

              {/* EDUCATION */}

              <div className="mb-4">

                <h2 className="text-sm font-bold border-b border-gray-300 pb-1 mb-2 uppercase tracking-wide">
                  Education
                </h2>

                <div>

                  <p className="font-semibold text-xs">
                    {profile?.branch ??
                      'Your Branch'}
                  </p>

                  <p className="text-gray-600 text-xs">

                    {profile?.college ??
                      'Your College'}

                    {' · '}

                    {profile?.year
                      ? `Year ${profile.year}`
                      : ''}

                    {' · '}

                    CGPA: {profile?.cgpa ?? 'Not specified'}

                  </p>

                </div>

              </div>

              {/* PROJECTS */}

              {(content.projects ?? []).length > 0 && (

                <div className="mb-4">

                  <h2 className="text-sm font-bold border-b border-gray-300 pb-1 mb-2 uppercase tracking-wide">
                    Projects
                  </h2>

                  {content.projects?.map(
                    (p, i) =>
                      p.name && (

                        <div
                          key={i}
                          className="mb-2"
                        >

                          <p className="font-semibold text-xs">
                            {p.name}
                          </p>

                          <p className="text-gray-600 text-xs">
                            {p.tech}
                          </p>

                          <p className="text-gray-700 text-xs">
                            {p.description}
                          </p>

                        </div>

                      )
                  )}

                </div>

              )}

            </div>

          </div>

        </div>

      )}

    </div>
  );
};

// =========================================================
// GENERATE HTML FOR EXPORT
// =========================================================

function generateResumeHTML(
  profile: {
    full_name?: string | null;
    email?: string | null;
    phone?: string | null;
    college?: string | null;
    branch?: string | null;
    year?: string | null;
    cgpa?: string | null;
    linkedin_url?: string | null;
  },
  content: ResumeContent
): string {

  return `
<!DOCTYPE html>

<html>

<head>

<meta charset="UTF-8">

<title>
Resume - ${profile.full_name ?? 'Student'}
</title>

<style>

body {
  font-family: Georgia, serif;
  max-width: 800px;
  margin: 40px auto;
  padding: 20px;
  color: #1a1a1a;
}

h1 {
  font-size: 24px;
  text-align: center;
  margin-bottom: 4px;
}

.contact {
  text-align: center;
  color: #555;
  font-size: 12px;
  margin-bottom: 20px;
}

h2 {
  font-size: 13px;
  font-weight: bold;
  border-bottom: 1px solid #999;
  padding-bottom: 3px;
  margin-top: 16px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

p {
  font-size: 12px;
  line-height: 1.5;
  margin: 4px 0;
}

.proj-name {
  font-weight: bold;
  font-size: 12px;
}

</style>

</head>

<body>

<h1>
${profile.full_name ?? 'Student Name'}
</h1>

<p class="contact">
${profile.email ?? ''}
 ·
${profile.phone ?? ''}
 ·
${profile.linkedin_url ?? ''}
</p>

${
  content.summary
    ? `
<h2>Summary</h2>
<p>${content.summary}</p>
`
    : ''
}

${
  content.skills?.length
    ? `
<h2>Skills</h2>
<p>${content.skills.join(' · ')}</p>
`
    : ''
}

<h2>Education</h2>

<p>

<strong>
${profile.branch ?? 'Your Branch'}
</strong>

<br/>

${profile.college ?? 'Your College'}

 · CGPA:

${profile.cgpa ?? 'Not specified'}

</p>

${
  (content.projects ?? []).length
    ? `
<h2>Projects</h2>

${content.projects
  ?.map(
    (p) => `
<div class="proj-name">
${p.name}
</div>

<p>
${p.tech}
</p>

<p>
${p.description}
</p>
`
  )
  .join('')}
`
    : ''
}

</body>

</html>
`;
}