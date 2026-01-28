-- TutorG Learning Platform - Supabase Database Schema Setup
-- Execute these commands in Supabase SQL Editor
-- Or they will be created programmatically in Step 3 (Authentication)

-- ============================================
-- USERS TABLE (Admin and Student accounts)
-- ============================================
-- Note: Supabase Auth will handle authentication
-- This table extends the auth.users table with custom fields

CREATE TABLE IF NOT EXISTS public.users (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'student')),
    full_name TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add RLS (Row Level Security) policies
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Admin can see all users
CREATE POLICY "Admins can view all users" 
    ON public.users 
    FOR SELECT 
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Users can view their own data
CREATE POLICY "Users can view own data" 
    ON public.users 
    FOR SELECT 
    USING (id = auth.uid());

-- Only admins can insert/update users
CREATE POLICY "Admins can manage users" 
    ON public.users 
    FOR ALL 
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- ============================================
-- INDEXES for performance
-- ============================================
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);
CREATE INDEX IF NOT EXISTS idx_users_status ON public.users(status);
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);

-- ============================================
-- FUNCTION: Update timestamp on modification
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON public.users
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- NOTES
-- ============================================
-- Students cannot self-register (admin creates accounts)
-- Admin role has full control
-- Student role can only consume content
