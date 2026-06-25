// src/components/auth/ProtectedRoute.tsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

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
      <div className="h-screen w-full flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-muted-foreground" />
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