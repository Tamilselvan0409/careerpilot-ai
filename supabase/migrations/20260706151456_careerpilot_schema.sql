/*
# CareerPilot AI – Complete Database Schema

## Overview
Full schema for the CareerPilot AI career & placement assistant platform.
Multi-user application with Supabase Auth. All tables use RLS with owner-scoped policies.

## New Tables

### profiles
Stores extended user profile information beyond auth.users.
Columns: id, user_id (FK auth.users), full_name, email, phone, college, branch, year, cgpa, skills (text[]), bio, avatar_url, linkedin_url, github_url, portfolio_url, resume_url, placement_status, target_role, target_company, created_at, updated_at

### resumes
Stores generated and uploaded resumes.
Columns: id, user_id, title, content (JSONB), file_url, version, is_active, created_at, updated_at

### ats_reports
ATS analysis reports for resumes.
Columns: id, user_id, resume_id, job_description, ats_score, keyword_matches, missing_keywords, suggestions (JSONB), created_at

### career_reports
AI-generated career analysis and recommendations.
Columns: id, user_id, report_type, content (JSONB), created_at

### interview_results
Records of mock interview sessions.
Columns: id, user_id, interview_type, questions (JSONB), answers (JSONB), scores (JSONB), overall_score, feedback, created_at

### certificates
User certificates and achievements.
Columns: id, user_id, title, issuer, issue_date, expiry_date, credential_url, file_url, created_at

### notifications
System and AI-generated notifications.
Columns: id, user_id, title, message, type, is_read, created_at

### progress
Tracks user learning and preparation progress.
Columns: id, user_id, category, item_name, status, score, notes, created_at, updated_at

### jobs
Job listings and recommendations.
Columns: id, title, company, location, description, requirements, salary_range, job_type, experience_level, apply_url, is_active, created_at

### internships
Internship listings and recommendations.
Columns: id, title, company, location, description, requirements, stipend, duration, apply_url, is_active, created_at

### learning_roadmaps
AI-generated personalized learning roadmaps.
Columns: id, user_id, title, target_role, content (JSONB), is_active, created_at, updated_at

### quiz_results
Results from aptitude and programming quizzes.
Columns: id, user_id, quiz_type, total_questions, correct_answers, score, time_taken, answers (JSONB), created_at

### chat_history
Stores AI chatbot conversation history.
Columns: id, user_id, session_id, role, content, created_at

## Security
All tables have RLS enabled with authenticated-user-scoped policies.
Jobs and internships are readable by all authenticated users but only writable by admins.
*/

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  email text,
  phone text,
  college text,
  branch text,
  year text,
  cgpa text,
  skills text[] DEFAULT '{}',
  bio text,
  avatar_url text,
  linkedin_url text,
  github_url text,
  portfolio_url text,
  resume_url text,
  placement_status text DEFAULT 'not_started',
  target_role text,
  target_company text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_profile" ON profiles;
DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
DROP POLICY IF EXISTS "update_own_profile" ON profiles;
DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Resumes table
CREATE TABLE IF NOT EXISTS resumes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'My Resume',
  content jsonb DEFAULT '{}',
  file_url text,
  version integer DEFAULT 1,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_resumes" ON resumes;
DROP POLICY IF EXISTS "insert_own_resumes" ON resumes;
DROP POLICY IF EXISTS "update_own_resumes" ON resumes;
DROP POLICY IF EXISTS "delete_own_resumes" ON resumes;
CREATE POLICY "select_own_resumes" ON resumes FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_resumes" ON resumes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_resumes" ON resumes FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_resumes" ON resumes FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ATS Reports table
CREATE TABLE IF NOT EXISTS ats_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  resume_id uuid REFERENCES resumes(id) ON DELETE SET NULL,
  job_description text,
  ats_score integer DEFAULT 0,
  keyword_matches text[] DEFAULT '{}',
  missing_keywords text[] DEFAULT '{}',
  suggestions jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE ats_reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_ats" ON ats_reports;
DROP POLICY IF EXISTS "insert_own_ats" ON ats_reports;
DROP POLICY IF EXISTS "update_own_ats" ON ats_reports;
DROP POLICY IF EXISTS "delete_own_ats" ON ats_reports;
CREATE POLICY "select_own_ats" ON ats_reports FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_ats" ON ats_reports FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_ats" ON ats_reports FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_ats" ON ats_reports FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Career Reports table
CREATE TABLE IF NOT EXISTS career_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  report_type text NOT NULL,
  content jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE career_reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_career" ON career_reports;
DROP POLICY IF EXISTS "insert_own_career" ON career_reports;
DROP POLICY IF EXISTS "update_own_career" ON career_reports;
DROP POLICY IF EXISTS "delete_own_career" ON career_reports;
CREATE POLICY "select_own_career" ON career_reports FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_career" ON career_reports FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_career" ON career_reports FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_career" ON career_reports FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Interview Results table
CREATE TABLE IF NOT EXISTS interview_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  interview_type text NOT NULL,
  topic text,
  questions jsonb DEFAULT '[]',
  answers jsonb DEFAULT '[]',
  scores jsonb DEFAULT '[]',
  overall_score integer DEFAULT 0,
  feedback text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE interview_results ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_interviews" ON interview_results;
DROP POLICY IF EXISTS "insert_own_interviews" ON interview_results;
DROP POLICY IF EXISTS "update_own_interviews" ON interview_results;
DROP POLICY IF EXISTS "delete_own_interviews" ON interview_results;
CREATE POLICY "select_own_interviews" ON interview_results FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_interviews" ON interview_results FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_interviews" ON interview_results FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_interviews" ON interview_results FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Certificates table
CREATE TABLE IF NOT EXISTS certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  issuer text,
  issue_date date,
  expiry_date date,
  credential_url text,
  file_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_certs" ON certificates;
DROP POLICY IF EXISTS "insert_own_certs" ON certificates;
DROP POLICY IF EXISTS "update_own_certs" ON certificates;
DROP POLICY IF EXISTS "delete_own_certs" ON certificates;
CREATE POLICY "select_own_certs" ON certificates FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_certs" ON certificates FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_certs" ON certificates FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_certs" ON certificates FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text,
  type text DEFAULT 'info',
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_notifs" ON notifications;
DROP POLICY IF EXISTS "insert_own_notifs" ON notifications;
DROP POLICY IF EXISTS "update_own_notifs" ON notifications;
DROP POLICY IF EXISTS "delete_own_notifs" ON notifications;
CREATE POLICY "select_own_notifs" ON notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_notifs" ON notifications FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_notifs" ON notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_notifs" ON notifications FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Progress table
CREATE TABLE IF NOT EXISTS progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  category text NOT NULL,
  item_name text NOT NULL,
  status text DEFAULT 'not_started',
  score integer,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE progress ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_progress" ON progress;
DROP POLICY IF EXISTS "insert_own_progress" ON progress;
DROP POLICY IF EXISTS "update_own_progress" ON progress;
DROP POLICY IF EXISTS "delete_own_progress" ON progress;
CREATE POLICY "select_own_progress" ON progress FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_progress" ON progress FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_progress" ON progress FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_progress" ON progress FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Jobs table (public read, admin write)
CREATE TABLE IF NOT EXISTS jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  company text NOT NULL,
  location text,
  description text,
  requirements text[] DEFAULT '{}',
  salary_range text,
  job_type text DEFAULT 'full_time',
  experience_level text DEFAULT 'entry',
  apply_url text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_jobs" ON jobs;
CREATE POLICY "select_jobs" ON jobs FOR SELECT TO authenticated USING (true);

-- Internships table (public read)
CREATE TABLE IF NOT EXISTS internships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  company text NOT NULL,
  location text,
  description text,
  requirements text[] DEFAULT '{}',
  stipend text,
  duration text,
  apply_url text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE internships ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_internships" ON internships;
CREATE POLICY "select_internships" ON internships FOR SELECT TO authenticated USING (true);

-- Learning Roadmaps table
CREATE TABLE IF NOT EXISTS learning_roadmaps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  target_role text,
  content jsonb DEFAULT '{}',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE learning_roadmaps ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_roadmaps" ON learning_roadmaps;
DROP POLICY IF EXISTS "insert_own_roadmaps" ON learning_roadmaps;
DROP POLICY IF EXISTS "update_own_roadmaps" ON learning_roadmaps;
DROP POLICY IF EXISTS "delete_own_roadmaps" ON learning_roadmaps;
CREATE POLICY "select_own_roadmaps" ON learning_roadmaps FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_roadmaps" ON learning_roadmaps FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_roadmaps" ON learning_roadmaps FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_roadmaps" ON learning_roadmaps FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Quiz Results table
CREATE TABLE IF NOT EXISTS quiz_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  quiz_type text NOT NULL,
  total_questions integer DEFAULT 0,
  correct_answers integer DEFAULT 0,
  score integer DEFAULT 0,
  time_taken integer DEFAULT 0,
  answers jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE quiz_results ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_quiz" ON quiz_results;
DROP POLICY IF EXISTS "insert_own_quiz" ON quiz_results;
DROP POLICY IF EXISTS "update_own_quiz" ON quiz_results;
DROP POLICY IF EXISTS "delete_own_quiz" ON quiz_results;
CREATE POLICY "select_own_quiz" ON quiz_results FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_quiz" ON quiz_results FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_quiz" ON quiz_results FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_quiz" ON quiz_results FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Chat History table
CREATE TABLE IF NOT EXISTS chat_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id uuid DEFAULT gen_random_uuid(),
  role text NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_chat" ON chat_history;
DROP POLICY IF EXISTS "insert_own_chat" ON chat_history;
DROP POLICY IF EXISTS "update_own_chat" ON chat_history;
DROP POLICY IF EXISTS "delete_own_chat" ON chat_history;
CREATE POLICY "select_own_chat" ON chat_history FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_chat" ON chat_history FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_chat" ON chat_history FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_chat" ON chat_history FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Seed some jobs
INSERT INTO jobs (title, company, location, description, requirements, salary_range, job_type, experience_level, apply_url) VALUES
('Software Engineer', 'Google', 'Bangalore, India', 'Join our team to build large-scale distributed systems.', ARRAY['Python', 'Java', 'Algorithms', 'Data Structures'], '15-25 LPA', 'full_time', 'entry', 'https://careers.google.com'),
('Frontend Developer', 'Microsoft', 'Hyderabad, India', 'Build next-generation web applications using React and TypeScript.', ARRAY['React', 'TypeScript', 'CSS', 'JavaScript'], '12-20 LPA', 'full_time', 'entry', 'https://careers.microsoft.com'),
('Data Scientist', 'Amazon', 'Bangalore, India', 'Analyze large datasets to drive business insights.', ARRAY['Python', 'Machine Learning', 'SQL', 'Statistics'], '18-30 LPA', 'full_time', 'mid', 'https://amazon.jobs'),
('Full Stack Developer', 'Flipkart', 'Bangalore, India', 'Design and develop scalable web applications.', ARRAY['Node.js', 'React', 'MongoDB', 'REST APIs'], '10-18 LPA', 'full_time', 'entry', 'https://flipkartcareers.com'),
('ML Engineer', 'Infosys', 'Pune, India', 'Develop and deploy machine learning models at scale.', ARRAY['Python', 'TensorFlow', 'PyTorch', 'MLOps'], '8-15 LPA', 'full_time', 'entry', 'https://infosys.com/careers'),
('DevOps Engineer', 'TCS', 'Chennai, India', 'Manage CI/CD pipelines and cloud infrastructure.', ARRAY['Docker', 'Kubernetes', 'AWS', 'Jenkins'], '8-14 LPA', 'full_time', 'entry', 'https://tcs.com/careers')
ON CONFLICT DO NOTHING;

-- Seed some internships
INSERT INTO internships (title, company, location, description, requirements, stipend, duration, apply_url) VALUES
('SWE Intern', 'Google', 'Bangalore, India', 'Work on real projects with Google engineers.', ARRAY['Python', 'Algorithms', 'CS Fundamentals'], '80,000/month', '3 months', 'https://careers.google.com/students'),
('Product Intern', 'Microsoft', 'Hyderabad, India', 'Drive product decisions with data and user research.', ARRAY['Product Thinking', 'Analytics', 'Communication'], '60,000/month', '2 months', 'https://careers.microsoft.com/students'),
('Data Analyst Intern', 'Amazon', 'Remote', 'Analyze customer behavior and product metrics.', ARRAY['SQL', 'Excel', 'Python', 'Tableau'], '50,000/month', '3 months', 'https://amazon.jobs/internships'),
('Frontend Intern', 'Zomato', 'Gurugram, India', 'Build consumer-facing features for millions of users.', ARRAY['React', 'JavaScript', 'CSS'], '40,000/month', '3 months', 'https://zomato.com/careers'),
('AI Research Intern', 'NVIDIA', 'Bangalore, India', 'Research and prototype deep learning models.', ARRAY['Deep Learning', 'PyTorch', 'CUDA', 'Research'], '90,000/month', '6 months', 'https://nvidia.com/careers')
ON CONFLICT DO NOTHING;
