-- Fix infinite recursion in app_users RLS policies
-- Drop all existing policies that might cause recursion
DROP POLICY IF EXISTS "Admin users can delete profiles" ON public.app_users;
DROP POLICY IF EXISTS "Admin users can insert profiles" ON public.app_users;
DROP POLICY IF EXISTS "Admin users can update profiles" ON public.app_users;
DROP POLICY IF EXISTS "Admin users can view all profiles" ON public.app_users;
DROP POLICY IF EXISTS "Admins can delete users" ON public.app_users;
DROP POLICY IF EXISTS "Admins can insert users" ON public.app_users;
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.app_users;
DROP POLICY IF EXISTS "Admins can update all user data" ON public.app_users;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.app_users;
DROP POLICY IF EXISTS "Admins can view all users" ON public.app_users;
DROP POLICY IF EXISTS "Anyone can read app_users" ON public.app_users;
DROP POLICY IF EXISTS "Authenticated users can insert app_users" ON public.app_users;
DROP POLICY IF EXISTS "Subscribers can manage their limited access users" ON public.app_users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.app_users;
DROP POLICY IF EXISTS "Users can update their own data" ON public.app_users;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.app_users;
DROP POLICY IF EXISTS "Users can update their own user data" ON public.app_users;
DROP POLICY IF EXISTS "Users can view own profile" ON public.app_users;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.app_users;
DROP POLICY IF EXISTS "Users can view their own profile or admins can view any profile" ON public.app_users;
DROP POLICY IF EXISTS "Users can view their own user data" ON public.app_users;

-- Create simplified policies without recursion
-- Policy for users to view their own profile
CREATE POLICY "Users can view their own profile"
ON public.app_users
FOR SELECT
TO authenticated
USING (auth.uid() = auth_id);

-- Policy for users to update their own profile
CREATE POLICY "Users can update their own profile"
ON public.app_users
FOR UPDATE
TO authenticated
USING (auth.uid() = auth_id)
WITH CHECK (auth.uid() = auth_id);

-- Policy for admins to view all profiles (using security definer function)
CREATE POLICY "Admins can view all profiles"
ON public.app_users
FOR SELECT
TO authenticated
USING (is_admin(auth.uid()));

-- Policy for admins to update all profiles
CREATE POLICY "Admins can update all profiles"
ON public.app_users
FOR UPDATE
TO authenticated
USING (is_admin(auth.uid()));

-- Policy for admins to insert profiles
CREATE POLICY "Admins can insert profiles"
ON public.app_users
FOR INSERT
TO authenticated
WITH CHECK (is_admin(auth.uid()));

-- Policy for admins to delete profiles
CREATE POLICY "Admins can delete profiles"
ON public.app_users
FOR DELETE
TO authenticated
USING (is_admin(auth.uid()));

-- Policy for authenticated users to insert their own profile on signup
CREATE POLICY "Authenticated users can insert their own profile"
ON public.app_users
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = auth_id);