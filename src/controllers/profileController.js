import jwt from "jsonwebtoken";
import { updateProfileService } from "../services/profileService.js";
import User from "../models/user.js";

export const profileController = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id).select(
            "-password -resetToken -resetTokenExpire"
        );

        if (!user)
            return res.status(404).json({ success: false, message: "User not found" });

        res.json({ success: true, user });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Controller update profile
export const updateProfileController = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const result = await updateProfileService(decoded.id, req.body);
        if (!result.success) return res.status(400).json(result);

        res.json(result);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
