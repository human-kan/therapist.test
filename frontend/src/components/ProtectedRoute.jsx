import React from 'react'
import { Navigate } from 'react-router-dom'
import authService from '../services/authService'

function ProtectedRoute({ children, allowedRoles }) {
    const isAuthenticated = authService.isAuthenticated()
    const userRole = authService.getRole()

    // Not authenticated - redirect to login
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    // Authenticated but wrong role - show unauthorized
    if (allowedRoles && !allowedRoles.includes(userRole)) {
        return (
            <div style={styles.container}>
                <div style={styles.box}>
                    <h1 style={styles.title}>⛔ Unauthorized</h1>
                    <p style={styles.message}>
                        You do not have permission to access this page.
                    </p>
                    <p style={styles.info}>
                        Your role: <strong>{userRole}</strong><br />
                        Required role: <strong>{allowedRoles.join(' or ')}</strong>
                    </p>
                    <button
                        onClick={() => window.location.href = '/login'}
                        style={styles.button}
                    >
                        Back to Login
                    </button>
                </div>
            </div>
        )
    }

    // Authenticated and authorized - render children
    return children
}

const styles = {
    container: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f5f5f5'
    },
    box: {
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        textAlign: 'center',
        maxWidth: '500px'
    },
    title: {
        margin: '0 0 20px 0',
        fontSize: '32px',
        color: '#dc3545'
    },
    message: {
        margin: '0 0 20px 0',
        fontSize: '16px',
        color: '#666'
    },
    info: {
        margin: '20px 0',
        padding: '15px',
        backgroundColor: '#f8f9fa',
        borderRadius: '4px',
        fontSize: '14px',
        color: '#333'
    },
    button: {
        padding: '12px 24px',
        fontSize: '16px',
        fontWeight: '500',
        color: 'white',
        backgroundColor: '#007bff',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer'
    }
}

export default ProtectedRoute
