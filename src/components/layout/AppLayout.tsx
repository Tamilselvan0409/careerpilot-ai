import React from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

import { Dashboard } from '../../pages/dashboard/Dashboard';
import { Chatbot } from '../../pages/Chatbot';
import { ResumeBuilder } from '../../pages/resume/ResumeBuilder';
import { ATSAnalyzer } from '../../pages/resume/ATSAnalyzer';
import { CoverLetter } from '../../pages/resume/CoverLetter';
import { InterviewPractice } from '../../pages/interview/InterviewPractice';
import { Quiz } from '../../pages/quiz/Quiz';
import {
  CareerRecommendation,
  SkillGapAnalysis,
} from '../../pages/career/CareerRecommendation';
import { LearningRoadmapPage } from '../../pages/career/LearningRoadmap';
import { Listings } from '../../pages/career/Listings';
import { CompanyPrep } from '../../pages/career/CompanyPrep';

import { ProfilePage } from '../../pages/profile/ProfilePage';
import { CertificatesPage } from '../../pages/profile/Certificates';
import { NotificationsPage } from '../../pages/profile/Notifications';

import { PlacementScore } from '../../pages/analytics/PlacementScore';
import { Analytics } from '../../pages/analytics/Analytics';

import { AdminDashboard } from '../../pages/admin/AdminDashboard';
import { SettingsPage } from '../../pages/profile/Settings';
import { PortfolioPage } from '../../pages/portfolio/Portfolio';
import { ProgressPage } from '../../pages/progress/ProgressTracker';

import type { NavPage } from '../../lib/types';

interface AppLayoutProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
}

const pageTitles: Record<
  NavPage,
  { title: string; subtitle?: string }
> = {
  landing: { title: 'Home' },
  about: { title: 'About' },
  features: { title: 'Features' },
  contact: { title: 'Contact' },
  login: { title: 'Sign In' },
  register: { title: 'Create Account' },
  'forgot-password': { title: 'Reset Password' },

  dashboard: {
    title: 'Dashboard',
    subtitle: 'Your placement journey overview',
  },

  profile: {
    title: 'My Profile',
    subtitle: 'Manage your personal information',
  },

  notifications: {
    title: 'Notifications',
  },

  settings: {
    title: 'Settings',
  },

  chatbot: {
    title: 'AI Career Chatbot',
    subtitle: 'Powered by Google Gemini AI',
  },

  'career-recommendation': {
    title: 'Career Recommendations',
    subtitle: 'AI-powered career path analysis',
  },

  'skill-gap': {
    title: 'Skill Gap Analysis',
    subtitle: 'Discover what skills you need',
  },

  roadmap: {
    title: 'Learning Roadmap',
    subtitle: 'Your personalized study plan',
  },

  'resume-builder': {
    title: 'Resume Builder',
    subtitle: 'ATS-optimized AI resume generation',
  },

  'ats-analyzer': {
    title: 'ATS Analyzer',
    subtitle: 'Check resume compatibility',
  },

  'cover-letter': {
    title: 'Cover Letter Generator',
    subtitle: 'AI-crafted cover letters',
  },

  jobs: {
    title: 'Job Listings',
    subtitle: 'Browse curated opportunities',
  },

  internships: {
    title: 'Internship Board',
    subtitle: 'Find your first opportunity',
  },

  'company-prep': {
    title: 'Company Preparation',
    subtitle: 'Company-specific interview guides',
  },

  'hr-interview': {
    title: 'HR Interview Practice',
    subtitle: 'Behavioral and situational questions',
  },

  'technical-interview': {
    title: 'Technical Interview',
    subtitle: 'DSA, OS, DBMS and more',
  },

  'aptitude-quiz': {
    title: 'Aptitude Tests',
    subtitle: 'Quantitative, logical, verbal',
  },

  'coding-quiz': {
    title: 'Coding Quiz',
    subtitle: 'Test your programming knowledge',
  },

  certificates: {
    title: 'Certificate Manager',
    subtitle: 'Track your achievements',
  },

  progress: {
    title: 'Progress Tracker',
  },

  'placement-score': {
    title: 'Placement Readiness Score',
    subtitle: 'Your comprehensive readiness analysis',
  },

  analytics: {
    title: 'Learning Analytics',
    subtitle: 'Track your performance trends',
  },

  admin: {
    title: 'Admin Dashboard',
    subtitle: 'Platform management',
  },

  portfolio: {
    title: 'Portfolio Builder',
    subtitle: 'Showcase your work',
  },
};

export const AppLayout: React.FC<AppLayoutProps> = ({
  activePage,
  onNavigate,
}) => {
  const { title, subtitle } = pageTitles[activePage] ?? {
    title: 'CareerPilot AI',
  };

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard onNavigate={onNavigate} />;

      case 'chatbot':
        return <Chatbot />;

      case 'resume-builder':
        return <ResumeBuilder onNavigate={onNavigate} />;

      case 'ats-analyzer':
        return <ATSAnalyzer />;

      case 'cover-letter':
        return <CoverLetter />;

      case 'hr-interview':
        return <InterviewPractice type="hr" />;

      case 'technical-interview':
        return <InterviewPractice type="technical" />;

      case 'aptitude-quiz':
        return <Quiz type="aptitude" />;

      case 'coding-quiz':
        return <Quiz type="coding" />;

      case 'career-recommendation':
        return <CareerRecommendation />;

      case 'skill-gap':
        return <SkillGapAnalysis />;

      case 'roadmap':
        return <LearningRoadmapPage />;

      case 'jobs':
        return <Listings type="jobs" />;

      case 'internships':
        return <Listings type="internships" />;

      case 'company-prep':
        return <CompanyPrep />;

      case 'profile':
        return <ProfilePage />;

      case 'certificates':
        return <CertificatesPage />;

      case 'notifications':
        return <NotificationsPage />;

      case 'placement-score':
        return <PlacementScore />;

      case 'analytics':
        return <Analytics />;

      case 'admin':
        return <AdminDashboard />;

      case 'portfolio':
        return <PortfolioPage />;

      case 'settings':
        return <SettingsPage />;

      case 'progress':
        return <ProgressPage />;

      default:
        return <Dashboard onNavigate={onNavigate} />;
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-surface-950">

      {/* Sidebar */}
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
      />

      {/* Main application area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">

        {/* Top navigation */}
        <Topbar
          title={title}
          subtitle={subtitle}
          onNavigate={onNavigate}
        />

        {/* Scrollable content */}
        <main
          className="
            min-w-0
            flex-1
            overflow-x-hidden
            overflow-y-auto
            overscroll-contain
            p-3
            sm:p-4
            lg:p-6
          "
        >
          <div
            className="
              mx-auto
              w-full
              max-w-7xl
              min-w-0
            "
          >
            {renderPage()}
          </div>
        </main>

      </div>
    </div>
  );
};