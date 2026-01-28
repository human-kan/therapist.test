import React, { useState, useEffect } from 'react'
import {
    Cpu,
    Save,
    Key,
    FileText,
    Zap,
    ShieldCheck,
    Settings2
} from 'lucide-react'
import { api } from '../../services/authService'

function AIConfig() {
    const [config, setConfig] = useState({
        gemini_api_key: '',
        system_prompt: '',
        teaching_style: 'Professional and encouraging',
        notes_pdf_url: ''
    })
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [showKey, setShowKey] = useState(false)

    useEffect(() => {
        fetchConfig()
    }, [])

    const fetchConfig = async () => {
        try {
            setLoading(true)
            const res = await api.get('/ai/config')
            if (res.data.config) {
                setConfig(res.data.config)
            }
        } catch (err) {
            console.error('Failed to fetch AI config:', err)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            setSaving(true)
            await api.post('/ai/config', config)
            alert('AI Configuration updated successfully!')
        } catch (err) {
            console.error('Failed to update AI config:', err)
            alert('Failed to update configuration')
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <div style={styles.loading}>Loading AI Matrix...</div>

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div style={styles.titleSection}>
                    <h1 style={styles.title}>AI Teacher Configuration</h1>
                    <p style={styles.subtitle}>Fine-tune the behavior and brain of your platform's AI</p>
                </div>
            </div>

            <div style={styles.grid}>
                <div style={styles.mainPanel}>
                    <form onSubmit={handleSubmit} style={styles.formCard}>
                        {/* API KEY */}
                        <div style={styles.section}>
                            <div style={styles.sectionHeader}>
                                <Key size={20} color="#007bff" />
                                <h3 style={styles.sectionTitle}>Authentication</h3>
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Gemini API Key</label>
                                <div style={styles.keyInputWrapper}>
                                    <input
                                        type={showKey ? "text" : "password"}
                                        placeholder="Enter your Google Gemini API Key"
                                        style={styles.input}
                                        value={config.gemini_api_key || ''}
                                        onChange={e => setConfig({ ...config, gemini_api_key: e.target.value })}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowKey(!showKey)}
                                        style={styles.toggleBtn}
                                    >
                                        {showKey ? 'Hide' : 'Show'}
                                    </button>
                                </div>
                                <p style={styles.hint}>Get your key from <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" style={styles.link}>Google AI Studio</a></p>
                            </div>
                        </div>

                        {/* SYSTEM PROMPT */}
                        <div style={styles.section}>
                            <div style={styles.sectionHeader}>
                                <Cpu size={20} color="#007bff" />
                                <h3 style={styles.sectionTitle}>Logic & Personality</h3>
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>System Instructions (Prompt)</label>
                                <textarea
                                    placeholder="Tell the AI how to behave..."
                                    style={styles.textarea}
                                    value={config.system_prompt || ''}
                                    onChange={e => setConfig({ ...config, system_prompt: e.target.value })}
                                    required
                                />
                                <p style={styles.hint}>This determines the fundamental behavior and knowledge boundaries of the AI Teacher.</p>
                            </div>

                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Teaching Style</label>
                                <select
                                    style={styles.select}
                                    value={config.teaching_style || 'Professional and encouraging'}
                                    onChange={e => setConfig({ ...config, teaching_style: e.target.value })}
                                >
                                    <option value="Professional and encouraging">Professional & Encouraging</option>
                                    <option value="Socratic and questioning">Socratic (Asks questions to lead to answer)</option>
                                    <option value="Strict and concise">Strict & Concise</option>
                                    <option value="Fun and friendly">Fun & Friendly</option>
                                </select>
                            </div>
                        </div>

                        <div style={styles.actions}>
                            <button type="submit" disabled={saving} style={styles.saveBtn}>
                                <Save size={18} />
                                <span>{saving ? 'Saving Changes...' : 'Save Configuration'}</span>
                            </button>
                        </div>
                    </form>
                </div>

                <div style={styles.sidePanel}>
                    <div style={styles.infoCard}>
                        <div style={styles.infoIcon}><Zap size={24} color="#fab005" /></div>
                        <h4>Quick Tips</h4>
                        <ul style={styles.tipList}>
                            <li>Be specific about what the AI should NOT do (e.g., "Don't solve math problems directly").</li>
                            <li>Include the subjects it should focus on.</li>
                            <li>Mention that it should refer students to their uploaded notes.</li>
                        </ul>
                    </div>

                    <div style={styles.statusCard}>
                        <div style={styles.statusRow}>
                            <div style={styles.statusDot} />
                            <span>AI Engine: <strong>Gemini 1.5 Flash</strong></span>
                        </div>
                        <div style={styles.statusRow}>
                            <ShieldCheck size={16} color="#40c057" />
                            <span>Security: <strong>Admin Only Access</strong></span>
                        </div>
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
        gridTemplateColumns: '2fr 1fr',
        gap: '40px',
        alignItems: 'start'
    },
    mainPanel: {},
    formCard: {
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '32px',
        border: '1px solid #e9ecef',
        boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
    },
    section: {
        marginBottom: '40px'
    },
    sectionHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '24px',
        paddingBottom: '12px',
        borderBottom: '1px solid #f8f9fa'
    },
    sectionTitle: {
        fontSize: '18px',
        fontWeight: '700',
        margin: 0
    },
    inputGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        marginBottom: '24px'
    },
    label: {
        fontSize: '14px',
        fontWeight: '700',
        color: '#495057'
    },
    keyInputWrapper: {
        display: 'flex',
        gap: '12px'
    },
    input: {
        flex: 1,
        padding: '14px 18px',
        borderRadius: '16px',
        border: '1px solid #dee2e6',
        fontSize: '15px',
        outline: 'none',
        backgroundColor: '#fcfcfd',
        '&:focus': { borderColor: '#007bff', backgroundColor: 'white' }
    },
    toggleBtn: {
        padding: '0 16px',
        borderRadius: '16px',
        border: '1px solid #dee2e6',
        backgroundColor: 'white',
        fontSize: '13px',
        fontWeight: '700',
        color: '#495057',
        cursor: 'pointer'
    },
    textarea: {
        padding: '18px',
        borderRadius: '16px',
        border: '1px solid #dee2e6',
        fontSize: '15px',
        lineHeight: '1.6',
        outline: 'none',
        minHeight: '200px',
        backgroundColor: '#fcfcfd',
        fontFamily: 'inherit',
        resize: 'vertical',
        '&:focus': { borderColor: '#007bff', backgroundColor: 'white' }
    },
    select: {
        padding: '14px 18px',
        borderRadius: '16px',
        border: '1px solid #dee2e6',
        fontSize: '15px',
        outline: 'none',
        backgroundColor: '#fcfcfd'
    },
    hint: {
        fontSize: '12px',
        color: '#adb5bd',
        margin: 0
    },
    link: {
        color: '#007bff',
        textDecoration: 'none',
        fontWeight: '600'
    },
    actions: {
        display: 'flex',
        justifyContent: 'flex-end',
        marginTop: '20px'
    },
    saveBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '16px 32px',
        backgroundColor: '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '14px',
        fontSize: '16px',
        fontWeight: '700',
        cursor: 'pointer',
        boxShadow: '0 8px 20px rgba(0,123,255,0.2)'
    },
    sidePanel: {
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
    },
    infoCard: {
        backgroundColor: '#fffbeb',
        padding: '32px',
        borderRadius: '28px',
        border: '1px solid #fef3c7'
    },
    infoIcon: {
        marginBottom: '16px'
    },
    tipList: {
        padding: 0,
        margin: '16px 0 0 16px',
        fontSize: '14px',
        color: '#92400e',
        lineHeight: '1.6',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
    },
    statusCard: {
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '24px',
        border: '1px solid #e9ecef',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
    },
    statusRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        fontSize: '13px',
        color: '#495057'
    },
    statusDot: {
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        backgroundColor: '#40c057',
        boxShadow: '0 0 0 4px rgba(64,192,87,0.1)'
    },
    loading: {
        textAlign: 'center',
        padding: '100px',
        fontSize: '18px',
        color: '#adb5bd'
    }
}

export default AIConfig
