
// Mock authentication helpers
// In a real app, this would connect to an authentication API

import { User } from '@/types';

// Mock localStorage keys
const USER_KEY = 'hubdofreela_user';
const TOKEN_KEY = 'hubdofreela_token';

// Mock user data
export const mockUser: User = {
  id: '1',
  name: 'Usuário Admin',
  email: 'admin@hubdofreela.com',
  role: 'admin',
  avatar: '',
  isActive: true,
  createdAt: new Date().toISOString(),
};

// Login
export const login = async (email: string, password: string): Promise<User> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // In a real app, validate credentials
  if (email && password) {
    localStorage.setItem(USER_KEY, JSON.stringify(mockUser));
    localStorage.setItem(TOKEN_KEY, 'mock-jwt-token');
    return mockUser;
  }
  
  throw new Error('Credenciais inválidas');
};

// Register
export const register = async (
  name: string, 
  email: string, 
  password: string
): Promise<User> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // In a real app, create a new user
  if (name && email && password) {
    const newUser = {
      ...mockUser,
      name,
      email,
    };
    
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    localStorage.setItem(TOKEN_KEY, 'mock-jwt-token');
    return newUser;
  }
  
  throw new Error('Dados inválidos');
};

// Logout
export const logout = (): void => {
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
};

// Check if user is authenticated
export const isAuthenticated = (): boolean => {
  return localStorage.getItem(TOKEN_KEY) !== null;
};

// Get current user
export const getCurrentUser = (): User | null => {
  const user = localStorage.getItem(USER_KEY);
  return user ? JSON.parse(user) : null;
};
