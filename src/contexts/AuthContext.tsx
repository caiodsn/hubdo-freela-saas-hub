
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/types';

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
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<any | null>(null);

  const signIn = async (email: string, password: string) => {
    // Implementation would go here in a real app
    return { error: null, user: null };
  };

  const signUp = async (name: string, email: string, password: string) => {
    // Implementation would go here in a real app
    return { error: null, user: null };
  };

  const signOut = async () => {
    // Implementation would go here in a real app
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
