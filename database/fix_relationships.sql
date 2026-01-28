-- FORCE SYNC RELATIONSHIPS
-- Run this in Supabase SQL Editor to ensure PostgREST recognizes foreign keys

-- 1. Ensure admin_actions_log correctly references public.users
DO $$ 
BEGIN 
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'admin_actions_log') THEN
        -- Drop if exists to recreate
        IF EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'fk_admin_actions_admin') THEN
            ALTER TABLE public.admin_actions_log DROP CONSTRAINT fk_admin_actions_admin;
        END IF;

        ALTER TABLE public.admin_actions_log 
        ADD CONSTRAINT fk_admin_actions_admin 
        FOREIGN KEY (admin_id) 
        REFERENCES public.users(id) 
        ON DELETE SET NULL;
    END IF;
END $$;

-- 2. Ensure study_time_logs correctly references public.users
DO $$ 
BEGIN 
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'study_time_logs') THEN
        IF EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'fk_study_time_student') THEN
            ALTER TABLE public.study_time_logs DROP CONSTRAINT fk_study_time_student;
        END IF;

        ALTER TABLE public.study_time_logs 
        ADD CONSTRAINT fk_study_time_student 
        FOREIGN KEY (student_id) 
        REFERENCES public.users(id) 
        ON DELETE CASCADE;
    END IF;
END $$;

-- 3. Notify Schema Cache (PostgREST usually picks this up automatically on DDL)
NOTIFY pgrst, 'reload schema';
