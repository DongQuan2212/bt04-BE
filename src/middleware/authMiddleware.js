import jwt from "jsonwebtoken";

// Kiểm tra token và gắn user info vào req.user
export const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization; // "Bearer <token>"
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ success: false, message: "Token không hợp lệ" });
    }
    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // id, email, role
        next();
    } catch (err) {
        return res.status(403).json({ success: false, message: "Token hết hạn hoặc không hợp lệ" });
    }
};
// Kiểm tra role
export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Chưa đăng nhập" });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ success: false, message: "Bạn không có quyền truy cập" });
        }

        next();
    };
};
