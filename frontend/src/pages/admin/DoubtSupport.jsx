import React, { useState, useEffect } from 'react'
import {
    MessageCircle,
    Send,
    CheckCircle2,
    Clock,
    User,
    Paperclip,
    ExternalLink,
    Filter
} from 'lucide-react'
import { api } from '../../services/authService'

function DoubtSupport() {
    const [doubts, setDoubts] = useState([])
    const [loading, setLoading] = useState(true)
    const [statusFilter, setStatusFilter] = useState('pending')
    const [selectedDoubt, setSelectedDoubt] = useState(null)
    const [answer, setAnswer] = useState('')
    const [answering, setAnswering] = useState(false)
    const [attachment, setAttachment] = useState(null)
    const [isUploading, setIsUploading] = useState(false)

    useEffect(() => {
        fetchDoubts()
    }, [statusFilter])

    const fetchDoubts = async () => {
        try {
            setLoading(true)
            const res = await api.get(`/doubts/admin/list?status=${statusFilter}`)
            setDoubts(res.data.doubts || [])
        } catch (err) {
            console.error('Failed to fetch doubts:', err)
        } finally {
            setLoading(false)
        }
    }

    const handleFileUpload = async (e) => {
        const file = e.target.files[0]
        if (!file) return

        try {
            setIsUploading(true)
            const formData = new FormData()
            formData.append('file', file)

            const res = await api.post('/doubts/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })

            setAttachment(res.data)
        } catch (err) {
            console.error('Failed to upload file:', err)
            alert('Failed to upload file')
        } finally {
            setIsUploading(false)
        }
    }

    const handleAnswerSubmit = async (e) => {
        e.preventDefault()
        if (!answer.trim() || !selectedDoubt) return

        try {
            setAnswering(true)
            await api.post(`/doubts/admin/${selectedDoubt.id}/answer`, {
                answer,
                admin_attachment_url: attachment?.url,
                admin_attachment_name: attachment?.name,
                admin_attachment_type: attachment?.type
            })
            alert('Answer sent successfully!')
            setAnswer('')
            setAttachment(null)
            setSelectedDoubt(null)
            fetchDoubts()
        } catch (err) {
            console.error('Failed to send answer:', err)
            alert('Failed to send answer')
        } finally {
            setAnswering(false)
        }
    }

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div style={styles.titleSection}>
                    <h1 style={styles.title}>Doubt Support</h1>
                    <p style={styles.subtitle}>Answer student queries and help them progress</p>
                </div>

                <div style={styles.filterGroup}>
                    <button
                        onClick={() => setStatusFilter('pending')}
                        style={{
                            ...styles.filterBtn,
                            ...(statusFilter === 'pending' ? styles.activeFilter : {})
                        }}
                    >
                        Pending
                    </button>
                    <button
                        onClick={() => setStatusFilter('answered')}
                        style={{
                            ...styles.filterBtn,
                            ...(statusFilter === 'answered' ? styles.activeFilter : {})
                        }}
                    >
                        Resolved
                    </button>
                </div>
            </div>

            <div style={styles.contentGrid}>
                {/* List Area */}
                <div style={styles.listArea}>
                    {loading ? (
                        <div style={styles.loading}>Loading enquiries...</div>
                    ) : doubts.length > 0 ? (
                        doubts.map(doubt => (
                            <div
                                key={doubt.id}
                                style={{
                                    ...styles.doubtCard,
                                    ...(selectedDoubt?.id === doubt.id ? styles.selectedCard : {})
                                }}
                                onClick={() => setSelectedDoubt(doubt)}
                            >
                                <div style={styles.cardTop}>
                                    <div style={styles.studentInfo}>
                                        <div style={styles.avatar}>
                                            {doubt.student?.full_name?.charAt(0) || 'S'}
                                        </div>
                                        <div>
                                            <div style={styles.studentName}>{doubt.student?.full_name}</div>
                                            <div style={styles.classBadgeSmall}>{doubt.student?.class_name || 'No Class'}</div>
                                        </div>
                                    </div>
                                    {doubt.status === 'answered' ? (
                                        <CheckCircle2 size={16} color="#40c057" />
                                    ) : (
                                        <Clock size={16} color="#fab005" />
                                    )}
                                </div>
                                <p style={styles.questionPreview}>{doubt.question}</p>
                                <div style={styles.cardFooter}>
                                    <span style={styles.timeStamp}>
                                        {new Date(doubt.created_at).toLocaleDateString()}
                                    </span>
                                    {doubt.attachment_url && <Paperclip size={14} color="#adb5bd" />}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div style={styles.emptyList}>No {statusFilter} doubts.</div>
                    )}
                </div>

                {/* Response Area */}
                <div style={styles.responseArea}>
                    {selectedDoubt ? (
                        <div style={styles.responseCard}>
                            <div style={styles.chatHeader}>
                                <h3 style={styles.chatTitle}>Inquiry Details</h3>
                                <span style={styles.statusBadge}>{selectedDoubt.status}</span>
                            </div>

                            <div style={styles.messageList}>
                                {/* Student Question */}
                                <div style={styles.messageBubbleStudent}>
                                    <div style={styles.bubbleContent}>
                                        <p style={styles.bubbleText}>{selectedDoubt.question}</p>
                                        {selectedDoubt.attachment_url && (
                                            <a
                                                href={selectedDoubt.attachment_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                style={styles.attachmentLink}
                                            >
                                                <Paperclip size={14} />
                                                <span>View Attachment</span>
                                            </a>
                                        )}
                                    </div>
                                    <span style={styles.bubbleMeta}>Student • {new Date(selectedDoubt.created_at).toLocaleTimeString()}</span>
                                </div>

                                {/* Teacher Answer if exists */}
                                {selectedDoubt.status === 'answered' && (
                                    <div style={styles.messageBubbleTeacher}>
                                        <div style={styles.bubbleContentTeacher}>
                                            <p style={styles.bubbleText}>{selectedDoubt.answer}</p>
                                            {selectedDoubt.admin_attachment_url && (
                                                <a
                                                    href={selectedDoubt.admin_attachment_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    style={{ ...styles.attachmentLink, backgroundColor: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.2)', color: 'white' }}
                                                >
                                                    <Paperclip size={14} />
                                                    <span>{selectedDoubt.admin_attachment_name || 'View Attachment'}</span>
                                                </a>
                                            )}
                                        </div>
                                        <span style={styles.bubbleMetaTeacher}>Resolved by Admin</span>
                                    </div>
                                )}
                            </div>

                            {selectedDoubt.status === 'pending' && (
                                <form onSubmit={handleAnswerSubmit} style={styles.responseForm}>
                                    <textarea
                                        placeholder="Type your explanation here..."
                                        value={answer}
                                        onChange={(e) => setAnswer(e.target.value)}
                                        style={styles.textarea}
                                        required
                                    />
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <label style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                                padding: '8px 16px',
                                                borderRadius: '10px',
                                                backgroundColor: '#f1f3f5',
                                                cursor: 'pointer',
                                                fontSize: '14px',
                                                fontWeight: '600',
                                                color: '#495057'
                                            }}>
                                                <Paperclip size={16} />
                                                <span>{isUploading ? 'Uploading...' : attachment ? attachment.name : 'Add File'}</span>
                                                <input
                                                    type="file"
                                                    style={{ display: 'none' }}
                                                    onChange={handleFileUpload}
                                                    disabled={isUploading}
                                                />
                                            </label>
                                            {attachment && (
                                                <button
                                                    type="button"
                                                    onClick={() => setAttachment(null)}
                                                    style={{
                                                        background: 'none',
                                                        border: 'none',
                                                        color: '#fa5252',
                                                        fontSize: '12px',
                                                        cursor: 'pointer',
                                                        fontWeight: '600'
                                                    }}
                                                >
                                                    Remove
                                                </button>
                                            )}
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={answering || isUploading}
                                            style={styles.sendBtn}
                                        >
                                            <Send size={18} />
                                            <span>{answering ? 'Sending...' : 'Send Response'}</span>
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    ) : (
                        <div style={styles.placeholder}>
                            <div style={styles.placeholderIcon}><MessageCircle size={48} /></div>
                            <h3>Select a doubt</h3>
                            <p>Choose an inquiry from the left to view details and respond.</p>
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
        gap: '32px',
        height: 'calc(100vh - 80px)'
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
    filterGroup: {
        display: 'flex',
        backgroundColor: 'white',
        padding: '6px',
        borderRadius: '16px',
        border: '1px solid #e9ecef',
        gap: '4px'
    },
    filterBtn: {
        padding: '8px 20px',
        borderRadius: '12px',
        border: 'none',
        backgroundColor: 'transparent',
        fontSize: '14px',
        fontWeight: '700',
        color: '#adb5bd',
        cursor: 'pointer',
        transition: 'all 0.2s'
    },
    activeFilter: {
        backgroundColor: '#e7f5ff',
        color: '#007bff'
    },
    contentGrid: {
        display: 'grid',
        gridTemplateColumns: '1fr 2fr',
        gap: '24px',
        flex: 1,
        overflow: 'hidden'
    },
    listArea: {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        overflowY: 'auto',
        paddingRight: '8px'
    },
    doubtCard: {
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '20px',
        border: '1px solid #e9ecef',
        cursor: 'pointer',
        transition: 'all 0.2s',
        '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
        }
    },
    selectedCard: {
        borderColor: '#007bff',
        backgroundColor: '#f8fbff'
    },
    cardTop: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '12px'
    },
    studentInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
    },
    avatar: {
        width: '32px',
        height: '32px',
        borderRadius: '10px',
        backgroundColor: '#f1f3f5',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '14px',
        fontWeight: '700',
        color: '#495057'
    },
    studentName: {
        fontSize: '14px',
        fontWeight: '700',
        color: '#212529'
    },
    questionPreview: {
        fontSize: '14px',
        color: '#495057',
        margin: '0 0 16px 0',
        display: '-webkit-box',
        WebkitLineClamp: '2',
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
        lineHeight: '1.5'
    },
    cardFooter: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    timeStamp: {
        fontSize: '12px',
        color: '#adb5bd'
    },
    responseArea: {
        backgroundColor: 'white',
        borderRadius: '24px',
        border: '1px solid #e9ecef',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
    },
    responseCard: {
        display: 'flex',
        flexDirection: 'column',
        height: '100%'
    },
    chatHeader: {
        padding: '24px',
        borderBottom: '1px solid #f8f9fa',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    chatTitle: {
        fontSize: '18px',
        fontWeight: '700',
        margin: 0
    },
    statusBadge: {
        padding: '6px 12px',
        backgroundColor: '#e7f5ff',
        color: '#007bff',
        borderRadius: '8px',
        fontSize: '12px',
        fontWeight: '700',
        textTransform: 'uppercase'
    },
    messageList: {
        flex: 1,
        padding: '24px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
    },
    messageBubbleStudent: {
        alignSelf: 'flex-start',
        maxWidth: '85%'
    },
    bubbleContent: {
        backgroundColor: '#f8f9fa',
        padding: '16px 20px',
        borderRadius: '20px 20px 20px 4px',
        border: '1px solid #e9ecef'
    },
    bubbleText: {
        fontSize: '15px',
        color: '#212529',
        margin: 0,
        lineHeight: '1.6',
        whiteSpace: 'pre-wrap'
    },
    attachmentLink: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginTop: '12px',
        padding: '8px 12px',
        backgroundColor: 'white',
        borderRadius: '8px',
        border: '1px solid #dee2e6',
        fontSize: '13px',
        color: '#007bff',
        textDecoration: 'none',
        fontWeight: '600'
    },
    bubbleMeta: {
        display: 'block',
        fontSize: '11px',
        color: '#adb5bd',
        marginTop: '6px'
    },
    messageBubbleTeacher: {
        alignSelf: 'flex-end',
        maxWidth: '85%',
        textAlign: 'right'
    },
    bubbleContentTeacher: {
        backgroundColor: '#007bff',
        padding: '16px 20px',
        borderRadius: '20px 20px 4px 20px',
        color: 'white'
    },
    bubbleMetaTeacher: {
        display: 'block',
        fontSize: '11px',
        color: '#adb5bd',
        marginTop: '6px'
    },
    responseForm: {
        padding: '24px',
        borderTop: '1px solid #f8f9fa',
        backgroundColor: '#fcfcfd'
    },
    textarea: {
        width: '100%',
        height: '100px',
        padding: '16px',
        borderRadius: '16px',
        border: '1px solid #e9ecef',
        fontSize: '15px',
        outline: 'none',
        resize: 'none',
        fontFamily: 'inherit',
        marginBottom: '16px',
        '&:focus': {
            borderColor: '#007bff'
        }
    },
    sendBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 24px',
        backgroundColor: '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '12px',
        fontSize: '15px',
        fontWeight: '700',
        cursor: 'pointer',
        marginLeft: 'auto',
        boxShadow: '0 4px 12px rgba(0,123,255,0.2)'
    },
    placeholder: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px',
        textAlign: 'center',
        color: '#adb5bd'
    },
    placeholderIcon: {
        marginBottom: '20px',
        color: '#e9ecef'
    },
    loading: {
        padding: '40px',
        textAlign: 'center',
        color: '#adb5bd',
        fontSize: '16px'
    },
    emptyList: {
        padding: '40px',
        textAlign: 'center',
        color: '#adb5bd',
        fontSize: '14px'
    },
    classBadgeSmall: {
        fontSize: '9px',
        fontWeight: '800',
        padding: '2px 6px',
        backgroundColor: '#e7f5ff',
        color: '#007bff',
        borderRadius: '4px',
        textTransform: 'uppercase',
        width: 'fit-content',
        marginTop: '2px'
    }
}

export default DoubtSupport
