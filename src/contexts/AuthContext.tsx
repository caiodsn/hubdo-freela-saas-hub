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
  const [session, setSession] = useState<Session | null>(null);

  const fetchUserProfile = async (authUserId: string) => {
    try {
      console.log("Fetching user profile for auth ID:", authUserId);
      
      const { data: userData, error: userError } = await supabase
        .rpc('get_user_profile_by_auth_id', { user_auth_id: authUserId })
        .single();
      
      if (userError) {
        console.error("Error fetching user profile:", userError);
        return null;
      }

      if (userData) {
        console.log("User profile found:", userData);
        return {
          id: userData.id,
          name: userData.name,
          email: userData.email,
          role: userData.role,
          auth_id: authUserId,
          created_at: userData.created_at,
          updated_at: userData.updated_at || userData.created_at,
          avatar: '', // Providing default values for the additional properties
          isActive: true,
        };
      }
      
      return null;
    } catch (error) {
      console.error("Error in fetchUserProfile:", error);
      return null;
    }
  };

  useEffect(() => {
    console.log("AuthProvider: Initializing");
    setLoading(true);

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, currentSession) => {
        console.log("Auth state changed:", event, currentSession?.user?.id);
        setSession(currentSession);
        
        if (event === 'SIGNED_IN' && currentSession) {
          console.log("User signed in, fetching profile");
          setLoading(true);
          
          setTimeout(async () => {
            const userProfile = await fetchUserProfile(currentSession.user.id);
            if (userProfile) {
              setUser(userProfile);
            } else {
              setUser(null);
            }
            setLoading(false);
          }, 0);
        } else if (event === 'SIGNED_OUT') {
          console.log("User signed out");
          setUser(null);
          setLoading(false);
        }
      }
    );

    const checkSession = async () => {
      try {
        console.log("Checking for existing session");
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        setSession(currentSession);
        
        if (currentSession?.user) {
          console.log("Found existing session, fetching profile");
          const userProfile = await fetchUserProfile(currentSession.user.id);
          if (userProfile) {
            setUser(userProfile);
          } else {
            setUser(null);
          }
        } else {
          console.log("No existing session found");
          setUser(null);
        }
        setLoading(false);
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
        return { error, user: null };
      }

      if (!data.user) {
        const err = new Error('Usuário não encontrado');
        return { error: err, user: null };
      }

      const { data: appUserId, error: idError } = await supabase
        .rpc('get_app_user_id_from_auth_id', { user_auth_id: data.user.id });
      
      if (idError) {
        console.error("Error getting app user ID:", idError);
        return { error: idError, user: null };
      }
      
      if (!appUserId) {
        const err = new Error('Perfil de usuário não encontrado');
        return { error: err, user: null };
      }
      
      const { data: userData, error: userError } = await supabase
        .from('app_users')
        .select('*')
        .eq('id', appUserId)
        .single();
        
      if (userError) {
        console.error("User data fetch error:", userError);
        return { error: userError, user: null };
      }

      const userProfile: User = {
        id: userData.id,
        name: userData.name,
        email: userData.email,
        role: userData.role,
        auth_id: userData.auth_id,
        created_at: userData.created_at,
        updated_at: userData.updated_at,
        avatar: '',  // Default value
        isActive: true, // Default value
      };

      setSession(data.session);
      setUser(userProfile);
      
      return { error: null, user: userProfile };
    } catch (error: any) {
      console.error("Sign in exception:", error);
      return { error, user: null };
    } finally {
      setLoading(false);
    }
  };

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

      setTimeout(async () => {
        const userProfile = await fetchUserProfile(data.user!.id);
        
        if (userProfile) {
          setUser(userProfile);
        } else {
          console.log("No user profile found after signup, creating one");
          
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
              auth_id: newUser.auth_id,
              created_at: newUser.created_at,
              updated_at: newUser.updated_at,
              avatar: '',
              isActive: true,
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
