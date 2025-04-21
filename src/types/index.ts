export * from './business';
export * from './clients';
export * from './contracts';

export interface User {
  id: string;
  auth_id: string;
  name: string;
  email: string;
  role: 'admin' | 'subscriber' | 'limited_access' | 'admin_staff';
  created_at: string;
  updated_at: string;
}
