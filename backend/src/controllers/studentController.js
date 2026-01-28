import { supabase, supabaseAdmin } from '../config/database.js'

export const getStudentCourses = async (req, res) => {
    try {
        const className = req.user.class_name
        let query = supabase
            .from('courses')
            .select('*')
            .eq('status', 'active')

        if (className) {
            query = query.contains('target_classes', [className])
        }

        const { data, error } = await query
            .order('display_order', { ascending: true })

        if (error) throw error

        res.json({ courses: data })
    } catch (error) {
        console.error('Get Student Courses Error:', error)
        res.status(500).json({ error: 'Failed to fetch courses' })
    }
}

export const getStudentCourseContent = async (req, res) => {
    try {
        const { courseId } = req.params

        // 1. Verify Course is Active
        const { data: course, error: courseError } = await supabase
            .from('courses')
            .select('*')
            .eq('id', courseId)
            .eq('status', 'active')
            .single()

        if (courseError || !course) {
            return res.status(404).json({ message: 'Course not found or inactive' })
        }

        // 2. Fetch Modules -> Topics -> Content (Active only)
        // Note: Supabase nested filtering can be tricky.
        // We will fetch modules, then we might need to filter manually if deep filtering specific structure is complex,
        // but let's try standard nested query.
        const { data: modules, error: modulesError } = await supabase
            .from('modules')
            .select(`
                *,
                topics (
                    *,
                    content (*)
                )
            `)
            .eq('course_id', courseId)
            .eq('status', 'active')
            .order('display_order', { ascending: true })

        if (modulesError) throw modulesError

        // Filter inactive nested items (since nested .eq in Supabase JS client applies to the top level, or requires specific syntax)
        // A simple JS filter is safer for this level of nesting complexity without rewriting complex queries.
        const cleanModules = modules.map(m => ({
            ...m,
            topics: m.topics
                .filter(t => t.status === 'active')
                .sort((a, b) => a.display_order - b.display_order)
                .map(t => ({
                    ...t,
                    content: t.content
                        .filter(c => c.status === 'active')
                        .sort((a, b) => a.display_order - b.display_order)
                }))
        }))

        res.json({ course, modules: cleanModules })

    } catch (error) {
        console.error('Get Course Content Error:', error)
        res.status(500).json({ error: 'Failed to fetch course content' })
    }
}

export const getDashboardData = async (req, res) => {
    try {
        const studentId = req.user.id
        const lastLogin = req.user.last_login_at

        console.log(`[Dashboard] Fetching data for student: ${studentId}`)

        // 1. Fetch data in parallel with individual error handling to prevent total crash
        const className = req.user.class_name
        const today = new Date().toISOString().split('T')[0]

        // Courses query with class filtering
        let coursesQuery = supabaseAdmin.from('courses').select('*').eq('status', 'active').order('display_order')
        if (className) {
            coursesQuery = coursesQuery.contains('target_classes', [className])
        }

        // Tests query with class filtering
        let testsQuery = supabaseAdmin.from('tests').select('*').order('created_at', { ascending: false }).limit(5)
        if (className) {
            testsQuery = testsQuery.contains('target_classes', [className])
        }

        const [coursesRes, viewsRes, contentRes, studyRes, testsRes, activityRes, allStudyRes] = await Promise.all([
            coursesQuery,
            supabaseAdmin.from('content_views').select('*').eq('student_id', studentId),
            supabaseAdmin.from('content').select(`
                id, title, content_type, created_at, topic_id,
                topic:topic_id!inner(
                    display_order, status,
                    module:module_id!inner(id, course_id, display_order, status)
                )
            `).eq('status', 'active').eq('topic.status', 'active').eq('topic.module.status', 'active'),
            supabaseAdmin.from('study_time_logs').select('*').eq('student_id', studentId)
                .gte('study_date', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]),
            testsQuery,
            supabaseAdmin.from('content_views')
                .select('*, content(title, topic_id)')
                .eq('student_id', studentId)
                .order('updated_at', { ascending: false })
                .limit(5),
            supabaseAdmin.from('study_time_logs')
                .select('study_date')
                .eq('student_id', studentId)
                .order('study_date', { ascending: false })
        ])

        const courses = coursesRes.data || []
        const allViews = viewsRes.data || []
        const allContent = contentRes.data || []
        const studyLogs = studyRes.data || []
        const recentTests = testsRes.data || []
        const recentActivity = activityRes.data || []
        const allStudyDates = (allStudyRes.data || []).map(d => d.study_date.toString().split('T')[0])

        // 2. Calculate Streak
        let streak = 0
        let checkDate = new Date()
        const todayStr = checkDate.toISOString().split('T')[0]

        // If they didn't study today, check if they studied yesterday to keep streak alive
        if (!allStudyDates.includes(todayStr)) {
            checkDate.setDate(checkDate.getDate() - 1)
        }

        while (true) {
            const dateStr = checkDate.toISOString().split('T')[0]
            if (allStudyDates.includes(dateStr)) {
                streak++
                checkDate.setDate(checkDate.getDate() - 1)
            } else {
                break
            }
        }

        // 3. Calculate Stats In Memory
        const dashboardStats = courses.map(course => {
            const courseContent = allContent.filter(c => c.topic.module.course_id === course.id)
            const videoContent = courseContent.filter(c => c.content_type?.toLowerCase() === 'video')
            const pdfContent = courseContent.filter(c => c.content_type?.toLowerCase() === 'pdf')

            const contentIds = new Set(courseContent.map(c => c.id))
            const completedViews = allViews.filter(v => v.completed && contentIds.has(v.content_id))

            const completedVideos = videoContent.filter(c => completedViews.some(v => v.content_id === c.id)).length
            const completedPdfs = pdfContent.filter(c => completedViews.some(v => v.content_id === c.id)).length

            return {
                ...course,
                totalItems: courseContent.length,
                completedCount: completedViews.length,
                videoStats: { total: videoContent.length, completed: completedVideos },
                pdfStats: { total: pdfContent.length, completed: completedPdfs },
                progress: courseContent.length > 0 ? Math.round((completedViews.length / courseContent.length) * 100) : 0
            }
        })

        // 4. New Content Since Last Login
        const newContentCount = lastLogin
            ? allContent.filter(c => new Date(c.created_at) > new Date(lastLogin)).length
            : 0

        // 5. Smart Resume Learning
        let resumeItem = null
        if (allViews.length > 0 && allContent.length > 0) {
            const lastView = [...allViews].sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))[0]
            const currentItem = allContent.find(c => c.id === lastView.content_id)

            if (currentItem) {
                if (!lastView.completed) {
                    resumeItem = {
                        content_id: currentItem.id,
                        content: {
                            ...currentItem,
                            topic: { ...currentItem.topic, module: { course_id: currentItem.topic.module.course_id } }
                        }
                    }
                } else {
                    const courseId = currentItem.topic.module.course_id
                    const courseContentOrdered = allContent
                        .filter(c => c.topic.module.course_id === courseId)
                        .sort((a, b) => {
                            if (a.topic.module.display_order !== b.topic.module.display_order)
                                return a.topic.module.display_order - b.topic.module.display_order
                            if (a.topic.display_order !== b.topic.display_order)
                                return a.topic.display_order - b.topic.display_order
                            return a.display_order - b.display_order
                        })

                    const currentIndex = courseContentOrdered.findIndex(c => c.id === currentItem.id)
                    if (currentIndex !== -1 && currentIndex < courseContentOrdered.length - 1) {
                        const nextItem = courseContentOrdered[currentIndex + 1]
                        resumeItem = {
                            content_id: nextItem.id,
                            content: {
                                ...nextItem,
                                topic: { ...nextItem.topic, module: { course_id: nextItem.topic.module.course_id } }
                            }
                        }
                    }
                }
            }
        }

        // 6. Study Trend (Last 7 Days)
        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date()
            d.setDate(d.getDate() - i)
            last7Days.push(d.toISOString().split('T')[0])
        }

        const studyTrend = last7Days.map(date => {
            const log = studyLogs.find(l => l.study_date && l.study_date.toString().split('T')[0] === date)
            return {
                date: new Date(date).toLocaleDateString(undefined, { weekday: 'short' }),
                minutes: log ? Math.round(log.seconds_spent / 60) : 0
            }
        })

        const todayLog = studyLogs.find(l => {
            const lDate = l.study_date ? l.study_date.toString().split('T')[0] : ''
            return lDate === today
        })

        const studyStats = {
            today: todayLog ? todayLog.seconds_spent : 0,
            weekly: studyLogs.reduce((acc, curr) => acc + curr.seconds_spent, 0),
            dailyAvg: studyLogs.length > 0
                ? Math.round(studyLogs.reduce((acc, curr) => acc + curr.seconds_spent, 0) / studyLogs.length)
                : 0,
            streak
        }

        res.json({
            courses: dashboardStats,
            newContentCount,
            resumeItem,
            completedContentIds: allViews.filter(v => v.completed).map(v => v.content_id),
            studyStats,
            studyTrend,
            recentTests,
            recentActivity
        })

    } catch (error) {
        console.error('CRITICAL Dashboard Error:', error)
        res.status(500).json({ error: 'Failed to fetch dashboard data' })
    }
}

export const logStudyTime = async (req, res) => {
    try {
        const studentId = req.user.id
        const seconds = parseInt(req.body.seconds) || 10
        const today = new Date().toISOString().split('T')[0]

        // Check if table exists/is accessible by doing a safe check
        const { data: existing, error: checkError } = await supabaseAdmin
            .from('study_time_logs')
            .select('id, seconds_spent')
            .eq('student_id', studentId)
            .eq('study_date', today)
            .maybeSingle()

        if (checkError) {
            console.error('Heartbeat Error (Table may be missing):', checkError)
            return res.status(200).json({ success: false, message: 'Stats tracking unavailable' })
        }

        if (existing) {
            await supabaseAdmin.from('study_time_logs').update({
                seconds_spent: existing.seconds_spent + seconds,
                updated_at: new Date().toISOString()
            }).eq('id', existing.id)
        } else {
            await supabaseAdmin.from('study_time_logs').insert({
                student_id: studentId,
                study_date: today,
                seconds_spent: seconds
            })
        }

        res.json({ success: true, logged: seconds })
    } catch (error) {
        console.error('Study Log Heartbeat Exception:', error)
        res.status(200).json({ success: false }) // Don't crash front-end on heartbeat failure
    }
}

export const updateProgress = async (req, res) => {
    try {
        const { contentId, completed } = req.body
        const studentId = req.user.id

        if (!contentId) {
            return res.status(400).json({ error: 'contentId is required' })
        }

        // Use Admin Client for consistent progress tracking
        // Use a more robust check-then-save pattern to avoid duplicate/constraint issues
        const { data: existing, error: findError } = await supabaseAdmin
            .from('content_views')
            .select('id')
            .eq('student_id', studentId)
            .eq('content_id', contentId)
            .maybeSingle()

        if (findError) {
            console.error('Update Progress Find Error:', findError)
            return res.status(500).json({ error: 'Failed to update progress' })
        }

        let result
        if (existing) {
            result = await supabaseAdmin
                .from('content_views')
                .update({
                    completed: completed ?? true,
                    updated_at: new Date().toISOString()
                })
                .eq('id', existing.id)
                .select()
        } else {
            result = await supabaseAdmin
                .from('content_views')
                .insert({
                    student_id: studentId,
                    content_id: contentId,
                    completed: completed ?? true,
                    updated_at: new Date().toISOString()
                })
                .select()
        }

        if (result.error) throw result.error

        res.json({ message: 'Progress updated', data: result.data })
    } catch (error) {
        console.error('Update Progress Error:', error)
        res.status(500).json({ error: 'Failed to update progress' })
    }
}

export const uploadDoubtFile = async (req, res) => {
    try {
        const file = req.file
        const studentId = req.user.id

        if (!file) {
            return res.status(400).json({ error: 'No file provided' })
        }

        const fileName = `${studentId}/${Date.now()}_${file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`

        // Upload to Supabase Storage (Doubts bucket)
        const { data, error } = await supabaseAdmin.storage
            .from('doubts')
            .upload(fileName, file.buffer, {
                contentType: file.mimetype,
                upsert: false
            })

        if (error) throw error

        const { data: { publicUrl } } = supabaseAdmin.storage
            .from('doubts')
            .getPublicUrl(fileName)

        res.json({ publicUrl })

    } catch (error) {
        console.error('File Upload Error:', error)
        res.status(500).json({ error: 'Failed to upload file' })
    }
}
