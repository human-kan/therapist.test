import { supabaseAdmin } from '../config/database.js'
import { logAdminAction } from '../utils/logger.js'

// Helper to get last N days as an array of date strings
const getLastDays = (days) => {
    const dates = []
    for (let i = days - 1; i >= 0; i--) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        dates.push(d.toISOString().split('T')[0])
    }
    return dates
}

// Create a new student
export const createStudent = async (req, res) => {
    try {
        const adminId = req.user.id
        const { email, password, full_name } = req.body

        if (!email || !password || !full_name) {
            return res.status(400).json({
                error: 'Bad Request',
                message: 'All fields are required (email, password, full_name)'
            })
        }

        const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: { full_name, role: 'student' }
        })

        if (authError) {
            return res.status(400).json({ error: 'Auth Error', message: authError.message })
        }

        const { error: dbError } = await supabaseAdmin
            .from('users')
            .insert({
                id: authData.user.id,
                email,
                full_name,
                role: 'student',
                status: 'active'
            })

        if (dbError) {
            console.error('Database insertion error:', dbError)
            await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
            return res.status(500).json({ error: 'Database Error', message: 'Failed to create student profile' })
        }

        await logAdminAction(adminId, 'create', 'student', authData.user.id, { email, full_name })

        res.status(201).json({
            message: 'Student created successfully',
            student: { id: authData.user.id, email, full_name, role: 'student', status: 'active' }
        })
    } catch (error) {
        console.error('Create student error:', error)
        res.status(500).json({ error: 'Internal Server Error', message: 'Failed to create student' })
    }
}

// Toggle Student Status
export const toggleStudentStatus = async (req, res) => {
    try {
        const adminId = req.user.id
        const { studentId } = req.params
        const { status } = req.body

        const { data, error } = await supabaseAdmin
            .from('users')
            .update({ status })
            .eq('id', studentId)
            .select()
            .single()

        if (error) throw error

        await logAdminAction(adminId, status === 'active' ? 'activate' : 'deactivate', 'student', studentId)

        res.json({ message: `Student ${status} success`, student: data })
    } catch (error) {
        console.error('Toggle status error:', error)
        res.status(500).json({ error: 'Status update failed' })
    }
}

// Get all students
export const getAllStudents = async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('users')
            .select('*')
            .eq('role', 'student')
            .order('created_at', { ascending: false })

        if (error) throw error
        res.json({ students: data })
    } catch (error) {
        console.error('Get students error:', error)
        res.status(500).json({ error: 'Failed to fetch students' })
    }
}

// Get dashboard stats
export const getDashboardStats = async (req, res) => {
    try {
        const fetchStat = async (query) => {
            try {
                const res = await query
                if (res.error) throw res.error
                return res
            } catch (err) {
                console.warn('Dashboard fetch error:', err.message)
                return { data: [], count: 0 }
            }
        }

        const [studentsRes, coursesRes, contentRes, logsRes, doubtsRes, testsRes] = await Promise.all([
            fetchStat(supabaseAdmin.from('users').select('id', { count: 'exact', head: true }).eq('role', 'student')),
            fetchStat(supabaseAdmin.from('courses').select('id', { count: 'exact', head: true })),
            fetchStat(supabaseAdmin.from('content').select('id, content_type')),
            fetchStat(supabaseAdmin.from('admin_actions_log')
                .select('created_at')
                .gte('created_at', new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString())),
            fetchStat(supabaseAdmin.from('doubts').select('id', { count: 'exact', head: true }).eq('status', 'pending')),
            fetchStat(supabaseAdmin.from('tests').select('id', { count: 'exact', head: true }))
        ])

        const totalStudents = studentsRes.count || 0
        const totalCourses = coursesRes.count || 0
        const contentData = contentRes.data || []
        const logData = logsRes.data || []
        const pendingDoubts = doubtsRes.count || 0
        const totalTests = testsRes.count || 0

        const totalVideos = contentData.filter(c => c.content_type?.toLowerCase() === 'video').length
        const totalPdfs = contentData.filter(c => c.content_type?.toLowerCase() === 'pdf').length

        const last14Days = getLastDays(14)
        const activityTrend = last14Days.map(date => {
            const count = logData.filter(l => l.created_at && l.created_at.split('T')[0] === date).length
            return {
                date: new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
                actions: count
            }
        })

        res.json({
            stats: {
                totalStudents,
                totalCourses,
                totalVideos,
                totalResources: totalVideos + totalPdfs,
                totalTests,
                pendingDoubts,
                activityTrend
            }
        })
    } catch (error) {
        console.error('Get stats error:', error)
        res.status(500).json({ error: 'Failed to fetch dashboard stats' })
    }
}

// Get Admin logs
export const getAdminLogs = async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('admin_actions_log')
            .select(`
                *,
                admin:admin_id (full_name, email)
            `)
            .order('created_at', { ascending: false })
            .limit(10)

        if (error) throw error
        res.json({ logs: data || [] })
    } catch (error) {
        console.error('Get logs error:', error)
        res.status(500).json({ error: 'Failed to fetch logs' })
    }
}

// Get Student Progress Report
export const getStudentProgressReport = async (req, res) => {
    try {
        const [studentsRes, viewsRes, studyTimeRes, dailyLogsRes, dailyDoubtsRes] = await Promise.all([
            supabaseAdmin.from('users').select('id, full_name, email, last_login_at').eq('role', 'student'),
            supabaseAdmin.from('content_views').select('student_id, completed'),
            supabaseAdmin.from('study_time_logs').select('student_id, seconds_spent'),
            supabaseAdmin.from('study_time_logs')
                .select('study_date, seconds_spent')
                .gte('study_date', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]),
            supabaseAdmin.from('doubts')
                .select('created_at')
                .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
        ])

        const students = studentsRes.data || []
        const allViews = viewsRes.data || []
        const allStudyTime = studyTimeRes.data || []
        const dailyLogs = dailyLogsRes.data || []
        const allDoubts = dailyDoubtsRes.data || []

        const report = students.map(student => {
            const studentViews = allViews.filter(v => v.student_id === student.id)
            const studentTime = allStudyTime.filter(s => s.student_id === student.id)

            return {
                id: student.id,
                name: student.full_name,
                email: student.email,
                lastLoginAt: student.last_login_at,
                completedContent: studentViews.filter(v => v.completed).length,
                totalContentAccessed: studentViews.length,
                totalTimeSpent: studentTime.reduce((acc, curr) => acc + curr.seconds_spent, 0)
            }
        })

        const last30Days = getLastDays(30)
        const engagementTrend = last30Days.map(date => {
            const totalSeconds = dailyLogs
                .filter(l => l.study_date && l.study_date.toString().split('T')[0] === date)
                .reduce((acc, curr) => acc + curr.seconds_spent, 0)
            return {
                date: new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
                minutes: Math.round(totalSeconds / 60)
            }
        })

        const doubtsTrend = last30Days.map(date => {
            const count = allDoubts.filter(d => d.created_at && d.created_at.split('T')[0] === date).length
            return {
                date: new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
                count
            }
        })

        res.json({ report, engagementTrend, doubtsTrend })
    } catch (error) {
        console.error('Progress report error:', error)
        res.status(500).json({ error: 'Failed to generate progress report' })
    }
}
