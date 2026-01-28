-- DOUBTS TABLE
CREATE TABLE IF NOT EXISTS public.doubts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    attachment_url TEXT,
    attachment_name TEXT,
    attachment_type TEXT, -- 'image' or 'pdf'
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'answered')),
    answer TEXT,
    answered_by UUID REFERENCES public.users(id),
    is_notified BOOLEAN DEFAULT false, -- To track if student has seen the answer once
    is_read_by_admin BOOLEAN DEFAULT false,
    admin_attachment_url TEXT,
    admin_attachment_name TEXT,
    admin_attachment_type TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ensure new columns exist if table was created earlier
ALTER TABLE public.doubts ADD COLUMN IF NOT EXISTS admin_attachment_url TEXT;
ALTER TABLE public.doubts ADD COLUMN IF NOT EXISTS admin_attachment_name TEXT;
ALTER TABLE public.doubts ADD COLUMN IF NOT EXISTS admin_attachment_type TEXT;

-- RLS
ALTER TABLE public.doubts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Students can view own doubts" ON public.doubts;
CREATE POLICY "Students can view own doubts"
ON public.doubts FOR SELECT
USING (auth.uid() = student_id);

DROP POLICY IF EXISTS "Students can insert doubts" ON public.doubts;
CREATE POLICY "Students can insert doubts"
ON public.doubts FOR INSERT
WITH CHECK (auth.uid() = student_id);

DROP POLICY IF EXISTS "Admins can view all doubts" ON public.doubts;
CREATE POLICY "Admins can view all doubts"
ON public.doubts FOR SELECT
USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "Admins can update doubts" ON public.doubts;
CREATE POLICY "Admins can update doubts"
ON public.doubts FOR UPDATE
USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));

-- Trigger for updated_at
DROP TRIGGER IF EXISTS update_doubts_updated_at ON public.doubts;
CREATE TRIGGER update_doubts_updated_at
    BEFORE UPDATE ON public.doubts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- STORAGE BUCKET FOR DOUBT ATTACHMENTS
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'doubts',
    'doubts',
    true,
    10485760, -- 10MB
    ARRAY['image/png', 'image/jpeg', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET 
    public = true,
    file_size_limit = 10485760,
    allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];

-- Storage Policies
DROP POLICY IF EXISTS "Public Read for Doubts" ON storage.objects;
CREATE POLICY "Public Read for Doubts"
ON storage.objects FOR SELECT
USING ( bucket_id = 'doubts' );

DROP POLICY IF EXISTS "Upload Doubts Access" ON storage.objects;
CREATE POLICY "Upload Doubts Access"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'doubts' );
