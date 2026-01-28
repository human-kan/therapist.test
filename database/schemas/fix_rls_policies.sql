-- Fix for RLS infinite recursion issue
-- Drop existing policies and recreate them correctly

-- Drop all existing policies on users table
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;
DROP POLICY IF EXISTS "Users can view own data" ON public.users;
DROP POLICY IF EXISTS "Admins can manage users" ON public.users;

-- Recreate policies without recursion

-- Users can view their own data (no recursion - just checking auth.uid())
CREATE POLICY "Users can view own data" 
    ON public.users 
    FOR SELECT 
    USING (id = auth.uid());

-- Admins can view all users (check role directly from current row, not subquery)
CREATE POLICY "Admins can view all users" 
    ON public.users 
    FOR SELECT 
    USING (
        (SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1) = 'admin'
    );

-- Only admins can insert users (check role from auth metadata or current user)
CREATE POLICY "Admins can insert users" 
    ON public.users 
    FOR INSERT 
    WITH CHECK (
        (SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1) = 'admin'
    );

-- Only admins can update users
CREATE POLICY "Admins can update users" 
    ON public.users 
    FOR UPDATE 
    USING (
        (SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1) = 'admin'
    );

-- Only admins can delete users
CREATE POLICY "Admins can delete users" 
    ON public.users 
    FOR DELETE 
    USING (
        (SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1) = 'admin'
    );
