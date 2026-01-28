import React, { useState, useEffect } from 'react'
import {
    Users,
    Search,
    UserPlus,
    MoreVertical,
    UserCheck,
    UserX,
    Mail,
    Calendar
} from 'lucide-react'
import { api } from '../../services/authService'
import AddStudentModal from '../../components/admin/AddStudentModal'

function StudentManagement() {
    const [students, setStudents] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [showAddModal, setShowAddModal] = useState(false)

    useEffect(() => {
        fetchStudents()
    }, [])

    const fetchStudents = async () => {
        try {
            setLoading(true)
            const res = await api.get('/admin/students')
            setStudents(res.data.students || [])
        } catch (err) {
            console.error('Failed to fetch students:', err)
        } finally {
            setLoading(false)
        }
    }

    const toggleStatus = async (studentId, currentStatus) => {
        const newStatus = currentStatus === 'active' ? 'inactive' : 'active'
        try {
            await api.patch(`/admin/students/${studentId}/status`, { status: newStatus })
            setStudents(students.map(s =>
                s.id === studentId ? { ...s, status: newStatus } : s
            ))
        } catch (err) {
            console.error('Failed to update status:', err)
            alert('Failed to update student status')
        }
    }

    const filteredStudents = students.filter(student =>
        student.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div style={styles.titleSection}>
                    <h1 style={styles.title}>Student Management</h1>
                    <p style={styles.subtitle}>View and manage all enrolled students</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    style={styles.addBtn}
                >
                    <UserPlus size={20} />
                    <span>Add New Student</span>
                </button>
            </div>

            {/* Controls */}
            <div style={styles.controls}>
                <div style={styles.searchWrapper}>
                    <Search size={18} style={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        style={styles.searchInput}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div style={styles.countBadge}>
                    {filteredStudents.length} Students found
                </div>
            </div>

            {/* Table */}
            <div style={styles.tableCard}>
                <table style={styles.table}>
                    <thead>
                        <tr style={styles.tableHeadRow}>
                            <th style={styles.th}>Student</th>
                            <th style={styles.th}>Contact</th>
                            <th style={styles.th}>Signed Up</th>
                            <th style={styles.th}>Status</th>
                            <th style={styles.th}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="5" style={styles.tdLoading}>Loading students...</td></tr>
                        ) : filteredStudents.length > 0 ? (
                            filteredStudents.map(student => (
                                <tr key={student.id} style={styles.tr}>
                                    <td style={styles.td}>
                                        <div style={styles.studentInfo}>
                                            <div style={styles.avatar}>
                                                {student.full_name?.charAt(0) || 'S'}
                                            </div>
                                            <div style={styles.name}>{student.full_name}</div>
                                        </div>
                                    </td>
                                    <td style={styles.td}>
                                        <div style={styles.contactInfo}>
                                            <Mail size={14} />
                                            <span>{student.email}</span>
                                        </div>
                                    </td>
                                    <td style={styles.td}>
                                        <div style={styles.contactInfo}>
                                            <Calendar size={14} />
                                            <span>{new Date(student.created_at).toLocaleDateString()}</span>
                                        </div>
                                    </td>
                                    <td style={styles.td}>
                                        <span style={{
                                            ...styles.statusBadge,
                                            backgroundColor: student.status === 'active' ? '#e6fcf5' : '#fff5f5',
                                            color: student.status === 'active' ? '#087f5b' : '#c92a2a'
                                        }}>
                                            {student.status || 'active'}
                                        </span>
                                    </td>
                                    <td style={styles.td}>
                                        <div style={styles.actions}>
                                            <button
                                                onClick={() => toggleStatus(student.id, student.status || 'active')}
                                                style={{
                                                    ...styles.actionBtn,
                                                    color: student.status === 'active' ? '#fa5252' : '#20c997'
                                                }}
                                                title={student.status === 'active' ? 'Deactivate' : 'Activate'}
                                            >
                                                {student.status === 'active' ? <UserX size={18} /> : <UserCheck size={18} />}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr><td colSpan="5" style={styles.tdEmpty}>No students matching your search.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {showAddModal && (
                <AddStudentModal
                    onClose={() => setShowAddModal(false)}
                    onSuccess={(newStudent) => {
                        setStudents([newStudent, ...students])
                        setShowAddModal(false)
                    }}
                />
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
        transition: 'transform 0.2s'
    },
    controls: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '24px'
    },
    searchWrapper: {
        position: 'relative',
        flex: 1,
        maxWidth: '400px'
    },
    searchIcon: {
        position: 'absolute',
        left: '16px',
        top: '50%',
        transform: 'translateY(-50%)',
        color: '#adb5bd'
    },
    searchInput: {
        width: '100%',
        padding: '12px 16px 12px 48px',
        backgroundColor: 'white',
        border: '1px solid #e9ecef',
        borderRadius: '14px',
        fontSize: '15px',
        outline: 'none',
        transition: 'all 0.2s',
        '&:focus': {
            borderColor: '#007bff',
            boxShadow: '0 0 0 4px rgba(0,123,255,0.05)'
        }
    },
    countBadge: {
        padding: '8px 16px',
        backgroundColor: '#f8f9fa',
        border: '1px solid #e9ecef',
        borderRadius: '10px',
        fontSize: '13px',
        fontWeight: '600',
        color: '#495057'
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
    studentInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    avatar: {
        width: '40px',
        height: '40px',
        borderRadius: '12px',
        backgroundColor: '#e7f5ff',
        color: '#007bff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '16px',
        fontWeight: '700'
    },
    name: {
        fontSize: '15px',
        fontWeight: '700',
        color: '#212529'
    },
    contactInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '14px',
        color: '#495057'
    },
    statusBadge: {
        padding: '6px 12px',
        borderRadius: '8px',
        fontSize: '12px',
        fontWeight: '700',
        textTransform: 'capitalize'
    },
    actions: {
        display: 'flex',
        gap: '8px'
    },
    actionBtn: {
        padding: '8px',
        borderRadius: '8px',
        border: 'none',
        backgroundColor: 'transparent',
        cursor: 'pointer',
        transition: 'all 0.2s',
        '&:hover': {
            backgroundColor: '#f8f9fa'
        }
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

export default StudentManagement
