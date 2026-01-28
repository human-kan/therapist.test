import { supabaseAdmin } from "../config/database.js";

export const getAIConfig = async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('ai_config')
            .select('*')
            .eq('id', 1)
            .single();

        if (error) throw error;
        res.json({ config: data });
    } catch (error) {
        console.error('Get AI Config Error:', error);
        res.status(500).json({ error: error.message });
    }
};

export const updateAIConfig = async (req, res) => {
    try {
        const { gemini_api_key, system_prompt, notes_pdf_url, notes_filename, teaching_style } = req.body;

        const { data, error } = await supabaseAdmin
            .from('ai_config')
            .upsert({
                id: 1,
                gemini_api_key,
                system_prompt,
                notes_pdf_url,
                notes_filename,
                teaching_style,
                updated_at: new Date().toISOString()
            })
            .select()
            .single();

        if (error) throw error;
        res.json({ message: 'AI Configuration updated successfully', config: data });
    } catch (error) {
        console.error('Update AI Config Error:', error);
        res.status(500).json({ error: error.message });
    }
};

// --- Session Management ---

export const createSession = async (req, res) => {
    try {
        const studentId = req.user.id;
        const { title } = req.body;

        const { data, error } = await supabaseAdmin
            .from('ai_chat_sessions')
            .insert({
                student_id: studentId,
                title: title || 'New Chat'
            })
            .select()
            .single();

        if (error) throw error;
        res.json({ session: data });
    } catch (error) {
        console.error('Create Session Error:', error);
        res.status(500).json({ error: error.message });
    }
};

export const getSessions = async (req, res) => {
    try {
        const studentId = req.user.id;
        const { data, error } = await supabaseAdmin
            .from('ai_chat_sessions')
            .select('*')
            .eq('student_id', studentId)
            .order('updated_at', { ascending: false });

        if (error) throw error;
        res.json({ sessions: data });
    } catch (error) {
        console.error('Get Sessions Error:', error);
        res.status(500).json({ error: error.message });
    }
};

export const getSessionHistory = async (req, res) => {
    try {
        const { sessionId } = req.params;
        const studentId = req.user.id; // Security check

        // Verify ownership (optional but good)
        // For efficiency, just querying by session_id and student_id on history might be tricky if history doesn't store student_id? 
        // It DOES store student_id.

        const { data, error } = await supabaseAdmin
            .from('ai_chat_history')
            .select('*')
            .eq('session_id', sessionId)
            .eq('student_id', studentId)
            .order('created_at', { ascending: true });

        if (error) throw error;
        res.json({ history: data });
    } catch (error) {
        console.error('Get Session History Error:', error);
        res.status(500).json({ error: error.message });
    }
};

// Deprecated or Legacy (Gets all history without session or just all)
export const getChatHistory = async (req, res) => {
    try {
        const studentId = req.user.id;
        const { data, error } = await supabaseAdmin
            .from('ai_chat_history')
            .select('*')
            .eq('student_id', studentId)
            .is('session_id', null) // Only legacy chats
            .order('created_at', { ascending: true });

        if (error) throw error;
        res.json({ history: data });
    } catch (error) {
        console.error('Get Chat History Error:', error);
        res.status(500).json({ error: error.message });
    }
};

export const chatWithAI = async (req, res) => {
    try {
        const studentId = req.user.id;
        let { message, attachment_url, attachment_type, session_id } = req.body;

        // Auto-create session if missing
        if (!session_id) {
            const { data: newSession } = await supabaseAdmin
                .from('ai_chat_sessions')
                .insert({
                    student_id: studentId,
                    title: message ? (message.substring(0, 30) + '...') : 'New Chat'
                })
                .select()
                .single();
            session_id = newSession?.id;
        } else {
            // Update session timestamp for sorting
            await supabaseAdmin.from('ai_chat_sessions')
                .update({ updated_at: new Date().toISOString() })
                .eq('id', session_id);
        }

        // 1. Get AI Config
        const { data: config, error: configError } = await supabaseAdmin
            .from('ai_config')
            .select('*')
            .eq('id', 1)
            .single();

        if (configError || !config?.gemini_api_key) {
            return res.status(400).json({ error: 'AI Teacher is not configured yet. Please contact admin.' });
        }

        // 2. Prepare Context (Limit to recent messages in THIS session)
        const { data: history } = await supabaseAdmin
            .from('ai_chat_history')
            .select('role, message')
            .eq('session_id', session_id)
            .order('created_at', { ascending: true })
            .limit(20); // Last 20 messages context

        // Map to Gemini API format
        const contents = (history || []).map(h => ({
            role: h.role === 'user' ? 'user' : 'model',
            parts: [{ text: h.message }]
        }));

        // 3. Prepare Current Message
        const currentMessageParts = [];
        if (message) currentMessageParts.push({ text: message });

        if (attachment_url) {
            console.log(`Fetching attachment from: ${attachment_url}`);
            const fileRes = await fetch(attachment_url);
            if (fileRes.ok) {
                const arrayBuffer = await fileRes.arrayBuffer();
                const buffer = Buffer.from(arrayBuffer);
                const base64Data = buffer.toString('base64');
                const mimeType = attachment_type || 'application/pdf';
                currentMessageParts.push({
                    inline_data: { mime_type: mimeType, data: base64Data }
                });
            } else {
                console.warn(`Failed to fetch attachment: ${fileRes.status}`);
            }
        }

        if (currentMessageParts.length === 0) currentMessageParts.push({ text: "Attached file" });

        contents.push({
            role: 'user',
            parts: currentMessageParts
        });

        // 4. System Instruction
        const systemInstructionContent = {
            parts: [{
                text: `
                ${config.system_prompt}
                Teaching Style: ${config.teaching_style || 'Professional and encouraging'}
                Reference Notes URL: ${config.notes_pdf_url || 'No specific notes provided'}
                
                Always stay in character as a teacher.
                `
            }]
        };

        // 5. Save user message
        await supabaseAdmin.from('ai_chat_history').insert({
            student_id: studentId,
            role: 'user',
            message: message || (attachment_url ? "[File Attachment]" : ""),
            attachment_url: attachment_url,
            session_id: session_id
        });

        // 6. Call Gemini API
        const MODEL_NAME = 'gemini-flash-latest';
        const API_KEY = config.gemini_api_key;
        const URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`;

        const apiRes = await fetch(URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: contents,
                systemInstruction: systemInstructionContent,
                generationConfig: { maxOutputTokens: 1000 }
            })
        });

        if (!apiRes.ok) {
            const errorData = await apiRes.json();
            if (apiRes.status === 429) return res.status(429).json({ error: 'AI Usage Limit Reached.' });
            if (apiRes.status === 404) return res.status(404).json({ error: `AI Model Error.` });
            throw new Error(`Gemini API Error: ${apiRes.statusText}`);
        }

        const data = await apiRes.json();
        const aiMessage = data.candidates?.[0]?.content?.parts?.[0]?.text || "I'm not sure how to respond to that.";

        // 7. Save AI response
        await supabaseAdmin.from('ai_chat_history').insert({
            student_id: studentId,
            role: 'model',
            message: aiMessage,
            session_id: session_id
        });

        res.json({ reply: aiMessage, session_id }); // Return session_id so frontend knows

    } catch (error) {
        console.error('Gemini Chat System Error:', error);
        res.status(500).json({ error: 'AI Teacher is taking a short break. Please try again in a moment.' });
    }
};
