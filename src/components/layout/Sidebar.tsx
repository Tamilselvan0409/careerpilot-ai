import React, { useState } from 'react';
import {
  LayoutDashboard, MessageSquare, FileText, Briefcase, Code, Award,
  BookOpen, Target, BarChart3, Bell, Settings, LogOut, Menu, X,
  User, Compass, Building, ClipboardList, Star, LucideIcon,
  Brain, Rocket, TrendingUp, Folder, HelpCircle, Shield,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import type { NavPage } from '../../lib/types';

interface SidebarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
}



interface NavItem {
  id: NavPage;
  label: string;
  icon: LucideIcon;
  badge?: string;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'placement-score', label: 'Placement Score', icon: Star },
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'progress', label: 'Progress Tracker', icon: TrendingUp },
    ],
  },
  {
    label: 'AI Assistant',
    items: [
      { id: 'chatbot', label: 'AI Chatbot', icon: MessageSquare },
      { id: 'career-recommendation', label: 'Career Paths', icon: Compass },
      { id: 'skill-gap', label: 'Skill Gap Analysis', icon: Target },
      { id: 'roadmap', label: 'Learning Roadmap', icon: BookOpen },
    ],
  },
  {
    label: 'Resume & Profile',
    items: [
      { id: 'resume-builder', label: 'Resume Builder', icon: FileText },
      { id: 'ats-analyzer', label: 'ATS Analyzer', icon: ClipboardList },
      { id: 'cover-letter', label: 'Cover Letter', icon: Briefcase },
    ],
  },
  {
    label: 'Interview Prep',
    items: [
      { id: 'hr-interview', label: 'HR Interview', icon: Brain },
      { id: 'technical-interview', label: 'Technical Interview', icon: Code },
    ],
  },
  {
    label: 'Practice',
    items: [
      { id: 'aptitude-quiz', label: 'Aptitude Tests', icon: HelpCircle },
      { id: 'coding-quiz', label: 'Coding Quiz', icon: Code },
      { id: 'company-prep', label: 'Company Prep', icon: Building },
    ],
  },
  {
    label: 'Opportunities',
    items: [
      { id: 'jobs', label: 'Job Listings', icon: Briefcase },
      { id: 'internships', label: 'Internships', icon: Rocket },
    ],
  },
  {
    label: 'Profile',
    items: [
      { id: 'profile', label: 'My Profile', icon: User },
      { id: 'certificates', label: 'Certificates', icon: Award },
      { id: 'portfolio', label: 'Portfolio', icon: Folder },
      { id: 'notifications', label: 'Notifications', icon: Bell },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ activePage, onNavigate }) => {
  const { profile, signOut, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-glow">
            <Rocket size={18} className="text-white" />
          </div>
          <div>
            <div className="text-white font-bold text-sm">CareerPilot</div>
            <div className="text-primary-400 text-xs font-medium">AI Assistant</div>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="px-4 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-sm">
            {profile?.full_name?.[0] ?? user?.email?.[0]?.toUpperCase() ?? 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-white text-sm font-semibold truncate">
              {profile?.full_name ?? 'Student'}
            </div>
            <div className="text-surface-400 text-xs truncate">{user?.email}</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="text-xs font-semibold text-surface-500 uppercase tracking-wider px-2 mb-2">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => { onNavigate(item.id); setMobileOpen(false); }}
                    className={isActive ? 'sidebar-item-active w-full' : 'sidebar-item w-full'}
                  >
                    <Icon size={16} />
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.badge && (
                      <span className="badge-primary text-xs px-1.5 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 p-3 space-y-0.5">
        <button
          onClick={() => { onNavigate('admin'); setMobileOpen(false); }}
          className={activePage === 'admin' ? 'sidebar-item-active w-full' : 'sidebar-item w-full'}
        >
          <Shield size={16} />
          <span>Admin Panel</span>
        </button>
        <button
          onClick={signOut}
          className="sidebar-item w-full text-red-400 hover:text-red-300 hover:bg-red-500/10"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 glass rounded-xl text-white"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Desktop Sidebar */}
      <aside className="sidebar-bg hidden lg:flex flex-col w-64 bg-surface-900/95 border-r border-white/10 h-screen sticky top-0 overflow-hidden">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <aside
        className={`lg:hidden fixed top-0 left-0 z-50 w-64 bg-surface-900 h-screen overflow-hidden transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <SidebarContent />
      </aside>
    </>
  );
};
