// Backend Authentication Tests
// Tests all auth endpoints and role-based access control

import { supabase, supabaseAdmin } from './src/config/database.js'
import axios from 'axios'

const API_BASE = 'http://localhost:5000/api'

// Test credentials (must be created in Supabase first)
const ADMIN_EMAIL = 'admin@tutorg.com'
const ADMIN_PASSWORD = 'admin123'
const STUDENT_EMAIL = 'student@tutorg.com'
const STUDENT_PASSWORD = 'student123'

let adminToken = null
let studentToken = null

console.log('🧪 Testing Authentication System\n')

async function testLogin() {
    console.log('📋 Test 1: Login Endpoints')
    console.log('─'.repeat(50))

    try {
        // Test admin login
        const adminResponse = await axios.post(`${API_BASE}/auth/login`, {
            email: ADMIN_EMAIL,
            password: ADMIN_PASSWORD
        })

        if (adminResponse.data.token && adminResponse.data.user.role === 'admin') {
            adminToken = adminResponse.data.token
            console.log('✓ Admin login successful')
            console.log(`  Email: ${adminResponse.data.user.email}`)
            console.log(`  Role: ${adminResponse.data.user.role}`)
        } else {
            console.log('❌ Admin login failed - invalid response')
            return false
        }

        // Test student login
        const studentResponse = await axios.post(`${API_BASE}/auth/login`, {
            email: STUDENT_EMAIL,
            password: STUDENT_PASSWORD
        })

        if (studentResponse.data.token && studentResponse.data.user.role === 'student') {
            studentToken = studentResponse.data.token
            console.log('✓ Student login successful')
            console.log(`  Email: ${studentResponse.data.user.email}`)
            console.log(`  Role: ${studentResponse.data.user.role}`)
        } else {
            console.log('❌ Student login failed - invalid response')
            return false
        }

        // Test invalid login
        try {
            await axios.post(`${API_BASE}/auth/login`, {
                email: 'wrong@test.com',
                password: 'wrongpassword'
            })
            console.log('❌ Invalid login should have failed')
            return false
        } catch (error) {
            if (error.response?.status === 401) {
                console.log('✓ Invalid login correctly rejected')
            } else {
                console.log('❌ Unexpected error on invalid login')
                return false
            }
        }

        return true
    } catch (error) {
        console.log('❌ Login test failed:', error.message)
        return false
    }
}

async function testProtectedRoutes() {
    console.log('\n📋 Test 2: Protected Routes (Auth Required)')
    console.log('─'.repeat(50))

    try {
        // Test accessing protected route without token
        try {
            await axios.get(`${API_BASE}/auth/profile`)
            console.log('❌ Should require authentication')
            return false
        } catch (error) {
            if (error.response?.status === 401) {
                console.log('✓ Unauthenticated request correctly rejected')
            } else {
                console.log('❌ Unexpected error:', error.response?.status)
                return false
            }
        }

        // Test accessing with valid token
        const profileResponse = await axios.get(`${API_BASE}/auth/profile`, {
            headers: { Authorization: `Bearer ${adminToken}` }
        })

        if (profileResponse.data.user) {
            console.log('✓ Authenticated request successful')
        } else {
            console.log('❌ Profile request failed')
            return false
        }

        return true
    } catch (error) {
        console.log('❌ Protected routes test failed:', error.message)
        return false
    }
}

async function testRoleBasedAccess() {
    console.log('\n📋 Test 3: Role-Based Access Control')
    console.log('─'.repeat(50))

    try {
        // Test 3a: Admin can access admin routes
        const adminDashResponse = await axios.get(`${API_BASE}/admin/dashboard`, {
            headers: { Authorization: `Bearer ${adminToken}` }
        })

        if (adminDashResponse.status === 200) {
            console.log('✓ Admin can access admin routes')
        } else {
            console.log('❌ Admin access to admin routes failed')
            return false
        }

        // Test 3b: Student CANNOT access admin routes
        try {
            await axios.get(`${API_BASE}/admin/dashboard`, {
                headers: { Authorization: `Bearer ${studentToken}` }
            })
            console.log('❌ Student should NOT access admin routes')
            return false
        } catch (error) {
            if (error.response?.status === 403) {
                console.log('✓ Student correctly blocked from admin routes')
            } else {
                console.log('❌ Unexpected error:', error.response?.status)
                return false
            }
        }

        // Test 3c: Student can access student routes
        const studentContentResponse = await axios.get(`${API_BASE}/student/content`, {
            headers: { Authorization: `Bearer ${studentToken}` }
        })

        if (studentContentResponse.status === 200) {
            console.log('✓ Student can access student routes')
        } else {
            console.log('❌ Student access to student routes failed')
            return false
        }

        // Test 3d: Admin CANNOT access student routes
        try {
            await axios.get(`${API_BASE}/student/content`, {
                headers: { Authorization: `Bearer ${adminToken}` }
            })
            console.log('❌ Admin should NOT access student routes')
            return false
        } catch (error) {
            if (error.response?.status === 403) {
                console.log('✓ Admin correctly blocked from student routes')
            } else {
                console.log('❌ Unexpected error:', error.response?.status)
                return false
            }
        }

        return true
    } catch (error) {
        console.log('❌ Role-based access test failed:', error.message)
        return false
    }
}

async function runAllTests() {
    const results = []

    results.push(await testLogin())
    results.push(await testProtectedRoutes())
    results.push(await testRoleBasedAccess())

    console.log('\n' + '='.repeat(50))
    console.log('📊 TEST SUMMARY')
    console.log('='.repeat(50))

    const passed = results.filter(r => r).length
    const total = results.length

    if (passed === total) {
        console.log(`✅ All ${total} test suites PASSED`)
        console.log('\n🎉 Authentication system is working correctly!\n')
    } else {
        console.log(`❌ ${total - passed} of ${total} test suite(s) FAILED`)
        console.log('\n⚠️  Please fix the failing tests before proceeding\n')
    }

    process.exit(passed === total ? 0 : 1)
}

runAllTests()
