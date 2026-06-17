// src/components/auth/ProtectedRoute.tsx
import React from 'react';
import { Navigate } from 'react-router-dom';

import { useAbility } from '@/hooks/use-ability';
import { useAuth } from '@/providers/auth';

export const ProtectedRoute = ({
  children,
  action,
  subject,
}: {
  children: React.ReactNode;
  action?: 'create' | 'read' | 'update' | 'delete' | 'manage';
  subject?: any;
}) => {
  const { user, loading } = useAuth();
  const ability = useAbility();

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#060a16] text-blue-400 font-mono">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
          <p className="animate-pulse">Verifying Access...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }

  if (action && subject && !ability.can(action, subject)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};