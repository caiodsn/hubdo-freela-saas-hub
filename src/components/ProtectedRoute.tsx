
import React, { memo } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { MainLayout } from '@/components/layout/MainLayout';

const ProtectedRoute: React.FC = () => {
  const { user, loading } = useAuth();
  
  // Show loading state while checking auth
  if (loading) {
    return <div className="flex h-screen items-center justify-center">Carregando...</div>;
  }
  
  // Redirect if not authenticated
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  // Render outlet inside the main layout
  return <MainLayout><Outlet /></MainLayout>;
};

// Memoize the component to prevent unnecessary re-renders
export default memo(ProtectedRoute);
