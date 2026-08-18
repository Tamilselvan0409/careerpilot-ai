import React, { useState } from 'react';
import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  Briefcase,
  Code,
  Award,
  BookOpen,
  Target,
  BarChart3,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  User,
  Compass,
  Building,
  ClipboardList,
  Star,
  LucideIcon,
  Brain,
  Rocket,
  TrendingUp,
  Folder,
  HelpCircle,
  Shield,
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
      {
        id: 'dashboard',
        label: 'Dashboard',
        icon: LayoutDashboard,
      },
      {
        id: 'placement-score',
        label: 'Placement Score',
        icon: Star,
      },
      {
        id: 'analytics',
        label: 'Analytics',
        icon: BarChart3,
      },
      {
        id: 'progress',
        label: 'Progress Tracker',
        icon: TrendingUp,
      },
    ],
  },

  {
    label: 'AI Assistant',
    items: [
      {
        id: 'chatbot',
        label: 'AI Chatbot',
        icon: MessageSquare,
      },
      {
        id: 'career-recommendation',
        label: 'Career Paths',
        icon: Compass,
      },
      {
        id: 'skill-gap',
        label: 'Skill Gap Analysis',
        icon: Target,
      },
      {
        id: 'roadmap',
        label: 'Learning Roadmap',
        icon: BookOpen,
      },
    ],
  },

  {
    label: 'Resume & Profile',
    items: [
      {
        id: 'resume-builder',
        label: 'Resume Builder',
        icon: FileText,
      },
      {
        id: 'ats-analyzer',
        label: 'ATS Analyzer',
        icon: ClipboardList,
      },
      {
        id: 'cover-letter',
        label: 'Cover Letter',
        icon: Briefcase,
      },
    ],
  },

  {
    label: 'Interview Prep',
    items: [
      {
        id: 'hr-interview',
        label: 'HR Interview',
        icon: Brain,
      },
      {
        id: 'technical-interview',
        label: 'Technical Interview',
        icon: Code,
      },
    ],
  },

  {
    label: 'Practice',
    items: [
      {
        id: 'aptitude-quiz',
        label: 'Aptitude Tests',
        icon: HelpCircle,
      },
      {
        id: 'coding-quiz',
        label: 'Coding Quiz',
        icon: Code,
      },
      {
        id: 'company-prep',
        label: 'Company Prep',
        icon: Building,
      },
    ],
  },

  {
    label: 'Opportunities',
    items: [
      {
        id: 'jobs',
        label: 'Job Listings',
        icon: Briefcase,
      },
      {
        id: 'internships',
        label: 'Internships',
        icon: Rocket,
      },
    ],
  },

  {
    label: 'Profile',
    items: [
      {
        id: 'profile',
        label: 'My Profile',
        icon: User,
      },
      {
        id: 'certificates',
        label: 'Certificates',
        icon: Award,
      },
      {
        id: 'portfolio',
        label: 'Portfolio',
        icon: Folder,
      },
      {
        id: 'notifications',
        label: 'Notifications',
        icon: Bell,
      },
      {
        id: 'settings',
        label: 'Settings',
        icon: Settings,
      },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
}) => {
  const { profile, signOut, user } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);

  /*
   * Navigate to a page.
   * On mobile, automatically close the sidebar.
   */
  const handleNavigate = (page: NavPage) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  /*
   * Sidebar content
   */
  const SidebarContent = () => {
    return (
      <div className="flex h-full flex-col bg-surface-900">

        {/* =====================================================
            HEADER / LOGO
           ===================================================== */}
        <div className="relative flex-shrink-0 border-b border-white/10 px-4 py-5">

          <div className="flex items-center gap-3">

            {/* CareerPilot Logo */}
            <div
              className="
                flex
                h-10
                w-10
                flex-shrink-0
                items-center
                justify-center
                rounded-xl
                bg-gradient-to-br
                from-primary-500
                to-primary-700
                shadow-glow
              "
            >
              <Rocket
                size={20}
                className="text-white"
              />
            </div>

            {/* Brand */}
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-white">
                CareerPilot
              </div>

              <div className="text-xs font-medium text-primary-400">
                AI Assistant
              </div>
            </div>

          </div>

          {/* =================================================
              MOBILE CLOSE BUTTON

              IMPORTANT:
              This button is inside the sidebar.
              Therefore it will NOT cover the CareerPilot logo.
             ================================================= */}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="
              absolute
              right-3
              top-4
              z-20
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-xl
              border
              border-white/10
              bg-white/5
              text-surface-300
              transition-all
              hover:bg-white/10
              hover:text-white
              lg:hidden
            "
            aria-label="Close menu"
          >
            <X size={19} />
          </button>

        </div>

        {/* =====================================================
            USER INFORMATION
           ===================================================== */}
        <div className="flex-shrink-0 border-b border-white/10 px-4 py-4">

          <div className="flex items-center gap-3">

            {/* Avatar */}
            <div
              className="
                flex
                h-10
                w-10
                flex-shrink-0
                items-center
                justify-center
                rounded-full
                bg-gradient-to-br
                from-primary-500
                to-accent-500
                text-sm
                font-bold
                text-white
              "
            >
              {profile?.full_name?.[0] ??
                user?.email?.[0]?.toUpperCase() ??
                'U'}
            </div>

            {/* User details */}
            <div className="min-w-0 flex-1">

              <div className="truncate text-sm font-semibold text-white">
                {profile?.full_name ?? 'Student'}
              </div>

              <div className="truncate text-xs text-surface-400">
                {user?.email ?? ''}
              </div>

            </div>

          </div>

        </div>

        {/* =====================================================
            NAVIGATION
           ===================================================== */}
        <nav
          className="
            flex-1
            overflow-y-auto
            px-3
            py-4
          "
        >

          <div className="space-y-5">

            {navGroups.map((group) => (
              <div key={group.label}>

                {/* Group title */}
                <p
                  className="
                    mb-2
                    px-2
                    text-[11px]
                    font-semibold
                    uppercase
                    tracking-wider
                    text-surface-500
                  "
                >
                  {group.label}
                </p>

                {/* Group items */}
                <div className="space-y-1">

                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activePage === item.id;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavigate(item.id)}
                        className={`
                          group
                          flex
                          w-full
                          items-center
                          gap-3
                          rounded-xl
                          px-3
                          py-2.5
                          text-sm
                          transition-all
                          duration-200

                          ${
                            isActive
                              ? `
                                sidebar-item-active
                                bg-primary-500/20
                                text-white
                                ring-1
                                ring-primary-500/40
                              `
                              : `
                                sidebar-item
                                text-surface-300
                                hover:bg-white/5
                                hover:text-white
                              `
                          }
                        `}
                      >

                        <Icon
                          size={17}
                          className={`
                            flex-shrink-0
                            transition-colors

                            ${
                              isActive
                                ? 'text-primary-400'
                                : 'text-surface-400 group-hover:text-white'
                            }
                          `}
                        />

                        <span className="flex-1 truncate text-left">
                          {item.label}
                        </span>

                        {item.badge && (
                          <span
                            className="
                              rounded-full
                              bg-primary-500/20
                              px-1.5
                              py-0.5
                              text-[10px]
                              font-medium
                              text-primary-300
                            "
                          >
                            {item.badge}
                          </span>
                        )}

                      </button>
                    );
                  })}

                </div>

              </div>
            ))}

          </div>

        </nav>

        {/* =====================================================
            FOOTER
           ===================================================== */}
        <div
          className="
            flex-shrink-0
            space-y-1
            border-t
            border-white/10
            p-3
          "
        >

          {/* Admin */}
          <button
            type="button"
            onClick={() => handleNavigate('admin')}
            className={`
              flex
              w-full
              items-center
              gap-3
              rounded-xl
              px-3
              py-2.5
              text-sm
              transition-all

              ${
                activePage === 'admin'
                  ? `
                    sidebar-item-active
                    bg-primary-500/20
                    text-white
                    ring-1
                    ring-primary-500/40
                  `
                  : `
                    sidebar-item
                    text-surface-300
                    hover:bg-white/5
                    hover:text-white
                  `
              }
            `}
          >
            <Shield size={17} />

            <span>
              Admin Panel
            </span>
          </button>

          {/* Sign out */}
          <button
            type="button"
            onClick={signOut}
            className="
              flex
              w-full
              items-center
              gap-3
              rounded-xl
              px-3
              py-2.5
              text-sm
              text-red-400
              transition-all
              hover:bg-red-500/10
              hover:text-red-300
            "
          >
            <LogOut size={17} />

            <span>
              Sign Out
            </span>
          </button>

        </div>

      </div>
    );
  };

  return (
    <>
      {/* =======================================================
          MOBILE OPEN MENU BUTTON

          IMPORTANT:
          This button exists ONLY when sidebar is CLOSED.

          When mobileOpen === true,
          this button completely disappears.

          Therefore it cannot cover the CareerPilot logo.
         ======================================================= */}
      {!mobileOpen && (
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="
            fixed
            left-4
            top-4
            z-[80]
            flex
            h-10
            w-10
            items-center
            justify-center
            rounded-xl
            border
            border-white/10
            bg-surface-900/95
            text-white
            shadow-lg
            backdrop-blur-xl
            transition-all
            hover:bg-surface-800
            lg:hidden
          "
          aria-label="Open menu"
        >
          <Menu size={21} />
        </button>
      )}

      {/* =======================================================
          MOBILE OVERLAY
         ======================================================= */}
      {mobileOpen && (
        <div
          className="
            fixed
            inset-0
            z-[90]
            bg-black/60
            backdrop-blur-sm
            lg:hidden
          "
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* =======================================================
          DESKTOP SIDEBAR

          Always visible on Windows/Desktop.
         ======================================================= */}
      <aside
        className="
          sidebar-bg
          hidden
          h-screen
          w-64
          flex-shrink-0
          flex-col
          overflow-hidden
          border-r
          border-white/10
          bg-surface-900/95
          lg:flex
        "
      >
        <SidebarContent />
      </aside>

      {/* =======================================================
          MOBILE SIDEBAR

          Hidden until the ☰ button is clicked.
         ======================================================= */}
      <aside
        className={`
          fixed
          left-0
          top-0
          z-[100]
          h-screen
          w-[280px]
          max-w-[85vw]
          overflow-hidden
          border-r
          border-white/10
          bg-surface-900
          shadow-2xl
          transition-transform
          duration-300
          ease-out
          lg:hidden

          ${
            mobileOpen
              ? 'translate-x-0'
              : '-translate-x-full'
          }
        `}
      >
        <SidebarContent />
      </aside>
    </>
  );
};