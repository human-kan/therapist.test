import React, { useState, useEffect } from 'react'
import {
    Bell,
    Send,
    Trash2,
    AlertTriangle,
    Info,
    AlertCircle,
    CheckCircle2,
    ShieldAlert
} from 'lucide-react'
import { api } from '../../services/authService'

const AVAILABLE_CLASSES = ['6', '7', '8', '9', '10', '11-A', '11-B', '11-C', '12-A', '12-B', '12-C']

function AlertManagement() {
    const [alerts, setAlerts] = useState([])
    const [loading, setLoading] = useState(true)
    const [formData, setFormData] = useState({
        title: '',
        message: '',
        type: 'info',
        target_classes: []
    })
    const [sending, setSending] = useState(false)

    useEffect(() => {
        fetchAlerts()
    }, [])

    const fetchAlerts = async () => {
        try {
            setLoading(true)
            const res = await api.get('/alerts/admin/list')
            setAlerts(res.data.alerts || [])
        } catch (err) {
            console.error('Failed to fetch alerts:', err)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!formData.title || !formData.message) return

        try {
            setSending(true)
            await api.post('/alerts/admin/create', formData)
            setFormData({ title: '', message: '', type: 'info', target_classes: [] })
            fetchAlerts()
            alert('Alert broadcasted successfully!')
        } catch (err) {
            console.error('Failed to broadcast alert:', err)
            alert('Failed to broadcast alert')
        } finally {
            setSending(false)
        }
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this alert? It will be removed for all students.')) return

        try {
            await api.delete(`/alerts/admin/${id}`)
            setAlerts(alerts.filter(a => a.id !== id))
        } catch (err) {
            console.error('Failed to delete alert:', err)
            alert('Failed to delete alert')
        }
    }

    const getIcon = (type) => {
        switch (type) {
            case 'warning': return <AlertTriangle size={20} color="#fab005" />
            case 'error': return <AlertCircle size={20} color="#fa5252" />
            case 'success': return <CheckCircle2 size={20} color="#40c057" />
            default: return <Info size={20} color="#228be6" />
        }
    }

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div style={styles.titleSection}>
                    <h1 style={styles.title}>Alert Management</h1>
                    <p style={styles.subtitle}>Broadcast important announcements to all students</p>
                </div>
            </div>

            <div style={styles.grid}>
                {/* Create Alert Form */}
                <div style={styles.formCard}>
                    <div style={styles.cardHeader}>
                        <ShieldAlert size={20} color="#007bff" />
                        <h3 style={styles.cardTitle}>New Global Alert</h3>
                    </div>
                    <form onSubmit={handleSubmit} style={styles.form}>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Alert Title</label>
                            <input
                                type="text"
                                placeholder="e.g., Scheduled Maintenance"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                style={styles.input}
                                required
                            />
                        </div>

                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Alert Type</label>
                            <select
                                value={formData.type}
                                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                style={styles.select}
                            >
                                <option value="info">Info (Blue)</option>
                                <option value="warning">Warning (Yellow)</option>
                                <option value="error">Critical (Red)</option>
                                <option value="success">Success (Green)</option>
                            </select>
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
                            <label style={styles.label}>Message Content</label>
                            <textarea
                                placeholder="Enter the detailed message here..."
                                value={formData.message}
                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                style={styles.textarea}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={sending}
                            style={styles.sendBtn}
                        >
                            <Send size={18} />
                            <span>{sending ? 'Broadcasting...' : 'Broadcast Alert'}</span>
                        </button>
                    </form>
                </div>

                {/* Active Alerts List */}
                <div style={styles.listSection}>
                    <h3 style={styles.sectionTitle}>Currently Active</h3>
                    <div style={styles.alertList}>
                        {loading ? (
                            <div style={styles.loading}>Loading active alerts...</div>
                        ) : alerts.length > 0 ? (
                            alerts.map(alert => (
                                <div key={alert.id} style={styles.alertCard}>
                                    <div style={styles.alertLeft}>
                                        <div style={styles.typeIcon}>
                                            {getIcon(alert.type)}
                                        </div>
                                        <div style={styles.alertContent}>
                                            <h4 style={styles.alertTitle}>{alert.title}</h4>
                                            <p style={styles.alertMsg}>{alert.message}</p>
                                            <span style={styles.alertDate}>
                                                <div style={styles.targetBadges}>
                                                    {alert.target_classes?.map(cls => (
                                                        <span key={cls} style={styles.classBadgeSmall}>{cls}</span>
                                                    ))}
                                                    {(!alert.target_classes || alert.target_classes.length === 0) && (
                                                        <span style={styles.classBadgeSmall}>No Target</span>
                                                    )}
                                                </div>
                                                Posted on {new Date(alert.created_at).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(alert.id)}
                                        style={styles.deleteBtn}
                                        title="Delete Alert"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            ))
                        ) : (
                            <div style={styles.emptyState}>
                                <Bell size={48} color="#e9ecef" />
                                <p>No active alerts. Use the form to broadcast one.</p>
                            </div>
                        )}
                    </div>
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
        marginBottom: '8px'
    },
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
    grid: {
        display: 'grid',
        gridTemplateColumns: '1fr 1.5fr',
        gap: '32px',
        alignItems: 'start'
    },
    formCard: {
        backgroundColor: 'white',
        padding: '32px',
        borderRadius: '24px',
        border: '1px solid #e9ecef',
        boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
    },
    cardHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '24px'
    },
    cardTitle: {
        fontSize: '18px',
        fontWeight: '700',
        margin: 0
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
        outline: 'none',
        '&:focus': { borderColor: '#007bff' }
    },
    select: {
        padding: '12px 16px',
        borderRadius: '12px',
        border: '1px solid #dee2e6',
        fontSize: '15px',
        outline: 'none',
        backgroundColor: 'white'
    },
    textarea: {
        padding: '12px 16px',
        borderRadius: '12px',
        border: '1px solid #dee2e6',
        fontSize: '15px',
        outline: 'none',
        minHeight: '120px',
        resize: 'vertical',
        fontFamily: 'inherit'
    },
    sendBtn: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        padding: '14px',
        backgroundColor: '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '12px',
        fontSize: '16px',
        fontWeight: '700',
        cursor: 'pointer',
        marginTop: '8px',
        boxShadow: '0 4px 12px rgba(0,123,255,0.2)'
    },
    listSection: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
    },
    sectionTitle: {
        fontSize: '18px',
        fontWeight: '700',
        color: '#212529',
        margin: 0
    },
    alertList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
    },
    alertCard: {
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '20px',
        border: '1px solid #e9ecef',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: '16px'
    },
    alertLeft: {
        display: 'flex',
        gap: '20px'
    },
    typeIcon: {
        flexShrink: 0,
        backgroundColor: '#f8f9fa',
        width: '40px',
        height: '40px',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
    },
    alertContent: {
        flex: 1
    },
    alertTitle: {
        fontSize: '16px',
        fontWeight: '700',
        color: '#212529',
        margin: '0 0 4px 0'
    },
    alertMsg: {
        fontSize: '14px',
        color: '#495057',
        margin: '0 0 8px 0',
        lineHeight: '1.5'
    },
    alertDate: {
        fontSize: '11px',
        color: '#adb5bd',
        fontWeight: '600',
        textTransform: 'uppercase'
    },
    deleteBtn: {
        padding: '8px',
        borderRadius: '8px',
        border: 'none',
        backgroundColor: 'transparent',
        color: '#adb5bd',
        cursor: 'pointer',
        transition: 'all 0.2s',
        '&:hover': {
            backgroundColor: '#fff5f5',
            color: '#fa5252'
        }
    },
    loading: {
        textAlign: 'center',
        padding: '40px',
        color: '#adb5bd'
    },
    emptyState: {
        textAlign: 'center',
        padding: '60px',
        backgroundColor: 'white',
        borderRadius: '24px',
        border: '1px dashed #ced4da',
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
        margin: '8px 0'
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

export default AlertManagement
