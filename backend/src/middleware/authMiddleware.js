// Authentication Middleware
// Verifies JWT token and attaches user to request

import { supabase, supabaseAdmin } from '../config/database.js'

export const requireAuth = async (req, res, next) => {
    try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'No token provided'
            })
        }

        const token = authHeader.split(' ')[1]

        // Verify token with Supabase
        const { data: { user }, error } = await supabase.auth.getUser(token)

        if (error || !user) {
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'Invalid or expired token'
            })
        }

        // Get user role and details from our users table using ADMIN client
        // We trust the user ID because Supabase verified the token signature above
        const { data: userData, error: userError } = await supabaseAdmin
            .from('users')
            .select('*')
            .eq('id', user.id)
            .single()

        if (userError || !userData) {
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'User not found in database'
            })
        }

        // Check if user account is active
        if (userData.status !== 'active') {
            return res.status(403).json({
                error: 'Forbidden',
                message: 'Account is inactive'
            })
        }

        // Attach user to request
        req.user = {
            id: user.id,
            email: user.email,
            role: userData.role,
            full_name: userData.full_name,
            status: userData.status,
            last_login_at: userData.last_login_at
        }

        next()
    } catch (error) {
        console.error('Auth middleware error:', error)
        return res.status(500).json({
            error: 'Internal Server Error',
            message: 'Authentication failed'
        })
    }
}
