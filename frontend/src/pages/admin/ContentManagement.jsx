import React, { useState, useEffect } from 'react'
import {
    BookOpen,
    Folder,
    FileText,
    Plus,
    ChevronRight,
    ChevronDown,
    Video as VideoIcon,
    File as FileIcon,
    PlusCircle,
    Trash2,
    Edit3,
    Youtube
} from 'lucide-react'
import { api } from '../../services/authService'

const AVAILABLE_CLASSES = ['6', '7', '8', '9', '10', '11-A', '11-B', '11-C', '12-A', '12-B', '12-C']

function ContentManagement() {
    const [courses, setCourses] = useState([])
    const [loading, setLoading] = useState(true)
    const [expandedCourses, setExpandedCourses] = useState({})
    const [expandedModules, setExpandedModules] = useState({})

    // Content Creation State
    const [showContentModal, setShowContentModal] = useState(false)
    const [contentModalData, setContentModalData] = useState({
        moduleId: null,
        topicId: null,
        type: 'video', // 'video', 'pdf', 'url'
        title: '',
        url: '',
        file: null
    })
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        fetchCourses()
    }, [])

    const fetchCourses = async () => {
        try {
            setLoading(true)
            const res = await api.get('/content/courses')
            setCourses(res.data.courses || [])
        } catch (err) {
            console.error('Failed to fetch courses:', err)
        } finally {
            setLoading(false)
        }
    }

    const toggleCourse = async (courseId) => {
        if (expandedCourses[courseId]) {
            setExpandedCourses({ ...expandedCourses, [courseId]: false })
            return
        }

        try {
            const res = await api.get(`/content/courses/${courseId}/modules`)
            const courseWithModules = courses.map(c =>
                c.id === courseId ? { ...c, modules: res.data.modules } : c
            )
            setCourses(courseWithModules)
            setExpandedCourses({ ...expandedCourses, [courseId]: true })
        } catch (err) {
            console.error('Failed to fetch modules:', err)
        }
    }

    const toggleModule = (moduleId) => {
        setExpandedModules({
            ...expandedModules,
            [moduleId]: !expandedModules[moduleId]
        })
    }

    const [showCreateModal, setShowCreateModal] = useState(false)
    const [newCourseData, setNewCourseData] = useState({ title: '', target_classes: [] })

    const handleAddCourse = async () => {
        if (!newCourseData.title) return alert('Subject Title is required')
        try {
            const res = await api.post('/content/courses', newCourseData)
            setCourses([...courses, res.data.course])
            setNewCourseData({ title: '', target_classes: [] })
            setShowCreateModal(false)
        } catch (err) {
            alert('Failed to create subject')
        }
    }

    const handleAddModule = async (courseId) => {
        const title = prompt('Enter Module Title (Chapter):')
        if (!title) return
        try {
            await api.post(`/content/courses/${courseId}/modules`, { title })
            // Refresh this course to show the new module
            const res = await api.get(`/content/courses/${courseId}/modules`)
            const updatedCourses = courses.map(c =>
                c.id === courseId ? { ...c, modules: res.data.modules } : c
            )
            setCourses(updatedCourses)
            setExpandedCourses({ ...expandedCourses, [courseId]: true })
        } catch (err) {
            alert('Failed to create module')
        }
    }

    const handleAddTopic = async (courseId, moduleId) => {
        const title = prompt('Enter Lecture Title:')
        if (!title) return
        try {
            await api.post(`/content/modules/${moduleId}/topics`, { title })

            // Surgically update the modules for this course
            const res = await api.get(`/content/courses/${courseId}/modules`)
            const updatedCourses = courses.map(c =>
                c.id === courseId ? { ...c, modules: res.data.modules } : c
            )
            setCourses(updatedCourses)
            setExpandedModules({ ...expandedModules, [moduleId]: true })
        } catch (err) {
            alert('Failed to create lecture')
        }
    }

    const handleAddContent = async (e) => {
        e.preventDefault()
        const { courseId, topicId, type, title, url, file } = contentModalData

        if (!title) return alert('Title is required')

        try {
            setSubmitting(true)
            if (type === 'url') {
                if (!url) return alert('URL is required')
                await api.post(`/content/topics/${topicId}/url`, { title, url, type: 'video' })
            } else {
                if (!file) return alert('File is required')
                const formData = new FormData()
                formData.append('file', file)
                await api.post(`/content/topics/${topicId}/upload`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                })
            }
            alert('Content added successfully!')
            setShowContentModal(false)

            // Surgically update the modules for this course
            const res = await api.get(`/content/courses/${courseId}/modules`)
            const updatedCourses = courses.map(c =>
                c.id === courseId ? { ...c, modules: res.data.modules } : c
            )
            setCourses(updatedCourses)
        } catch (err) {
            console.error('Add Content Error:', err)
            alert('Failed to add content')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div style={styles.titleSection}>
                    <h1 style={styles.title}>Content Management</h1>
                    <p style={styles.subtitle}>Organize courses, modules, and learning resources</p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    style={styles.addBtn}
                >
                    <Plus size={20} />
                    <span>Create Course</span>
                </button>
            </div>

            {showCreateModal && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modalContent}>
                        <h3>Create New Subject / Course</h3>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Subject Title</label>
                            <input
                                type="text"
                                style={styles.input}
                                value={newCourseData.title}
                                onChange={e => setNewCourseData({ ...newCourseData, title: e.target.value })}
                                placeholder="e.g. Mathematics"
                            />
                        </div>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Target Classes</label>
                            <div style={styles.classSelectionRow}>
                                {AVAILABLE_CLASSES.map(cls => (
                                    <label key={cls} style={styles.checkboxLabel}>
                                        <input
                                            type="checkbox"
                                            checked={newCourseData.target_classes.includes(cls)}
                                            onChange={(e) => {
                                                const newClasses = e.target.checked
                                                    ? [...newCourseData.target_classes, cls]
                                                    : newCourseData.target_classes.filter(c => c !== cls)
                                                setNewCourseData({ ...newCourseData, target_classes: newClasses })
                                            }}
                                        />
                                        <span>{cls}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                        <div style={styles.modalActions}>
                            <button onClick={() => setShowCreateModal(false)} style={styles.cancelBtn}>Cancel</button>
                            <button onClick={handleAddCourse} style={styles.confirmBtn}>Create Subject</button>
                        </div>
                    </div>
                </div>
            )}

            <div style={styles.courseList}>
                {loading && courses.length === 0 ? (
                    <div style={styles.loading}>Loading Content Architecture...</div>
                ) : courses.length > 0 ? (
                    courses.map(course => (
                        <div key={course.id} style={styles.courseCard}>
                            <div
                                style={styles.courseHeader}
                                onClick={() => toggleCourse(course.id)}
                            >
                                <div style={styles.courseTitleSection}>
                                    <div style={styles.courseIcon}><BookOpen size={20} /></div>
                                    <div>
                                        <h3 style={styles.courseTitle}>{course.title}</h3>
                                        <div style={styles.targetBadges}>
                                            {course.target_classes?.map(cls => (
                                                <span key={cls} style={styles.classBadgeSmall}>{cls}</span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div style={styles.headerActions}>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleAddModule(course.id) }}
                                        style={styles.actionIconBtn}
                                        title="Add Module"
                                    >
                                        <PlusCircle size={18} />
                                    </button>
                                    <div style={styles.chevron}>
                                        {expandedCourses[course.id] ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                                    </div>
                                </div>
                            </div>

                            {expandedCourses[course.id] && (
                                <div style={styles.moduleSection}>
                                    {course.modules && course.modules.length > 0 ? (
                                        course.modules.map(module => (
                                            <div key={module.id} style={styles.moduleItem}>
                                                <div
                                                    style={styles.moduleHeader}
                                                    onClick={() => toggleModule(module.id)}
                                                >
                                                    <div style={styles.moduleTitleSection}>
                                                        <Folder size={16} color="#6c757d" />
                                                        <span style={styles.moduleTitle}>{module.title}</span>
                                                    </div>
                                                    <div style={styles.chevronSmall}>
                                                        {expandedModules[module.id] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                                    </div>
                                                </div>

                                                {expandedModules[module.id] && (
                                                    <div style={styles.topicSection}>
                                                        {module.topics && module.topics.length > 0 ? (
                                                            module.topics.map(topic => (
                                                                <div key={topic.id} style={styles.topicItem}>
                                                                    <div style={styles.topicHeader}>
                                                                        <div style={styles.topicTitleSection}>
                                                                            <FileText size={14} color="#adb5bd" />
                                                                            <span style={styles.topicTitleText}>{topic.title}</span>
                                                                        </div>
                                                                        <div style={styles.topicActions}>
                                                                            <button
                                                                                style={styles.contentAddBtn}
                                                                                onClick={() => {
                                                                                    setContentModalData({ ...contentModalData, courseId: course.id, topicId: topic.id, type: 'url' })
                                                                                    setShowContentModal(true)
                                                                                }}
                                                                            >
                                                                                <Plus size={12} /> Add Content
                                                                            </button>
                                                                        </div>
                                                                    </div>

                                                                    <div style={styles.contentList}>
                                                                        {topic.content && topic.content.map(item => (
                                                                            <div key={item.id} style={styles.contentItem}>
                                                                                {item.content_type === 'video' ? <VideoIcon size={12} /> : <FileIcon size={12} />}
                                                                                <span>{item.title}</span>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            ))
                                                        ) : (
                                                            <div style={styles.emptyTopic}>
                                                                <p>Add lectures or resources to this chapter.</p>
                                                                <button
                                                                    onClick={() => handleAddTopic(course.id, module.id)}
                                                                    style={styles.addBtnSmall}
                                                                >
                                                                    Add First Lecture
                                                                </button>
                                                            </div>
                                                        )}

                                                        {module.topics && module.topics.length > 0 && (
                                                            <button
                                                                onClick={() => handleAddTopic(course.id, module.id)}
                                                                style={styles.addTopicBtn}
                                                            >
                                                                <Plus size={14} /> Add Lecture
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    ) : (
                                        <div style={styles.emptyModules}>No modules created yet.</div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))
                ) : (
                    <div style={styles.emptyState}>
                        <div style={styles.emptyIcon}>📂</div>
                        <h3>No Courses Found</h3>
                        <p>Start by creating your first course.</p>
                        <button onClick={handleAddCourse} style={styles.addBtnSmall}>Get Started</button>
                    </div>
                )}
            </div>
            {showContentModal && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modalContent}>
                        <h3>Add Resource to Lecture</h3>

                        <div style={styles.tabHeader}>
                            <button
                                onClick={() => setContentModalData({ ...contentModalData, type: 'url' })}
                                style={{ ...styles.tabBtn, ...(contentModalData.type === 'url' ? styles.activeTab : {}) }}
                            >URL Link</button>
                            <button
                                onClick={() => setContentModalData({ ...contentModalData, type: 'video' })}
                                style={{ ...styles.tabBtn, ...(contentModalData.type === 'video' ? styles.activeTab : {}) }}
                            >Upload Video</button>
                            <button
                                onClick={() => setContentModalData({ ...contentModalData, type: 'pdf' })}
                                style={{ ...styles.tabBtn, ...(contentModalData.type === 'pdf' ? styles.activeTab : {}) }}
                            >Upload PDF</button>
                        </div>

                        <form onSubmit={handleAddContent} style={styles.form}>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Resource Title</label>
                                <input
                                    type="text"
                                    style={styles.input}
                                    value={contentModalData.title}
                                    onChange={e => setContentModalData({ ...contentModalData, title: e.target.value })}
                                    placeholder="e.g. Introduction Video"
                                    required
                                />
                            </div>

                            {contentModalData.type === 'url' ? (
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>YouTube / External URL</label>
                                    <input
                                        type="url"
                                        style={styles.input}
                                        value={contentModalData.url}
                                        onChange={e => setContentModalData({ ...contentModalData, url: e.target.value })}
                                        placeholder="https://youtube.com/..."
                                        required
                                    />
                                </div>
                            ) : (
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>Choose {contentModalData.type.toUpperCase()} File</label>
                                    <input
                                        type="file"
                                        accept={contentModalData.type === 'video' ? 'video/*' : 'application/pdf'}
                                        style={styles.input}
                                        onChange={e => setContentModalData({ ...contentModalData, file: e.target.files[0] })}
                                        required
                                    />
                                </div>
                            )}

                            <div style={styles.modalActions}>
                                <button type="button" onClick={() => setShowContentModal(false)} style={styles.cancelBtn}>Cancel</button>
                                <button type="submit" disabled={submitting} style={styles.confirmBtn}>
                                    {submitting ? 'Adding...' : 'Add Resource'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

const styles = {
    container: {
        display: 'flex',
        flexDirection: 'column',
        gap: '32px'
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    titleSection: {},
    title: {
        fontSize: '28px',
        fontWeight: '800',
        color: '#212529',
        margin: '0 0 4px 0',
        letterSpacing: '-0.5px'
    },
    subtitle: {
        fontSize: '15px',
        color: '#adb5bd',
        margin: 0
    },
    addBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 20px',
        backgroundColor: '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '14px',
        fontSize: '15px',
        fontWeight: '700',
        cursor: 'pointer',
        boxShadow: '0 4px 12px rgba(0,123,255,0.2)',
    },
    courseList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
    },
    courseCard: {
        backgroundColor: 'white',
        borderRadius: '20px',
        border: '1px solid #e9ecef',
        overflow: 'hidden',
        boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
    },
    courseHeader: {
        padding: '20px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        cursor: 'pointer',
        '&:hover': {
            backgroundColor: '#f8f9fa'
        }
    },
    courseTitleSection: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px'
    },
    courseIcon: {
        width: '40px',
        height: '40px',
        borderRadius: '12px',
        backgroundColor: '#f0f4ff',
        color: '#007bff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
    },
    courseTitle: {
        fontSize: '18px',
        fontWeight: '700',
        margin: 0,
        color: '#212529'
    },
    headerActions: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px'
    },
    actionIconBtn: {
        background: 'none',
        border: 'none',
        color: '#adb5bd',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        transition: 'color 0.2s',
        '&:hover': {
            color: '#007bff'
        }
    },
    chevron: {
        color: '#adb5bd'
    },
    moduleSection: {
        backgroundColor: '#fcfcfd',
        padding: '8px 24px 24px 24px',
        borderTop: '1px solid #f8f9fa',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
    },
    moduleItem: {
        backgroundColor: 'white',
        border: '1px solid #e9ecef',
        borderRadius: '12px'
    },
    moduleHeader: {
        padding: '12px 16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        cursor: 'pointer'
    },
    moduleTitleSection: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    moduleTitle: {
        fontSize: '15px',
        fontWeight: '600',
        color: '#495057'
    },
    chevronSmall: {
        color: '#adb5bd'
    },
    topicSection: {
        padding: '16px',
        borderTop: '1px solid #f8f9fa'
    },
    emptyTopic: {
        textAlign: 'center',
        padding: '24px',
        color: '#adb5bd'
    },
    topicButtons: {
        display: 'flex',
        justifyContent: 'center',
        gap: '12px',
        marginTop: '16px'
    },
    topicBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 16px',
        borderRadius: '10px',
        border: '1px solid #e9ecef',
        backgroundColor: 'white',
        fontSize: '13px',
        fontWeight: '600',
        color: '#495057',
        cursor: 'pointer'
    },
    emptyModules: {
        padding: '20px',
        textAlign: 'center',
        color: '#adb5bd',
        fontSize: '14px'
    },
    emptyState: {
        padding: '60px',
        backgroundColor: 'white',
        borderRadius: '24px',
        border: '1px dashed #ced4da',
        textAlign: 'center'
    },
    emptyIcon: {
        fontSize: '48px',
        marginBottom: '16px'
    },
    loading: {
        padding: '60px',
        textAlign: 'center',
        color: '#adb5bd',
        fontSize: '16px',
        fontWeight: '600'
    },
    modalOverlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000
    },
    modalContent: {
        backgroundColor: 'white',
        padding: '32px',
        borderRadius: '24px',
        width: '100%',
        maxWidth: '500px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
    },
    modalActions: {
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '12px',
        marginTop: '8px'
    },
    cancelBtn: {
        padding: '10px 20px',
        borderRadius: '12px',
        border: '1px solid #dee2e6',
        backgroundColor: 'white',
        cursor: 'pointer',
        fontWeight: '600'
    },
    confirmBtn: {
        padding: '10px 20px',
        borderRadius: '12px',
        border: 'none',
        backgroundColor: '#007bff',
        color: 'white',
        cursor: 'pointer',
        fontWeight: '600'
    },
    inputGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
    },
    label: {
        fontSize: '14px',
        fontWeight: '700',
        color: '#495057'
    },
    input: {
        padding: '12px 16px',
        borderRadius: '12px',
        border: '1px solid #dee2e6',
        fontSize: '15px',
        outline: 'none'
    },
    classSelectionRow: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '10px',
        marginTop: '4px'
    },
    checkboxLabel: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '13px',
        cursor: 'pointer',
        padding: '6px 10px',
        borderRadius: '8px',
        backgroundColor: '#f8f9fa',
        border: '1px solid #e9ecef'
    },
    targetBadges: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '4px',
        marginTop: '6px'
    },
    classBadgeSmall: {
        fontSize: '9px',
        fontWeight: '800',
        padding: '2px 6px',
        backgroundColor: '#e7f5ff',
        color: '#007bff',
        borderRadius: '4px',
        textTransform: 'uppercase'
    },
    addTopicBtn: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        width: '100%',
        padding: '12px',
        marginTop: '16px',
        backgroundColor: 'white',
        border: '1px dashed #dee2e6',
        borderRadius: '12px',
        color: '#6c757d',
        fontWeight: '600',
        cursor: 'pointer',
        fontSize: '14px',
        '&:hover': {
            backgroundColor: '#f8f9fa',
            borderColor: '#adb5bd'
        }
    },
    topicItem: {
        backgroundColor: 'white',
        border: '1px solid #e9ecef',
        borderRadius: '12px',
        marginBottom: '12px',
        overflow: 'hidden'
    },
    topicHeader: {
        padding: '12px 16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#fcfcfd',
        borderBottom: '1px solid #f8f9fa'
    },
    topicTitleSection: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    topicTitleText: {
        fontSize: '14px',
        fontWeight: '700',
        color: '#212529'
    },
    topicActions: {},
    contentAddBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '6px 10px',
        borderRadius: '8px',
        border: '1px solid #dee2e6',
        backgroundColor: 'white',
        fontSize: '11px',
        fontWeight: '700',
        color: '#495057',
        cursor: 'pointer'
    },
    contentList: {
        padding: '8px 16px'
    },
    contentItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '8px 0',
        fontSize: '13px',
        color: '#6c757d',
        borderBottom: '1px solid #f8f9fa',
        '&:last-child': { borderBottom: 'none' }
    },
    tabHeader: {
        display: 'flex',
        gap: '8px',
        marginBottom: '12px'
    },
    tabBtn: {
        flex: 1,
        padding: '8px',
        borderRadius: '8px',
        border: '1px solid #dee2e6',
        backgroundColor: 'white',
        fontSize: '12px',
        fontWeight: '600',
        cursor: 'pointer'
    },
    activeTab: {
        backgroundColor: '#007bff',
        color: 'white',
        borderColor: '#007bff'
    }
}

export default ContentManagement
