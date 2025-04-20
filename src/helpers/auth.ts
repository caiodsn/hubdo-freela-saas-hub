
import { User } from '@/types';
import { supabase } from '@/integrations/supabase/client';

// Authentication keys
const USER_KEY = 'hubdofreela_user';
const TOKEN_KEY = 'hubdofreela_token';

// Login with email and password
export const login = async (email: string, password: string): Promise<User> => {
  try {
    // Clear any existing session data first
    await supabase.auth.signOut();
    
    console.log(`Attempting to login with email: ${email}`);
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error("Authentication error:", error);
      throw new Error(error.message);
    }
    
    if (!data.user) {
      throw new Error('Usuário não encontrado');
    }

    // Use the new secure function to get user profile
    const { data: userData, error: userError } = await supabase
      .rpc('get_user_profile_by_auth_id', { user_auth_id: data.user.id })
      .single();
      
    if (userError) {
      console.error("User profile fetch error:", userError);
      throw new Error(userError.message);
    }

    if (!userData) {
      throw new Error('Perfil de usuário não encontrado');
    }

    const user: User = {
      id: userData.id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
      auth_id: userData.auth_id,
      created_at: userData.created_at,
      updated_at: userData.updated_at,
      avatar: '',
      isActive: true,
    };

    // Store user data and session
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_KEY, data.session?.access_token || '');

    return user;
  } catch (error: any) {
    console.error('Login error:', error);
    throw new Error(`Erro ao fazer login: ${error.message}`);
  }
};

// Register new user
export const register = async (
  name: string,
  email: string,
  password: string
): Promise<User> => {
  try {
    // Clear any existing session data first
    await supabase.auth.signOut();
    
    console.log(`Attempting to register user: ${email}`);
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
        emailRedirectTo: window.location.origin + '/welcome'
      },
    });

    if (error) {
      console.error("Registration error:", error);
      throw new Error(error.message);
    }
    
    if (!data.user) {
      throw new Error('Erro ao criar usuário');
    }

    console.log("User registered successfully:", data.user);
    
    // Wait for the trigger to create the user in app_users
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Use the new secure function to get user profile
    const { data: userData, error: userError } = await supabase
      .rpc('get_user_profile_by_auth_id', { user_auth_id: data.user.id })
      .single();
      
    if (userError) {
      console.error("User profile fetch error:", userError);
      throw new Error(userError.message);
    }

    // Handle user profile data
    let userProfile;
    
    if (!userData) {
      console.log('User profile not found, creating one...');
      
      const { data: newUser, error: createError } = await supabase
        .from('app_users')
        .insert({
          auth_id: data.user.id,
          name: name || email.split('@')[0],
          email: email,
          role: 'subscriber'
        })
        .select('*')
        .single();
        
      if (createError) {
        console.error("Failed to create user profile:", createError);
        throw new Error(createError.message);
      }
      
      userProfile = newUser;
    } else {
      userProfile = userData;
    }

    const user: User = {
      id: userProfile.id,
      name: userProfile.name,
      email: userProfile.email,
      role: userProfile.role,
      auth_id: userProfile.auth_id,
      created_at: userProfile.created_at,
      updated_at: userProfile.updated_at,
      avatar: '',
      isActive: true,
    };

    // Store user data
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_KEY, data.session?.access_token || '');

    return user;
  } catch (error: any) {
    console.error('Registration error:', error);
    throw new Error(`Erro ao criar conta: ${error.message}`);
  }
};

// Helper function to check if user is authenticated
export const isAuthenticated = (): boolean => {
  const token = localStorage.getItem(TOKEN_KEY);
  return !!token; // Returns true if token exists and not empty
};

// Helper functions to check user roles
export const isAdmin = (): boolean => {
  const user = getCurrentUser();
  return user?.role === 'admin';
};

export const isSubscriber = (): boolean => {
  const user = getCurrentUser();
  return user?.role === 'subscriber';
};

export const isLimitedAccess = (): boolean => {
  const user = getCurrentUser();
  return user?.role === 'limited_access';
};

export const isAdminStaff = (): boolean => {
  const user = getCurrentUser();
  return user?.role === 'admin_staff';
};

// Logout function
export const logout = async (): Promise<void> => {
  try {
    await supabase.auth.signOut();
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
  } catch (error) {
    console.error('Logout error:', error);
  }
};

// Get current user data
export const getCurrentUser = (): User | null => {
  const userData = localStorage.getItem(USER_KEY);
  return userData ? JSON.parse(userData) : null;
};
