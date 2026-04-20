import { AuthProvider, useAuth } from '@context/AuthContext';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { Toaster } from 'sonner';

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="size-full flex items-center justify-center" style={{ background: 'var(--background)' }}>
        <div className="size-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return isAuthenticated ? <DashboardPage /> : <AuthPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <div className="size-full" style={{ fontFamily: 'var(--font-sans)' }}>
        <AppContent />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              fontFamily: 'var(--font-sans)',
            },
          }}
        />
      </div>
    </AuthProvider>
  );
}
