
import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export function useAuthRedirect() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Pular durante o carregamento inicial
    if (loading) return;

    console.log("Auth redirect check - User:", user?.role, "Path:", location.pathname);

    // Se estamos em páginas de autenticação e o usuário está autenticado, redirecionar para o dashboard
    if (user && ['/login', '/register', '/forgot-password', '/welcome'].includes(location.pathname)) {
      console.log("Usuário autenticado, redirecionando para dashboard");
      
      // Se o usuário é admin, redirecionar para o dashboard admin
      if (user.role === 'admin') {
        console.log("Usuário é admin, redirecionando para o dashboard admin");
        navigate('/admin/dashboard', { replace: true });
      } else {
        // Para todos os outros papéis, redirecionar para o dashboard regular
        console.log("Usuário não é admin, redirecionando para o dashboard regular");
        navigate('/', { replace: true });
      }
    }
    
    // Se estamos em páginas protegidas e o usuário não está autenticado, redirecionar para login
    if (!user && 
        !['/login', '/register', '/forgot-password', '/welcome', '/public/proposal'].some(path => 
          location.pathname.startsWith(path)
        )) {
      console.log("Usuário não autenticado, redirecionando para login");
      navigate('/login', { state: { from: location.pathname }, replace: true });
    }
  }, [user, loading, navigate, location.pathname]);

  return { user, loading };
}
