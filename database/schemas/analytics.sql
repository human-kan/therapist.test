-- Analytics and Logging Tables for TutorG Learning Platform
-- To be implemented in Step 10 (Polish and Analytics)

-- ============================================
-- ADMIN ACTIONS LOG (Audit trail)
-- ============================================
CREATE TABLE IF NOT EXISTS public.admin_actions_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID REFERENCES public.users(id),
    action_type TEXT NOT NULL, -- 'create', 'update', 'delete', 'activate', 'deactivate'
    target_type TEXT NOT NULL, -- 'user', 'course', 'module', 'topic', 'content'
    target_id UUID,
    details JSONB, -- Additional action context
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- CONTENT VIEWS (Track student engagement)
-- ============================================
CREATE TABLE IF NOT EXISTS public.content_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES auth.users(id),
    content_id UUID REFERENCES public.content(id) ON DELETE CASCADE,
    view_duration INTEGER, -- Seconds watched/viewed
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- STUDY TIME LOGS (Track daily study duration)
-- ============================================
CREATE TABLE IF NOT EXISTS public.study_time_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    study_date DATE NOT NULL,
    seconds_spent INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(student_id, study_date)
);

-- ============================================
-- RLS POLICIES
-- ============================================
ALTER TABLE public.admin_actions_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_time_logs ENABLE ROW LEVEL SECURITY;

-- Only admins can view logs
DROP POLICY IF EXISTS "Admins can view action logs" ON public.admin_actions_log;
CREATE POLICY "Admins can view action logs" ON public.admin_actions_log FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- Admins can insert logs
DROP POLICY IF EXISTS "Admins can create action logs" ON public.admin_actions_log;
CREATE POLICY "Admins can create action logs" ON public.admin_actions_log FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- Admins can view all content views
DROP POLICY IF EXISTS "Admins can view all content views" ON public.content_views;
CREATE POLICY "Admins can view all content views" ON public.content_views FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- Students can view their own content views
DROP POLICY IF EXISTS "Students can view own content views" ON public.content_views;
CREATE POLICY "Students can view own content views" ON public.content_views FOR SELECT USING (
    student_id = auth.uid()
);

-- Students can insert their own content views
DROP POLICY IF EXISTS "Students can create own content views" ON public.content_views;
CREATE POLICY "Students can create own content views" ON public.content_views FOR INSERT WITH CHECK (
    student_id = auth.uid()
);

-- Students can update their own content views
DROP POLICY IF EXISTS "Students can update own content views" ON public.content_views;
CREATE POLICY "Students can update own content views" ON public.content_views FOR UPDATE USING (
    student_id = auth.uid()
);

-- Study Logs Policies
DROP POLICY IF EXISTS "Students can manage own study logs" ON public.study_time_logs;
CREATE POLICY "Students can manage own study logs" ON public.study_time_logs FOR ALL USING (
    student_id = auth.uid()
);

DROP POLICY IF EXISTS "Admins can view all study logs" ON public.study_time_logs;
CREATE POLICY "Admins can view all study logs" ON public.study_time_logs FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- ============================================
-- INDEXES for performance
-- ============================================
CREATE INDEX IF NOT EXISTS idx_admin_actions_admin ON public.admin_actions_log(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_actions_type ON public.admin_actions_log(action_type);
CREATE INDEX IF NOT EXISTS idx_admin_actions_target ON public.admin_actions_log(target_type, target_id);
CREATE INDEX IF NOT EXISTS idx_admin_actions_created ON public.admin_actions_log(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_content_views_student ON public.content_views(student_id);
CREATE INDEX IF NOT EXISTS idx_content_views_content ON public.content_views(content_id);
CREATE INDEX IF NOT EXISTS idx_content_views_created ON public.content_views(created_at DESC);

-- ============================================
-- TRIGGER for auto-update timestamps
-- ============================================
DROP TRIGGER IF EXISTS update_content_views_updated_at ON public.content_views;
CREATE TRIGGER update_content_views_updated_at BEFORE UPDATE ON public.content_views
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- VIEW: Content popularity statistics
-- ============================================
CREATE OR REPLACE VIEW public.content_statistics AS
SELECT 
    c.id AS content_id,
    c.title,
    c.content_type,
    COUNT(cv.id) AS total_views,
    COUNT(DISTINCT cv.student_id) AS unique_viewers,
    AVG(cv.view_duration) AS avg_view_duration,
    COUNT(CASE WHEN cv.completed THEN 1 END) AS completed_views
FROM public.content c
LEFT JOIN public.content_views cv ON c.id = cv.content_id
GROUP BY c.id, c.title, c.content_type;

-- Grant select access to admins only
GRANT SELECT ON public.content_statistics TO authenticated;
