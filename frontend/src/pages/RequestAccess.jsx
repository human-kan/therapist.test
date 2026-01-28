import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
    UserPlus,
    Mail,
    Lock,
    User,
    School,
    ArrowLeft,
    CheckCircle2
} from 'lucide-react'
import { api } from '../services/authService'

function RequestAccess() {
    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        class_num: '',
        section: '',
        password: ''
    })
    const [loading, setLoading] = useState(false)
    const [submitted, setSubmitted] = useState(false)
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const className = formData.section
                ? `${formData.class_num}-${formData.section}`
                : formData.class_num

            await api.post('/auth/request-access', {
                ...formData,
                class_name: className
            })
            setSubmitted(true)
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to submit request. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    if (submitted) {
        return (
            <div style={styles.container}>
                <div style={styles.card}>
                    <div style={styles.successIcon}>
                        <CheckCircle2 size={64} color="#40c057" />
                    </div>
                    <h2 style={styles.title}>Request Submitted!</h2>
                    <p style={styles.successText}>
                        Thank you for your interest. Your request has been sent to the administrator for review.
                        You will be able to log in once your account is approved.
                    </p>
                    <button
                        onClick={() => navigate('/login')}
                        style={styles.backBtn}
                    >
                        Return to Login
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <Link to="/login" style={styles.backLink}>
                    <ArrowLeft size={16} />
                    <span>Back to Login</span>
                </Link>

                <div style={styles.header}>
                    <div style={styles.logoWrapper}>
                        <UserPlus size={32} color="#007bff" />
                    </div>
                    <h1 style={styles.title}>Request Access</h1>
                    <p style={styles.subtitle}>Apply for a student account on tutorG</p>
                </div>

                {error && <div style={styles.errorBadge}>{error}</div>}

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Full Name</label>
                        <div style={styles.inputWrapper}>
                            <User size={18} style={styles.inputIcon} />
                            <input
                                type="text"
                                placeholder="Enter your full name"
                                style={styles.input}
                                value={formData.full_name}
                                onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Email Address</label>
                        <div style={styles.inputWrapper}>
                            <Mail size={18} style={styles.inputIcon} />
                            <input
                                type="email"
                                placeholder="Enter your email"
                                style={styles.input}
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Select Class</label>
                        <div style={styles.inputWrapper}>
                            <School size={18} style={styles.inputIcon} />
                            <select
                                style={styles.input}
                                value={formData.class_num}
                                onChange={e => setFormData({ ...formData, class_num: e.target.value, section: '' })}
                                required
                            >
                                <option value="">Select your class</option>
                                {[6, 7, 8, 9, 10, 11, 12].map(n => (
                                    <option key={n} value={n}>Class {n}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {(formData.class_num === '11' || formData.class_num === '12') && (
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Select Section / Stream</label>
                            <div style={styles.inputWrapper}>
                                <School size={18} style={styles.inputIcon} />
                                <select
                                    style={styles.input}
                                    value={formData.section}
                                    onChange={e => setFormData({ ...formData, section: e.target.value })}
                                    required
                                >
                                    <option value="">Select section</option>
                                    <option value="A">Section A</option>
                                    <option value="B">Section B</option>
                                    <option value="C">Section C</option>
                                </select>
                            </div>
                        </div>
                    )}

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Create Password</label>
                        <div style={styles.inputWrapper}>
                            <Lock size={18} style={styles.inputIcon} />
                            <input
                                type="password"
                                placeholder="Choose a secure password"
                                style={styles.input}
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            ...styles.submitBtn,
                            opacity: loading ? 0.7 : 1
                        }}
                    >
                        {loading ? 'Submitting...' : 'Send Request'}
                    </button>
                </form>

                <p style={styles.footer}>
                    By requesting access, you agree to our Terms and Privacy Policy.
                </p>
            </div>
        </div>
    )
}

const styles = {
    container: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f8f9fa',
        padding: '24px',
        fontFamily: "'Inter', system-ui, sans-serif"
    },
    card: {
        width: '100%',
        maxOuterWidth: '400px',
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '32px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.05)',
        border: '1px solid #f1f3f5'
    },
    backLink: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        color: '#adb5bd',
        textDecoration: 'none',
        fontSize: '14px',
        fontWeight: '600',
        marginBottom: '24px',
        transition: 'color 0.2s',
        '&:hover': { color: '#495057' }
    },
    header: {
        textAlign: 'center',
        marginBottom: '32px'
    },
    logoWrapper: {
        width: '64px',
        height: '64px',
        backgroundColor: '#f8f9fa',
        borderRadius: '20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 16px auto',
        border: '1px solid #e9ecef'
    },
    title: {
        fontSize: '24px',
        fontWeight: '800',
        color: '#212529',
        margin: '0 0 8px 0',
        letterSpacing: '-0.5px'
    },
    subtitle: {
        fontSize: '15px',
        color: '#adb5bd',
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
        fontWeight: '700',
        color: '#495057',
        marginLeft: '4px'
    },
    inputWrapper: {
        position: 'relative',
        display: 'flex',
        alignItems: 'center'
    },
    inputIcon: {
        position: 'absolute',
        left: '16px',
        color: '#adb5bd'
    },
    input: {
        width: '100%',
        padding: '14px 16px 14px 48px',
        borderRadius: '16px',
        border: '1px solid #dee2e6',
        backgroundColor: '#f8f9fa',
        fontSize: '15px',
        outline: 'none',
        transition: 'all 0.2s',
        '&:focus': {
            borderColor: '#007bff',
            backgroundColor: 'white',
            boxShadow: '0 0 0 4px rgba(0,123,255,0.1)'
        }
    },
    submitBtn: {
        marginTop: '12px',
        padding: '16px',
        borderRadius: '16px',
        border: 'none',
        backgroundColor: '#007bff',
        color: 'white',
        fontSize: '16px',
        fontWeight: '700',
        cursor: 'pointer',
        transition: 'all 0.2s',
        boxShadow: '0 4px 12px rgba(0,123,255,0.2)',
        '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 6px 16px rgba(0,123,255,0.3)'
        }
    },
    errorBadge: {
        backgroundColor: '#fff5f5',
        color: '#fa5252',
        padding: '12px',
        borderRadius: '12px',
        fontSize: '13px',
        fontWeight: '600',
        marginBottom: '20px',
        textAlign: 'center',
        border: '1px solid #ffe3e3'
    },
    successIcon: {
        textAlign: 'center',
        marginBottom: '24px'
    },
    successText: {
        fontSize: '15px',
        color: '#495057',
        lineHeight: '1.6',
        textAlign: 'center',
        marginBottom: '32px'
    },
    backBtn: {
        width: '100%',
        padding: '14px',
        borderRadius: '14px',
        border: '1px solid #dee2e6',
        backgroundColor: 'white',
        color: '#495057',
        fontSize: '15px',
        fontWeight: '700',
        cursor: 'pointer'
    },
    footer: {
        marginTop: '32px',
        textAlign: 'center',
        fontSize: '12px',
        color: '#adb5bd',
        lineHeight: '1.5'
    }
}

export default RequestAccess
