import React, { useState } from 'react';
import { Brain, Play, CheckCircle, XCircle, Loader2, RotateCcw, Star, ChevronRight, MessageSquare } from 'lucide-react';
import { supabase, geminiAI } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { ScoreCircle } from '../../components/ui/Progress';
import { Alert } from '../../components/ui/Alert';

interface Question {
  question: string;
  tests?: string;
  sample_answer?: string;
  approach?: string;
  solution?: string;
  followup?: string[];
  complexity?: string;
}

interface EvalResult {
  score: number;
  content_score: number;
  clarity_score: number;
  strengths: string[];
  improvements: string[];
  ideal_answer: string;
}

type InterviewType = 'hr' | 'technical';
type Phase = 'config' | 'questions' | 'practice' | 'result';

interface InterviewProps {
  type: InterviewType;
}

export const InterviewPractice: React.FC<InterviewProps> = ({ type }) => {
  const { user, profile } = useAuth();
  const [phase, setPhase] = useState<Phase>('config');
  const [config, setConfig] = useState({
    role: profile?.target_role ?? 'Software Engineer',
    company: '',
    topic: 'Data Structures and Algorithms',
    difficulty: 'medium',
  });
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answer, setAnswer] = useState('');
  const [answers, setAnswers] = useState<string[]>([]);
  const [evaluations, setEvaluations] = useState<EvalResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [alert, setAlert] = useState<string>('');

  const generateQuestions = async () => {
    setLoading(true); setAlert('');
    try {
      const raw = type === 'hr'
        ? await geminiAI('hr_interview', { role: config.role, company: config.company })
        : await geminiAI('technical_interview', { topic: config.topic, difficulty: config.difficulty, role: config.role });

      let parsed: { questions: Question[] };
      try {
        const match = raw.match(/\{[\s\S]*\}/);
        parsed = JSON.parse(match?.[0] ?? raw);
      } catch {
        parsed = { questions: [{ question: raw, tests: 'General', sample_answer: 'See AI response above' }] };
      }
      setQuestions(parsed.questions ?? []);
      setCurrentQ(0);
      setEvaluations([]);
      setPhase('questions');
    } catch {
      setAlert('Failed to generate questions. Check your API key.');
    }
    setLoading(false);
  };

  const startPractice = () => {
    setAnswer('');
    setPhase('practice');
  };

  const evaluateAnswer = async () => {
    if (!answer.trim()) return;
    setEvaluating(true);
    try {
      const q = questions[currentQ];
      const raw = await geminiAI('evaluate_answer', {
        question: q.question,
        answer,
        questionType: type === 'hr' ? 'behavioral' : 'technical',
      });
      let parsed: EvalResult;
      try {
        const match = raw.match(/\{[\s\S]*\}/);
        parsed = JSON.parse(match?.[0] ?? raw);
      } catch {
        parsed = {
          score: 70, content_score: 7, clarity_score: 7,
          strengths: ['Your answer shows good understanding'],
          improvements: ['Could be more specific with examples'],
          ideal_answer: raw,
        };
      }
      const newEvals = [...evaluations];
      newEvals[currentQ] = parsed;
      setEvaluations(newEvals);

      const newAnswers = [...answers];
      newAnswers[currentQ] = answer;
      setAnswers(newAnswers);

      if (currentQ < questions.length - 1) {
        setCurrentQ(prev => prev + 1);
        setAnswer('');
      } else {
        // Save results
        const scores = newEvals.map(e => e?.score ?? 0);
        const overall = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
        if (user) {
  const { error } = await supabase
    .from('interview_results')
    .insert({
      user_id: user.id,

      interview_type:
        type === 'hr' ? 'HR' : 'Technical',

      topic:
        type === 'hr'
          ? config.role
          : config.topic,

      questions,

      answers: newAnswers,

      scores,

      overall_score: overall,

      feedback:
        `Completed ${questions.length} questions with average score ${overall}%`,
    });

  if (error) {
    console.error(
      'Failed to save interview result:',
      error
    );

    setAlert(
      'Interview completed, but the result could not be saved.'
    );
  }
}
        setPhase('result');
      }
    } catch {
      setAlert('Evaluation failed. Moving to next question.');
      if (currentQ < questions.length - 1) {
        setCurrentQ(prev => prev + 1);
        setAnswer('');
      } else {
        setPhase('result');
      }
    }
    setEvaluating(false);
  };

  const avgScore = evaluations.length > 0
    ? Math.round(evaluations.filter(Boolean).reduce((a, e) => a + (e?.score ?? 0), 0) / evaluations.filter(Boolean).length)
    : 0;

  if (phase === 'result') {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="card text-center py-8">
          <ScoreCircle score={avgScore} size={120} label="Overall Score" />
          <h2 className="text-2xl font-bold text-white mt-4 mb-2">Interview Complete!</h2>
          <p className="text-surface-400 mb-6">
            You scored {avgScore}% across {evaluations.filter(Boolean).length} questions
          </p>
          <button onClick={() => { setPhase('config'); setQuestions([]); setEvaluations([]); }} className="btn-primary">
            <RotateCcw size={16} /> Try Again
          </button>
        </div>

        <div className="space-y-4">
          {questions.map((q, i) => (
            <div key={i} className="card">
              <div className="flex items-start justify-between gap-4 mb-3">
                <h4 className="text-white font-semibold">Q{i + 1}. {q.question}</h4>
                {evaluations[i] && (
                  <span className={`badge shrink-0 ${evaluations[i].score >= 70 ? 'badge-success' : evaluations[i].score >= 50 ? 'badge-warning' : 'badge-danger'}`}>
                    {evaluations[i].score}%
                  </span>
                )}
              </div>
              {evaluations[i] && (
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-accent-400 mb-1">Strengths</p>
                    {evaluations[i].strengths?.map((s, j) => (
                      <div key={j} className="flex items-start gap-2 text-sm text-surface-300">
                        <CheckCircle size={12} className="text-accent-400 mt-0.5 shrink-0" /> {s}
                      </div>
                    ))}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-yellow-400 mb-1">Improvements</p>
                    {evaluations[i].improvements?.map((s, j) => (
                      <div key={j} className="flex items-start gap-2 text-sm text-surface-300">
                        <XCircle size={12} className="text-yellow-400 mt-0.5 shrink-0" /> {s}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (phase === 'practice') {
    const q = questions[currentQ];
    return (
      <div className="space-y-4 animate-fade-in">
        {alert && <Alert type="error" message={alert} onClose={() => setAlert('')} />}

        <div className="flex items-center justify-between">
          <span className="badge-primary">Question {currentQ + 1} of {questions.length}</span>
          <div className="flex gap-1">
            {questions.map((_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full ${i < currentQ ? 'bg-accent-500' : i === currentQ ? 'bg-primary-500' : 'bg-surface-600'}`} />
            ))}
          </div>
        </div>

        <div className="card">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-primary-600/20 flex items-center justify-center text-primary-400 shrink-0">
              <MessageSquare size={14} />
            </div>
            <p className="text-white font-medium text-lg">{q.question}</p>
          </div>
          {q.tests && <p className="text-xs text-surface-400 mb-4">Tests: {q.tests}</p>}
          <textarea
            value={answer}
            onChange={e => setAnswer(e.target.value)}
            className="textarea w-full"
            rows={8}
            placeholder={type === 'hr' ? 'Use the STAR method: Situation, Task, Action, Result...' : 'Explain your approach step-by-step...'}
          />
          <div className="flex gap-3 mt-4">
            <button onClick={evaluateAnswer} disabled={!answer.trim() || evaluating} className="btn-primary flex-1 justify-center">
              {evaluating ? <><Loader2 size={14} className="animate-spin" /> Evaluating...</> : <>Submit Answer <ChevronRight size={14} /></>}
            </button>
            {currentQ < questions.length - 1 && (
              <button onClick={() => { setCurrentQ(prev => prev + 1); setAnswer(''); }} className="btn-ghost text-sm py-2.5 px-4">
                Skip
              </button>
            )}
          </div>
        </div>

        {evaluations[currentQ - 1] && (
          <div className="card bg-accent-500/5 border-accent-500/20">
            <p className="text-xs font-semibold text-accent-400 mb-2">Previous Answer Feedback</p>
            <p className="text-sm text-surface-300">{evaluations[currentQ - 1]?.improvements?.[0] ?? 'Good attempt!'}</p>
          </div>
        )}
      </div>
    );
  }

  if (phase === 'questions') {
    return (
      <div className="space-y-4 animate-fade-in">
        <div className="card">
          <h3 className="text-white font-bold text-lg mb-2">{questions.length} Questions Generated</h3>
          <p className="text-surface-400 text-sm mb-6">Review the questions below, then start your practice session.</p>
          <div className="space-y-3">
            {questions.map((q, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-white/5 rounded-xl">
                <span className="w-6 h-6 rounded-full bg-primary-600/20 text-primary-400 text-xs flex items-center justify-center shrink-0">{i + 1}</span>
                <p className="text-surface-300 text-sm">{q.question}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={startPractice} className="btn-primary flex-1 justify-center">
            <Play size={16} /> Start Practice Session
          </button>
          <button onClick={() => setPhase('config')} className="btn-ghost text-sm py-2.5 px-4">
            Regenerate
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {alert && <Alert type="error" message={alert} onClose={() => setAlert('')} />}

      <div className="card text-center py-6">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500/20 to-primary-600/10 flex items-center justify-center mx-auto mb-4">
          <Brain size={28} className="text-primary-400" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">
          {type === 'hr' ? 'HR Interview Simulation' : 'Technical Interview Practice'}
        </h2>
        <p className="text-surface-400">Configure your session and get AI-generated questions with real-time evaluation</p>
      </div>

      <div className="card space-y-4">
        <h3 className="text-white font-semibold">Session Configuration</h3>

        <div>
          <label className="input-label">Target Role</label>
          <input type="text" value={config.role} onChange={e => setConfig(p => ({ ...p, role: e.target.value }))}
            className="input" placeholder="Software Engineer, Data Scientist..." />
        </div>

        {type === 'hr' ? (
          <div>
            <label className="input-label">Target Company (Optional)</label>
            <input type="text" value={config.company} onChange={e => setConfig(p => ({ ...p, company: e.target.value }))}
              className="input" placeholder="Google, Amazon, Microsoft..." />
          </div>
        ) : (
          <>
            <div>
              <label className="input-label">Topic</label>
              <select value={config.topic} onChange={e => setConfig(p => ({ ...p, topic: e.target.value }))} className="select">
                {['Data Structures and Algorithms', 'System Design', 'Object Oriented Programming', 'Database Management', 'Operating Systems', 'Computer Networks', 'Machine Learning Basics'].map(t => (
                  <option key={t} value={t} className="bg-surface-800">{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="input-label">Difficulty</label>
              <div className="flex gap-2">
                {['easy', 'medium', 'hard'].map(d => (
                  <button key={d} onClick={() => setConfig(p => ({ ...p, difficulty: d }))}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${config.difficulty === d ? 'bg-primary-600 text-white' : 'bg-white/5 text-surface-300 hover:bg-white/10'}`}>
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        <button onClick={generateQuestions} disabled={loading} className="btn-primary w-full justify-center">
          {loading ? <><Loader2 size={16} className="animate-spin" /> Generating Questions...</> : <><Play size={16} /> Generate & Start</>}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'AI Questions', value: '10', icon: Brain },
          { label: 'Real-time Eval', value: '100%', icon: Star },
          { label: 'Instant Feedback', value: 'Live', icon: CheckCircle },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="card text-center py-4">
            <Icon size={20} className="text-primary-400 mx-auto mb-2" />
            <div className="text-lg font-bold text-white">{value}</div>
            <div className="text-xs text-surface-400">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
