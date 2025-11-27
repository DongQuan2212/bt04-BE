// middleware/protect.js
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer ")
    ) {
        token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
        return res
            .status(401)
            .json({ success: false, message: "Không có quyền truy cập" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id).select("-password");
        if (!user) {
            return res
                .status(401)
                .json({ success: false, message: "Người dùng không tồn tại" });
        }

        if (!user.isActive) {
            return res
                .status(403)
                .json({ success: false, message: "Tài khoản đã bị khóa" });
        }

        req.user = user; // ← quan trọng: gắn user vào req để dùng ở controller
        next();
    } catch (err) {
        return res
            .status(401)
            .json({ success: false, message: "Token không hợp lệ hoặc hết hạn" });
    }
};
