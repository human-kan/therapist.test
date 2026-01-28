// Role-based Access Control Middleware
// Checks if user has required role

export const requireAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            error: 'Unauthorized',
            message: 'Authentication required'
        })
    }

    if (req.user.role !== 'admin') {
        return res.status(403).json({
            error: 'Forbidden',
            message: 'Admin access required'
        })
    }

    next()
}

export const requireStudent = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            error: 'Unauthorized',
            message: 'Authentication required'
        })
    }

    if (req.user.role !== 'student') {
        return res.status(403).json({
            error: 'Forbidden',
            message: 'Student access required'
        })
    }

    next()
}
