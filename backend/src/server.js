import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/authRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import studentRoutes from './routes/studentRoutes.js'
import contentRoutes from './routes/contentRoutes.js'
import doubtRoutes from './routes/doubtRoutes.js'
import alertRoutes from './routes/alertRoutes.js'
import testRoutes from './routes/testRoutes.js'
import aiRoutes from './routes/aiRoutes.js'

// Load environment variables
dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health check route
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'TutorG Backend API - Step 3 Complete (Authentication)',
        timestamp: new Date().toISOString()
    })
})

// Register routes
app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/student', studentRoutes)
app.use('/api/content', contentRoutes)
app.use('/api/doubts', doubtRoutes)
app.use('/api/alerts', alertRoutes)
app.use('/api/tests', testRoutes)
app.use('/api/ai', aiRoutes)

// Start server
const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
    console.log(`Health check: http://localhost:${PORT}/api/health`)
})

// Handle server errors (especially port already in use)
server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        console.error(`\n❌ ERROR: Port ${PORT} is already in use!`)
        console.error(`\nTo fix this issue, either:`)
        console.error(`  1. Stop the existing process using port ${PORT}`)
        console.error(`  2. Change the PORT in your .env file`)
        console.error(`\nOn Windows PowerShell, run this command to kill the process:`)
        console.error(`  Get-NetTCPConnection -LocalPort ${PORT} | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force }\n`)
        process.exit(1)
    } else {
        console.error('Server error:', error)
        process.exit(1)
    }
})

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server')
    server.close(() => {
        console.log('HTTP server closed')
    })
})
