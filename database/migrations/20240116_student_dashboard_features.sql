-- 1. Add last_login_at to users table
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP WITH TIME ZONE;

-- 2. Ensure content_views table exists (Run this if not already created)
CREATE TABLE IF NOT EXISTS public.content_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES auth.users(id) NOT NULL,
    content_id UUID REFERENCES public.content(id) ON DELETE CASCADE NOT NULL,
    view_duration INTEGER DEFAULT 0, -- Seconds watched/viewed
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(student_id, content_id) -- One record per student per content
);

-- 3. Enable RLS on content_views
ALTER TABLE public.content_views ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policy: Students can manage their own progress
DROP POLICY IF EXISTS "Students can manage own content views" ON public.content_views;
CREATE POLICY "Students can manage own content views" ON public.content_views 
FOR ALL USING (student_id = auth.uid());

-- 5. RLS Policy: Admins can view all progress
DROP POLICY IF EXISTS "Admins can view all content views" ON public.content_views;
CREATE POLICY "Admins can view all content views" ON public.content_views 
FOR SELECT USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));

-- 6. Add index for performance
CREATE INDEX IF NOT EXISTS idx_content_views_student_completed ON public.content_views(student_id, completed);
b 