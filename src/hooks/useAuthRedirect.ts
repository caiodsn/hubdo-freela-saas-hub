
import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export function useAuthRedirect() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Skip during initial loading
    if (loading) return;

    // If we're on auth pages and user is authenticated, redirect to dashboard
    if (user && ['/login', '/register', '/', '/welcome'].includes(location.pathname)) {
      const destination = location.state?.from || '/dashboard';
      navigate(destination, { replace: true });
    }
    
    // If we're on protected pages and user is not authenticated, redirect to login
    if (!user && 
        !['/login', '/register', '/'].includes(location.pathname)) {
      navigate('/login', { state: { from: location.pathname }, replace: true });
    }
  }, [user, loading, navigate, location.pathname]);

  return { user, loading };
}
