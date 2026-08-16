import React, { useState, useEffect } from 'react';
import {
  Rocket, Brain, FileText, Code, Target, BarChart3, Star, Users,
  CheckCircle, Zap, ArrowRight,
  BookOpen, Award, Briefcase, Play,
  Github, Linkedin, Twitter, Mail, Menu, X, Compass
} from 'lucide-react';
import type { NavPage } from '../lib/types';

interface LandingPageProps {
  onNavigate: (page: NavPage) => void;
}

const stats = [
  { label: 'Students Helped', value: '10,000+', icon: Users },
  { label: 'Companies Listed', value: '500+', icon: Briefcase },
  { label: 'Interview Success Rate', value: '87%', icon: Star },
  { label: 'AI Interactions', value: '1M+', icon: Brain },
];

const features = [
  {
    icon: Brain, title: 'AI Career Chatbot',
    desc: 'Get instant answers to all your career questions from our context-aware AI trained on placement data.',
    color: 'from-blue-500/20 to-blue-600/10', iconColor: 'text-blue-400',
  },
  {
    icon: FileText, title: 'ATS Resume Builder',
    desc: 'Generate ATS-optimized resumes with AI, score your resume, and get improvement suggestions.',
    color: 'from-green-500/20 to-green-600/10', iconColor: 'text-green-400',
  },
  {
    icon: Target, title: 'Skill Gap Analysis',
    desc: 'Identify exactly what skills you need for your dream role and get a personalized learning plan.',
    color: 'from-purple-500/20 to-purple-600/10', iconColor: 'text-purple-400',
  },
  {
    icon: Code, title: 'Interview Simulation',
    desc: 'Practice HR & technical interviews with AI, get real-time feedback and model answers.',
    color: 'from-orange-500/20 to-orange-600/10', iconColor: 'text-orange-400',
  },
  {
    icon: BookOpen, title: 'Learning Roadmaps',
    desc: 'Get AI-generated personalized weekly roadmaps to prepare for your target role systematically.',
    color: 'from-cyan-500/20 to-cyan-600/10', iconColor: 'text-cyan-400',
  },
  {
    icon: BarChart3, title: 'Placement Analytics',
    desc: 'Track your preparation with detailed analytics, placement readiness score, and progress charts.',
    color: 'from-pink-500/20 to-pink-600/10', iconColor: 'text-pink-400',
  },
  {
    icon: Briefcase, title: 'Job & Internship Board',
    desc: 'Explore curated job and internship listings with AI-powered personalized recommendations.',
    color: 'from-yellow-500/20 to-yellow-600/10', iconColor: 'text-yellow-400',
  },
  {
    icon: Award, title: 'Certificate Manager',
    desc: 'Organize all your certifications, track deadlines, and showcase achievements in your portfolio.',
    color: 'from-red-500/20 to-red-600/10', iconColor: 'text-red-400',
  },
];

const modules = [
  'Dashboard & Analytics', 'AI Career Chatbot', 'Resume Builder', 'ATS Analyzer',
  'Cover Letter Generator', 'HR Interview Practice', 'Technical Interview Prep',
  'Aptitude & Coding Tests', 'Skill Gap Analysis', 'Learning Roadmap', 'Career Recommendations',
  'Job & Internship Board', 'Company Preparation', 'Progress Tracker', 'Certificate Manager',
  'Placement Score', 'Portfolio Builder', 'Notifications System',
];

const testimonials = [
  {
    name: 'Priya Sharma', role: 'Placed at Google', avatar: 'PS',
    quote: 'CareerPilot AI helped me crack Google SWE with personalized mock interviews and a 6-month roadmap. The ATS analyzer was a game-changer!',
    company: 'Google', rating: 5,
  },
  {
    name: 'Rahul Kumar', role: 'Intern at Microsoft', avatar: 'RK',
    quote: 'The AI chatbot answered all my placement queries instantly. The skill gap analysis showed me exactly what to focus on. Highly recommended!',
    company: 'Microsoft', rating: 5,
  },
  {
    name: 'Ananya Patel', role: 'Placed at Amazon', avatar: 'AP',
    quote: 'Generated a professional resume in minutes and scored 91% on ATS. The technical interview simulator is incredibly realistic.',
    company: 'Amazon', rating: 5,
  },
];

const pricingPlans = [
  {
    name: 'Free', price: '₹0', period: '/month',
    features: ['AI Chatbot (10 queries/day)', 'Resume Builder (1 resume)', 'Basic ATS Score', 'Job Listings', 'Aptitude Tests'],
    cta: 'Get Started Free', highlight: false,
  },
  {
    name: 'Pro', price: '₹299', period: '/month',
    features: ['Unlimited AI Queries', 'Resume Builder (Unlimited)', 'Full ATS Analysis', 'Cover Letter Generator', 'HR + Technical Interview AI', 'Learning Roadmap', 'Skill Gap Analysis', 'Analytics Dashboard'],
    cta: 'Start Pro Trial', highlight: true,
  },
  {
    name: 'Premium', price: '₹599', period: '/month',
    features: ['Everything in Pro', 'Priority AI Responses', 'Company-Specific Prep', 'Portfolio Builder', '1-on-1 AI Coaching', 'Placement Guarantee Support', 'Export All Reports'],
    cta: 'Go Premium', highlight: false,
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [typedText, setTypedText] = useState('');
  const phrases = ['Software Engineer', 'Data Scientist', 'Full Stack Developer', 'Product Manager', 'ML Engineer'];
  const [phraseIdx, setPhraseIdx] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    let i = 0;
    const phrase = phrases[phraseIdx];
    const type = () => {
      if (i <= phrase.length) {
        setTypedText(phrase.slice(0, i));
        i++;
        setTimeout(type, 80);
      } else {
        setTimeout(() => {
          const erase = () => {
            if (i > 0) {
              i--;
              setTypedText(phrase.slice(0, i));
              setTimeout(erase, 40);
            } else {
              setPhraseIdx((prev) => (prev + 1) % phrases.length);
            }
          };
          setTimeout(erase, 1500);
        }, 500);
      }
    };
    type();
  }, [phraseIdx]);

  return (
    <div className="min-h-screen bg-surface-950 text-white overflow-x-hidden">
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-surface-900/95 backdrop-blur-md border-b border-white/10 shadow-xl' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                <Rocket size={16} className="text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">CareerPilot AI</span>
            </div>

            <div className="hidden md:flex items-center gap-6">
              <a href="#features" className="nav-link">Features</a>
              <a href="#modules" className="nav-link">Modules</a>
              <a href="#pricing" className="nav-link">Pricing</a>
              <a href="#testimonials" className="nav-link">Reviews</a>
              <a href="#contact" className="nav-link">Contact</a>
            </div>

            <div className="hidden md:flex items-center gap-3">
              <button onClick={() => onNavigate('login')} className="btn-ghost text-sm py-2 px-4">
                Sign In
              </button>
              <button onClick={() => onNavigate('register')} className="btn-primary text-sm py-2 px-5">
                Get Started
              </button>
            </div>

            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 text-white">
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden bg-surface-900/95 backdrop-blur-md border-b border-white/10 px-4 py-4 space-y-3 animate-slide-down">
            {['Features', 'Modules', 'Pricing', 'Reviews', 'Contact'].map(item => (
              <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMenuOpen(false)}
                className="block text-surface-300 hover:text-white py-2 font-medium">{item}</a>
            ))}
            <div className="flex gap-3 pt-2">
              <button onClick={() => onNavigate('login')} className="flex-1 btn-secondary text-sm py-2">Sign In</button>
              <button onClick={() => onNavigate('register')} className="flex-1 btn-primary text-sm py-2">Get Started</button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="bg-hero min-h-screen flex items-center relative pt-16">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent-600/8 rounded-full blur-3xl animate-pulse-slow animation-delay-400" />
          <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-primary-500/8 rounded-full blur-3xl animate-float" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 glass rounded-full text-sm text-primary-300 mb-8 animate-fade-in">
            <Zap size={14} className="text-primary-400" />
            <span>Powered by Google Gemini AI</span>
            <span className="w-1.5 h-1.5 bg-accent-400 rounded-full animate-pulse" />
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight mb-6 animate-slide-up">
            Your AI-Powered <br />
            <span className="gradient-text">Placement Assistant</span>
          </h1>

          <div className="text-2xl md:text-3xl font-light text-surface-300 mb-8 h-10">
            Land your dream job as a{' '}
            <span className="text-primary-400 font-semibold border-r-2 border-primary-400 pr-1">
              {typedText}
            </span>
          </div>

          <p className="text-lg text-surface-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            CareerPilot AI uses advanced AI to help college students with resume building, 
            interview preparation, skill analysis, and career guidance — everything you need for placement season.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <button onClick={() => onNavigate('register')} className="btn-primary text-base px-8 py-4 shadow-glow">
              <Rocket size={18} />
              Start for Free
              <ArrowRight size={16} />
            </button>
            <button onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })} className="btn-secondary text-base px-8 py-4">
              <Play size={16} />
              See How It Works
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="glass rounded-2xl p-4 text-center">
                  <Icon size={20} className="text-primary-400 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-xs text-surface-400">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="section bg-surface-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary-500/10 border border-primary-500/20 rounded-full text-primary-400 text-sm font-medium mb-4">
              <Brain size={14} /> AI-Powered Features
            </div>
            <h2 className="section-title">Everything You Need to <span className="gradient-text">Get Placed</span></h2>
            <p className="section-subtitle mx-auto text-center">
              A complete AI-powered platform designed specifically for Indian engineering students targeting top tech companies.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="feature-card">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon size={22} className={f.iconColor} />
                  </div>
                  <h3 className="text-white font-semibold mb-2">{f.title}</h3>
                  <p className="text-surface-400 text-sm leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Modules */}
      <section id="modules" className="section bg-surface-950">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-accent-500/10 border border-accent-500/20 rounded-full text-accent-400 text-sm font-medium mb-4">
              <Compass size={14} /> Complete Modules
            </div>
            <h2 className="section-title">18+ Specialized <span className="gradient-text">Learning Modules</span></h2>
            <p className="section-subtitle mx-auto text-center">
              From day one to placement day — we have a dedicated module for every step of your journey.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {modules.map((mod) => (
              <div key={mod} className="glass rounded-xl px-3 py-3 text-center text-sm text-surface-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer group">
                <CheckCircle size={14} className="text-accent-400 mx-auto mb-1.5 group-hover:scale-110 transition-transform" />
                {mod}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section bg-surface-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="section-title">How <span className="gradient-text">CareerPilot</span> Works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Create Profile', desc: 'Sign up and build your student profile with skills, education, and career goals.', icon: Users },
              { step: '02', title: 'AI Analysis', desc: 'Our AI analyzes your profile and identifies strengths, gaps, and opportunities.', icon: Brain },
              { step: '03', title: 'Personalized Plan', desc: 'Get a customized roadmap, resume, and interview prep plan built just for you.', icon: Target },
              { step: '04', title: 'Land Your Dream Job', desc: 'Apply with confidence using AI-optimized resumes and practiced interview skills.', icon: Rocket },
            ].map(({ step, title, desc, icon: Icon }) => (
              <div key={step} className="relative text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl glass mb-4 relative z-10">
                  <span className="absolute -top-2 -right-2 text-xs font-bold bg-primary-600 text-white rounded-full w-6 h-6 flex items-center justify-center">{step}</span>
                  <Icon size={24} className="text-primary-400" />
                </div>
                <h3 className="text-white font-bold text-lg mb-2">{title}</h3>
                <p className="text-surface-400 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="section bg-surface-950">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="section-title">Trusted by <span className="gradient-text">Students Across India</span></h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="glass rounded-2xl p-6 hover:bg-white/10 transition-all duration-300">
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} size={14} className="text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-surface-300 text-sm leading-relaxed mb-6 italic">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-sm">
                    {t.avatar}
                  </div>
                  <div>
                    <div className="text-white font-semibold text-sm">{t.name}</div>
                    <div className="text-accent-400 text-xs">{t.role} — {t.company}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="section bg-surface-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="section-title">Simple, <span className="gradient-text">Student-Friendly</span> Pricing</h2>
            <p className="section-subtitle mx-auto text-center">Start free and upgrade when you need more AI power.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {pricingPlans.map((plan) => (
              <div key={plan.name} className={`rounded-2xl p-6 transition-all duration-300 relative ${plan.highlight ? 'bg-gradient-to-b from-primary-600/20 to-primary-900/10 border border-primary-500/50 shadow-glow scale-105' : 'glass hover:bg-white/10'}`}>
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 badge-primary px-3 py-1 text-xs font-bold">
                    Most Popular
                  </div>
                )}
                <div className="mb-4">
                  <h3 className="text-white font-bold text-xl">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-3xl font-extrabold text-white">{plan.price}</span>
                    <span className="text-surface-400 text-sm">{plan.period}</span>
                  </div>
                </div>
                <ul className="space-y-2.5 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-surface-300">
                      <CheckCircle size={14} className="text-accent-400 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => onNavigate('register')}
                  className={plan.highlight ? 'btn-primary w-full justify-center' : 'btn-secondary w-full justify-center'}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section bg-surface-950">
        <div className="max-w-4xl mx-auto text-center">
          <div className="glass rounded-3xl p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-primary-600/10 via-transparent to-accent-600/10" />
            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
                Ready to <span className="gradient-text">Launch Your Career?</span>
              </h2>
              <p className="text-surface-400 text-lg mb-8 max-w-xl mx-auto">
                Join 10,000+ students who are already using CareerPilot AI to prepare smarter for placements.
              </p>
              <button onClick={() => onNavigate('register')} className="btn-primary text-lg px-10 py-4 shadow-glow">
                <Rocket size={20} />
                Start Your Journey Free
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="section bg-surface-900">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="section-title">Get in <span className="gradient-text">Touch</span></h2>
              <p className="text-surface-400 mb-8">Have questions? We'd love to hear from you. Send us a message and we'll respond within 24 hours.</p>
              <div className="space-y-4">
                {[
                  { icon: Mail, label: 'contact@careerpilot.ai', href: 'mailto:contact@careerpilot.ai' },
                  { icon: Github, label: 'github.com/careerpilot-ai', href: '#' },
                  { icon: Linkedin, label: 'linkedin.com/company/careerpilot', href: '#' },
                ].map(({ icon: Icon, label, href }) => (
                  <a key={label} href={href} className="flex items-center gap-3 text-surface-400 hover:text-white transition-colors group">
                    <div className="w-10 h-10 glass rounded-xl flex items-center justify-center group-hover:bg-primary-600/20 transition-colors">
                      <Icon size={16} className="text-primary-400" />
                    </div>
                    {label}
                  </a>
                ))}
              </div>
            </div>
            <div className="glass rounded-2xl p-6">
              <h3 className="text-white font-bold text-xl mb-6">Send a Message</h3>
              <div className="space-y-4">
                <div>
                  <label className="input-label">Name</label>
                  <input type="text" className="input" placeholder="Your name" />
                </div>
                <div>
                  <label className="input-label">Email</label>
                  <input type="email" className="input" placeholder="your@email.com" />
                </div>
                <div>
                  <label className="input-label">Message</label>
                  <textarea className="textarea" rows={4} placeholder="Your message..." />
                </div>
                <button className="btn-primary w-full justify-center">
                  <Mail size={16} /> Send Message
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-surface-950 border-t border-white/10 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                  <Rocket size={14} className="text-white" />
                </div>
                <span className="text-white font-bold">CareerPilot AI</span>
              </div>
              <p className="text-surface-400 text-sm leading-relaxed">
                AI-powered career & placement assistant for college students in India.
              </p>
            </div>
            {[
              { title: 'Product', links: ['Features', 'Modules', 'Pricing', 'Roadmap'] },
              { title: 'Resources', links: ['Documentation', 'Blog', 'FAQ', 'Support'] },
              { title: 'Legal', links: ['Privacy Policy', 'Terms of Service', 'Cookie Policy'] },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="text-white font-semibold mb-3 text-sm">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}><a href="#" className="text-surface-400 hover:text-white text-sm transition-colors">{link}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-surface-400 text-sm">
              © 2024 CareerPilot AI. Built for Final Year CSE Design Project.
            </p>
            <div className="flex items-center gap-4">
              {[Github, Twitter, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="w-8 h-8 glass rounded-lg flex items-center justify-center text-surface-400 hover:text-white transition-colors">
                  <Icon size={14} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
