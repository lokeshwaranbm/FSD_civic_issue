"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = requireAuth;
exports.requireRole = requireRole;
const jwt_1 = require("../utils/jwt");
function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
    }
    const token = authHeader.slice(7);
    try {
        req.auth = (0, jwt_1.verifyAuthToken)(token);
        next();
    }
    catch {
        res.status(401).json({ message: 'Invalid or expired token' });
    }
}
function requireRole(...allowedRoles) {
    return (req, res, next) => {
        const role = req.auth?.role;
        if (!role || !allowedRoles.includes(role)) {
            res.status(403).json({ message: 'Forbidden' });
            return;
        }
        next();
    };
}
