-- ==========================================
-- STORAGE SETUP (Policy Only Version)
-- ==========================================

/* 
  STEP 1: MANUAL ACTION REQUIRED 🚨
  Go to your Supabase Dashboard -> Storage.
  Create two new PUBLIC buckets:
  1. 'content'
  2. 'tests'
*/

-- STEP 2: RUN THIS SQL FOR POLICIES
-- This allows students to read and admins to upload.

-- --- CONTENT BUCKET ---
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'content');

DROP POLICY IF EXISTS "Admin Upload Content" ON storage.objects;
CREATE POLICY "Admin Upload Content" ON storage.objects FOR INSERT WITH CHECK (
    bucket_id = 'content' AND (auth.role() = 'service_role' OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'))
);

-- --- TESTS BUCKET ---
DROP POLICY IF EXISTS "Public View Tests" ON storage.objects;
CREATE POLICY "Public View Tests" ON storage.objects FOR SELECT USING (bucket_id = 'tests');

DROP POLICY IF EXISTS "Admin Manage Tests" ON storage.objects;
CREATE POLICY "Admin Manage Tests" ON storage.objects FOR ALL USING (
    bucket_id = 'tests' AND (auth.role() = 'service_role' OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'))
);

DROP POLICY IF EXISTS "Student Upload Submissions" ON storage.objects;
CREATE POLICY "Student Upload Submissions" ON storage.objects FOR INSERT WITH CHECK (
    bucket_id = 'tests' AND (auth.role() = 'service_role' OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'student'))
);
