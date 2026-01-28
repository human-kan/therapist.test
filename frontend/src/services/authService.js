// Authentication Service
// Handles all auth-related API calls

import axios from 'axios'

const API_BASE_URL = 'http://localhost:5000/api'

// Create axios instance with default config
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
})

// Add token to requests if it exists
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('authToken')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

const authService = {
    // Login user
    async login(email, password) {
        const response = await api.post('/auth/login', { email, password })

        // Store token and user data
        if (response.data.token) {
            localStorage.setItem('authToken', response.data.token)
            localStorage.setItem('user', JSON.stringify(response.data.user))
        }

        return response.data
    },

    // Logout user
    async logout() {
        try {
            await api.post('/auth/logout')
        } finally {
            // Always clear local storage
            localStorage.removeItem('authToken')
            localStorage.removeItem('user')
        }
    },

    // Get current user profile
    async getProfile() {
        const response = await api.get('/auth/profile')
        return response.data.user
    },

    // Check if user is authenticated
    isAuthenticated() {
        return !!localStorage.getItem('authToken')
    },

    // Get current user from localStorage
    getCurrentUser() {
        const userStr = localStorage.getItem('user')
        return userStr ? JSON.parse(userStr) : null
    },

    // Get user role
    getRole() {
        const user = this.getCurrentUser()
        return user ? user.role : null
    },

    // Get auth token
    getToken() {
        return localStorage.getItem('authToken')
    }
}

// Export the configured api instance for use in other services/components
export { api }

export default authService
