-- TESTS TABLE
CREATE TABLE IF NOT EXISTS public.tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID REFERENCES public.users(id),
    title TEXT NOT NULL,
    description TEXT,
    pdf_url TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 60,
    max_score INTEGER NOT NULL DEFAULT 100,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ensure 'duration_minutes' column exists and 'deadline' is removed if migrating
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tests' AND column_name='max_score') THEN
        ALTER TABLE public.tests ADD COLUMN max_score INTEGER NOT NULL DEFAULT 100;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tests' AND column_name='deadline') THEN
        ALTER TABLE public.tests DROP COLUMN deadline;
    END IF;
END $$;

-- TEST SUBMISSIONS TABLE
CREATE TABLE IF NOT EXISTS public.test_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    test_id UUID REFERENCES public.tests(id) ON DELETE CASCADE,
    student_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    submission_url TEXT, -- URL of uploaded answer sheet
    submitted_at TIMESTAMP WITH TIME ZONE, -- When student clicks "Submit"
    is_late BOOLEAN DEFAULT FALSE,
    flagged_reason TEXT, -- e.g., "Submitted 5 minutes late"
    score INTEGER,
    admin_feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(test_id, student_id)
);

-- Ensure grading columns exist
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='test_submissions' AND column_name='score') THEN
        ALTER TABLE public.test_submissions ADD COLUMN score INTEGER;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='test_submissions' AND column_name='admin_feedback') THEN
        ALTER TABLE public.test_submissions ADD COLUMN admin_feedback TEXT;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='test_submissions' AND column_name='started_at') THEN
        ALTER TABLE public.test_submissions DROP COLUMN started_at;
    END IF;
END $$;

-- RLS
ALTER TABLE public.tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_submissions ENABLE ROW LEVEL SECURITY;

-- Tests: Everyone can see, only admins manage
DROP POLICY IF EXISTS "Public can view tests" ON public.tests;
CREATE POLICY "Public can view tests" ON public.tests FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can manage tests" ON public.tests;
CREATE POLICY "Admins can manage tests" ON public.tests FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- Submissions: Students manage own, admins see all
DROP POLICY IF EXISTS "Students can view own submissions" ON public.test_submissions;
CREATE POLICY "Students can view own submissions" ON public.test_submissions FOR SELECT USING (
    student_id = auth.uid()
);

DROP POLICY IF EXISTS "Students can manage own submissions" ON public.test_submissions;
CREATE POLICY "Students can manage own submissions" ON public.test_submissions FOR ALL USING (
    student_id = auth.uid()
);

DROP POLICY IF EXISTS "Admins can view all submissions" ON public.test_submissions;
CREATE POLICY "Admins can view all submissions" ON public.test_submissions FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- STORAGE SETUP (Requires Supabase Console or API)
-- Bucket: 'tests'
-- Folders: 'papers/', 'submissions/'
