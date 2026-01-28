-- AI Configuration Table
CREATE TABLE IF NOT EXISTS ai_config (
    id SERIAL PRIMARY KEY,
    gemini_api_key TEXT,
    system_prompt TEXT DEFAULT 'You are a helpful and expert teacher. Use the provided notes to answer student questions accurately and encourage their learning.',
    notes_pdf_url TEXT,
    notes_filename TEXT,
    teaching_style TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Insert initial record if not exists
INSERT INTO ai_config (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- AI Chat History
CREATE TABLE IF NOT EXISTS ai_chat_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    role TEXT CHECK (role IN ('user', 'model')),
    message TEXT NOT NULL,
    attachment_url TEXT,
    attachment_name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- AI Chat Sessions
CREATE TABLE IF NOT EXISTS ai_chat_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    title TEXT DEFAULT 'New Chat',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Update History with Session ID
ALTER TABLE ai_chat_history 
ADD COLUMN IF NOT EXISTS session_id UUID REFERENCES ai_chat_sessions(id) ON DELETE CASCADE;

-- RLS Policies
ALTER TABLE ai_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_chat_history ENABLE ROW LEVEL SECURITY;

-- Admin can manage config
CREATE POLICY "Admins can manage AI config" ON ai_config
    FOR ALL USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- Students can read config (for checking if active)
CREATE POLICY "Students can view AI config" ON ai_config
    FOR SELECT USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'student'));

-- Students can manage their own chat history
CREATE POLICY "Students can manage own chat" ON ai_chat_history
    FOR ALL USING (student_id = auth.uid());

-- Admin can view all chat history
CREATE POLICY "Admins can view all chat history" ON ai_chat_history
    FOR SELECT USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));
