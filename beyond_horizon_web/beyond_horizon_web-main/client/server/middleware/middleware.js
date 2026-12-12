const jwt = require('jsonwebtoken');
const execute = require("../db");


const userAuth = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(403).json({ error: 'Unauthorized: No token provided' });
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const email = decoded.email;

        const rows = await execute('SELECT id, email, kit_number FROM users WHERE email = ?', [email]);
        if (rows.length === 0) {
            return res.status(403).json({ error: 'Unauthorized: User not found' });
        }

        req.user = {
            id: rows[0].id,
            role: rows[0].role || 'user',
            email: rows[0].email,
            kit_number: rows[0].kit_number
        };
        next();
    } catch (err) {
        console.error('User Token verification error:', err);
        return res.status(403).json({ error: 'Unauthorized: Invalid user token' });
    }
};

const adminAuth = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Unauthorized: No token provided" });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const email = decoded.email;

        const rows = await execute(
            "SELECT id, email, role FROM admin WHERE email = ?",
            [email]
        );

        if (rows.length === 0) {
            return res.status(403).json({ error: "Unauthorized: Admin not found" });
        }

        if (rows[0].role !== "admin") {
            return res.status(403).json({ error: "Access denied: Admins only" });
        }

        req.admin = {
            id: rows[0].id,
            role: rows[0].role,
            email: rows[0].email,
        };

        next();
    } catch (err) {
        console.error("Admin token verification error:", err.message);
        return res.status(403).json({ error: "Unauthorized: Invalid or expired token" });
    }
};
const consultantAuth = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Unauthorized: No token provided" });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const email = decoded.email;

        const rows = await execute(
            "SELECT id, email FROM consultants WHERE email = ?",
            [email]
        );

        if (rows.length === 0) {
            return res.status(403).json({ error: "Unauthorized: consultants not found" });
        }

        

        req.consultant = {
            id: rows[0].id,
            role: "consultant",
            email: rows[0].email,
        };

        next();
    } catch (err) {
        console.error("consultants token verification error:", err.message);
        return res.status(403).json({ error: "Unauthorized: Invalid or expired token" });
    }
};

module.exports = { userAuth, adminAuth, consultantAuth };