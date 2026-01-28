// Authentication Controller
// Handles login, logout, and user profile

import { supabase, supabaseAdmin } from '../config/database.js'

export const login = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                error: 'Bad Request',
                message: 'Email and password are required'
            })
        }

        // Authenticate with Supabase (Client checks credentials)
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        })

        if (error) {
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'Invalid email or password'
            })
        }

        // Get user details from our users table using ADMIN client
        // This bypasses RLS policies to ensure we can always read the role
        const { data: userData, error: userError } = await supabaseAdmin
            .from('users')
            .select('*')
            .eq('id', data.user.id)
            .single()

        if (userError || !userData) {
            console.error('User found in Auth but not in public.users table:', data.user.id)
            return res.status(404).json({
                error: 'Not Found',
                message: 'User profile not found. Please contact admin.'
            })
        }

        // Check if account is active
        if (userData.status !== 'active') {
            // Sign out the user
            await supabase.auth.signOut()
            return res.status(403).json({
                error: 'Forbidden',
                message: 'Account is inactive'
            })
        }

        // Update last login timestamp using ADMIN client
        await supabaseAdmin
            .from('users')
            .update({ last_login_at: new Date().toISOString() })
            .eq('id', userData.id)

        // Return token and user data
        res.json({
            message: 'Login successful',
            token: data.session.access_token,
            user: {
                id: userData.id,
                email: userData.email,
                role: userData.role,
                full_name: userData.full_name,
                status: userData.status,
                last_login_at: userData.last_login_at // Return previous last login for alert logic
            }
        })
    } catch (error) {
        console.error('Login error:', error)
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Login failed'
        })
    }
}

export const logout = async (req, res) => {
    try {
        // Supabase handles logout client-side
        // This endpoint mainly for consistency
        res.json({
            message: 'Logout successful'
        })
    } catch (error) {
        console.error('Logout error:', error)
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Logout failed'
        })
    }
}

export const getProfile = async (req, res) => {
    try {
        // User is already attached by requireAuth middleware
        res.json({
            user: req.user
        })
    } catch (error) {
        console.error('Get profile error:', error)
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to get profile'
        })
    }
}
