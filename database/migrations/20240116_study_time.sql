-- Migration: Study Time Tracking
-- Created: 2026-01-16

CREATE TABLE IF NOT EXISTS public.study_time_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    study_date DATE NOT NULL DEFAULT CURRENT_DATE,
    seconds_spent INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(student_id, study_date)
);

-- Enable RLS
ALTER TABLE public.study_time_logs ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Students can manage their own study logs"
ON public.study_time_logs
FOR ALL
USING (student_id = auth.uid());

CREATE POLICY "Admins can view all study logs"
ON public.study_time_logs
FOR SELECT
USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));

-- Trigger for updated_at
CREATE TRIGGER update_study_time_logs_updated_at 
BEFORE UPDATE ON public.study_time_logs
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
