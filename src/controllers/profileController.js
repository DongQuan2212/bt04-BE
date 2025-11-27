// controllers/profileController.js
import { getMyProfile, updateMyProfile } from "../services/profileService.js";


export const getProfile = async (req, res) => {
    try {
        const user = await getMyProfile(req.user._id);
        res.json({ success: true, user });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const user = await updateMyProfile(req.user._id, req.body); // ← gọi từ service
        res.json({
            success: true,
            message: "Cập nhật hồ sơ thành công",
            user,
        });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};
