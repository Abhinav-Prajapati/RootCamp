import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

const ADMIN_EMAILS = ['your.email@gmail.com'];

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712] text-blue-400 flex items-center justify-center font-mono text-sm uppercase tracking-wider">
        Verifying clearance...
      </div>
    );
  }

  if (!user || !ADMIN_EMAILS.includes(user.email || '')) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}