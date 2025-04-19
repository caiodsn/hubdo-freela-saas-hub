
import { User } from '@/types';
import { supabase } from '@/integrations/supabase/client';

// Authentication keys
const USER_KEY = 'hubdofreela_user';
const TOKEN_KEY = 'hubdofreela_token';

// Login with email and password
export const login = async (email: string, password: string): Promise<User> => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw new Error(error.message);
    
    if (!data.user) throw new Error('Usuário não encontrado');

    // Get user role and information from the app_users table
    const { data: userData, error: userError } = await supabase
      .from('app_users')
      .select('*')
      .eq('auth_id', data.user.id)
      .single();

    if (userError) throw new Error(userError.message);

    const user: User = {
      id: userData.id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
      avatar: '',
      isActive: true,
      createdAt: userData.created_at,
    };

    // Store user data
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_KEY, data.session?.access_token || '');

    return user;
  } catch (error: any) {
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
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
      },
    });

    if (error) throw new Error(error.message);
    
    if (!data.user) throw new Error('Erro ao criar usuário');
    
    // Get user info from app_users (should be created by trigger)
    const { data: userData, error: userError } = await supabase
      .from('app_users')
      .select('*')
      .eq('auth_id', data.user.id)
      .maybeSingle();

    if (userError) throw new Error(userError.message);

    // If the user was not created by the trigger, the user will be null
    // This should not happen if the trigger is working correctly
    if (!userData) {
      throw new Error('Erro ao criar perfil do usuário');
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

    // Store user data
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_KEY, data.session?.access_token || '');

    return user;
  } catch (error: any) {
    throw new Error(`Erro ao criar conta: ${error.message}`);
  }
};

// Logout
export const logout = async (): Promise<void> => {
  try {
    await supabase.auth.signOut();
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
  } catch (error: any) {
    console.error('Erro ao fazer logout:', error.message);
  }
};

// Check if user is authenticated
export const isAuthenticated = (): boolean => {
  return localStorage.getItem(USER_KEY) !== null && localStorage.getItem(TOKEN_KEY) !== null;
};

// Get current user
export const getCurrentUser = (): User | null => {
  const user = localStorage.getItem(USER_KEY);
  return user ? JSON.parse(user) : null;
};

// Check user role
export const hasRole = (role: string): boolean => {
  const user = getCurrentUser();
  return user !== null && user.role === role;
};

// Check if user is admin
export const isAdmin = (): boolean => {
  return hasRole('admin');
};

// Check if user is subscriber
export const isSubscriber = (): boolean => {
  return hasRole('subscriber');
};

// Check if user is limited access
export const isLimitedAccess = (): boolean => {
  return hasRole('limited_access');
};

// Check if user is admin staff
export const isAdminStaff = (): boolean => {
  return hasRole('admin_staff');
};
