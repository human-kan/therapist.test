import React from 'react'
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom'
import {
    LayoutDashboard,
    Users,
    UserPlus,
    FileText,
    BarChart3,
    MessageSquare,
    Bell,
    ClipboardList,
    Settings,
    LogOut
} from 'lucide-react'
import authService from '../../services/authService'

function AdminLayout() {
    const navigate = useNavigate()
    const location = useLocation()

    const handleLogout = async () => {
        await authService.logout()
        navigate('/login')
    }

    const menuItems = [
        { icon: <LayoutDashboard size={20} />, label: 'Overview', path: '/admin' },
        { icon: <Users size={20} />, label: 'Students', path: '/admin/students' },
        { icon: <UserPlus size={20} />, label: 'Requests', path: '/admin/requests' },
        { icon: <FileText size={20} />, label: 'Content', path: '/admin/content' },
        { icon: <BarChart3 size={20} />, label: 'Analytics', path: '/admin/analytics' },
        { icon: <MessageSquare size={20} />, label: 'Doubts', path: '/admin/doubts' },
        { icon: <Bell size={20} />, label: 'Alerts', path: '/admin/alerts' },
        { icon: <ClipboardList size={20} />, label: 'Tests', path: '/admin/tests' },
        { icon: <Settings size={20} />, label: 'AI Config', path: '/admin/ai-config' },
    ]

    return (
        <div style={styles.container}>
            {/* Sidebar */}
            <aside style={styles.sidebar}>
                <div style={styles.brand}>
                    <div style={styles.logo}>🎓</div>
                    <h2 style={styles.brandName}>tutorG Admin</h2>
                </div>

                <nav style={styles.nav}>
                    {menuItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            style={{
                                ...styles.navItem,
                                ...(location.pathname === item.path ? styles.activeNavItem : {})
                            }}
                        >
                            <span style={styles.icon}>{item.icon}</span>
                            <span style={styles.label}>{item.label}</span>
                        </Link>
                    ))}
                </nav>

                <div style={styles.sidebarFooter}>
                    <button onClick={handleLogout} style={styles.logoutBtn}>
                        <LogOut size={20} />
                        <span>Logout</span>
                    </button>
                    <div style={styles.userInfo}>
                        <div style={styles.userDot}>●</div>
                        <span>Admin Terminal</span>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main style={styles.main}>
                <div style={styles.contentWrapper}>
                    <Outlet />
                </div>
            </main>
        </div>
    )
}

const styles = {
    container: {
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: '#f1f3f5',
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
    },
    sidebar: {
        width: '280px',
        backgroundColor: 'white',
        borderRight: '1px solid #e9ecef',
        position: 'fixed',
        top: 0,
        bottom: 0,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 100,
    },
    brand: {
        padding: '32px 24px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        borderBottom: '1px solid #f8f9fa'
    },
    logo: {
        fontSize: '32px'
    },
    brandName: {
        fontSize: '20px',
        fontWeight: '800',
        color: '#212529',
        margin: 0,
        letterSpacing: '-0.5px'
    },
    nav: {
        padding: '24px 16px',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '4px'
    },
    navItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 16px',
        borderRadius: '12px',
        color: '#495057',
        textDecoration: 'none',
        fontSize: '15px',
        fontWeight: '600',
        transition: 'all 0.2s',
    },
    activeNavItem: {
        backgroundColor: '#e7f5ff',
        color: '#007bff'
    },
    icon: {
        display: 'flex',
        alignItems: 'center'
    },
    sidebarFooter: {
        padding: '24px 16px',
        borderTop: '1px solid #f8f9fa'
    },
    logoutBtn: {
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 16px',
        borderRadius: '12px',
        backgroundColor: 'transparent',
        border: 'none',
        color: '#fa5252',
        fontSize: '15px',
        fontWeight: '700',
        cursor: 'pointer',
        transition: 'all 0.2s',
        marginBottom: '16px',
        '&:hover': {
            backgroundColor: '#fff5f5'
        }
    },
    userInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '12px',
        color: '#adb5bd',
        padding: '0 16px'
    },
    userDot: {
        color: '#20c997'
    },
    main: {
        flex: 1,
        marginLeft: '280px',
        minHeight: '100vh'
    },
    contentWrapper: {
        padding: '40px',
        maxWidth: '1200px',
        margin: '0 auto'
    }
}

export default AdminLayout
