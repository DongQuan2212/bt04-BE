import jwt from "jsonwebtoken";
import User from "../models/User.js"; // chỉnh lại path theo project

const protect = async (req, res, next) => {
    try {
        let token;

        // Lấy token từ header: Authorization: Bearer xxx
        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith("Bearer")
        ) {
            token = req.headers.authorization.split(" ")[1];
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Bạn chưa đăng nhập hoặc thiếu token"
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Tìm user từ token
        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Người dùng không tồn tại"
            });
        }

        // Gắn user vào req để dùng tiếp
        req.user = user;

        next();
    } catch (error) {
        console.error("Protect error:", error);
        return res.status(401).json({
            success: false,
            message: "Token không hợp lệ hoặc đã hết hạn"
        });
    }
};

export default protect;
