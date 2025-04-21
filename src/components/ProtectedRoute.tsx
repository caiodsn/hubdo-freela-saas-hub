
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { MainLayout } from '@/components/layout/MainLayout';

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  
  // Mostrar estado de carregamento enquanto verifica a autenticação
  if (loading) {
    return <div className="flex h-screen items-center justify-center">Carregando...</div>;
  }
  
  // Redirecionar se não autenticado
  if (!user) {
    console.log("Acesso a rota protegida bloqueado. Redirecionando para login.");
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  
  // Renderizar filhos dentro do layout principal
  return <MainLayout>{children}</MainLayout>;
};

export default ProtectedRoute;
