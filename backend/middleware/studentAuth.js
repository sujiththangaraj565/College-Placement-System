
const jwt = require("jsonwebtoken");

const studentAuth = (req, res, next) => {
    try {
        // Get token from request header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Access denied. Please login as a student."
            });
        }

        const token = authHeader.split(" ")[1];

        // Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Prevent admin tokens from accessing student APIs
        if (decoded.role === "Admin" || !decoded.id) {
            return res.status(403).json({
                message: "Student permission required."
            });
        }

        req.studentId = decoded.id;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

module.exports = studentAuth;

