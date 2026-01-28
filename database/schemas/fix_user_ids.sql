-- FIX USER IDs
-- This script will fix the mixed-up user IDs by deleting the incorrect records and inserting the correct ones.

-- 1. Delete existing records for these emails to avoid conflicts
DELETE FROM public.users WHERE email IN ('admin@tutorg.com', 'student@tutorg.com');

-- 2. Insert ADMIN with Correct ID: 723c96b2-0965-4f42-8430-e2815eacd77c
INSERT INTO public.users (id, email, role, full_name, status)
VALUES (
    '723c96b2-0965-4f42-8430-e2815eacd77c',
    'admin@tutorg.com',
    'admin',
    'System Administrator',
    'active'
);

-- 3. Insert STUDENT with Correct ID: bc7ecf26-3fba-4aed-acfa-b594499c7dcd
INSERT INTO public.users (id, email, role, full_name, status)
VALUES (
    'bc7ecf26-3fba-4aed-acfa-b594499c7dcd',
    'student@tutorg.com',
    'student',
    'Test Student',
    'active'
);

-- 4. Verification
SELECT * FROM public.users WHERE email IN ('admin@tutorg.com', 'student@tutorg.com');
