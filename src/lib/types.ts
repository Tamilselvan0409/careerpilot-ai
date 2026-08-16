export interface User {
  id: string;
  email: string;
}

export interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  college: string | null;
  branch: string | null;
  year: string | null;
  cgpa: string | null;
  skills: string[];
  bio: string | null;
  avatar_url: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  portfolio_url: string | null;
  resume_url: string | null;
  placement_status: string;
  target_role: string | null;
  target_company: string | null;
  created_at: string;
  updated_at: string;
}

export interface Resume {
  id: string;
  user_id: string;
  title: string;
  content: Record<string, unknown>;
  file_url: string | null;
  version: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ATSReport {
  id: string;
  user_id: string;
  resume_id: string | null;
  job_description: string | null;
  ats_score: number;
  keyword_matches: string[];
  missing_keywords: string[];
  suggestions: string[];
  created_at: string;
}

export interface InterviewResult {
  id: string;
  user_id: string;
  interview_type: string;
  topic: string | null;
  questions: Array<{question: string; sample_answer?: string}>;
  answers: string[];
  scores: number[];
  overall_score: number;
  feedback: string | null;
  created_at: string;
}

export interface Certificate {
  id: string;
  user_id: string;
  title: string;
  issuer: string | null;
  issue_date: string | null;
  expiry_date: string | null;
  credential_url: string | null;
  file_url: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string | null;
  type: string;
  is_read: boolean;
  created_at: string;
}

export interface Progress {
  id: string;
  user_id: string;
  category: string;
  item_name: string;
  status: string;
  score: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string | null;
  description: string | null;
  requirements: string[];
  salary_range: string | null;
  job_type: string;
  experience_level: string;
  apply_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Internship {
  id: string;
  title: string;
  company: string;
  location: string | null;
  description: string | null;
  requirements: string[];
  stipend: string | null;
  duration: string | null;
  apply_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface LearningRoadmap {
  id: string;
  user_id: string;
  title: string;
  target_role: string | null;
  content: {
    phases?: Array<{
      phase: number;
      title: string;
      duration: string;
      topics: string[];
      projects: string[];
      resources: string[];
      milestone: string;
    }>;
  };
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface QuizResult {
  id: string;
  user_id: string;
  quiz_type: string;
  total_questions: number;
  correct_answers: number;
  score: number;
  time_taken: number;
  answers: unknown[];
  created_at: string;
}

export interface ChatMessage {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  created_at?: string;
}

export type NavPage = 
  | 'landing' | 'about' | 'features' | 'contact'
  | 'login' | 'register' | 'forgot-password'
  | 'dashboard' | 'profile' | 'notifications' | 'settings'
  | 'chatbot' | 'career-recommendation' | 'skill-gap' | 'roadmap'
  | 'resume-builder' | 'ats-analyzer' | 'cover-letter'
  | 'jobs' | 'internships' | 'company-prep'
  | 'hr-interview' | 'technical-interview' | 'aptitude-quiz' | 'coding-quiz'
  | 'certificates' | 'progress' | 'placement-score' | 'analytics'
  | 'admin' | 'portfolio';
