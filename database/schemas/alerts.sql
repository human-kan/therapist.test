-- ALERTS TABLE (Global Announcements)
CREATE TABLE IF NOT EXISTS public.alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID REFERENCES public.users(id),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'danger')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- STUDENT ALERT DISMISSALS (To track "seen once")
CREATE TABLE IF NOT EXISTS public.student_alert_dismissals (
    student_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    alert_id UUID REFERENCES public.alerts(id) ON DELETE CASCADE,
    dismissed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (student_id, alert_id)
);

-- RLS
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_alert_dismissals ENABLE ROW LEVEL SECURITY;

-- Alerts: Everyone can see them, only admins can manage
DROP POLICY IF EXISTS "Anyone can view alerts" ON public.alerts;
CREATE POLICY "Anyone can view alerts" ON public.alerts FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can manage alerts" ON public.alerts;
CREATE POLICY "Admins can manage alerts" ON public.alerts FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- Dismissals: Students can manage their own, admins can view all
DROP POLICY IF EXISTS "Students can manage own dismissals" ON public.student_alert_dismissals;
CREATE POLICY "Students can manage own dismissals" ON public.student_alert_dismissals FOR ALL USING (
    student_id = auth.uid()
);

DROP POLICY IF EXISTS "Admins can view all dismissals" ON public.student_alert_dismissals;
CREATE POLICY "Admins can view all dismissals" ON public.student_alert_dismissals FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);
