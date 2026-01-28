import { supabaseAdmin } from '../config/database.js'

// --- ADMIN ACTIONS ---

// Create a new global alert
export const createAlert = async (req, res) => {
    try {
        const adminId = req.user.id
        const { title, message, type, target_classes } = req.body

        if (!title || !message) {
            return res.status(400).json({ error: 'Title and message are required' })
        }

        const { data, error } = await supabaseAdmin
            .from('alerts')
            .insert({
                admin_id: adminId,
                title,
                message,
                type: type || 'info',
                target_classes: target_classes || []
            })
            .select()
            .single()

        if (error) throw error

        res.json({ message: 'Alert broadcasted successfully', alert: data })
    } catch (error) {
        console.error('Create Alert Error:', error)
        res.status(500).json({ error: 'Failed to create alert' })
    }
}

// Get all alerts for admin management
export const getAdminAlerts = async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('alerts')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) throw error
        res.json({ alerts: data })
    } catch (error) {
        console.error('Get Admin Alerts Error:', error)
        res.status(500).json({ error: 'Failed to fetch alerts' })
    }
}

// Delete an alert
export const deleteAlert = async (req, res) => {
    try {
        const { id } = req.params
        const { error } = await supabaseAdmin
            .from('alerts')
            .delete()
            .eq('id', id)

        if (error) throw error
        res.json({ message: 'Alert deleted successfully' })
    } catch (error) {
        console.error('Delete Alert Error:', error)
        res.status(500).json({ error: 'Failed to delete alert' })
    }
}

// --- STUDENT ACTIONS ---

// Get active alerts for student (not yet dismissed)
export const getStudentAlerts = async (req, res) => {
    try {
        const studentId = req.user.id
        const className = req.user.class_name

        // Fetch alerts targeted to student's class
        let query = supabaseAdmin
            .from('alerts')
            .select('*')

        if (className) {
            query = query.contains('target_classes', [className])
        }

        const { data: allAlerts, error: alertError } = await query
            .order('created_at', { ascending: false })

        if (alertError) throw alertError

        // Fetch student's dismissed alert IDs
        const { data: dismissed, error: dismissedError } = await supabaseAdmin
            .from('student_alert_dismissals')
            .select('alert_id')
            .eq('student_id', studentId)

        if (dismissedError) throw dismissedError

        const dismissedIds = dismissed.map(d => d.alert_id)

        // Filter out dismissed alerts
        const activeAlerts = allAlerts.filter(a => !dismissedIds.includes(a.id))

        res.json({ alerts: activeAlerts })
    } catch (error) {
        console.error('Get Student Alerts Error:', error)
        res.status(500).json({ error: 'Failed to fetch alerts' })
    }
}

// Dismiss an alert for a student
export const dismissAlert = async (req, res) => {
    try {
        const studentId = req.user.id
        const { alertId } = req.params

        const { error } = await supabaseAdmin
            .from('student_alert_dismissals')
            .insert({
                student_id: studentId,
                alert_id: alertId
            })

        if (error) throw error
        res.json({ message: 'Alert dismissed' })
    } catch (error) {
        console.error('Dismiss Alert Error:', error)
        res.status(500).json({ error: 'Failed to dismiss alert' })
    }
}
