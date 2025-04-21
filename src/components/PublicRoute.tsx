import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="flex h-screen items-center justify-center">Carregando...</div>;
  }
  
  // If user is authenticated and trying to access a public route, redirect to dashboard
  if (user) {
    return <Navigate to="/" replace />;
  }
  
  // Otherwise, render the public route component
  return <>{children}</>;
};

export default PublicRoute;
