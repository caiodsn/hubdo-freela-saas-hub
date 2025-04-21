
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  
  if (loading) {
    return <div className="flex h-screen items-center justify-center">Carregando...</div>;
  }
  
  // Se o usuário está autenticado e tentando acessar uma rota pública, redirecionar para o dashboard
  if (user) {
    // Redirecionar para a página apropriada com base no papel do usuário
    const redirectPath = user.role === 'admin' ? '/admin/dashboard' : '/';
    console.log(`Usuário autenticado tentando acessar rota pública. Redirecionando para ${redirectPath}`);
    return <Navigate to={redirectPath} replace />;
  }
  
  // Caso contrário, renderizar o componente da rota pública
  return <>{children}</>;
};

export default PublicRoute;
