import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock } from 'lucide-react'
import authService from '../services/authService'

function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const data = await authService.login(email, password)
            if (data.user.role === 'admin') {
                navigate('/admin')
            } else {
                navigate('/student')
            }
        } catch (err) {
            console.error('Login Error:', err)
            setError(err.response?.data?.error || 'Login failed. Please check your credentials.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={styles.page}>
            <div style={styles.loginCard}>
                <div style={styles.header}>
                    <div style={styles.logo}>🎓</div>
                    <h1 style={styles.title}>Welcome Back</h1>
                    <p style={styles.subtitle}>Sign in to continue your learning journey</p>
                </div>

                {error && (
                    <div style={styles.errorMessage}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Email Address</label>
                        <div style={styles.inputWrapper}>
                            <Mail size={18} style={styles.inputIcon} />
                            <input
                                type="email"
                                placeholder="name@example.com"
                                style={styles.input}
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Password</label>
                        <div style={styles.inputWrapper}>
                            <Lock size={18} style={styles.inputIcon} />
                            <input
                                type="password"
                                placeholder="••••••••"
                                style={styles.input}
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            ...styles.submitBtn,
                            opacity: loading ? 0.7 : 1,
                            cursor: loading ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {loading ? 'Authenticating...' : 'Sign In'}
                    </button>
                </form>

                <div style={styles.footer}>
                    <p style={styles.footerText}>
                        Don't have an account? <Link to="/request-access" style={styles.link}>Request Access</Link>
                    </p>
                    <p style={{ ...styles.footerText, marginTop: '12px', fontSize: '11px' }}>
                        Default admin: <strong>admin@tutorg.com</strong> / <strong>admin123</strong>
                    </p>
                </div>
            </div>
        </div>
    )
}

const styles = {
    page: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f8f9fa',
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
    },
    loginCard: {
        width: '100%',
        maxWidth: '400px',
        padding: '40px',
        backgroundColor: 'white',
        borderRadius: '24px',
        boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
        border: '1px solid #e9ecef'
    },
    header: {
        textAlign: 'center',
        marginBottom: '32px'
    },
    logo: {
        fontSize: '48px',
        marginBottom: '16px'
    },
    title: {
        fontSize: '28px',
        fontWeight: '800',
        color: '#212529',
        margin: '0 0 8px 0',
        letterSpacing: '-0.5px'
    },
    subtitle: {
        fontSize: '15px',
        color: '#6c757d',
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
        transition: 'all 0.2s',
        outline: 'none',
        '&:focus': {
            borderColor: '#007bff',
            boxShadow: '0 0 0 4px rgba(0,123,255,0.1)'
        }
    },
    submitBtn: {
        marginTop: '8px',
        padding: '14px',
        borderRadius: '12px',
        backgroundColor: '#007bff',
        color: 'white',
        border: 'none',
        fontSize: '16px',
        fontWeight: '700',
        transition: 'all 0.2s',
        cursor: 'pointer'
    },
    link: {
        color: '#007bff',
        textDecoration: 'none',
        fontWeight: '700',
        '&:hover': {
            textDecoration: 'underline'
        }
    },
    errorMessage: {
        padding: '12px',
        backgroundColor: '#fff5f5',
        color: '#fa5252',
        borderRadius: '12px',
        fontSize: '14px',
        fontWeight: '600',
        marginBottom: '24px',
        border: '1px solid #ffe3e3',
        textAlign: 'center'
    },
    footer: {
        marginTop: '32px',
        paddingTop: '24px',
        borderTop: '1px solid #f1f3f5',
        textAlign: 'center'
    },
    footerText: {
        fontSize: '13px',
        color: '#adb5bd',
        margin: 0
    }
}

export default Login
