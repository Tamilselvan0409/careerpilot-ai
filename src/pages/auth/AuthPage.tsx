import React, { useState } from 'react';
import { Rocket, Eye, EyeOff, Mail, Lock, User, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import type { NavPage } from '../../lib/types';
import { LoadingSpinner } from '../../components/ui/Loading';

interface AuthPageProps {
  mode: 'login' | 'register' | 'forgot-password';
  onNavigate: (page: NavPage) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ mode, onNavigate }) => {
  const { signIn, signUp } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'login') {
        if (!form.email || !form.password) { setError('Please fill all fields.'); setLoading(false); return; }
        const { error: err } = await signIn(form.email, form.password);
        if (err) { setError(err); setLoading(false); return; }
        onNavigate('dashboard');
      } else if (mode === 'register') {
        if (!form.name || !form.email || !form.password) { setError('Please fill all fields.'); setLoading(false); return; }
        if (form.password.length < 6) { setError('Password must be at least 6 characters.'); setLoading(false); return; }
        if (form.password !== form.confirm) { setError('Passwords do not match.'); setLoading(false); return; }
        const { error: err } = await signUp(form.email, form.password, form.name);
        if (err) { setError(err); setLoading(false); return; }
        onNavigate('dashboard');
      } else {
        setSuccess('Password reset link sent to your email (feature coming soon).');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    }

    setLoading(false);
  };

  const titles = {
    login: 'Welcome Back',
    register: 'Create Account',
    'forgot-password': 'Reset Password',
  };

  const subtitles = {
    login: 'Sign in to continue your career journey',
    register: 'Start your AI-powered placement journey',
    'forgot-password': 'We\'ll send you a reset link',
  };

  return (
    <div className="min-h-screen bg-surface-950 flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-surface-900 via-primary-950 to-surface-950 relative overflow-hidden flex-col items-center justify-center p-12">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary-600/15 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-1/3 right-1/4 w-48 h-48 bg-accent-600/10 rounded-full blur-3xl animate-float" />
        </div>

        <div className="relative z-10 text-center">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-glow">
              <Rocket size={24} className="text-white" />
            </div>
            <span className="text-3xl font-bold text-white">CareerPilot AI</span>
          </div>

          <h2 className="text-3xl font-bold text-white mb-4">
            Your AI Career <span className="gradient-text">Co-Pilot</span>
          </h2>
          <p className="text-surface-400 max-w-sm mx-auto leading-relaxed mb-10">
            Join 10,000+ students using AI to ace placements at top tech companies.
          </p>

          <div className="space-y-3 text-left max-w-xs mx-auto">
            {[
              'AI-powered resume builder with ATS scoring',
              'Mock HR & technical interview practice',
              'Personalized learning roadmaps',
              'Skill gap analysis & career guidance',
              'Real job & internship opportunities',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-surface-300">
                <CheckCircle size={14} className="text-accent-400 shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
              <Rocket size={16} className="text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">CareerPilot AI</span>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">{titles[mode]}</h1>
            <p className="text-surface-400">{subtitles[mode]}</p>
          </div>

          {error && (
            <div className="alert-error mb-6">
              <AlertCircle size={16} className="shrink-0" />
              {error}
            </div>
          )}
          {success && (
            <div className="alert-success mb-6">
              <CheckCircle size={16} className="shrink-0" />
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === 'register' && (
              <div>
                <label className="input-label">Full Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
                  <input name="name" type="text" value={form.name} onChange={handleChange}
                    className="input pl-9" placeholder="John Doe" autoComplete="name" />
                </div>
              </div>
            )}

            <div>
              <label className="input-label">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
                <input name="email" type="email" value={form.email} onChange={handleChange}
                  className="input pl-9" placeholder="you@example.com" autoComplete="email" />
              </div>
            </div>

            {mode !== 'forgot-password' && (
              <div>
                <label className="input-label">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
                  <input name="password" type={showPwd ? 'text' : 'password'} value={form.password} onChange={handleChange}
                    className="input pl-9 pr-10" placeholder="••••••••" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
                  <button type="button" onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-white">
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div>
                <label className="input-label">Confirm Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
                  <input name="confirm" type={showPwd ? 'text' : 'password'} value={form.confirm} onChange={handleChange}
                    className="input pl-9" placeholder="••••••••" autoComplete="new-password" />
                </div>
              </div>
            )}

            {mode === 'login' && (
              <div className="flex justify-end">
                <button type="button" onClick={() => onNavigate('forgot-password')}
                  className="text-sm text-primary-400 hover:text-primary-300 transition-colors">
                  Forgot password?
                </button>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center text-base py-3.5">
              {loading ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>
                  {mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Send Reset Link'}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-surface-400">
            {mode === 'login' ? (
              <>Don't have an account?{' '}
                <button onClick={() => onNavigate('register')} className="text-primary-400 hover:text-primary-300 font-semibold">
                  Sign up free
                </button>
              </>
            ) : mode === 'register' ? (
              <>Already have an account?{' '}
                <button onClick={() => onNavigate('login')} className="text-primary-400 hover:text-primary-300 font-semibold">
                  Sign in
                </button>
              </>
            ) : (
              <button onClick={() => onNavigate('login')} className="text-primary-400 hover:text-primary-300 font-semibold">
                Back to sign in
              </button>
            )}
          </div>

          {/* Demo credentials */}
          <div className="mt-6 p-3 bg-primary-500/10 border border-primary-500/20 rounded-xl">
            <p className="text-xs text-primary-300 text-center font-medium mb-1">Demo Account</p>
            <p className="text-xs text-surface-400 text-center">Create a new account to explore all features</p>
          </div>
        </div>
      </div>
    </div>
  );
};
