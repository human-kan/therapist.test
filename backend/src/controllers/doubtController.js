import { supabaseAdmin } from '../config/database.js'

const generateFileName = (originalname) => {
    const timestamp = Date.now()
    const random = Math.floor(Math.random() * 10000)
    const cleanName = originalname.replace(/[^a-zA-Z0-9.]/g, '_')
    return `${timestamp}_${random}_${cleanName}`
}

// Upload attachment (shared for student/admin)
export const uploadDoubtAttachment = async (req, res) => {
    try {
        const file = req.file
        if (!file) {
            return res.status(400).json({ error: 'No file uploaded' })
        }

        const fileName = generateFileName(file.originalname)
        const folder = req.user.role === 'student' ? 'students' : 'admins'
        const filePath = `${folder}/${req.user.id}/${fileName}`

        const { data, error } = await supabaseAdmin.storage
            .from('doubts')
            .upload(filePath, file.buffer, {
                contentType: file.mimetype,
                upsert: false
            })

        if (error) throw error

        const { data: { publicUrl } } = supabaseAdmin.storage
            .from('doubts')
            .getPublicUrl(filePath)

        res.json({
            url: publicUrl,
            name: file.originalname,
            type: file.mimetype.includes('pdf') ? 'pdf' : 'image'
        })
    } catch (error) {
        console.error('Upload Doubt Attachment Error:', error)
        res.status(500).json({ error: 'Failed to upload attachment' })
    }
}

// Ask a new doubt
export const askDoubt = async (req, res) => {
    try {
        const studentId = req.user.id
        const { question, attachment_url, attachment_name, attachment_type } = req.body

        if (!question) {
            return res.status(400).json({ error: 'Question text is required' })
        }

        const { data, error } = await supabaseAdmin
            .from('doubts')
            .insert({
                student_id: studentId,
                question,
                attachment_url,
                attachment_name,
                attachment_type,
                status: 'pending'
            })
            .select()
            .single()

        if (error) throw error

        res.status(201).json({ message: 'Doubt submitted successfully', doubt: data })
    } catch (error) {
        console.error('Ask Doubt Error:', error)
        res.status(500).json({ error: 'Failed to submit doubt' })
    }
}

// Get history for current student
export const getStudentDoubts = async (req, res) => {
    try {
        const studentId = req.user.id
        const { data, error } = await supabaseAdmin
            .from('doubts')
            .select('*')
            .eq('student_id', studentId)
            .order('created_at', { ascending: false })

        if (error) throw error
        res.json({ doubts: data })
    } catch (error) {
        console.error('Get Student Doubts Error:', error)
        res.status(500).json({ error: 'Failed to fetch your doubts' })
    }
}

// Mark answer as "seen" (one-time notification logic)
export const markDoubtAsNotified = async (req, res) => {
    try {
        const studentId = req.user.id
        const { doubtId } = req.params

        const { error } = await supabaseAdmin
            .from('doubts')
            .update({ is_notified: true })
            .eq('id', doubtId)
            .eq('student_id', studentId)

        if (error) throw error
        res.json({ success: true })
    } catch (error) {
        console.error('Mark Notified Error:', error)
        res.status(500).json({ error: 'Failed to update notification status' })
    }
}

// --- ADMIN ACTIONS ---

// Get all doubts for admin panel
export const getAllDoubts = async (req, res) => {
    try {
        const { status } = req.query // optional filter: pending/answered

        let query = supabaseAdmin
            .from('doubts')
            .select(`
                *,
                student:student_id (full_name, email)
            `)
            .order('created_at', { ascending: false })

        if (status) {
            query = query.eq('status', status)
        }

        const { data, error } = await query

        if (error) throw error
        res.json({ doubts: data })
    } catch (error) {
        console.error('Get All Doubts Error:', error)
        res.status(500).json({ error: 'Failed to fetch doubts' })
    }
}

// Answer a doubt
export const answerDoubt = async (req, res) => {
    try {
        const adminId = req.user.id
        const { doubtId } = req.params
        const { answer, admin_attachment_url, admin_attachment_name, admin_attachment_type } = req.body

        if (!answer) {
            return res.status(400).json({ error: 'Answer text is required' })
        }

        const { data, error } = await supabaseAdmin
            .from('doubts')
            .update({
                answer,
                answered_by: adminId,
                status: 'answered',
                is_notified: false, // Reset so student gets a "new" notification
                admin_attachment_url,
                admin_attachment_name,
                admin_attachment_type,
                updated_at: new Date().toISOString()
            })
            .eq('id', doubtId)
            .select()
            .single()

        if (error) throw error

        res.json({ message: 'Doubt answered successfully', doubt: data })
    } catch (error) {
        console.error('Answer Doubt Error:', error)
        res.status(500).json({ error: 'Failed to save answer' })
    }
}
