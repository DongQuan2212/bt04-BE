import User from "../models/user.js";


export const updateProfileService = async (userId, data) => {
    try {
        // Nếu có birthday từ FE (dayjs), convert về Date
        if (data.birthday) {
            data.birthday = new Date(data.birthday);
        }

        // Chỉ cập nhật các field được phép
        const allowedFields = [
            "name",
            "phone",
            "gender",
            "birthday",
            "bio",
            "avatar",
            "address"
        ];

        const updateData = {};
        allowedFields.forEach((field) => {
            if (data[field] !== undefined) {
                updateData[field] = data[field];
            }
        });

        const user = await User.findByIdAndUpdate(userId, updateData, {
            new: true,
        }).select("-password -resetToken -resetTokenExpire");

        if (!user) return { success: false, message: "User không tồn tại" };

        return { success: true, user };
    } catch (err) {
        return { success: false, message: err.message };
    }
};
