const adminMiddleware = (req, res, next) => {
    try {
        // Defensive check: Ensure authMiddleware was executed before this
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required before role verification.'
            });
        }

        // Check if user has admin privileges
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access Denied. Admin privileges required.'
            });
        }

        next();
    } catch (error) {
        console.error('Admin Middleware Error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
};

module.exports = adminMiddleware;