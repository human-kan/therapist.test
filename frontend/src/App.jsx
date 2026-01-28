import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import RequestAccess from './pages/RequestAccess'
import AdminLayout from './components/admin/AdminLayout'
import AdminOverview from './pages/admin/AdminOverview'
import StudentManagement from './pages/admin/StudentManagement'
import StudentRequests from './pages/admin/StudentRequests'
import ContentManagement from './pages/admin/ContentManagement'
import Analytics from './pages/admin/Analytics'
import DoubtSupport from './pages/admin/DoubtSupport'
import AlertManagement from './pages/admin/AlertManagement'
import TestManagement from './pages/admin/TestManagement'
import AIConfig from './pages/admin/AIConfig'
import StudentDashboard from './pages/student/StudentDashboard'
import ProtectedRoute from './components/ProtectedRoute'
import authService from './services/authService'

function App() {
    // Check if user is authenticated to determine default route
    const isAuthenticated = authService.isAuthenticated()
    const userRole = authService.getRole()

    // Determine redirect path based on authentication and role
    const getDefaultRedirect = () => {
        if (!isAuthenticated) return '/login'
        if (userRole === 'admin') return '/admin'
        if (userRole === 'student') return '/student'
        return '/login'
    }

    return (
        <BrowserRouter>
            <Routes>
                {/* Public routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/request-access" element={<RequestAccess />} />

                {/* Protected Admin Routes */}
                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <AdminLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route index element={<AdminOverview />} />
                    <Route path="students" element={<StudentManagement />} />
                    <Route path="requests" element={<StudentRequests />} />
                    <Route path="content" element={<ContentManagement />} />
                    <Route path="analytics" element={<Analytics />} />
                    <Route path="doubts" element={<DoubtSupport />} />
                    <Route path="alerts" element={<AlertManagement />} />
                    <Route path="tests" element={<TestManagement />} />
                    <Route path="ai-config" element={<AIConfig />} />
                </Route>

                {/* Protected Student Routes */}
                <Route
                    path="/student"
                    element={
                        <ProtectedRoute allowedRoles={['student']}>
                            <StudentDashboard />
                        </ProtectedRoute>
                    }
                />

                {/* Default route - redirect based on auth status */}
                <Route path="/" element={<Navigate to={getDefaultRedirect()} replace />} />

                {/* Catch all - redirect to default */}
                <Route path="*" element={<Navigate to={getDefaultRedirect()} replace />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App
