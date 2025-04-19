
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User } from '@/types';

type AuthState = {
  loading: boolean;
  user: User | null;
  signIn: (email: string, password: string) => Promise<{ error: Error | null; user: User | null }>;
  signUp: (name: string, email: string, password: string) => Promise<{ error: Error | null; user: User | null }>;
  signOut: () => Promise<void>;
};

// Create a context with a default value
const AuthContext = createContext<AuthState>({
  loading: true,
  user: null,
  signIn: async () => ({ error: new Error('AuthContext not initialized'), user: null }),
  signUp: async () => ({ error: new Error('AuthContext not initialized'), user: null }),
  signOut: async () => {},
});

// Custom hook to use the auth context
export const useAuth = () => useContext(AuthContext);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  // Check for existing session on mount
  useEffect(() => {
    async function loadSession() {
      setLoading(true);
      try {
        // First set up the auth listener before checking session
        const { data: { subscription } } = supabase.auth.onAuthStateChange(handleAuthChange);
        
        // Then check for existing session
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          await loadUserProfile(session.user.id);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Error loading auth session:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    
    loadSession();
  }, []);

  // Function to handle auth state changes
  const handleAuthChange = async (event: string, session: any) => {
    console.log("Auth state changed:", event);
    
    if (event === 'SIGNED_IN' && session) {
      await loadUserProfile(session.user.id);
    } else if (event === 'SIGNED_OUT') {
      setUser(null);
    }
  };

  // Load user profile from the app_users table
  const loadUserProfile = async (authUserId: string) => {
    try {
      const { data: userData, error } = await supabase
        .from('app_users')
        .select('*')
        .eq('auth_id', authUserId)
        .maybeSingle();

      if (error) {
        console.error("Error fetching user profile:", error);
        setUser(null);
        return;
      }

      if (userData) {
        const userProfile: User = {
          id: userData.id,
          name: userData.name,
          email: userData.email,
          role: userData.role,
          avatar: '',
          isActive: true,
          createdAt: userData.created_at,
        };
        
        setUser(userProfile);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Error in loadUserProfile:", error);
      setUser(null);
    }
  };

  // Sign in function
  const signIn = async (email: string, password: string) => {
    try {
      console.log(`Attempting sign in for ${email}`);
      
      // Clear any existing session first
      await supabase.auth.signOut();
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error("Sign in error:", error.message);
        return { error, user: null };
      }

      if (!data.user) {
        return { error: new Error('User not found'), user: null };
      }

      // User data is loaded by the auth state change listener
      return { error: null, user: user };
    } catch (error: any) {
      console.error("Sign in exception:", error);
      return { error, user: null };
    }
  };

  // Sign up function
  const signUp = async (name: string, email: string, password: string) => {
    try {
      // Clear any existing session first
      await supabase.auth.signOut();
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
          }
        }
      });

      if (error) {
        return { error, user: null };
      }

      if (!data.user) {
        return { error: new Error('User creation failed'), user: null };
      }

      // User data is loaded by the auth state change listener
      return { error: null, user: user };
    } catch (error: any) {
      return { error, user: null };
    }
  };

  // Sign out function
  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const value = {
    loading,
    user,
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
