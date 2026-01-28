import React, { useState, useEffect } from 'react'
import {
    UserPlus,
    Check,
    X,
    Clock,
    Mail,
    School,
    UserCheck,
    UserX,
    Filter
} from 'lucide-react'
import { api } from '../../services/authService'

function StudentRequests() {
    const [requests, setRequests] = useState([])
    const [loading, setLoading] = useState(true)
    const [statusFilter, setStatusFilter] = useState('pending')
    const [processing, setProcessing] = useState(null)

    useEffect(() => {
        fetchRequests()
    }, [statusFilter])

    const fetchRequests = async () => {
        try {
            setLoading(true)
            const res = await api.get(`/admin/requests?status=${statusFilter}`)
            setRequests(res.data.requests || [])
        } catch (err) {
            console.error('Failed to fetch requests:', err)
        } finally {
            setLoading(false)
        }
    }

    const handleAction = async (id, action) => {
        try {
            setProcessing(id)
            await api.post(`/admin/requests/${id}/${action}`)
            alert(`Request ${action}ed successfully!`)
            setRequests(requests.filter(r => r.id !== id))
        } catch (err) {
            console.error(`Failed to ${action} request:`, err)
            alert(`Failed to ${action} request`)
        } finally {
            setProcessing(null)
        }
    }

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div style={styles.titleSection}>
                    <h1 style={styles.title}>Access Requests</h1>
                    <p style={styles.subtitle}>Review and approve student account applications</p>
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
                        onClick={() => setStatusFilter('approved')}
                        style={{
                            ...styles.filterBtn,
                            ...(statusFilter === 'approved' ? styles.activeFilter : {})
                        }}
                    >
                        Approved
                    </button>
                    <button
                        onClick={() => setStatusFilter('rejected')}
                        style={{
                            ...styles.filterBtn,
                            ...(statusFilter === 'rejected' ? styles.activeFilter : {})
                        }}
                    >
                        Rejected
                    </button>
                </div>
            </div>

            <div style={styles.tableCard}>
                <table style={styles.table}>
                    <thead>
                        <tr style={styles.tableHeadRow}>
                            <th style={styles.th}>Applicant</th>
                            <th style={styles.th}>Academic Info</th>
                            <th style={styles.th}>Submitted On</th>
                            <th style={styles.th}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="4" style={styles.tdLoading}>Loading applications...</td></tr>
                        ) : requests.length > 0 ? (
                            requests.map(request => (
                                <tr key={request.id} style={styles.tr}>
                                    <td style={styles.td}>
                                        <div style={styles.applicantInfo}>
                                            <div style={styles.avatar}>
                                                {request.full_name?.charAt(0) || 'A'}
                                            </div>
                                            <div style={styles.details}>
                                                <div style={styles.name}>{request.full_name}</div>
                                                <div style={styles.email}>
                                                    <Mail size={12} />
                                                    <span>{request.email}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={styles.td}>
                                        <div style={styles.academicInfo}>
                                            <School size={14} color="#6c757d" />
                                            <span>{request.class_name}</span>
                                        </div>
                                    </td>
                                    <td style={styles.td}>
                                        <div style={styles.dateInfo}>
                                            <Clock size={14} color="#adb5bd" />
                                            <span>{new Date(request.created_at).toLocaleDateString()}</span>
                                        </div>
                                    </td>
                                    <td style={styles.td}>
                                        {request.status === 'pending' ? (
                                            <div style={styles.actions}>
                                                <button
                                                    onClick={() => handleAction(request.id, 'approve')}
                                                    style={styles.approveBtn}
                                                    disabled={processing === request.id}
                                                >
                                                    <Check size={18} />
                                                    <span>Approve</span>
                                                </button>
                                                <button
                                                    onClick={() => handleAction(request.id, 'reject')}
                                                    style={styles.rejectBtn}
                                                    disabled={processing === request.id}
                                                >
                                                    <X size={18} />
                                                    <span>Reject</span>
                                                </button>
                                            </div>
                                        ) : (
                                            <span style={{
                                                ...styles.statusBadge,
                                                backgroundColor: request.status === 'approved' ? '#e6fcf5' : '#fff5f5',
                                                color: request.status === 'approved' ? '#087f5b' : '#c92a2a'
                                            }}>
                                                {request.status}
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr><td colSpan="4" style={styles.tdEmpty}>No {statusFilter} requests found.</td></tr>
                        )}
                    </tbody>
                </table>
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
        backgroundColor: '#f1f3f5',
        color: '#212529'
    },
    tableCard: {
        backgroundColor: 'white',
        borderRadius: '24px',
        border: '1px solid #e9ecef',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
        textAlign: 'left'
    },
    th: {
        padding: '20px 24px',
        backgroundColor: '#f8f9fa',
        fontSize: '13px',
        fontWeight: '700',
        color: '#adb5bd',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    },
    tr: {
        borderBottom: '1px solid #f8f9fa',
        transition: 'background-color 0.2s',
        '&:hover': {
            backgroundColor: '#fcfcfd'
        }
    },
    td: {
        padding: '20px 24px',
        verticalAlign: 'middle'
    },
    applicantInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    avatar: {
        width: '44px',
        height: '44px',
        borderRadius: '14px',
        backgroundColor: '#f8f9fa',
        color: '#adb5bd',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '18px',
        fontWeight: '800',
        border: '1px solid #e9ecef'
    },
    details: {
        display: 'flex',
        flexDirection: 'column'
    },
    name: {
        fontSize: '15px',
        fontWeight: '700',
        color: '#212529'
    },
    email: {
        fontSize: '13px',
        color: '#adb5bd',
        display: 'flex',
        alignItems: 'center',
        gap: '6px'
    },
    academicInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '14px',
        color: '#495057',
        fontWeight: '600'
    },
    dateInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '14px',
        color: '#adb5bd'
    },
    actions: {
        display: 'flex',
        gap: '12px'
    },
    approveBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 16px',
        backgroundColor: '#e6fcf5',
        color: '#087f5b',
        border: 'none',
        borderRadius: '10px',
        fontSize: '13px',
        fontWeight: '700',
        cursor: 'pointer',
        transition: 'transform 0.2s',
        '&:hover': {
            transform: 'scale(1.05)'
        }
    },
    rejectBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 16px',
        backgroundColor: '#fff5f5',
        color: '#c92a2a',
        border: 'none',
        borderRadius: '10px',
        fontSize: '13px',
        fontWeight: '700',
        cursor: 'pointer',
        transition: 'transform 0.2s',
        '&:hover': {
            transform: 'scale(1.05)'
        }
    },
    statusBadge: {
        padding: '6px 12px',
        borderRadius: '8px',
        fontSize: '12px',
        fontWeight: '700',
        textTransform: 'uppercase'
    },
    tdLoading: {
        padding: '60px',
        textAlign: 'center',
        color: '#adb5bd',
        fontSize: '16px',
        fontWeight: '600'
    },
    tdEmpty: {
        padding: '60px',
        textAlign: 'center',
        color: '#adb5bd',
        fontSize: '16px'
    }
}

export default StudentRequests
