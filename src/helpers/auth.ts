
import { User } from '@/types';
import { supabase } from '@/integrations/supabase/client';

// Authentication keys
const USER_KEY = 'hubdofreela_user';
const TOKEN_KEY = 'hubdofreela_token';

// Login with email and password
export const login = async (email: string, password: string): Promise<User> => {
  try {
    // Clear any existing session data first to ensure a clean login
    await supabase.auth.signOut();
    
    console.log(`Attempting to login with email: ${email}`);
    
    // Try to sign in with the provided credentials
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

    console.log("User authenticated successfully:", data.user);

    // Get app user ID using our RPC function to avoid recursion
    const { data: appUserId, error: idError } = await supabase
      .rpc('get_app_user_id_from_auth_id', { user_auth_id: data.user.id });
    
    if (idError) {
      console.error("Error getting app user ID:", idError);
      throw new Error(idError.message);
    }
    
    if (!appUserId) {
      console.log('User not found, creating profile...');
      
      // Create a default user profile
      const { data: newUser, error: createError } = await supabase
        .from('app_users')
        .insert({
          auth_id: data.user.id,
          name: data.user.user_metadata?.name || email.split('@')[0],
          email: data.user.email,
          role: 'subscriber'
        })
        .select('*')
        .single();
        
      if (createError) {
        console.error("Failed to create user profile:", createError);
        throw new Error(createError.message);
      }
      
      const user: User = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        avatar: '',
        isActive: true,
        createdAt: newUser.created_at,
      };

      // Store user data and session
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      localStorage.setItem(TOKEN_KEY, data.session?.access_token || '');

      return user;
    }
    
    // Now fetch the user data using the app_user_id directly
    const { data: userData, error: userError } = await supabase
      .from('app_users')
      .select('*')
      .eq('id', appUserId)
      .maybeSingle();
      
    if (userError) {
      console.error("User data fetch error:", userError);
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
      avatar: '',
      isActive: true,
      createdAt: userData.created_at,
    };

    // Store user data and session
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_KEY, data.session?.access_token || '');

    console.log("Login successful:", user);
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
    
    // Try to create a new user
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
    
    // Get app user ID using our RPC function to avoid recursion
    const { data: appUserId, error: idError } = await supabase
      .rpc('get_app_user_id_from_auth_id', { user_auth_id: data.user.id });
    
    if (idError) {
      console.error("Error getting app user ID:", idError);
      throw new Error(idError.message);
    }
    
    let finalUserData = null;
    
    // If the user was not created by the trigger, create it manually
    if (!appUserId) {
      console.log('User not found in app_users, creating profile manually...');
      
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
      
      finalUserData = newUser;
    } else {
      // Now fetch the user data using the app_user_id directly
      const { data: userData, error: userError } = await supabase
        .from('app_users')
        .select('*')
        .eq('id', appUserId)
        .maybeSingle();
        
      if (userError) {
        console.error("User data fetch error:", userError);
        throw new Error(userError.message);
      }
      
      finalUserData = userData;
    }

    if (!finalUserData) {
      throw new Error('Falha ao recuperar perfil de usuário');
    }

    const user: User = {
      id: finalUserData.id, 
      name: finalUserData.name,
      email: finalUserData.email,
      role: finalUserData.role,
      avatar: '',
      isActive: true,
      createdAt: finalUserData.created_at,
    };

    // Store user data
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_KEY, data.session?.access_token || '');

    console.log("Registration successful:", user);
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
