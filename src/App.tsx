import React from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { ThemeProvider } from './hooks/useTheme';
import { PageLoader } from './components/ui/Loading';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/auth/AuthPage';
import { AppLayout } from './components/layout/AppLayout';
import type { NavPage } from './lib/types';

const InnerApp: React.FC = () => {
  const { user, loading } = useAuth();
  const [page, setPage] = React.useState<NavPage>('landing');

  // Redirect to dashboard if logged in and on auth pages
  React.useEffect(() => {
    if (user && (page === 'landing' || page === 'login' || page === 'register' || page === 'forgot-password')) {
      setPage('dashboard');
    }
  }, [user]);

  const navigate = (p: NavPage) => setPage(p);

  if (loading) return <PageLoader />;

  if (!user) {
    if (page === 'login' || page === 'register' || page === 'forgot-password') {
      return <AuthPage mode={page} onNavigate={navigate} />;
    }
    return <LandingPage onNavigate={navigate} />;
  }

  return <AppLayout activePage={page} onNavigate={navigate} />;
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <InnerApp />
      </AuthProvider>
    </ThemeProvider>
  );
}
