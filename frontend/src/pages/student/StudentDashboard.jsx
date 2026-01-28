import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import authService, { api } from '../../services/authService'
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line,
    Legend
} from 'recharts'
import {
    LayoutDashboard,
    MessageCircle,
    ClipboardCheck,
    Bot,
    BookOpen,
    LogOut,
    Clock,
    Flame,
    Video,
    FileText,
    CheckCircle2,
    AlertCircle,
    Bell,
    ChevronRight,
    Search,
    Paperclip,
    Send,
    PlayCircle
} from 'lucide-react'

function StudentDashboard() {
    const navigate = useNavigate()
    const user = authService.getCurrentUser()

    // Data State
    const [view, setView] = useState('home') // 'home' or 'classroom'
    const [dashboardData, setDashboardData] = useState(null)
    const [courses, setCourses] = useState([])
    const [selectedCourse, setSelectedCourse] = useState(null)
    const [modules, setModules] = useState([])
    const [loading, setLoading] = useState(true)
    const [notification, setNotification] = useState(null)
    const [sessionSeconds, setSessionSeconds] = useState(0) // Track time in current classroom session
    const [doubts, setDoubts] = useState([])
    const [isSubmittingDoubt, setIsSubmittingDoubt] = useState(false)
    const [activeAlerts, setActiveAlerts] = useState([])
    const [studentTests, setStudentTests] = useState([])
    const [isSubmittingTest, setIsSubmittingTest] = useState(null) // testId being submitted
    const [aiChatHistory, setAiChatHistory] = useState([])
    const [isAILoading, setIsAILoading] = useState(false)
    const [aiAttachment, setAiAttachment] = useState(null)
    const [isUploading, setIsUploading] = useState(false)
    const [sessions, setSessions] = useState([])
    const [activeSessionId, setActiveSessionId] = useState(null)
    const [doubtAttachmentFile, setDoubtAttachmentFile] = useState(null)
    const [isCoursesExpanded, setIsCoursesExpanded] = useState(true)

    // Classroom View State
    const [activeTopic, setActiveTopic] = useState(null)
    const [activeVideo, setActiveVideo] = useState(null)

    const heartbeatDuration = 10 // Log study time every 10 seconds for accuracy

    useEffect(() => {
        fetchDashboard()
        fetchActiveAlerts()
        fetchStudentTests()
        fetchSessions()
    }, [])

    const fetchSessions = async () => {
        try {
            const res = await api.get('/ai/sessions')
            setSessions(res.data.sessions || [])
            // Optionally load first session?
        } catch (err) {
            console.error('Fetch Sessions Error:', err)
        }
    }

    const handleCreateSession = () => {
        setActiveSessionId(null)
        setAiChatHistory([])
    }

    const handleLoadSession = async (sessionId) => {
        if (sessionId === activeSessionId) return
        setActiveSessionId(sessionId)
        setAiChatHistory([]) // Clear previous
        setIsAILoading(true)
        try {
            const res = await api.get(`/ai/history/${sessionId}`)
            setAiChatHistory(res.data.history || [])
        } catch (err) {
            console.error('Load Session Error:', err)
        } finally {
            setIsAILoading(false)
        }
    }

    // Study Heartbeat
    useEffect(() => {
        let heartbeatInterval
        let sessionTimer

        if (view === 'classroom') {
            // Heartbeat to server
            heartbeatInterval = setInterval(async () => {
                try {
                    await api.post('/student/heartbeat', { seconds: heartbeatDuration })
                } catch (err) {
                    console.error('Heartbeat failed', err)
                }
            }, heartbeatDuration * 1000)

            // Live session timer for UI
            sessionTimer = setInterval(() => {
                setSessionSeconds(prev => prev + 1)
            }, 1000)
        } else {
            setSessionSeconds(0) // Reset when leaving classroom
        }

        return () => {
            clearInterval(heartbeatInterval)
            clearInterval(sessionTimer)
        }
    }, [view])

    const fetchDashboard = async () => {
        setLoading(true)
        try {
            const [dashRes, coursesRes, doubtsRes, alertsRes, testsRes] = await Promise.all([
                api.get('/student/dashboard'),
                api.get('/student/courses'),
                api.get('/doubts/student/history'),
                api.get('/alerts/active'),
                api.get('/tests/active')
            ])
            setDashboardData(dashRes.data)
            setCourses(dashRes.data.courses)
            setDoubts(doubtsRes.data.doubts || [])
            setActiveAlerts(alertsRes.data.alerts || [])
            setStudentTests(testsRes.data.tests || [])
            setView('home')
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const fetchActiveAlerts = async () => {
        try {
            const res = await api.get('/alerts/active')
            setActiveAlerts(res.data.alerts || [])
        } catch (err) {
            console.error('Fetch Alerts Error:', err)
        }
    }

    const dismissAlert = async (alertId) => {
        try {
            await api.post(`/alerts/dismiss/${alertId}`)
            setActiveAlerts(prev => prev.filter(a => a.id !== alertId))
        } catch (err) {
            console.error('Dismiss Alert Error:', err)
        }
    }

    const fetchDoubts = async () => {
        try {
            const res = await api.get('/doubts/student/history')
            setDoubts(res.data.doubts || [])
        } catch (err) {
            console.error('Fetch Doubts Error:', err)
        }
    }

    const fetchStudentTests = async () => {
        try {
            const res = await api.get('/tests/active')
            setStudentTests(res.data.tests || [])
        } catch (err) {
            console.error('Fetch Tests Error:', err)
        }
    }

    const fetchAIChatHistory = async () => {
        try {
            const res = await api.get('/ai/history')
            setAiChatHistory(res.data.history || [])
        } catch (err) {
            console.error('Fetch AI History Error:', err)
        }
    }

    const handleFileSelect = async (e) => {
        const file = e.target.files[0]
        if (!file) return

        if (file.size > 5 * 1024 * 1024) {
            alert('File size must be less than 5MB')
            return
        }

        setIsUploading(true)
        try {
            const formData = new FormData()
            formData.append('file', file)

            const res = await api.post('/student/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })

            setAiAttachment({
                url: res.data.publicUrl,
                name: file.name,
                type: file.type
            })
        } catch (err) {
            console.error('Upload Error:', err)
            alert('Failed to upload file. Please try again.')
        } finally {
            setIsUploading(false)
        }
    }

    const handleRemoveAttachment = () => {
        setAiAttachment(null)
    }

    const handleSendAIMessage = async (e) => {
        e.preventDefault()
        const message = e.target.message.value.trim()

        // Allow sending if there is an attachment even if message is empty? 
        // Gemini needs prompt. Let's require message OR attachment.
        if (!message && !aiAttachment) return

        // Optimistic UI update
        const newMessage = {
            role: 'user',
            message,
            attachment_url: aiAttachment?.url,
            attachment_name: aiAttachment?.name,
            created_at: new Date().toISOString()
        }

        setAiChatHistory(prev => [...prev, newMessage])
        e.target.reset()

        // Capture attachment then clear state
        const currentAttachment = aiAttachment
        setAiAttachment(null)
        setIsAILoading(true)

        try {
            const res = await api.post('/ai/chat', {
                message,
                attachment_url: currentAttachment?.url,
                attachment_type: currentAttachment?.type,
                session_id: activeSessionId
            })

            const aiReply = { role: 'model', message: res.data.reply, created_at: new Date().toISOString() }
            setAiChatHistory(prev => [...prev, aiReply])

            if (res.data.session_id && res.data.session_id !== activeSessionId) {
                setActiveSessionId(res.data.session_id)
                fetchSessions()
            }
        } catch (err) {
            console.error('AI Chat Error:', err)
            const errorMessage = err.response?.data?.error || 'Sorry, I am having some trouble connecting. Please try again.';
            setAiChatHistory(prev => [...prev, { role: 'model', message: errorMessage, isError: true }])
        } finally {
            setIsAILoading(false)
        }
    }

    const handleTestSubmit = async (testId, file) => {
        if (!file) return
        setIsSubmittingTest(testId)
        try {
            const formData = new FormData()
            formData.append('file', file)

            const res = await api.post(`/tests/submit/${testId}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })

            setNotification({ message: res.data.message, type: res.data.submission.is_late ? 'warning' : 'success' })
            fetchStudentTests()
            setTimeout(() => setNotification(null), 5000)
        } catch (err) {
            console.error('Test Submission Error:', err)
            setNotification({ message: 'Failed to submit test', type: 'error' })
            setTimeout(() => setNotification(null), 3000)
        } finally {
            setIsSubmittingTest(null)
        }
    }

    const handleAskDoubt = async (e) => {
        e.preventDefault()
        const form = e.target
        const question = form.question.value
        const file = form.attachment.files[0]

        if (!question.trim()) return

        setIsSubmittingDoubt(true)
        try {
            let attachment_url = null
            let attachment_name = null
            let attachment_type = null

            if (file) {
                // Upload to Backend (which handles Supabase Storage)
                const formData = new FormData()
                formData.append('file', file)

                const uploadRes = await api.post('/doubts/upload', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                })

                attachment_url = uploadRes.data.url
                attachment_name = uploadRes.data.name
                attachment_type = uploadRes.data.type
            }

            await api.post('/doubts/student/ask', {
                question,
                attachment_url,
                attachment_name,
                attachment_type
            })

            form.reset()
            setDoubtAttachmentFile(null)
            setNotification({ message: 'Doubt sent to teacher!', type: 'success' })
            setTimeout(() => setNotification(null), 3000)
            fetchDoubts()
        } catch (err) {
            console.error('Submit Doubt Error:', err)
            setNotification({ message: 'Failed to send doubt', type: 'error' })
            setTimeout(() => setNotification(null), 3000)
        } finally {
            setIsSubmittingDoubt(false)
        }
    }

    const markAsNotified = async (doubtId) => {
        try {
            await api.patch(`/doubts/student/${doubtId}/notified`)
            fetchDoubts()
        } catch (err) {
            console.error('Mark Notified Error:', err)
        }
    }

    const handleSelectCourse = async (courseId, targetTopicId = null, targetContentId = null) => {
        setLoading(true)
        try {
            const response = await api.get(`/student/courses/${courseId}`)
            const courseData = response.data.course
            const modulesData = response.data.modules

            setSelectedCourse(courseData)
            setModules(modulesData)
            setView('classroom')

            // Hande deep navigation for Resume Learning
            if (targetTopicId) {
                const targetTopic = modulesData
                    .flatMap(m => m.topics)
                    .find(t => t.id === targetTopicId)

                if (targetTopic) {
                    setActiveTopic(targetTopic)
                    if (targetContentId) {
                        const targetContent = targetTopic.content.find(c => c.id === targetContentId)
                        setActiveVideo(targetContent || null)
                    } else {
                        // Default to first video
                        const firstVid = targetTopic.content?.find(c => c.content_type === 'video')
                        setActiveVideo(firstVid || null)
                    }
                }
            } else {
                setActiveTopic(null)
                setActiveVideo(null)
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const handleSelectTopic = (topic) => {
        setActiveTopic(topic)
        const firstVideo = topic.content?.find(c => c.content_type === 'video')
        setActiveVideo(firstVideo || null)

        // Mark as started if it's a PDF
        if (topic.content?.some(c => c.content_type === 'pdf')) {
            const pdf = topic.content.find(c => c.content_type === 'pdf')
            markAsComplete(pdf.id)
        }
    }

    const markAsComplete = async (contentId) => {
        try {
            await api.post('/student/progress', { contentId, completed: true })

            // Show Feedback
            setNotification({ message: 'Progress saved!', type: 'success' })
            setTimeout(() => setNotification(null), 3000)

            // Refresh dashboard data silently
            const dashRes = await api.get('/student/dashboard')
            setDashboardData(dashRes.data)
            setCourses(dashRes.data.courses) // Ensure course cards reflect progress
        } catch (error) {
            console.error('Failed to mark as complete', error)
            setNotification({ message: 'Failed to save progress', type: 'error' })
            setTimeout(() => setNotification(null), 3000)
        }
    }

    const handleLogout = async () => {
        await authService.logout()
        navigate('/login')
    }

    const getYouTubeId = (url) => {
        if (!url) return null
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/
        const match = url.match(regExp)
        return (match && match[2].length === 11) ? match[2] : null
    }

    const formatTimeSpent = (seconds) => {
        const h = Math.floor(seconds / 3600)
        const m = Math.floor((seconds % 3600) / 60)
        if (h > 0) return `${h}h ${m}m`
        return `${m}m spent`
    }

    const getAlertColor = (type) => {
        switch (type) {
            case 'success': return '#20c997'
            case 'warning': return '#fab005'
            case 'danger': return '#fa5252'
            default: return '#007bff'
        }
    }

    const getAlertBg = (type) => {
        switch (type) {
            case 'success': return '#ebfbee'
            case 'warning': return '#fff9db'
            case 'danger': return '#fff5f5'
            default: return '#e7f5ff'
        }
    }

    // Render Logic
    if (loading && !dashboardData) {
        return <div style={styles.loadingScreen}>Loading your learning portal...</div>
    }

    return (
        <div style={styles.container}>
            {/* Global Notification */}
            {notification && (
                <div style={{
                    ...styles.toast,
                    backgroundColor: notification.type === 'success' ? '#20c997' : '#fa5252'
                }}>
                    {notification.message}
                </div>
            )}

            {/* Sidebar Navigation */}
            <div style={styles.sidebar}>
                <div style={styles.brand}>
                    <h2>TutorG</h2>
                    <span style={styles.userBadge}>{user?.full_name}</span>
                </div>

                <div style={styles.sidebarNav}>
                    <div
                        style={{
                            ...styles.mainNavItem,
                            backgroundColor: view === 'home' ? 'rgba(92, 92, 255, 0.08)' : 'transparent',
                            color: view === 'home' ? '#5C5CFF' : '#8E8E93'
                        }}
                        onClick={() => fetchDashboard()}
                    >
                        <LayoutDashboard size={20} /> Dashboard
                    </div>
                    <div
                        style={{
                            ...styles.mainNavItem,
                            backgroundColor: view === 'askTeacher' ? 'rgba(92, 92, 255, 0.08)' : 'transparent',
                            color: view === 'askTeacher' ? '#5C5CFF' : '#8E8E93'
                        }}
                        onClick={() => {
                            setView('askTeacher')
                            fetchDoubts()
                        }}
                    >
                        <MessageCircle size={20} /> Ask Teacher
                        {doubts.some(d => d.status === 'answered' && !d.is_notified) && (
                            <span style={styles.notificationDot}></span>
                        )}
                    </div>
                    <div
                        style={{
                            ...styles.mainNavItem,
                            backgroundColor: view === 'tests' ? 'rgba(92, 92, 255, 0.08)' : 'transparent',
                            color: view === 'tests' ? '#5C5CFF' : '#8E8E93'
                        }}
                        onClick={() => {
                            setView('tests')
                            fetchStudentTests()
                        }}
                    >
                        <ClipboardCheck size={20} /> My Tests
                    </div>
                    <div
                        style={{
                            ...styles.mainNavItem,
                            backgroundColor: view === 'aiTeacher' ? 'rgba(92, 92, 255, 0.08)' : 'transparent',
                            color: view === 'aiTeacher' ? '#5C5CFF' : '#8E8E93'
                        }}
                        onClick={() => {
                            setView('aiTeacher')
                            fetchAIChatHistory()
                        }}
                    >
                        <Bot size={20} /> AI Teacher
                    </div>

                    {/* Hierarchical Courses Navigation */}
                    <div
                        style={{
                            ...styles.mainNavItem,
                            backgroundColor: view === 'classroom' ? 'rgba(92, 92, 255, 0.08)' : 'transparent',
                            color: view === 'classroom' ? '#5C5CFF' : '#8E8E93',
                            justifyContent: 'space-between'
                        }}
                        onClick={() => setIsCoursesExpanded(!isCoursesExpanded)}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <BookOpen size={20} /> Courses
                        </div>
                        <ChevronRight
                            size={16}
                            style={{
                                transition: 'transform 0.3s',
                                transform: isCoursesExpanded ? 'rotate(90deg)' : 'rotate(0deg)'
                            }}
                        />
                    </div>

                    {isCoursesExpanded && (
                        <div style={styles.courseSubmenu}>
                            {courses.map(course => (
                                <div
                                    key={course.id}
                                    style={{
                                        ...styles.subNavItem,
                                        backgroundColor: (selectedCourse?.id === course.id && view === 'classroom') ? 'rgba(92, 92, 255, 0.04)' : 'transparent',
                                        color: (selectedCourse?.id === course.id && view === 'classroom') ? '#5C5CFF' : '#8E8E93',
                                        fontWeight: (selectedCourse?.id === course.id && view === 'classroom') ? '700' : '500'
                                    }}
                                    onClick={() => handleSelectCourse(course.id)}
                                >
                                    <div style={{
                                        width: '6px',
                                        height: '6px',
                                        borderRadius: '50%',
                                        backgroundColor: (selectedCourse?.id === course.id && view === 'classroom') ? '#5C5CFF' : '#E5E5EA',
                                        marginRight: '12px'
                                    }}></div>
                                    {course.title}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {selectedCourse && view === 'classroom' && (
                    <div style={styles.moduleList}>
                        <h4 style={styles.sidebarHeader}>{selectedCourse.title.toUpperCase()} CONTENT</h4>
                        {modules.map(module => (
                            <div key={module.id} style={styles.moduleItem}>
                                <div style={styles.moduleTitle}>{module.title}</div>
                                <div style={styles.topicNavigation}>
                                    {module.topics.map(topic => (
                                        <div
                                            key={topic.id}
                                            style={{
                                                ...styles.navTopicItem,
                                                backgroundColor: activeTopic?.id === topic.id ? '#f1f3f5' : 'transparent',
                                                fontWeight: activeTopic?.id === topic.id ? '600' : 'normal',
                                                color: activeTopic?.id === topic.id ? '#212529' : '#868e96'
                                            }}
                                            onClick={() => handleSelectTopic(topic)}
                                        >
                                            <span style={{ marginRight: '8px' }}>
                                                {activeTopic?.id === topic.id ? '▶' : '•'}
                                            </span>
                                            <span style={{ flex: 1 }}>{topic.title}</span>
                                            {topic.content?.every(c => dashboardData?.completedContentIds?.includes(c.id)) && (
                                                <span style={{ color: '#20c997', fontSize: '12px' }}>✓</span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div style={{ marginTop: 'auto', padding: '16px' }}>
                    <button onClick={handleLogout} style={styles.logoutBtn}>
                        <LogOut size={16} /> Logout
                    </button>
                </div>
            </div>

            {/* Main Area */}
            <div style={styles.main}>
                {/* GLOBAL TEACHER ALERTS */}
                {activeAlerts.length > 0 && (
                    <div style={styles.globalAlertsContainer}>
                        {activeAlerts.map(alert => (
                            <div
                                key={alert.id}
                                style={{
                                    ...styles.teacherAlert,
                                    borderLeftColor: getAlertColor(alert.type),
                                    backgroundColor: getAlertBg(alert.type)
                                }}
                            >
                                <div style={styles.alertIcon}><Bell size={24} /></div>
                                <div style={styles.alertContent}>
                                    <h4 style={styles.alertTitle}>{alert.title}</h4>
                                    <p style={styles.alertText}>{alert.message}</p>
                                </div>
                                <button
                                    style={styles.dismissAlertBtn}
                                    onClick={() => dismissAlert(alert.id)}
                                >
                                    Dismiss
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {view === 'home' ? (
                    /* DASHBOARD OVERVIEW */
                    <div style={styles.dashboardView}>
                        {/* New Content Notification */}
                        {dashboardData?.newContentCount > 0 && (
                            <div style={styles.notificationBar}>
                                <span style={{ marginRight: '10px' }}><Bell size={18} /></span>
                                <strong>What's New!</strong> {dashboardData.newContentCount} new content items have been added since your last visit.
                            </div>
                        )}

                        <div style={styles.dashboardHeader}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                                <div>
                                    <h1 style={{ margin: 0 }}>Welcome back, {user?.full_name?.split(' ')[0]}!</h1>
                                    <p style={{ margin: '8px 0 0 0', color: '#6c757d' }}>Here's a summary of your learning progress.</p>
                                </div>
                                {dashboardData?.studyStats?.streak > 0 && (
                                    <div style={styles.streakCard}>
                                        <span style={styles.streakIcon}><Flame size={24} /></span>
                                        <div>
                                            <div style={styles.streakValue}>{dashboardData.studyStats.streak} Day Streak!</div>
                                            <div style={styles.streakLabel}>Keep up the great work!</div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div style={styles.dashboardGrid}>
                            {/* Resume Learning Card */}
                            {dashboardData?.resumeItem && (
                                <div style={styles.resumeCard}>
                                    <div style={styles.resumeContent}>
                                        <span style={styles.resumeLabel}>NEXT UP IN YOUR JOURNEY</span>
                                        <h2>{dashboardData.resumeItem.content.title}</h2>
                                        <p>Continue where you left off</p>
                                        <button
                                            style={styles.resumeBtn}
                                            onClick={() => handleSelectCourse(
                                                dashboardData.resumeItem.content.topic.module.course_id,
                                                dashboardData.resumeItem.content.topic_id,
                                                dashboardData.resumeItem.content_id
                                            )}
                                        >
                                            Resume Learning
                                        </button>
                                    </div>
                                    <div style={styles.resumeIcon}><PlayCircle size={100} /></div>
                                </div>
                            )}

                            <h2 style={{ gridColumn: '1 / -1', marginTop: '32px', marginBottom: '16px' }}>Your Courses</h2>
                            <div style={styles.courseGrid}>
                                {dashboardData?.courses.map(course => (
                                    <div key={course.id} style={styles.courseCard} onClick={() => handleSelectCourse(course.id)}>
                                        <div style={styles.courseCardThumb}>
                                            <BookOpen size={48} color="#5C5CFF" />
                                        </div>
                                        <div style={styles.courseCardInfo}>
                                            <h3>{course.title}</h3>
                                            <div style={styles.progressBarWrapper}>
                                                <div style={styles.progressBarBg}>
                                                    <div
                                                        style={{
                                                            ...styles.progressBarFill,
                                                            width: `${course.progress}%`
                                                        }}
                                                    ></div>
                                                </div>
                                                <span style={styles.progressText}>{course.progress}% Complete</span>
                                            </div>
                                            <div style={styles.courseMetaBreakdown}>
                                                <div style={styles.metaItem}>
                                                    <Video size={14} />
                                                    <span>{course.videoStats?.completed || 0}/{course.videoStats?.total || 0} Videos</span>
                                                </div>
                                                <div style={styles.metaItem}>
                                                    <FileText size={14} />
                                                    <span>{course.pdfStats?.completed || 0}/{course.pdfStats?.total || 0} Notes</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <h2 style={{ gridColumn: '1 / -1', marginTop: '48px', marginBottom: '16px' }}>Learning Activity</h2>

                            <div style={styles.chartSection}>
                                <div style={styles.chartHeader}>
                                    <div>
                                        <h3 style={styles.chartTitle}>Study Trend (Minutes)</h3>
                                        <p style={styles.chartSubtitle}>Your focus time over the last 7 days</p>
                                    </div>
                                    <div style={styles.chartHighlights}>
                                        <div style={styles.highlightItem}>
                                            <span style={styles.highlightLabel}>Daily Average</span>
                                            <span style={styles.highlightValue}>{Math.round(dashboardData?.studyStats?.dailyAvg / 60) || 0}m</span>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ height: '240px', width: '100%', padding: '0 10px' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={dashboardData?.studyTrend || []}>
                                            <defs>
                                                <linearGradient id="colorStudy" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#007bff" stopOpacity={0.2} />
                                                    <stop offset="95%" stopColor="#007bff" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f3f5" />
                                            <XAxis
                                                dataKey="date"
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fontSize: 11, fill: '#adb5bd' }}
                                                dy={10}
                                            />
                                            <YAxis
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fontSize: 11, fill: '#adb5bd' }}
                                            />
                                            <Tooltip
                                                contentStyle={{
                                                    borderRadius: '10px',
                                                    border: 'none',
                                                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                                                    fontSize: '13px'
                                                }}
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="minutes"
                                                stroke="#007bff"
                                                strokeWidth={3}
                                                fillOpacity={1}
                                                fill="url(#colorStudy)"
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div style={styles.chartSection}>
                                <div style={styles.chartHeader}>
                                    <div>
                                        <h3 style={styles.chartTitle}>Performance Trend (Test Scores)</h3>
                                        <p style={styles.chartSubtitle}>Your scores out of 100 for all graded tests</p>
                                    </div>
                                </div>
                                <div style={{ height: '240px', width: '100%', padding: '0 10px' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={studentTests.filter(t => t.score !== null).sort((a, b) => new Date(a.submitted_at) - new Date(b.submitted_at))}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f3f5" />
                                            <XAxis
                                                dataKey="title"
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fontSize: 10, fill: '#adb5bd' }}
                                                dy={10}
                                            />
                                            <YAxis
                                                domain={[0, 100]}
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fontSize: 11, fill: '#adb5bd' }}
                                            />
                                            <Tooltip
                                                contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
                                            />
                                            <Legend verticalAlign="top" height={36} />
                                            <Line
                                                name="My Score"
                                                type="monotone"
                                                dataKey="score"
                                                stroke="#20c997"
                                                strokeWidth={3}
                                                dot={{ r: 6, fill: '#20c997', strokeWidth: 2, stroke: '#fff' }}
                                                activeDot={{ r: 8 }}
                                            />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '24px', gridColumn: '1 / -1', marginTop: '32px', marginBottom: '32px' }}>
                                {/* Recent Activity */}
                                <div style={styles.overviewSection}>
                                    <h3 style={styles.sectionTitle}>Recent Activity</h3>
                                    <div style={styles.activityList}>
                                        {dashboardData?.recentActivity?.length > 0 ? (
                                            dashboardData.recentActivity.map(activity => (
                                                <div key={activity.id} style={styles.activityItem}>
                                                    <div style={{ ...styles.activityDot, backgroundColor: activity.completed ? '#20c997' : '#fab005' }}></div>
                                                    <div style={styles.activityInfo}>
                                                        <div style={styles.activityTitle}>{activity.content?.title || 'Unknown Content'}</div>
                                                        <div style={styles.activityDate}>
                                                            {activity.completed ? 'Completed' : 'Viewed'} • {new Date(activity.updated_at).toLocaleDateString()}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div style={styles.emptySmall}>No recent activity</div>
                                        )}
                                    </div>
                                </div>

                                {/* Upcoming Deadlines / New Tests */}
                                <div style={styles.overviewSection}>
                                    <h3 style={styles.sectionTitle}>New Assignments</h3>
                                    <div style={styles.activityList}>
                                        {dashboardData?.recentTests?.length > 0 ? (
                                            dashboardData.recentTests.map(test => (
                                                <div key={test.id} style={styles.testItemSmall} onClick={() => setView('tests')}>
                                                    <div style={styles.testItemIcon}><ClipboardCheck size={18} color="#5C5CFF" /></div>
                                                    <div style={styles.activityInfo} title={test.title}>
                                                        <div style={styles.activityTitle} className="truncate">{test.title}</div>
                                                        <div style={styles.testDeadlineSmall}>
                                                            Due: {new Date(test.deadline).toLocaleDateString()}
                                                        </div>
                                                    </div>
                                                    <div style={styles.chevron}><ChevronRight size={18} /></div>
                                                </div>
                                            ))
                                        ) : (
                                            <div style={styles.emptySmall}>No new assignments</div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div style={styles.statsGrid}>
                                <div style={styles.statCard}>
                                    <div style={styles.statIcon}><Clock size={28} /></div>
                                    <div style={styles.statData}>
                                        <span style={styles.statLabel}>Today's Study Time</span>
                                        <span style={styles.statValue}>{formatTimeSpent(dashboardData?.studyStats?.today || 0)}</span>
                                    </div>
                                </div>
                                <div style={styles.statCard}>
                                    <div style={styles.statIcon}><LayoutDashboard size={28} /></div>
                                    <div style={styles.statData}>
                                        <span style={styles.statLabel}>This Week</span>
                                        <span style={styles.statValue}>{formatTimeSpent(dashboardData?.studyStats?.weekly || 0)}</span>
                                    </div>
                                </div>
                                <div style={styles.statCard}>
                                    <div style={styles.statIcon}><Flame size={28} /></div>
                                    <div style={styles.statData}>
                                        <span style={styles.statLabel}>Daily Average</span>
                                        <span style={styles.statValue}>{formatTimeSpent(dashboardData?.studyStats?.dailyAvg || 0)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : view === 'askTeacher' ? (
                    /* ASK TEACHER VIEW */
                    <div style={styles.askTeacherView}>
                        <div style={styles.dashboardHeader}>
                            <h1>Ask Your Teacher</h1>
                            <p>Have a question? Upload your doubt with an image or PDF and we'll get back to you.</p>
                        </div>

                        <div style={styles.doubtContainer}>
                            {/* History Section */}
                            <div style={styles.doubtHistory}>
                                <h3 style={styles.sectionTitle}>Your Recent Doubts</h3>
                                <div style={styles.doubtList}>
                                    {doubts.length === 0 ? (
                                        <div style={styles.emptyDoubts}>
                                            <div style={{ marginBottom: '12px' }}><MessageCircle size={48} color="#8E8E93" /></div>
                                            <div>No doubts asked yet.</div>
                                        </div>
                                    ) : (
                                        doubts.map(doubt => (
                                            <div
                                                key={doubt.id}
                                                style={styles.doubtCard}
                                                onClick={() => doubt.status === 'answered' && !doubt.is_notified && markAsNotified(doubt.id)}
                                            >
                                                <div style={styles.doubtCardHeader}>
                                                    <span style={{
                                                        ...styles.statusBadge,
                                                        backgroundColor: doubt.status === 'answered' ? 'rgba(52, 199, 89, 0.1)' : 'rgba(255, 149, 0, 0.1)',
                                                        color: doubt.status === 'answered' ? '#34C759' : '#FF9500'
                                                    }}>
                                                        {doubt.status === 'answered' ? 'Answered' : 'Pending'}
                                                    </span>
                                                    <span style={styles.doubtDate}>
                                                        {new Date(doubt.created_at).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <p style={styles.doubtQuestion}><strong>Q:</strong> {doubt.question}</p>
                                                {doubt.attachment_url && (
                                                    <div style={styles.doubtAttachment}>
                                                        <Paperclip size={14} /> <a href={doubt.attachment_url} target="_blank" rel="noreferrer" style={styles.attachmentLink}>
                                                            {doubt.attachment_name || 'View Attachment'}
                                                        </a>
                                                    </div>
                                                )}
                                                {doubt.status === 'answered' && (
                                                    <div style={styles.doubtAnswer}>
                                                        <div style={styles.answerHeader}>Teacher's Response:</div>
                                                        <p>{doubt.answer}</p>
                                                        {doubt.admin_attachment_url && (
                                                            <div style={styles.attachment}>
                                                                <Paperclip size={18} />
                                                                <a href={doubt.admin_attachment_url} target="_blank" rel="noreferrer" style={styles.attachmentLink}>
                                                                    {doubt.admin_attachment_name || "Teacher's Resource"}
                                                                </a>
                                                                <span style={styles.attachmentType}>{doubt.admin_attachment_type}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            {/* Form Section */}
                            <div style={styles.doubtFormContainer}>
                                <div style={styles.formCardHeader}>
                                    <h3 style={styles.sectionTitle}>Ask a New Doubt</h3>
                                    <p style={styles.sectionDesc}>Explain your query and attach relevant images or PDFs.</p>
                                </div>
                                <form style={styles.doubtForm} onSubmit={handleAskDoubt}>
                                    <div style={styles.formGroup}>
                                        <textarea
                                            name="question"
                                            placeholder="Type your question here with as much detail as possible..."
                                            style={styles.premiumTextarea}
                                            required
                                        ></textarea>
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.customUploadArea}>
                                            <div style={styles.uploadContent}>
                                                <div style={styles.uploadIconCircle}>
                                                    <Paperclip size={20} />
                                                </div>
                                                <div style={styles.uploadTextWrapper}>
                                                    <span style={styles.uploadMainText}>
                                                        {doubtAttachmentFile ? doubtAttachmentFile.name : 'Attach reference files'}
                                                    </span>
                                                    <span style={styles.uploadSubText}>
                                                        {doubtAttachmentFile ? 'Click to change file' : 'Click to browse or drag & drop files here'}
                                                    </span>
                                                </div>
                                            </div>
                                            <input
                                                type="file"
                                                name="attachment"
                                                accept="image/*,application/pdf"
                                                style={{ display: 'none' }}
                                                onChange={(e) => setDoubtAttachmentFile(e.target.files[0])}
                                            />
                                        </label>
                                        {doubtAttachmentFile && (
                                            <button
                                                type="button"
                                                onClick={() => setDoubtAttachmentFile(null)}
                                                style={styles.removeFileBtn}
                                            >
                                                Remove File
                                            </button>
                                        )}
                                        <div style={styles.uploadMeta}>
                                            <AlertCircle size={12} />
                                            <span>Max 10MB (PNG, JPG, PDF)</span>
                                        </div>
                                    </div>
                                    <button
                                        type="submit"
                                        style={styles.premiumSubmitBtn}
                                        disabled={isSubmittingDoubt}
                                    >
                                        {isSubmittingDoubt ? (
                                            <div style={styles.btnLoadingWrapper}>
                                                <div style={styles.spinner}></div>
                                                <span>Submitting...</span>
                                            </div>
                                        ) : (
                                            <div style={styles.btnContent}>
                                                <Send size={18} />
                                                <span>Send to Teacher</span>
                                            </div>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                ) : view === 'tests' ? (
                    /* TESTS VIEW */
                    <div style={styles.testsView}>
                        <div style={styles.viewHeader}>
                            <h2 style={styles.viewTitle}>Assignments & Tests</h2>
                            <p style={styles.viewSubtitle}>Submit your response before the deadline to avoid flagging</p>
                        </div>

                        {studentTests.length === 0 ? (
                            <div style={styles.empty}>No tests assigned yet.</div>
                        ) : (
                            <div style={styles.testList}>
                                {studentTests.map(test => (
                                    <div key={test.id} style={styles.studentTestCard}>
                                        <div style={styles.testInfo}>
                                            <h3 style={styles.testTitle}>{test.title}</h3>
                                            <p style={styles.testDesc}>{test.description}</p>
                                            <div style={styles.testDeadlineContainer}>
                                                <span style={styles.deadlineLabel}>Deadline:</span>
                                                <span style={{
                                                    ...styles.deadlineValue,
                                                    color: new Date(test.deadline) < new Date() ? '#fa5252' : '#495057'
                                                }}>
                                                    {new Date(test.deadline).toLocaleString()}
                                                </span>
                                            </div>
                                        </div>

                                        <div style={styles.testActions}>
                                            <a
                                                href={test.pdf_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                style={styles.paperLink}
                                            >
                                                <FileText size={16} /> Download Question Paper
                                            </a>

                                            {test.is_submitted ? (
                                                <div style={styles.submissionStatus}>
                                                    <span style={test.is_late ? styles.lateText : styles.onTimeText}>
                                                        {test.is_late ? <><AlertCircle size={14} /> Submitted Late</> : <><CheckCircle2 size={14} /> Submitted On Time</>}
                                                    </span>
                                                    <small style={styles.subTime}>
                                                        At: {new Date(test.submitted_at).toLocaleString()}
                                                    </small>
                                                    {test.score !== undefined && test.score !== null && (
                                                        <div style={styles.scoreResult}>
                                                            <div style={styles.scoreVal}>Score: {test.score}/100</div>
                                                            {test.feedback && <div style={styles.scoreFeedback}>Feedback: {test.feedback}</div>}
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <div style={styles.uploadBox}>
                                                    <label style={styles.uploadLabel}>
                                                        Upload Answer Sheet (PDF)
                                                        <input
                                                            type="file"
                                                            accept="application/pdf"
                                                            style={{ display: 'none' }}
                                                            onChange={(e) => handleTestSubmit(test.id, e.target.files[0])}
                                                        />
                                                        <div style={styles.uploadBtn}>
                                                            {isSubmittingTest === test.id ? 'Uploading...' : 'Upload & Submit'}
                                                        </div>
                                                    </label>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : view === 'aiTeacher' ? (
                    /* AI TEACHER VIEW - SPLIT LAYOUT */
                    <div style={styles.aiViewWrapper}>
                        {/* LEFT SIDEBAR */}
                        <div style={styles.aiSidebar}>
                            <div style={styles.newChatSection}>
                                <button style={styles.newChatBtn} onClick={handleCreateSession}>
                                    <span style={{ fontSize: '18px' }}>+</span> New Chat
                                </button>
                            </div>
                            <div style={styles.sessionList}>
                                {sessions.map(sess => (
                                    <div
                                        key={sess.id}
                                        style={{
                                            ...styles.sessionItem,
                                            ...(activeSessionId === sess.id ? styles.activeSession : {})
                                        }}
                                        onClick={() => handleLoadSession(sess.id)}
                                    >
                                        <span style={{ marginRight: '8px' }}><MessageCircle size={16} /></span>
                                        {sess.title || 'New Chat'}
                                    </div>
                                ))}
                                {sessions.length === 0 && (
                                    <div style={styles.emptySessions}>
                                        No chat history yet. Start a new conversation!
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* MAIN CHAT AREA */}
                        <div style={{ ...styles.chatContainer, borderRadius: 0, border: 'none' }}>
                            {/* Chat Header inside container */}
                            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e9ecef', backgroundColor: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h2 style={{ margin: 0, fontSize: '18px' }}>AI Tutor</h2>
                                    <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#868e96' }}>
                                        {activeSessionId ? 'Continuing conversation' : 'Start a new conversation'}
                                    </p>
                                </div>
                                <div style={{ fontSize: '12px', color: '#adb5bd' }}>
                                    Gemini 2.0 Flash
                                </div>
                            </div>

                            <div style={styles.chatHistory}>
                                {aiChatHistory.length === 0 ? (
                                    <div style={styles.emptyChat}>
                                        <div style={{ marginBottom: '16px' }}><Bot size={64} color="#8E8E93" /></div>
                                        <h3>How can I help you?</h3>
                                        <p>Ask a question or upload a document.</p>
                                    </div>
                                ) : (
                                    aiChatHistory.map((chat, index) => (
                                        <div
                                            key={index}
                                            style={{
                                                ...styles.chatBubble,
                                                alignSelf: chat.role === 'user' ? 'flex-end' : 'flex-start',
                                                backgroundColor: chat.role === 'user' ? '#007bff' : '#fff',
                                                color: chat.role === 'user' ? '#fff' : '#212529',
                                                border: chat.role === 'user' ? 'none' : '1px solid #e9ecef',
                                                boxShadow: chat.role === 'user' ? '0 4px 12px rgba(0,123,255,0.15)' : '0 2px 8px rgba(0,0,0,0.05)'
                                            }}
                                        >
                                            <div style={styles.bubbleRole}>{chat.role === 'user' ? 'You' : 'AI Teacher'}</div>

                                            {/* Attachment Display in History */}
                                            {chat.attachment_url && (
                                                <div style={{
                                                    marginBottom: '8px',
                                                    padding: '8px',
                                                    backgroundColor: 'rgba(255,255,255,0.2)',
                                                    borderRadius: '8px',
                                                    fontSize: '12px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px'
                                                }}>
                                                    <Paperclip size={14} /> Attachment
                                                </div>
                                            )}

                                            <div style={styles.bubbleText}>{chat.message}</div>
                                        </div>
                                    ))
                                )}
                                {isAILoading && (
                                    <div style={{ ...styles.chatBubble, alignSelf: 'flex-start', backgroundColor: '#fff', border: '1px solid #e9ecef' }}>
                                        <div style={styles.bubbleRole}>AI Teacher</div>
                                        <div style={styles.typingIndicator}>
                                            <span>.</span><span>.</span><span>.</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* PREVIEW */}
                            {aiAttachment && (
                                <div style={{
                                    padding: '8px 16px',
                                    backgroundColor: '#e7f5ff',
                                    borderTop: '1px solid #d0ebff',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    fontSize: '13px',
                                    color: '#1971c2'
                                }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        📎 <strong>{aiAttachment.name}</strong> attached
                                    </span>
                                    <button
                                        type="button"
                                        onClick={handleRemoveAttachment}
                                        style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#fa5252', fontWeight: 'bold' }}
                                    >
                                        ✕
                                    </button>
                                </div>
                            )}

                            <form style={styles.chatInputArea} onSubmit={handleSendAIMessage}>
                                <label style={{
                                    cursor: 'pointer',
                                    padding: '0 12px',
                                    fontSize: '20px',
                                    color: isUploading ? '#adb5bd' : '#495057',
                                    display: 'flex',
                                    alignItems: 'center'
                                }}>
                                    {isUploading ? <Clock size={20} className="animate-spin" /> : <Paperclip size={20} />}
                                    <input
                                        type="file"
                                        style={{ display: 'none' }}
                                        onChange={handleFileSelect}
                                        disabled={isUploading || isAILoading}
                                        accept=".pdf,image/*"
                                    />
                                </label>
                                <input
                                    name="message"
                                    type="text"
                                    placeholder="Type your question here..."
                                    style={styles.chatInput}
                                    autoComplete="off"
                                />
                                <button type="submit" disabled={isAILoading} style={styles.sendBtn}>
                                    <Send size={18} /> Send
                                </button>
                            </form>
                        </div>
                    </div>
                ) : (
                    /* CLASSROOM VIEW */
                    !activeTopic ? (
                        <div style={styles.emptyState}>
                            <h2>{selectedCourse.title}</h2>
                            <p>{selectedCourse.description}</p>
                            <hr style={{ width: '100px', margin: '20px auto', borderTop: '2px solid #eee' }} />
                            <p style={{ color: '#868e96' }}>Select a lecture from the sidebar to begin.</p>
                        </div>
                    ) : (
                        <div style={styles.classroomContainer}>
                            <div style={styles.classroomHeader}>
                                <h2 style={{ margin: 0, fontSize: '24px' }}>{activeTopic.title}</h2>
                                <div style={styles.breadcrumbs}>
                                    {selectedCourse.title} &gt; {modules.find(m => m.topics.some(t => t.id === activeTopic.id))?.title}
                                </div>
                            </div>

                            <div style={styles.splitLayout}>
                                <div style={styles.videoColumn}>
                                    <div style={styles.videoPlayerFrame}>
                                        {activeVideo ? (
                                            <div style={styles.videoWrapper}>
                                                {getYouTubeId(activeVideo.file_url) ? (
                                                    <iframe
                                                        width="100%"
                                                        height="100%"
                                                        style={{ position: 'absolute', top: 0, left: 0 }}
                                                        src={`https://www.youtube.com/embed/${getYouTubeId(activeVideo.file_url)}`}
                                                        title={activeVideo.title}
                                                        frameBorder="0"
                                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                        allowFullScreen
                                                        referrerPolicy="strict-origin-when-cross-origin"
                                                        onLoad={() => markAsComplete(activeVideo.id)}
                                                    ></iframe>
                                                ) : (
                                                    <div style={styles.videoError}>Invalid Video URL</div>
                                                )}
                                            </div>
                                        ) : (
                                            <div style={styles.noVideoPlaceholder}>
                                                <div style={{ marginBottom: '16px' }}><PlayCircle size={64} color="#8E8E93" /></div>
                                                <div>No video for this lecture</div>
                                            </div>
                                        )}
                                    </div>
                                    <div style={styles.videoMetaHeader}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                            <h3 style={{ margin: 0 }}>{activeVideo ? activeVideo.title : activeTopic.title}</h3>
                                            <div style={styles.sessionTimer}>
                                                <Clock size={14} /> Activity this session: {formatTimeSpent(sessionSeconds)}
                                            </div>
                                        </div>
                                        {activeVideo && (
                                            <button
                                                style={{
                                                    ...styles.completeBtn,
                                                    backgroundColor: dashboardData?.completedContentIds?.includes(activeVideo.id) ? '#20c997' : 'white',
                                                    color: dashboardData?.completedContentIds?.includes(activeVideo.id) ? 'white' : '#20c997',
                                                    borderColor: '#20c997'
                                                }}
                                                onClick={() => markAsComplete(activeVideo.id)}
                                            >
                                                {dashboardData?.completedContentIds?.includes(activeVideo.id) ? <><CheckCircle2 size={16} /> Completed</> : 'Mark as Complete'}
                                            </button>
                                        )}
                                    </div>
                                    {/* Playlist if multiple videos exist in same topic */}
                                    {activeTopic.content?.filter(c => c.content_type === 'video').length > 1 && (
                                        <div style={styles.playlistContainer}>
                                            <h4>Module Videos:</h4>
                                            <div style={styles.playlistGrid}>
                                                {activeTopic.content.filter(c => c.content_type === 'video').map(vid => (
                                                    <button
                                                        key={vid.id}
                                                        style={{
                                                            ...styles.playlistBtn,
                                                            backgroundColor: activeVideo?.id === vid.id ? '#e7f5ff' : 'white',
                                                            borderColor: activeVideo?.id === vid.id ? '#007bff' : '#dee2e6'
                                                        }}
                                                        onClick={() => setActiveVideo(vid)}
                                                    >
                                                        {activeVideo?.id === vid.id && '▶ '} {vid.title}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div style={styles.resourcesColumn}>
                                    <div style={styles.resourcesHeader}>
                                        <h3>Study Material</h3>
                                        <span style={styles.resourceCount}>
                                            {activeTopic.content?.filter(c => c.content_type === 'pdf').length || 0} Files
                                        </span>
                                    </div>

                                    <div style={styles.resourceList}>
                                        {activeTopic.content?.filter(c => c.content_type === 'pdf').length > 0 ? (
                                            activeTopic.content.filter(c => c.content_type === 'pdf').map(pdf => (
                                                <div key={pdf.id} style={styles.resourceCard}>
                                                    <div style={styles.fileIcon}><FileText size={28} color="#5C5CFF" /></div>
                                                    <div style={styles.fileInfo}>
                                                        <div style={styles.fileName}>{pdf.title}</div>
                                                        <div style={styles.fileType}>PDF Document</div>
                                                    </div>
                                                    <a
                                                        href={pdf.file_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        style={styles.downloadBtn}
                                                        onClick={() => markAsComplete(pdf.id)}
                                                    >
                                                        Open
                                                    </a>
                                                </div>
                                            ))
                                        ) : (
                                            <div style={styles.emptyResources}>
                                                No notes available for this lecture.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                )}
            </div>
        </div>
    )
}

const styles = {
    '@keyframes spin': {
        from: { transform: 'rotate(0deg)' },
        to: { transform: 'rotate(360deg)' }
    },
    container: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#FCFCFF',
        color: '#8E8E93',
        fontSize: '18px',
        fontWeight: '500',
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif"
    },
    container: {
        display: 'flex',
        height: '100vh',
        backgroundColor: '#F8F9FE',
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
        color: '#1D1D1F'
    },
    // Sidebar Styles
    sidebar: {
        width: '300px',
        backgroundColor: 'white',
        borderRight: '1px solid rgba(0,0,0,0.05)',
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto',
        zIndex: 2,
        padding: '24px 16px'
    },
    brand: {
        padding: '12px 16px 32px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
    },
    userBadge: {
        fontSize: '12px',
        color: '#5C5CFF',
        backgroundColor: 'rgba(92, 92, 255, 0.08)',
        padding: '6px 12px',
        borderRadius: '100px',
        fontWeight: '700',
        width: 'fit-content',
        letterSpacing: '-0.2px'
    },
    sidebarNav: {
        padding: '16px'
    },
    mainNavItem: {
        padding: '14px 18px',
        borderRadius: '16px',
        cursor: 'pointer',
        fontSize: '15px',
        fontWeight: '600',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '6px'
    },
    sidebarHeader: {
        padding: '24px 18px 12px',
        margin: 0,
        fontSize: '11px',
        fontWeight: '800',
        color: '#8E8E93',
        letterSpacing: '1px',
        textTransform: 'uppercase'
    },
    courseList: {
        marginBottom: '12px'
    },
    courseSubmenu: {
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
        paddingLeft: '32px',
        marginTop: '4px',
        marginBottom: '12px'
    },
    subNavItem: {
        padding: '10px 16px',
        borderRadius: '12px',
        cursor: 'pointer',
        fontSize: '14px',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        display: 'flex',
        alignItems: 'center'
    },
    toast: {
        position: 'fixed',
        top: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        padding: '12px 24px',
        borderRadius: '8px',
        color: 'white',
        fontWeight: '700',
        zIndex: 1000,
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        transition: 'all 0.3s'
    },
    moduleList: {
        flex: 1
    },
    moduleItem: {
        borderTop: '1px solid #f8f9fa'
    },
    moduleTitle: {
        padding: '16px 18px',
        fontSize: '14px',
        fontWeight: '700',
        color: '#1D1D1F',
        borderTop: '1px solid rgba(0,0,0,0.03)',
        marginTop: '8px'
    },
    topicNavigation: {
        padding: '4px 0 12px 0'
    },
    navTopicItem: {
        padding: '10px 18px 10px 24px',
        cursor: 'pointer',
        fontSize: '14px',
        display: 'flex',
        alignItems: 'center',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        margin: '2px 0',
        borderRadius: '12px',
        color: '#8E8E93'
    },
    logoutBtn: {
        width: '100%',
        padding: '12px',
        backgroundColor: 'rgba(250, 82, 82, 0.05)',
        border: '1px solid rgba(250, 82, 82, 0.1)',
        color: '#FA5252',
        borderRadius: '12px',
        cursor: 'pointer',
        fontWeight: '700',
        fontSize: '14px',
        transition: 'all 0.3s'
    },

    // Main Area Styles
    main: {
        flex: 1,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
    },

    // Dashboard View Styles
    dashboardView: {
        flex: 1,
        overflowY: 'auto',
        padding: '40px'
    },
    notificationBar: {
        padding: '16px 24px',
        backgroundColor: '#fff9db',
        border: '1px solid #ffe066',
        borderRadius: '10px',
        color: '#856404',
        marginBottom: '32px',
        fontSize: '14px',
        display: 'flex',
        alignItems: 'center'
    },
    dashboardHeader: {
        marginBottom: '48px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
    },
    dashboardGrid: {
        maxWidth: '1200px'
    },
    resumeCard: {
        background: 'linear-gradient(135deg, #5C5CFF 0%, #3D3DFF 100%)',
        borderRadius: '24px',
        padding: '40px',
        color: 'white',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 12px 40px rgba(92, 92, 255, 0.25)',
        position: 'relative',
        overflow: 'hidden'
    },
    resumeContent: {
        flex: 1
    },
    resumeLabel: {
        fontSize: '12px',
        fontWeight: '800',
        letterSpacing: '1.5px',
        textTransform: 'uppercase',
        opacity: 0.9,
        marginBottom: '12px',
        display: 'block'
    },
    resumeBtn: {
        marginTop: '24px',
        padding: '14px 28px',
        backgroundColor: 'rgba(255,255,255,0.2)',
        backdropFilter: 'blur(10px)',
        color: 'white',
        border: '1px solid rgba(255,255,255,0.3)',
        borderRadius: '14px',
        fontWeight: '700',
        cursor: 'pointer',
        fontSize: '15px',
        transition: 'all 0.3s'
    },
    resumeIcon: {
        position: 'absolute',
        right: '-20px',
        bottom: '-20px',
        opacity: 0.15,
        transform: 'rotate(-15deg)'
    },
    courseGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '24px'
    },
    courseCard: {
        backgroundColor: 'white',
        borderRadius: '24px',
        overflow: 'hidden',
        border: '1px solid rgba(0,0,0,0.04)',
        cursor: 'pointer',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
    },
    courseCardThumb: {
        height: '140px',
        backgroundColor: '#f1f3f5',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
    },
    courseCardInfo: {
        padding: '20px'
    },
    progressBarWrapper: {
        marginTop: '16px',
        marginBottom: '12px'
    },
    progressBarBg: {
        height: '8px',
        backgroundColor: '#F2F2F7',
        borderRadius: '100px',
        overflow: 'hidden'
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: '#5C5CFF',
        borderRadius: '100px',
        transition: 'width 0.8s cubic-bezier(0.65, 0, 0.35, 1)'
    },
    courseMetaBreakdown: {
        display: 'flex',
        gap: '12px',
        marginTop: '8px'
    },
    metaItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        fontSize: '12px',
        color: '#6c757d'
    },
    metaIcon: {
        fontSize: '14px'
    },
    streakCard: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 24px',
        backgroundColor: '#FFF5F5',
        borderRadius: '100px',
        border: '1px solid #FFD6D6',
        animation: 'pulse 2s infinite'
    },
    streakIcon: {
        fontSize: '24px'
    },
    streakValue: {
        fontSize: '16px',
        fontWeight: '700',
        color: '#e03131'
    },
    streakLabel: {
        fontSize: '11px',
        color: '#fa5252',
        fontWeight: '600'
    },
    overviewSection: {
        backgroundColor: 'white',
        padding: '32px',
        borderRadius: '24px',
        border: '1px solid rgba(0,0,0,0.04)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
    },
    sectionTitle: {
        margin: '0 0 20px 0',
        fontSize: '16px',
        fontWeight: '700',
        color: '#212529'
    },
    activityList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
    },
    activityItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    activityDot: {
        width: '8px',
        height: '8px',
        borderRadius: '50%'
    },
    activityInfo: {
        flex: 1
    },
    activityTitle: {
        fontSize: '14px',
        fontWeight: '600',
        color: '#495057'
    },
    activityDate: {
        fontSize: '13px',
        color: '#8E8E93',
        marginTop: '4px'
    },
    testItemSmall: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '8px',
        borderRadius: '8px',
        cursor: 'pointer',
        transition: 'background-color 0.2s',
        border: '1px solid transparent'
    },
    testItemIcon: {
        fontSize: '20px',
        width: '32px',
        height: '32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f1f3f5',
        borderRadius: '8px'
    },
    testDeadlineSmall: {
        fontSize: '12px',
        color: '#fa5252',
        fontWeight: '600'
    },
    chevron: {
        fontSize: '20px',
        color: '#dee2e6'
    },
    emptySmall: {
        padding: '32px',
        textAlign: 'center',
        color: '#8E8E93',
        fontSize: '14px',
        border: '1.5px dashed #F2F2F7',
        borderRadius: '16px'
    },
    // AI Teacher Styles
    aiTeacherView: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        padding: '40px',
        maxWidth: '1000px',
        margin: '0 auto',
        width: '100%',
        height: '100%'
    },
    chatContainer: {
        flex: 1,
        backgroundColor: 'white',
        borderRadius: '24px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        border: '1px solid rgba(0,0,0,0.05)',
        boxShadow: '0 12px 40px rgba(0,0,0,0.06)'
    },
    chatHistory: {
        flex: 1,
        padding: '24px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
    },
    chatBubble: {
        maxWidth: '75%',
        padding: '16px 20px',
        borderRadius: '20px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        transition: 'all 0.3s'
    },
    bubbleRole: {
        fontSize: '11px',
        fontWeight: '700',
        textTransform: 'uppercase',
        opacity: 0.8,
        letterSpacing: '0.5px'
    },
    bubbleText: {
        fontSize: '15px',
        lineHeight: '1.5',
        whiteSpace: 'pre-wrap'
    },
    bubbleTime: {
        fontSize: '10px',
        alignSelf: 'flex-end',
        marginTop: '2px'
    },
    chatInputArea: {
        padding: '20px',
        backgroundColor: 'white',
        borderTop: '1px solid #e9ecef',
        display: 'flex',
        gap: '12px'
    },
    chatInput: {
        flex: 1,
        padding: '12px 20px',
        borderRadius: '30px',
        border: '1px solid #e9ecef',
        backgroundColor: '#f8f9fa',
        fontSize: '15px',
        outline: 'none',
        transition: 'all 0.2s'
    },
    sendBtn: {
        padding: '0 28px',
        backgroundColor: '#5C5CFF',
        color: 'white',
        border: 'none',
        borderRadius: '100px',
        fontWeight: '700',
        cursor: 'pointer',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: '0 4px 12px rgba(92, 92, 255, 0.2)'
    },
    emptyChat: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#adb5bd',
        textAlign: 'center'
    },
    typingIndicator: {
        display: 'flex',
        gap: '4px',
        fontSize: '24px',
        lineHeight: '10px',
        color: '#007bff'
    },
    progressText: {
        fontSize: '12px',
        fontWeight: '600',
        color: '#868e96',
        marginTop: '6px',
        display: 'block'
    },
    courseMeta: {
        fontSize: '13px',
        color: '#adb5bd'
    },

    // Analytics Stats
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
        gap: '24px',
        marginBottom: '40px'
    },
    statCard: {
        backgroundColor: 'white',
        padding: '28px',
        borderRadius: '24px',
        border: '1px solid rgba(0,0,0,0.04)',
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
    },
    statIcon: {
        fontSize: '28px',
        backgroundColor: '#F8F9FE',
        width: '56px',
        height: '56px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '16px',
        color: '#5C5CFF'
    },
    statData: {
        display: 'flex',
        flexDirection: 'column'
    },
    statLabel: {
        fontSize: '13px',
        color: '#868e96',
        fontWeight: '500'
    },
    statValue: {
        fontSize: '20px',
        fontWeight: '700',
        color: '#212529',
        marginTop: '2px'
    },
    chartSection: {
        gridColumn: '1 / -1',
        backgroundColor: 'white',
        borderRadius: '24px',
        border: '1px solid rgba(0,0,0,0.04)',
        padding: '32px',
        marginBottom: '24px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.03)'
    },
    chartHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '24px',
        padding: '0 8px'
    },
    chartTitle: {
        margin: 0,
        fontSize: '18px',
        fontWeight: '700',
        color: '#212529'
    },
    chartSubtitle: {
        margin: '4px 0 0 0',
        fontSize: '13px',
        color: '#868e96'
    },
    chartHighlights: {
        display: 'flex',
        gap: '24px'
    },
    highlightItem: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end'
    },
    highlightLabel: {
        fontSize: '11px',
        fontWeight: '600',
        color: '#adb5bd',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    },
    highlightValue: {
        fontSize: '18px',
        fontWeight: '700',
        color: '#007bff'
    },
    sessionTimer: {
        fontSize: '12px',
        color: '#20c997',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        gap: '4px'
    },

    // Classroom View Styles (Existing)
    emptyState: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '40px',
        textAlign: 'center'
    },
    classroomContainer: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden'
    },
    classroomHeader: {
        padding: '32px 40px',
        backgroundColor: 'white',
        borderBottom: '1px solid rgba(0,0,0,0.05)',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px'
    },
    breadcrumbs: {
        fontSize: '12px',
        color: '#868e96',
        fontWeight: '500'
    },
    splitLayout: {
        flex: 1,
        display: 'flex',
        overflow: 'hidden',
        backgroundColor: '#f1f3f5'
    },
    videoColumn: {
        flex: 2,
        padding: '32px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
    },
    videoPlayerFrame: {
        width: '100%',
        borderRadius: '24px',
        overflow: 'hidden',
        boxShadow: '0 20px 50px rgba(0,0,0,0.12)',
        backgroundColor: '#1D1D1F'
    },
    videoWrapper: {
        position: 'relative',
        paddingBottom: '56.25%', // 16:9
        height: 0,
    },
    videoError: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#6c757d'
    },
    noVideoPlaceholder: {
        padding: '80px',
        textAlign: 'center',
        color: '#495057',
        backgroundColor: '#e9ecef'
    },
    videoMeta: {
        padding: '0 8px'
    },
    videoMetaHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px'
    },
    completeBtn: {
        padding: '12px 24px',
        borderRadius: '100px',
        border: '1px solid',
        fontSize: '14px',
        fontWeight: '700',
        cursor: 'pointer',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
    },
    playlistContainer: {
        marginTop: '24px',
        padding: '16px',
        backgroundColor: 'white',
        borderRadius: '8px'
    },
    playlistGrid: {
        display: 'flex',
        gap: '8px',
        flexWrap: 'wrap',
        marginTop: '8px'
    },
    playlistBtn: {
        padding: '8px 12px',
        borderRadius: '6px',
        border: '1px solid',
        cursor: 'pointer',
        fontSize: '13px',
        fontWeight: '500'
    },
    resourcesColumn: {
        flex: 1,
        width: '380px',
        maxWidth: '450px',
        minWidth: '320px',
        backgroundColor: 'white',
        borderLeft: '1px solid rgba(0,0,0,0.05)',
        display: 'flex',
        flexDirection: 'column'
    },
    resourcesHeader: {
        padding: '20px 24px',
        borderBottom: '1px solid #f1f3f5',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    resourceCount: {
        fontSize: '11px',
        fontWeight: '600',
        color: '#adb5bd',
        backgroundColor: '#f8f9fa',
        padding: '2px 8px',
        borderRadius: '10px'
    },
    resourceList: {
        padding: '24px',
        overflowY: 'auto',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
    },
    resourceCard: {
        display: 'flex',
        alignItems: 'center',
        padding: '16px 20px',
        border: '1px solid rgba(0,0,0,0.04)',
        borderRadius: '16px',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: 'pointer',
        backgroundColor: 'white',
        boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
    },
    fileIcon: {
        fontSize: '24px',
        marginRight: '12px'
    },
    fileInfo: {
        flex: 1,
        overflow: 'hidden'
    },
    fileName: {
        fontSize: '14px',
        fontWeight: '600',
        color: '#343a40',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis'
    },
    fileType: {
        fontSize: '11px',
        color: '#adb5bd',
        marginTop: '2px'
    },
    downloadBtn: {
        fontSize: '12px',
        color: '#007bff',
        backgroundColor: '#e7f5ff',
        padding: '6px 12px',
        borderRadius: '4px',
        textDecoration: 'none',
        fontWeight: '600',
        marginLeft: '12px'
    },
    emptyResources: {
        textAlign: 'center',
        padding: '40px 20px',
        color: '#adb5bd',
        fontSize: '13px',
        fontStyle: 'italic',
        border: '2px dashed #f1f3f5',
        borderRadius: '8px'
    },
    // Ask Teacher Styles
    askTeacherView: {
        flex: 1,
        overflowY: 'auto',
        padding: '40px',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
    },
    doubtContainer: {
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) 350px',
        gap: '32px',
        alignItems: 'start'
    },
    doubtHistory: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
    },
    doubtList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
    },
    emptyDoubts: {
        padding: '48px',
        textAlign: 'center',
        backgroundColor: 'white',
        borderRadius: '12px',
        border: '1px dashed #dee2e6',
        color: '#868e96'
    },
    doubtCard: {
        backgroundColor: 'white',
        borderRadius: '24px',
        padding: '24px',
        border: '1px solid rgba(0,0,0,0.04)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.02)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
    },
    doubtCardHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '12px'
    },
    statusBadge: {
        fontSize: '11px',
        fontWeight: '800',
        textTransform: 'uppercase',
        padding: '6px 12px',
        borderRadius: '100px',
        letterSpacing: '0.5px'
    },
    doubtDate: {
        fontSize: '12px',
        color: '#adb5bd'
    },
    doubtQuestion: {
        fontSize: '15px',
        color: '#495057',
        margin: 0,
        lineHeight: '1.5'
    },
    doubtAttachment: {
        marginTop: '12px',
        fontSize: '13px',
        color: '#007bff',
        padding: '8px 12px',
        backgroundColor: '#e7f5ff',
        borderRadius: '6px',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px'
    },
    attachmentLink: {
        color: 'inherit',
        textDecoration: 'none',
        fontWeight: '500'
    },
    doubtAnswer: {
        marginTop: '20px',
        paddingTop: '16px',
        borderTop: '1px solid #f1f3f5'
    },
    answerHeader: {
        fontSize: '11px',
        fontWeight: '700',
        color: '#20c997',
        textTransform: 'uppercase',
        marginBottom: '8px'
    },
    doubtFormContainer: {
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '32px',
        border: '1px solid rgba(0,0,0,0.05)',
        position: 'sticky',
        top: '40px',
        boxShadow: '0 20px 50px rgba(0,0,0,0.06)',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
    },
    formCardHeader: {
        marginBottom: '4px'
    },
    sectionDesc: {
        fontSize: '14px',
        color: '#8E8E93',
        margin: '8px 0 0 0',
        lineHeight: '1.4'
    },
    doubtForm: {
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
    },
    premiumTextarea: {
        width: '100%',
        minHeight: '160px',
        padding: '24px',
        borderRadius: '20px',
        border: '1.5px solid #F2F2F7',
        fontSize: '15px',
        outline: 'none',
        resize: 'none',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        backgroundColor: '#F9F9FF',
        color: '#1C1C1E',
        lineHeight: '1.6',
        '&:focus': {
            borderColor: '#5C5CFF',
            backgroundColor: 'white',
            boxShadow: '0 0 0 4px rgba(92, 92, 255, 0.1)'
        }
    },
    customUploadArea: {
        display: 'block',
        padding: '28px',
        borderRadius: '20px',
        border: '2px dashed #E5E5EA',
        backgroundColor: '#FAFAFF',
        cursor: 'pointer',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
            borderColor: '#5C5CFF',
            backgroundColor: 'rgba(92, 92, 255, 0.02)'
        }
    },
    uploadContent: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: '12px'
    },
    uploadIconCircle: {
        width: '44px',
        height: '44px',
        borderRadius: '50%',
        backgroundColor: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#5C5CFF',
        boxShadow: '0 4px 12px rgba(0,0,0,0.04)'
    },
    uploadTextWrapper: {
        display: 'flex',
        flexDirection: 'column',
        gap: '4px'
    },
    uploadMainText: {
        fontSize: '15px',
        fontWeight: '700',
        color: '#1C1C1E'
    },
    uploadSubText: {
        fontSize: '13px',
        color: '#8E8E93'
    },
    uploadMeta: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        marginTop: '12px',
        fontSize: '12px',
        color: '#8E8E93',
        paddingLeft: '4px'
    },
    premiumSubmitBtn: {
        padding: '18px',
        backgroundColor: '#5C5CFF',
        color: 'white',
        border: 'none',
        borderRadius: '20px',
        fontWeight: '700',
        cursor: 'pointer',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: '0 12px 24px rgba(92, 92, 255, 0.25)',
        fontSize: '15px'
    },
    btnContent: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px'
    },
    btnLoadingWrapper: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px'
    },
    spinner: {
        width: '18px',
        height: '18px',
        border: '2px solid rgba(255,255,255,0.3)',
        borderTopColor: 'white',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
    },
    removeFileBtn: {
        background: 'none',
        border: 'none',
        color: '#FF3B30',
        fontSize: '12px',
        fontWeight: '600',
        cursor: 'pointer',
        marginTop: '8px',
        width: 'fit-content'
    },
    notificationDot: {
        display: 'inline-block',
        width: '10px',
        height: '10px',
        backgroundColor: '#FF3B30',
        borderRadius: '50%',
        marginLeft: '6px',
        boxShadow: '0 0 0 2px white'
    },

    // Global Alert Styles
    globalAlertsContainer: {
        padding: '24px 40px 0',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
    },
    teacherAlert: {
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        padding: '20px 28px',
        borderRadius: '24px',
        border: '1px solid rgba(0,0,0,0.04)',
        borderLeftWidth: '8px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.04)',
        animation: 'slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
    },
    alertIcon: {
        fontSize: '24px'
    },
    alertContent: {
        flex: 1
    },
    alertTitle: {
        margin: '0 0 4px 0',
        fontSize: '15px',
        fontWeight: '700',
        color: '#212529'
    },
    alertText: {
        margin: 0,
        fontSize: '14px',
        color: '#495057',
        lineHeight: '1.5'
    },
    dismissAlertBtn: {
        padding: '6px 12px',
        backgroundColor: 'rgba(0,0,0,0.05)',
        border: 'none',
        borderRadius: '6px',
        fontSize: '12px',
        fontWeight: '600',
        color: '#495057',
        cursor: 'pointer',
        transition: 'all 0.2s'
    },

    // Student Test Styles
    testsView: {
        flex: 1,
        overflowY: 'auto',
        padding: '40px',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
    },
    testList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
    },
    studentTestCard: {
        backgroundColor: 'white',
        padding: '32px',
        borderRadius: '24px',
        border: '1px solid rgba(0,0,0,0.04)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '32px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.02)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
    },
    testInfo: {
        flex: 1
    },
    testTitle: {
        margin: '0 0 8px 0',
        fontSize: '18px',
        fontWeight: '700'
    },
    testDesc: {
        margin: '0 0 16px 0',
        fontSize: '14px',
        color: '#868e96',
        lineHeight: '1.5'
    },
    testDeadlineContainer: {
        display: 'flex',
        gap: '8px',
        fontSize: '13px'
    },
    deadlineLabel: {
        fontWeight: '600'
    },
    testActions: {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        minWidth: '220px'
    },
    paperLink: {
        display: 'block',
        textAlign: 'center',
        padding: '12px',
        backgroundColor: 'rgba(92, 92, 255, 0.08)',
        color: '#5C5CFF',
        borderRadius: '14px',
        fontSize: '14px',
        fontWeight: '700',
        textDecoration: 'none',
        transition: 'all 0.3s'
    },
    uploadBox: {
        marginTop: '4px'
    },
    uploadLabel: {
        cursor: 'pointer'
    },
    uploadBtn: {
        padding: '14px',
        backgroundColor: '#34C759',
        color: 'white',
        borderRadius: '14px',
        textAlign: 'center',
        fontSize: '14px',
        fontWeight: '700',
        boxShadow: '0 4px 12px rgba(52, 199, 89, 0.2)',
        transition: 'all 0.3s'
    },
    submissionStatus: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '4px',
        padding: '12px',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px'
    },
    lateText: {
        color: '#fa5252',
        fontWeight: '700',
        fontSize: '14px'
    },
    onTimeText: {
        color: '#20c997',
        fontWeight: '700',
        fontSize: '14px'
    },
    subTime: {
        fontSize: '11px',
        color: '#adb5bd'
    },
    scoreResult: {
        marginTop: '10px',
        padding: '8px 12px',
        backgroundColor: '#e7f5ff',
        borderRadius: '6px',
        border: '1px solid #d0ebff',
        width: '100%',
        textAlign: 'center'
    },
    scoreVal: {
        fontSize: '16px',
        fontWeight: '800',
        color: '#228be6'
    },
    scoreFeedback: {
        fontSize: '12px',
        color: '#495057',
        marginTop: '4px',
        fontStyle: 'italic'
    },
    // AI Sidebar Styles
    aiViewWrapper: {
        flex: 1,
        display: 'flex',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: 'white'
    },
    aiSidebar: {
        width: '300px',
        borderRight: '1px solid rgba(0,0,0,0.05)',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#FCFCFF',
        zIndex: 1
    },
    newChatSection: {
        padding: '20px',
        borderBottom: '1px solid #e9ecef'
    },
    newChatBtn: {
        width: '100%',
        padding: '14px',
        backgroundColor: '#5C5CFF',
        color: 'white',
        border: 'none',
        borderRadius: '16px',
        fontWeight: '700',
        cursor: 'pointer',
        fontSize: '15px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        transition: 'all 0.3s',
        boxShadow: '0 4px 12px rgba(92, 92, 255, 0.15)'
    },
    sessionList: {
        flex: 1,
        overflowY: 'auto',
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px'
    },
    sessionItem: {
        padding: '14px 20px',
        borderRadius: '16px',
        cursor: 'pointer',
        fontSize: '14px',
        color: '#8E8E93',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        margin: '2px 0',
        fontWeight: '500'
    },
    activeSession: {
        backgroundColor: 'rgba(92, 92, 255, 0.08)',
        color: '#5C5CFF',
        fontWeight: '700'
    },
    emptySessions: {
        padding: '32px 16px',
        textAlign: 'center',
        color: '#adb5bd',
        fontSize: '13px',
        fontStyle: 'italic'
    }
}

export default StudentDashboard
