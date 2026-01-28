import React, { useState, useEffect } from 'react'
import {
    Users,
    Video,
    MessageSquare,
    ClipboardList,
    TrendingUp,
    History
} from 'lucide-react'
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts'
import { api } from '../../services/authService'

function AdminOverview() {
    const [stats, setStats] = useState(null)
    const [logs, setLogs] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [statsRes, logsRes] = await Promise.all([
                    api.get('/admin/dashboard'),
                    api.get('/admin/logs')
                ])
                setStats(statsRes.data.stats)
                setLogs(logsRes.data.logs)
            } catch (err) {
                console.error('Failed to fetch dashboard data:', err)
            } finally {
                setLoading(false)
            }
        }

        fetchDashboardData()
    }, [])

    if (loading) {
        return <div style={styles.loading}>Loading Dashboard...</div>
    }

    const statCards = [
        { label: 'Total Students', value: stats?.totalStudents, icon: <Users />, color: '#007bff' },
        { label: 'Course Videos', value: stats?.totalVideos, icon: <Video />, color: '#20c997' },
        { label: 'Pending Doubts', value: stats?.pendingDoubts, icon: <MessageSquare />, color: '#f03e3e' },
        { label: 'Total Tests', value: stats?.totalTests, icon: <ClipboardList />, color: '#7048e8' },
        { label: 'Total Resources', value: stats?.totalResources, icon: <TrendingUp />, color: '#1098ad' },
    ]

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>System Overview</h1>
                <p style={styles.subtitle}>Real-time platform activity and performance metrics</p>
            </div>

            {/* Stat Cards */}
            <div style={styles.statGrid}>
                {statCards.map((card, idx) => (
                    <div key={idx} style={styles.statCard}>
                        <div style={{ ...styles.iconWrapper, backgroundColor: `${card.color}15`, color: card.color }}>
                            {card.icon}
                        </div>
                        <div style={styles.statInfo}>
                            <div style={styles.statLabel}>{card.label}</div>
                            <div style={styles.statValue}>{card.value}</div>
                        </div>
                    </div>
                ))}
            </div>

            <div style={styles.chartsGrid}>
                {/* Activity Trend */}
                <div style={styles.chartCard}>
                    <div style={styles.cardHeader}>
                        <h3 style={styles.cardTitle}>Platform Activity</h3>
                        <p style={styles.cardSubtitle}>Admin actions trend over last 14 days</p>
                    </div>
                    <div style={styles.chartWrapper}>
                        <ResponsiveContainer width="100%" height={300}>
                            <AreaChart data={stats?.activityTrend || []}>
                                <defs>
                                    <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#007bff" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#007bff" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f3f5" />
                                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#adb5bd' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#adb5bd' }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="actions"
                                    stroke="#007bff"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorTrend)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Recent Logs */}
                <div style={styles.chartCard}>
                    <div style={styles.cardHeader}>
                        <h3 style={styles.cardTitle}>Restricted Logs</h3>
                        <p style={styles.cardSubtitle}>Latest administrative operations</p>
                    </div>
                    <div style={styles.logList}>
                        {logs.map((log, idx) => (
                            <div key={idx} style={styles.logItem}>
                                <div style={styles.logIcon}><History size={16} /></div>
                                <div style={styles.logContent}>
                                    <div style={styles.logText}>
                                        <strong>{log.admin?.full_name}</strong> {log.action}d {log.target_type}
                                    </div>
                                    <div style={styles.logTime}>
                                        {new Date(log.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {logs.length === 0 && <div style={styles.empty}>No logs found</div>}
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
    statGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '24px'
    },
    statCard: {
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '20px',
        border: '1px solid #e9ecef',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        transition: 'transform 0.2s',
        cursor: 'default'
    },
    iconWrapper: {
        width: '48px',
        height: '48px',
        borderRadius: '14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '20px'
    },
    statInfo: {
        display: 'flex',
        flexDirection: 'column'
    },
    statLabel: {
        fontSize: '13px',
        fontWeight: '600',
        color: '#adb5bd',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    },
    statValue: {
        fontSize: '24px',
        fontWeight: '800',
        color: '#212529'
    },
    chartsGrid: {
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: '24px'
    },
    chartCard: {
        backgroundColor: 'white',
        borderRadius: '24px',
        border: '1px solid #e9ecef',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
    },
    cardHeader: {
        padding: '24px',
        borderBottom: '1px solid #f8f9fa'
    },
    cardTitle: {
        fontSize: '18px',
        fontWeight: '700',
        margin: '0 0 4px 0'
    },
    cardSubtitle: {
        fontSize: '13px',
        color: '#adb5bd',
        margin: 0
    },
    chartWrapper: {
        padding: '24px',
        paddingLeft: '0'
    },
    logList: {
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        flex: 1
    },
    logItem: {
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        padding: '12px',
        borderRadius: '12px',
        '&:hover': {
            backgroundColor: '#f8f9fa'
        }
    },
    logIcon: {
        color: '#adb5bd',
        marginTop: '2px'
    },
    logContent: {
        flex: 1
    },
    logText: {
        fontSize: '14px',
        color: '#495057'
    },
    logTime: {
        fontSize: '11px',
        color: '#adb5bd',
        marginTop: '2px'
    },
    loading: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '400px',
        fontSize: '18px',
        color: '#adb5bd',
        fontWeight: '600'
    },
    empty: {
        padding: '40px',
        textAlign: 'center',
        color: '#adb5bd',
        fontSize: '14px'
    }
}

export default AdminOverview
