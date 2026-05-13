import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './auth';

export const AdminGuard = ({ children }: { children: React.ReactNode }) => {
  const { role, loading } = useAuth();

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

  // we surely need a better way to handle this, but for now, let's just check the role
  if (role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};