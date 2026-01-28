-- Create Test Users for Authentication Testing
-- Execute these steps in Supabase Dashboard

-- ============================================
-- STEP 1: Create Admin User
-- ============================================

-- Go to Authentication → Users → Add User
-- Email: admin@tutorg.com
-- Password: admin123
-- Auto Confirm User: YES

-- After creating the user in Supabase Auth, copy the user ID
-- Then run this SQL in the SQL Editor:

INSERT INTO public.users (id, email, role, full_name, status)
VALUES (
    '723c96b2-0965-4f42-8430-e2815eacd77c',  -- Correct Admin ID
    'admin@tutorg.com',
    'admin',
    'System Administrator',
    'active'
);

-- ============================================
-- STEP 2: Create Student User
-- ============================================

-- Go to Authentication → Users → Add User  
-- Email: student@tutorg.com
-- Password: student123
-- Auto Confirm User: YES

-- After creating the user in Supabase Auth, copy the user ID
-- Then run this SQL in the SQL Editor:

INSERT INTO public.users (id, email, role, full_name, status)
VALUES (
    'bc7ecf26-3fba-4aed-acfa-b594499c7dcd',  -- Correct Student ID
    'student@tutorg.com',
    'student',
    'Test Student',
    'active'
);

-- ============================================
-- VERIFICATION: Check Users
-- ============================================

-- Run this to verify both users exist:
SELECT id, email, role, full_name, status, created_at 
FROM public.users 
ORDER BY created_at DESC;

-- You should see:
-- admin@tutorg.com with role 'admin'
-- student@tutorg.com with role 'student'

-- ============================================
-- NOTES
-- ============================================
-- These test credentials can be used to login through the frontend:
-- Admin Login: admin@tutorg.com / admin123
-- Student Login: student@tutorg.com / student123
--
-- The admin account will have full access to admin routes
-- The student account will only have access to student routes
