import React, { useState, useEffect } from 'react'
import {
    ClipboardList,
    Plus,
    Trash2,
    FileText,
    Users,
    GraduationCap,
    Clock,
    Upload,
    ChevronRight,
    Search
} from 'lucide-react'
import { api } from '../../services/authService'

const AVAILABLE_CLASSES = ['6', '7', '8', '9', '10', '11-A', '11-B', '11-C', '12-A', '12-B', '12-C']

function TestManagement() {
    const [tests, setTests] = useState([])
    const [loading, setLoading] = useState(true)
    const [showCreateForm, setShowCreateForm] = useState(false)
    const [selectedTest, setSelectedTest] = useState(null)
    const [submissions, setSubmissions] = useState([])
    const [loadingSubmissions, setLoadingSubmissions] = useState(false)

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        hours: 0,
        minutes: 60,
        target_classes: []
    })
    const [testFile, setTestFile] = useState(null)
    const [creating, setCreating] = useState(false)

    // Grading State
    const [gradingData, setGradingData] = useState({ score: '', feedback: '' })
    const [gradingSubId, setGradingSubId] = useState(null)

    useEffect(() => {
        fetchTests()
    }, [])

    const fetchTests = async () => {
        try {
            setLoading(true)
            const res = await api.get('/tests/admin/list')
            setTests(res.data.tests || [])
        } catch (err) {
            console.error('Failed to fetch tests:', err)
        } finally {
            setLoading(false)
        }
    }

    const fetchSubmissions = async (testId) => {
        try {
            setLoadingSubmissions(true)
            const res = await api.get(`/tests/admin/submissions/${testId}`)
            setSubmissions(res.data.submissions || [])
            setSelectedTest(tests.find(t => t.id === testId))
        } catch (err) {
            console.error('Failed to fetch submissions:', err)
        } finally {
            setLoadingSubmissions(false)
        }
    }

    const handleCreateTest = async (e) => {
        e.preventDefault()
        if (!testFile) return alert('Please upload a test paper PDF')

        const data = new FormData()
        data.append('title', formData.title)
        data.append('description', formData.description)
        data.append('hours', formData.hours)
        data.append('minutes', formData.minutes)
        data.append('target_classes', JSON.stringify(formData.target_classes))
        data.append('file', testFile)

        try {
            setCreating(true)
            await api.post('/tests/admin/create', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            alert('Test created successfully!')
            setShowCreateForm(false)
            setFormData({ title: '', description: '', hours: 0, minutes: 60, target_classes: [] })
            setTestFile(null)
            fetchTests()
        } catch (err) {
            console.error('Failed to create test:', err)
            alert('Error creating test')
        } finally {
            setCreating(false)
        }
    }

    const handleGradeSubmit = async (e) => {
        e.preventDefault()
        try {
            await api.post(`/tests/admin/grade/${gradingSubId}`, gradingData)
            alert('Graded successfully!')
            setGradingSubId(null)
            setGradingData({ score: '', feedback: '' })
            fetchSubmissions(selectedTest.id)
        } catch (err) {
            alert('Failed to grade')
        }
    }

    const handleDeleteTest = async (id) => {
        if (!window.confirm('Are you sure? This will delete all submissions for this test.')) return
        try {
            await api.delete(`/tests/admin/${id}`)
            setTests(tests.filter(t => t.id !== id))
            if (selectedTest?.id === id) setSelectedTest(null)
        } catch (err) {
            alert('Failed to delete')
        }
    }

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div style={styles.titleSection}>
                    <h1 style={styles.title}>Test Management</h1>
                    <p style={styles.subtitle}>Plan assessments and evaluate student performance</p>
                </div>
                <button
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    style={styles.addBtn}
                >
                    <Plus size={20} />
                    <span>{showCreateForm ? 'Cancel' : 'New Test'}</span>
                </button>
            </div>

            <div style={styles.contentGrid}>
                {/* Left: Test List or Create Form */}
                <div style={styles.mainArea}>
                    {showCreateForm ? (
                        <div style={styles.formCard}>
                            <h3 style={styles.formTitle}>Create New Assessment</h3>
                            <form onSubmit={handleCreateTest} style={styles.form}>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>Test Title</label>
                                    <input
                                        type="text"
                                        placeholder="e.g., Mathematics Midterm"
                                        style={styles.input}
                                        value={formData.title}
                                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                                        required
                                    />
                                </div>
                                <div style={styles.durationRow}>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>Hours</label>
                                        <input
                                            type="number"
                                            min="0"
                                            style={styles.input}
                                            value={formData.hours}
                                            onChange={e => setFormData({ ...formData, hours: e.target.value })}
                                        />
                                    </div>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>Minutes</label>
                                        <input
                                            type="number"
                                            min="0"
                                            max="59"
                                            style={styles.input}
                                            value={formData.minutes}
                                            onChange={e => setFormData({ ...formData, minutes: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>Instructions (Optional)</label>
                                    <textarea
                                        placeholder="Enter instructions for students..."
                                        style={styles.textarea}
                                        value={formData.description}
                                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    />
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>Target Classes</label>
                                    <div style={styles.classSelectionRow}>
                                        {AVAILABLE_CLASSES.map(cls => (
                                            <label key={cls} style={styles.checkboxLabel}>
                                                <input
                                                    type="checkbox"
                                                    checked={formData.target_classes.includes(cls)}
                                                    onChange={(e) => {
                                                        const newClasses = e.target.checked
                                                            ? [...formData.target_classes, cls]
                                                            : formData.target_classes.filter(c => c !== cls)
                                                        setFormData({ ...formData, target_classes: newClasses })
                                                    }}
                                                />
                                                <span>{cls}</span>
                                            </label>
                                        ))}
                                    </div>
                                    <div style={{ marginTop: '8px' }}>
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, target_classes: AVAILABLE_CLASSES })}
                                            style={styles.smallActionBtn}
                                        >Select All</button>
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, target_classes: [] })}
                                            style={{ ...styles.smallActionBtn, marginLeft: '8px' }}
                                        >Clear All</button>
                                    </div>
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>Test Paper (PDF)</label>
                                    <div style={styles.fileUpload}>
                                        <Upload size={20} color="#adb5bd" />
                                        <input
                                            type="file"
                                            accept=".pdf"
                                            onChange={e => setTestFile(e.target.files[0])}
                                            style={styles.fileInput}
                                        />
                                        <span>{testFile ? testFile.name : 'Choose PDF file...'}</span>
                                    </div>
                                </div>
                                <button type="submit" disabled={creating} style={styles.submitBtn}>
                                    {creating ? 'Creating...' : 'Launch Test'}
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div style={styles.listArea}>
                            {loading ? (
                                <div style={styles.loading}>Loading assessments...</div>
                            ) : tests.length > 0 ? (
                                tests.map(test => (
                                    <div
                                        key={test.id}
                                        style={{
                                            ...styles.testCard,
                                            ...(selectedTest?.id === test.id ? styles.activeTestCard : {})
                                        }}
                                        onClick={() => fetchSubmissions(test.id)}
                                    >
                                        <div style={styles.testInfo}>
                                            <div style={styles.testIcon}><ClipboardList size={20} /></div>
                                            <div>
                                                <h4 style={styles.testTitle}>{test.title}</h4>
                                                <div style={styles.targetBadges}>
                                                    {test.target_classes?.map(cls => (
                                                        <span key={cls} style={styles.classBadgeSmall}>{cls}</span>
                                                    ))}
                                                </div>
                                                <div style={styles.testMeta}>
                                                    <Clock size={12} />
                                                    <span>{test.duration_minutes} mins</span>
                                                    <FileText size={12} style={{ marginLeft: '8px' }} />
                                                    <span>Created {new Date(test.created_at).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div style={styles.testActions}>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleDeleteTest(test.id) }}
                                                style={styles.deleteBtn}
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                            <ChevronRight size={20} color="#adb5bd" />
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div style={styles.emptyState}>No tests created. Click "New Test" to start.</div>
                            )}
                        </div>
                    )}
                </div>

                {/* Right: Submissions Area */}
                <div style={styles.sideArea}>
                    {selectedTest ? (
                        <div style={styles.submissionsCard}>
                            <div style={styles.sideHeader}>
                                <h3 style={styles.sideTitle}>{selectedTest.title}</h3>
                                <div style={styles.subCount}>{submissions.length} Submissions</div>
                            </div>

                            <div style={styles.subList}>
                                {loadingSubmissions ? (
                                    <div style={styles.loadingSmall}>Loading...</div>
                                ) : submissions.length > 0 ? (
                                    submissions.map(sub => (
                                        <div key={sub.id} style={styles.subItem}>
                                            <div style={styles.subUser}>
                                                <div style={styles.avatarSmall}>{sub.student?.full_name?.charAt(0)}</div>
                                                <div style={styles.subUserDetails}>
                                                    <div style={styles.subName}>{sub.student?.full_name}</div>
                                                    <div style={styles.subTime}>
                                                        {new Date(sub.submitted_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                                        {sub.is_late && <span style={styles.lateBadge}>LATE</span>}
                                                    </div>
                                                </div>
                                            </div>

                                            <div style={styles.subActions}>
                                                <a href={sub.submission_url} target="_blank" rel="noreferrer" style={styles.viewLink}>
                                                    View Ink
                                                </a>
                                                <button
                                                    onClick={() => {
                                                        setGradingSubId(sub.id)
                                                        setGradingData({ score: sub.score || '', feedback: sub.admin_feedback || '' })
                                                    }}
                                                    style={styles.gradeBtn}
                                                >
                                                    {sub.score !== null ? `${sub.score}/100` : 'Grade'}
                                                </button>
                                            </div>

                                            {gradingSubId === sub.id && (
                                                <form onSubmit={handleGradeSubmit} style={styles.gradeForm}>
                                                    <input
                                                        type="number"
                                                        placeholder="Score (0-100)"
                                                        style={styles.gradeInput}
                                                        value={gradingData.score}
                                                        onChange={e => setGradingData({ ...gradingData, score: e.target.value })}
                                                        required
                                                    />
                                                    <textarea
                                                        placeholder="Feedback..."
                                                        style={styles.gradeTextarea}
                                                        value={gradingData.feedback}
                                                        onChange={e => setGradingData({ ...gradingData, feedback: e.target.value })}
                                                    />
                                                    <div style={styles.gradeActions}>
                                                        <button type="button" onClick={() => setGradingSubId(null)} style={styles.cancelLink}>Cancel</button>
                                                        <button type="submit" style={styles.saveBtn}>Save</button>
                                                    </div>
                                                </form>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div style={styles.emptySub}>No student has submitted yet.</div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div style={styles.sidePlaceholder}>
                            <GraduationCap size={48} color="#e9ecef" />
                            <p>Select a test to view and grade student submissions.</p>
                        </div>
                    )}
                </div>
            </div>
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
        cursor: 'pointer'
    },
    contentGrid: {
        display: 'grid',
        gridTemplateColumns: '1.5fr 1fr',
        gap: '32px',
        alignItems: 'start'
    },
    mainArea: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
    },
    formCard: {
        backgroundColor: 'white',
        padding: '32px',
        borderRadius: '24px',
        border: '1px solid #e9ecef'
    },
    formTitle: {
        fontSize: '20px',
        fontWeight: '800',
        margin: '0 0 24px 0',
        color: '#212529'
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
    },
    inputGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
    },
    label: {
        fontSize: '14px',
        fontWeight: '600',
        color: '#495057'
    },
    input: {
        padding: '12px 16px',
        borderRadius: '12px',
        border: '1px solid #dee2e6',
        fontSize: '15px',
        outline: 'none'
    },
    durationRow: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '16px'
    },
    textarea: {
        padding: '12px 16px',
        borderRadius: '12px',
        border: '1px solid #dee2e6',
        fontSize: '15px',
        outline: 'none',
        minHeight: '100px',
        resize: 'vertical',
        fontFamily: 'inherit'
    },
    fileUpload: {
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 16px',
        border: '2px dashed #dee2e6',
        borderRadius: '12px',
        cursor: 'pointer',
        fontSize: '14px',
        color: '#adb5bd',
        overflow: 'hidden'
    },
    fileInput: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        opacity: 0,
        cursor: 'pointer'
    },
    submitBtn: {
        padding: '14px',
        backgroundColor: '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '12px',
        fontSize: '16px',
        fontWeight: '700',
        cursor: 'pointer',
        marginTop: '8px'
    },
    listArea: {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
    },
    testCard: {
        backgroundColor: 'white',
        padding: '20px 24px',
        borderRadius: '20px',
        border: '1px solid #e9ecef',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        cursor: 'pointer',
        transition: 'all 0.2s'
    },
    activeTestCard: {
        borderColor: '#007bff',
        backgroundColor: '#f8fbff'
    },
    testInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px'
    },
    testIcon: {
        width: '44px',
        height: '44px',
        borderRadius: '12px',
        backgroundColor: '#f8f9fa',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#007bff'
    },
    testTitle: {
        fontSize: '16px',
        fontWeight: '700',
        margin: '0 0 4px 0'
    },
    testMeta: {
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        fontSize: '12px',
        color: '#adb5bd'
    },
    testActions: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    deleteBtn: {
        padding: '8px',
        color: '#adb5bd',
        backgroundColor: 'transparent',
        border: 'none',
        cursor: 'pointer',
        '&:hover': { color: '#fa5252' }
    },
    sideArea: {
        minHeight: '100%'
    },
    submissionsCard: {
        backgroundColor: 'white',
        borderRadius: '24px',
        border: '1px solid #e9ecef',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
    },
    sideHeader: {
        padding: '24px',
        borderBottom: '1px solid #f8f9fa'
    },
    sideTitle: {
        fontSize: '18px',
        fontWeight: '800',
        margin: '0 0 4px 0'
    },
    subCount: {
        fontSize: '13px',
        color: '#adb5bd',
        fontWeight: '600'
    },
    subList: {
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
    },
    subItem: {
        padding: '16px',
        borderRadius: '16px',
        backgroundColor: '#f8f9fa',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
    },
    subUser: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    avatarSmall: {
        width: '36px',
        height: '36px',
        borderRadius: '10px',
        backgroundColor: '#e7f5ff',
        color: '#007bff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: '700'
    },
    subUserDetails: {
        flex: 1
    },
    subName: {
        fontSize: '14px',
        fontWeight: '700'
    },
    subTime: {
        fontSize: '11px',
        color: '#adb5bd',
        display: 'flex',
        alignItems: 'center',
        gap: '6px'
    },
    lateBadge: {
        backgroundColor: '#fff5f5',
        color: '#fa5252',
        padding: '2px 6px',
        borderRadius: '4px',
        fontWeight: '800',
        fontSize: '9px'
    },
    subActions: {
        display: 'flex',
        gap: '12px'
    },
    viewLink: {
        fontSize: '13px',
        color: '#007bff',
        textDecoration: 'none',
        fontWeight: '700'
    },
    gradeBtn: {
        fontSize: '13px',
        color: '#495057',
        background: 'none',
        border: 'none',
        padding: 0,
        fontWeight: '700',
        cursor: 'pointer',
        '&:hover': { textDecoration: 'underline' }
    },
    gradeForm: {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        padding: '16px',
        backgroundColor: 'white',
        borderRadius: '12px',
        border: '1px solid #e9ecef'
    },
    gradeInput: {
        padding: '10px 12px',
        borderRadius: '8px',
        border: '1px solid #dee2e6',
        fontSize: '14px'
    },
    gradeTextarea: {
        padding: '10px 12px',
        borderRadius: '8px',
        border: '1px solid #dee2e6',
        fontSize: '14px',
        minHeight: '60px',
        resize: 'vertical',
        fontFamily: 'inherit'
    },
    gradeActions: {
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: '12px'
    },
    cancelLink: {
        fontSize: '13px',
        color: '#adb5bd',
        background: 'none',
        border: 'none',
        cursor: 'pointer'
    },
    saveBtn: {
        padding: '8px 16px',
        backgroundColor: '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '13px',
        fontWeight: '700',
        cursor: 'pointer'
    },
    sidePlaceholder: {
        height: '400px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px',
        textAlign: 'center',
        color: '#adb5bd'
    },
    classSelectionRow: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        marginTop: '8px'
    },
    checkboxLabel: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '13px',
        cursor: 'pointer',
        padding: '4px 8px',
        borderRadius: '6px',
        backgroundColor: '#f8f9fa',
        border: '1px solid #e9ecef'
    },
    smallActionBtn: {
        fontSize: '11px',
        padding: '4px 8px',
        borderRadius: '6px',
        border: '1px solid #dee2e6',
        backgroundColor: 'white',
        cursor: 'pointer',
        fontWeight: '700',
        color: '#6c757d'
    },
    targetBadges: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '4px',
        marginBottom: '8px'
    },
    classBadgeSmall: {
        fontSize: '9px',
        fontWeight: '800',
        padding: '2px 6px',
        backgroundColor: '#e7f5ff',
        color: '#007bff',
        borderRadius: '4px',
        textTransform: 'uppercase'
    }
}

export default TestManagement
