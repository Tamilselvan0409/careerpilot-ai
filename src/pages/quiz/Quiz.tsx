import React, { useState } from 'react';
import { HelpCircle, Play, Loader2, CheckCircle, XCircle, Clock, RotateCcw } from 'lucide-react';
import { supabase, geminiAI } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { ScoreCircle } from '../../components/ui/Progress';

interface QuizQuestion {
  id: number;
  question: string;
  code?: string;
  options: string[];
  correct: number;
  explanation: string;
  difficulty?: string;
}

type Phase = 'config' | 'quiz' | 'result';

interface QuizProps {
  type: 'aptitude' | 'coding';
}

export const Quiz: React.FC<QuizProps> = ({ type }) => {
  const { user } = useAuth();
  const [phase, setPhase] = useState<Phase>('config');
  const [topic, setTopic] = useState(type === 'aptitude' ? 'Quantitative Aptitude' : 'Object Oriented Programming');
  const [language, setLanguage] = useState('Python');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [startTime] = useState(() => Date.now());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const aptitudeTopics = ['Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability', 'Data Interpretation', 'Number Series'];
  const codingTopics = ['Object Oriented Programming', 'Data Structures', 'Algorithms', 'Database SQL', 'Operating Systems', 'Networking'];
  const languages = ['Python', 'Java', 'C++', 'JavaScript'];

  const startQuiz = async () => {
    setLoading(true); setError('');
    try {
      const raw = type === 'aptitude'
        ? await geminiAI('aptitude_quiz', { topic, count: 10 })
        : await geminiAI('coding_quiz', { language, topic });

      let parsed: { questions: QuizQuestion[] };
      try {
        const match = raw.match(/\{[\s\S]*\}/);
        parsed = JSON.parse(match?.[0] ?? raw);
      } catch {
        setError('Failed to parse questions. Please try again.');
        setLoading(false);
        return;
      }
      setQuestions(parsed.questions ?? []);
      setCurrent(0);
      setAnswers([]);
      setSelected(null);
      setShowExplanation(false);
      setPhase('quiz');
    } catch {
      setError('Failed to generate quiz. Check your API key.');
    }
    setLoading(false);
  };

  const handleSelect = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    setShowExplanation(true);
    setAnswers(prev => {
      const a = [...prev];
      a[current] = idx;
      return a;
    });
  };

  const next = async () => {
    if (current < questions.length - 1) {
      setCurrent(prev => prev + 1);
      setSelected(null);
      setShowExplanation(false);
    } else {
      const timeTaken = Math.round((Date.now() - startTime) / 1000);
      const correct = answers.filter((a, i) => a === questions[i]?.correct).length;
      const score = Math.round((correct / questions.length) * 100);

if (user) {
  const { error } = await supabase
    .from('quiz_results')
    .insert({
      user_id: user.id,

      quiz_type:
        `${type === 'aptitude' ? 'Aptitude' : 'Coding'} - ${topic}`,

      total_questions:
        questions.length,

      correct_answers:
        correct,

      score,

      time_taken:
        timeTaken,

      answers,
    });

  if (error) {
    console.error(
      'Failed to save quiz result:',
      error
    );

    setError(
      'Quiz completed, but the result could not be saved.'
    );
  }
}
      setPhase('result');
    }
  };

  if (phase === 'result') {
    const correct = answers.filter((a, i) => a === questions[i]?.correct).length;
    const score = Math.round((correct / questions.length) * 100);

    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div className="card text-center py-8">
          <ScoreCircle score={score} size={120} label="Final Score" />
          <h2 className="text-2xl font-bold text-white mt-4 mb-2">Quiz Complete!</h2>
          <div className="flex justify-center gap-6 text-sm text-surface-300 mb-6">
            <span className="text-accent-400 font-bold">{correct}/{questions.length} Correct</span>
            <span>Score: {score}%</span>
            <span className={score >= 70 ? 'text-accent-400' : score >= 50 ? 'text-yellow-400' : 'text-red-400'}>
              {score >= 70 ? 'Excellent' : score >= 50 ? 'Good' : 'Needs Practice'}
            </span>
          </div>
          <button onClick={() => setPhase('config')} className="btn-primary">
            <RotateCcw size={16} /> Try Another Quiz
          </button>
        </div>

        <div className="space-y-3">
          {questions.map((q, i) => {
            const isCorrect = answers[i] === q.correct;
            return (
              <div key={i} className={`card border ${isCorrect ? 'border-accent-500/30' : 'border-red-500/30'}`}>
                <div className="flex items-start gap-2 mb-2">
                  {isCorrect ? <CheckCircle size={16} className="text-accent-400 shrink-0 mt-0.5" /> : <XCircle size={16} className="text-red-400 shrink-0 mt-0.5" />}
                  <p className="text-sm text-white">{q.question}</p>
                </div>
                {q.code && <pre className="code-block text-xs mb-2 text-surface-300">{q.code}</pre>}
                <div className="text-xs space-y-1 ml-6">
                  <div className={`${isCorrect ? 'text-accent-400' : 'text-red-400'}`}>
                    Your answer: {q.options[answers[i]] ?? 'Not answered'}
                  </div>
                  {!isCorrect && <div className="text-accent-400">Correct: {q.options[q.correct]}</div>}
                  <div className="text-surface-400 mt-1">{q.explanation}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (phase === 'quiz') {
    const q = questions[current];
    if (!q) return <div className="text-center text-surface-400">Loading question...</div>;

    return (
      <div className="max-w-2xl mx-auto space-y-4 animate-fade-in">
        <div className="flex items-center justify-between">
          <span className="badge-primary">Q {current + 1} / {questions.length}</span>
          <div className="flex items-center gap-2 text-surface-400 text-sm">
            <Clock size={14} />
            <span>{topic}</span>
          </div>
        </div>

        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${((current) / questions.length) * 100}%` }} />
        </div>

        <div className="card">
          {q.difficulty && <span className={`badge text-xs mb-3 inline-block ${q.difficulty === 'easy' ? 'badge-success' : q.difficulty === 'medium' ? 'badge-warning' : 'badge-danger'}`}>{q.difficulty}</span>}
          <p className="text-white font-medium mb-4">{q.question}</p>
          {q.code && <pre className="code-block text-xs mb-4">{q.code}</pre>}

          <div className="space-y-2.5">
            {q.options.map((opt, i) => {
              let cls = 'w-full text-left px-4 py-3 rounded-xl border transition-all text-sm ';
              if (selected !== null) {
                if (i === q.correct) cls += 'bg-accent-500/20 border-accent-500/50 text-accent-300';
                else if (i === selected && i !== q.correct) cls += 'bg-red-500/20 border-red-500/50 text-red-300';
                else cls += 'bg-white/5 border-white/10 text-surface-400';
              } else {
                cls += 'bg-white/5 border-white/10 text-surface-300 hover:bg-white/10 hover:border-primary-500/30 cursor-pointer';
              }
              return (
                <button key={i} className={cls} onClick={() => handleSelect(i)} disabled={selected !== null}>
                  <span className="font-medium mr-2">{String.fromCharCode(65 + i)}.</span> {opt}
                </button>
              );
            })}
          </div>

          {showExplanation && (
            <div className="mt-4 p-3 bg-primary-500/10 border border-primary-500/20 rounded-xl">
              <p className="text-xs font-semibold text-primary-400 mb-1">Explanation</p>
              <p className="text-sm text-surface-300">{q.explanation}</p>
            </div>
          )}

          {selected !== null && (
            <button onClick={next} className="btn-primary w-full mt-4 justify-center">
              {current < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="card text-center py-6">
        <div className="w-16 h-16 rounded-2xl bg-primary-500/10 flex items-center justify-center mx-auto mb-4">
          <HelpCircle size={28} className="text-primary-400" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">
          {type === 'aptitude' ? 'Aptitude Test' : 'Coding Quiz'}
        </h2>
        <p className="text-surface-400 text-sm">AI-generated questions with instant feedback</p>
      </div>

      <div className="card space-y-4">
        <div>
          <label className="input-label">Topic</label>
          <select value={topic} onChange={e => setTopic(e.target.value)} className="select">
            {(type === 'aptitude' ? aptitudeTopics : codingTopics).map(t => (
              <option key={t} value={t} className="bg-surface-800">{t}</option>
            ))}
          </select>
        </div>

        {type === 'coding' && (
          <div>
            <label className="input-label">Language</label>
            <div className="flex gap-2">
              {languages.map(l => (
                <button key={l} onClick={() => setLanguage(l)}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${language === l ? 'bg-primary-600 text-white' : 'bg-white/5 text-surface-300 hover:bg-white/10'}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && <div className="alert-error text-sm">{error}</div>}

        <button onClick={startQuiz} disabled={loading} className="btn-primary w-full justify-center">
          {loading ? <><Loader2 size={14} className="animate-spin" /> Generating Quiz...</> : <><Play size={14} /> Start Quiz</>}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: '10 Questions', icon: HelpCircle },
          { label: 'AI Generated', icon: CheckCircle },
          { label: 'Instant Score', icon: Clock },
        ].map(({ label, icon: Icon }) => (
          <div key={label} className="card text-center py-3">
            <Icon size={18} className="text-primary-400 mx-auto mb-1.5" />
            <p className="text-xs text-surface-400">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
