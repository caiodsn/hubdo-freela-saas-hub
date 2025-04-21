
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User } from '@/types';
import { login, logout, getCurrentUser } from '@/helpers/auth';

type AuthState = {
  loading: boolean;
  user: User | null;
  session: any | null;
  signIn: (email: string, password: string) => Promise<{ error: Error | null; user: User | null }>;
  signUp: (name: string, email: string, password: string) => Promise<{ error: Error | null; user: User | null }>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState>({
  loading: true,
  user: null,
  session: null,
  signIn: async () => ({ error: new Error('AuthContext not initialized'), user: null }),
  signUp: async () => ({ error: new Error('AuthContext not initialized'), user: null }),
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<any | null>(null);

  useEffect(() => {
    // Configura o listener de alteração de estado de autenticação
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        console.log('Auth state changed:', event, newSession?.user?.id);
        setSession(newSession);
        
        // Se temos uma sessão, vamos tentar obter o usuário
        if (newSession?.user) {
          // Use setTimeout para evitar deadlocks potenciais
          setTimeout(async () => {
            try {
              const currentUser = getCurrentUser();
              console.log('Current user from localStorage:', currentUser);
              setUser(currentUser);
            } catch (error) {
              console.error('Erro ao obter usuário:', error);
              setUser(null);
            } finally {
              setLoading(false);
            }
          }, 0);
        } else {
          // Se não temos sessão, não temos usuário
          setUser(null);
          setLoading(false);
        }
      }
    );

    // Verifica se já existe uma sessão ativa
    const checkSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const currentSession = data.session;
        
        console.log('Initial session check:', currentSession?.user?.id);
        setSession(currentSession);
        
        if (currentSession?.user) {
          const currentUser = getCurrentUser();
          console.log('Initial user from localStorage:', currentUser);
          setUser(currentUser);
        }
      } catch (error) {
        console.error('Erro ao verificar sessão:', error);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      const user = await login(email, password);
      setUser(user);
      return { error: null, user };
    } catch (error: any) {
      console.error('Erro ao fazer login:', error);
      return { error, user: null };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (name: string, email: string, password: string) => {
    // Implementação seria adicionada aqui em um app real
    return { error: new Error('Função de registro não implementada'), user: null };
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await logout();
      setUser(null);
      setSession(null);
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    loading,
    user,
    session,
    signIn,
    signUp,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
