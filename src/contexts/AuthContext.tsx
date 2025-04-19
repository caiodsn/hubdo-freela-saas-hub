
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User } from '@/types';
import { Session } from '@supabase/supabase-js';
import { toast } from '@/hooks/use-toast';

type AuthState = {
  loading: boolean;
  user: User | null;
  session: Session | null;
  signIn: (email: string, password: string) => Promise<{ error: Error | null; user: User | null }>;
  signUp: (name: string, email: string, password: string) => Promise<{ error: Error | null; user: User | null }>;
  signOut: () => Promise<void>;
};

// Create a context with a default value
const AuthContext = createContext<AuthState>({
  loading: true,
  user: null,
  session: null,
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
  const [session, setSession] = useState<Session | null>(null);

  // This function uses setTimeout to avoid the recursion issue
  const fetchUserProfile = (authUserId: string) => {
    setTimeout(async () => {
      try {
        console.log("Fetching user profile for auth ID:", authUserId);
        const { data: userData, error } = await supabase
          .from('app_users')
          .select('*')
          .eq('auth_id', authUserId)
          .maybeSingle();

        if (error) {
          console.error("Error fetching user profile:", error);
          setUser(null);
          setLoading(false);
          return;
        }

        if (userData) {
          console.log("User profile found:", userData);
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
          console.log("No user profile found for auth ID:", authUserId);
          setUser(null);
        }
      } catch (error) {
        console.error("Error in fetchUserProfile:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }, 0);
  };

  // Check for existing session on mount
  useEffect(() => {
    console.log("AuthProvider: Initializing");
    setLoading(true);

    // First set up the auth listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        console.log("Auth state changed:", event, currentSession?.user?.id);
        setSession(currentSession);
        
        if (event === 'SIGNED_IN' && currentSession) {
          console.log("User signed in, fetching profile");
          fetchUserProfile(currentSession.user.id);
        } else if (event === 'SIGNED_OUT') {
          console.log("User signed out");
          setUser(null);
          setLoading(false);
        }
      }
    );

    // Then check for existing session
    const checkSession = async () => {
      try {
        console.log("Checking for existing session");
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        setSession(currentSession);
        
        if (currentSession?.user) {
          console.log("Found existing session, fetching profile");
          fetchUserProfile(currentSession.user.id);
        } else {
          console.log("No existing session found");
          setUser(null);
          setLoading(false);
        }
      } catch (error) {
        console.error("Error checking session:", error);
        setUser(null);
        setLoading(false);
      }
    };

    checkSession();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Sign in function
  const signIn = async (email: string, password: string) => {
    try {
      console.log(`Attempting sign in for ${email}`);
      setLoading(true);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error("Sign in error:", error.message);
        toast({
          title: "Erro ao fazer login",
          description: error.message,
          variant: "destructive"
        });
        setLoading(false);
        return { error, user: null };
      }

      console.log("Sign in successful:", data);

      if (!data.user || !data.session) {
        const err = new Error('Usuário não encontrado');
        toast({
          title: "Erro ao fazer login",
          description: "Usuário não encontrado",
          variant: "destructive"
        });
        setLoading(false);
        return { error: err, user: null };
      }

      setSession(data.session);
      
      // Fetch the user profile immediately for redirection
      const { data: userData, error: userError } = await supabase
        .from('app_users')
        .select('*')
        .eq('auth_id', data.user.id)
        .maybeSingle();
        
      if (userError) {
        console.error("Error fetching user profile after login:", userError);
        toast({
          title: "Erro ao carregar perfil",
          description: userError.message,
          variant: "destructive"
        });
        setLoading(false);
        return { error: userError, user: null };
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
        
        toast({
          title: "Login bem-sucedido",
          description: "Bem-vindo de volta!"
        });
        
        setLoading(false);
        return { error: null, user: userProfile };
      } else {
        // This shouldn't happen but handle it just in case
        console.error("No user profile found after login");
        toast({
          title: "Erro ao carregar perfil",
          description: "Perfil de usuário não encontrado",
          variant: "destructive"
        });
        setLoading(false);
        return { error: new Error("Perfil de usuário não encontrado"), user: null };
      }
    } catch (error: any) {
      console.error("Sign in exception:", error);
      toast({
        title: "Erro ao fazer login",
        description: error.message || "Ocorreu um erro inesperado",
        variant: "destructive"
      });
      setLoading(false);
      return { error, user: null };
    }
  };

  // Sign up function
  const signUp = async (name: string, email: string, password: string) => {
    try {
      setLoading(true);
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
        console.error("Sign up error:", error.message);
        toast({
          title: "Erro ao criar conta",
          description: error.message,
          variant: "destructive"
        });
        setLoading(false);
        return { error, user: null };
      }

      if (!data.user) {
        const err = new Error('Falha na criação do usuário');
        toast({
          title: "Erro ao criar conta",
          description: "Falha na criação do usuário",
          variant: "destructive"
        });
        setLoading(false);
        return { error: err, user: null };
      }

      setSession(data.session);
      toast({
        title: "Conta criada com sucesso",
        description: "Seja bem-vindo ao HubdoFreela!"
      });

      // Give some time for the trigger to create the user profile
      setTimeout(async () => {
        // Fetch user profile after signup
        const { data: userData, error: userError } = await supabase
          .from('app_users')
          .select('*')
          .eq('auth_id', data.user?.id)
          .maybeSingle();
          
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
          console.log("No user profile found after signup, creating one");
          
          // Create user profile if it doesn't exist yet
          const { data: newUser, error: createError } = await supabase
            .from('app_users')
            .insert({
              auth_id: data.user?.id,
              name: name,
              email: email,
              role: 'subscriber'
            })
            .select('*')
            .single();
            
          if (newUser) {
            const userProfile: User = {
              id: newUser.id,
              name: newUser.name,
              email: newUser.email,
              role: newUser.role,
              avatar: '',
              isActive: true,
              createdAt: newUser.created_at,
            };
            
            setUser(userProfile);
          }
        }
        
        setLoading(false);
      }, 500);

      return { error: null, user: null };
    } catch (error: any) {
      console.error("Sign up exception:", error);
      toast({
        title: "Erro ao criar conta",
        description: error.message || "Ocorreu um erro inesperado",
        variant: "destructive"
      });
      setLoading(false);
      return { error, user: null };
    }
  };

  // Sign out function
  const signOut = async () => {
    try {
      console.log("Signing out");
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
      toast({
        title: "Logout realizado",
        description: "Você saiu da sua conta com sucesso"
      });
    } catch (error: any) {
      console.error("Sign out error:", error);
      toast({
        title: "Erro ao fazer logout",
        description: error.message || "Ocorreu um erro inesperado",
        variant: "destructive"
      });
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
