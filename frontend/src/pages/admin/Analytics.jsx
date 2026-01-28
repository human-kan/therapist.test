import React, { useState, useEffect } from 'react'
import {
    BarChart3,
    LineChart,
    PieChart,
    TrendingUp,
    Users,
    Clock,
    Download,
    Filter,
    ArrowUpRight,
    Search
} from 'lucide-react'
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar
} from 'recharts'
import { api } from '../../services/authService'

function Analytics() {
    const [report, setReport] = useState([])
    const [engagementTrend, setEngagementTrend] = useState([])
    const [doubtsTrend, setDoubtsTrend] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')

    useEffect(() => {
        fetchAnalytics()
    }, [])

    const fetchAnalytics = async () => {
        try {
            setLoading(true)
            const res = await api.get('/admin/reports/progress')
            setReport(res.data.report || [])
            setEngagementTrend(res.data.engagementTrend || [])
            setDoubtsTrend(res.data.doubtsTrend || [])
        } catch (err) {
            console.error('Failed to fetch analytics:', err)
        } finally {
            setLoading(false)
        }
    }

    const filteredReport = report.filter(student =>
        student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    if (loading) return <div style={styles.loading}>Analyzing Platform Dynamics...</div>

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div style={styles.titleSection}>
                    <h1 style={styles.title}>Learning Analytics</h1>
                    <p style={styles.subtitle}>Deep dive into student engagement and curriculum performance</p>
                </div>
            </div>

            {/* Trends Section */}
            <div style={styles.chartsRow}>
                <div style={styles.chartCard}>
                    <div style={styles.cardHeader}>
                        <TrendingUp size={18} color="#007bff" />
                        <h3 style={styles.cardTitle}>Study Engagement (Last 30 Days)</h3>
                    </div>
                    <div style={styles.chartWrapper}>
                        <ResponsiveContainer width="100%" height={250}>
                            <AreaChart data={engagementTrend}>
                                <defs>
                                    <linearGradient id="colorEngagement" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#007bff" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#007bff" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f3f5" />
                                <XAxis dataKey="date" hide />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                <Tooltip />
                                <Area type="monotone" dataKey="minutes" stroke="#007bff" strokeWidth={3} fillOpacity={1} fill="url(#colorEngagement)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div style={styles.chartCard}>
                    <div style={styles.cardHeader}>
                        <BarChart3 size={18} color="#f03e3e" />
                        <h3 style={styles.cardTitle}>Doubt Volumes (Last 30 Days)</h3>
                    </div>
                    <div style={styles.chartWrapper}>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={doubtsTrend}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f3f5" />
                                <XAxis dataKey="date" hide />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                <Tooltip />
                                <Bar dataKey="count" fill="#f03e3e" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Detailed Progress Table */}
            <div style={styles.tableSection}>
                <div style={styles.tableHeader}>
                    <h3 style={styles.tableTitle}>Student Performance Matrix</h3>
                    <div style={styles.tableControls}>
                        <div style={styles.searchBox}>
                            <Search size={16} />
                            <input
                                type="text"
                                placeholder="Filter by name..."
                                style={styles.searchInput}
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                <div style={styles.tableCard}>
                    <table style={styles.table}>
                        <thead>
                            <tr style={styles.thRow}>
                                <th style={styles.th}>Student</th>
                                <th style={styles.th}>Content Progress</th>
                                <th style={styles.th}>Time Invested</th>
                                <th style={styles.th}>Last Active</th>
                                <th style={styles.th}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredReport.map(student => (
                                <tr key={student.id} style={styles.tr}>
                                    <td style={styles.td}>
                                        <div style={styles.studentCell}>
                                            <div style={styles.avatarMini}>{student.name?.charAt(0)}</div>
                                            <div>
                                                <div style={styles.studentName}>{student.name}</div>
                                                <div style={styles.studentEmail}>{student.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={styles.td}>
                                        <div style={styles.progressCell}>
                                            <div style={styles.progressBar}>
                                                <div style={{
                                                    ...styles.progressFill,
                                                    width: `${(student.completedContent / (student.totalContentAccessed || 1)) * 100}%`
                                                }} />
                                            </div>
                                            <span style={styles.progressText}>
                                                {student.completedContent} / {student.totalContentAccessed} items
                                            </span>
                                        </div>
                                    </td>
                                    <td style={styles.td}>
                                        <div style={styles.statCell}>
                                            <Clock size={14} />
                                            <span>{Math.round(student.totalTimeSpent / 3600)}h {Math.round((student.totalTimeSpent % 3600) / 60)}m</span>
                                        </div>
                                    </td>
                                    <td style={styles.td}>
                                        <span style={styles.dateText}>
                                            {student.lastLoginAt ? new Date(student.lastLoginAt).toLocaleDateString() : 'Never'}
                                        </span>
                                    </td>
                                    <td style={styles.td}>
                                        <div style={styles.trendIndicator}>
                                            <ArrowUpRight size={16} color="#40c057" />
                                            <span style={{ color: '#40c057', fontSize: '13px', fontWeight: '700' }}>ACTV</span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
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
    chartsRow: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '24px'
    },
    chartCard: {
        backgroundColor: 'white',
        borderRadius: '24px',
        border: '1px solid #e9ecef',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
    },
    cardHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    cardTitle: {
        fontSize: '16px',
        fontWeight: '700',
        color: '#495057',
        margin: 0
    },
    chartWrapper: {
        flex: 1
    },
    tableSection: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
    },
    tableHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    tableTitle: {
        fontSize: '18px',
        fontWeight: '800',
        color: '#212529',
        margin: 0
    },
    tableControls: {
        display: 'flex',
        gap: '12px'
    },
    searchBox: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        backgroundColor: 'white',
        border: '1px solid #e9ecef',
        padding: '10px 16px',
        borderRadius: '12px',
        color: '#adb5bd'
    },
    searchInput: {
        border: 'none',
        outline: 'none',
        fontSize: '14px',
        width: '180px'
    },
    tableCard: {
        backgroundColor: 'white',
        borderRadius: '24px',
        border: '1px solid #e9ecef',
        overflow: 'hidden',
        boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
        textAlign: 'left'
    },
    th: {
        padding: '20px 24px',
        backgroundColor: '#f8f9fa',
        fontSize: '12px',
        fontWeight: '700',
        color: '#adb5bd',
        textTransform: 'uppercase',
        letterSpacing: '1px'
    },
    tr: {
        borderBottom: '1px solid #f8f9fa',
        '&:hover': {
            backgroundColor: '#fcfcfd'
        }
    },
    td: {
        padding: '16px 24px',
        verticalAlign: 'middle'
    },
    studentCell: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    avatarMini: {
        width: '32px',
        height: '32px',
        borderRadius: '8px',
        backgroundColor: '#f1f3f5',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: '700',
        fontSize: '14px',
        color: '#495057'
    },
    studentName: {
        fontSize: '14px',
        fontWeight: '700',
        color: '#212529'
    },
    studentEmail: {
        fontSize: '12px',
        color: '#adb5bd'
    },
    progressCell: {
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        width: '150px'
    },
    progressBar: {
        height: '6px',
        backgroundColor: '#e9ecef',
        borderRadius: '3px',
        overflow: 'hidden'
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#007bff',
        borderRadius: '3px'
    },
    progressText: {
        fontSize: '11px',
        color: '#adb5bd',
        fontWeight: '600'
    },
    statCell: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '14px',
        color: '#495057',
        fontWeight: '600'
    },
    dateText: {
        fontSize: '14px',
        color: '#adb5bd'
    },
    trendIndicator: {
        display: 'flex',
        alignItems: 'center',
        gap: '4px'
    },
    loading: {
        textAlign: 'center',
        padding: '100px',
        fontSize: '18px',
        color: '#adb5bd'
    }
}

export default Analytics
