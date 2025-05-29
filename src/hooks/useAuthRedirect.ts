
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

    // Store path check in local variable to avoid multiple accesses
    const isAuthPath = ['/login', '/register', '/', '/welcome'].includes(location.pathname);
    
    // Reduce console logging to optimize performance
    // console.log("Auth redirect check - User:", user?.role, "Path:", location.pathname);

    // If we're on auth pages and user is authenticated, redirect to dashboard
    if (user && isAuthPath) {
      // Reduce console logging
      // console.log("User is authenticated, redirecting to dashboard");
      
      // If user is admin, redirect to admin dashboard
      if (user.role === 'admin') {
        // Reduce console logging
        // console.log("User is admin, redirecting to admin dashboard");
        navigate('/admin', { replace: true });
      } else {
        // For all other roles, redirect to regular dashboard
        // console.log("User is not admin, redirecting to regular dashboard");
        navigate('/dashboard', { replace: true });
      }
      return; // Early return to prevent unnecessary checks
    }
    
    // If we're on protected pages and user is not authenticated, redirect to login
    // Only check non-auth paths
    if (!user && !isAuthPath && !location.pathname.includes('/proposta/')) {
      // console.log("User is not authenticated, redirecting to login");
      navigate('/login', { state: { from: location.pathname }, replace: true });
    }
  }, [user, loading, navigate, location.pathname]);

  return { user, loading };
}
