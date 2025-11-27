// services/profile.service.js
import User from "../models/User.js";

export const getMyProfile = async (userId) => {
    return await User.findById(userId).select(
        "-password -resetToken -resetTokenExpire -__v"
    );
};

const allowedFields = [
    "name",
    "phone",
    "avatar",
    "gender",
    "birthday",
    "bio",
    "address", // ← sub-schema sẽ tự merge
];

export const updateMyProfile = async (userId, updateData) => {
    const updates = {};

    for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
            updates[field] = updateData[field];
        }
    }

    // Kiểm tra phone trùng
    if (updates.phone) {
        const exist = await User.findOne({
            phone: updates.phone,
            _id: { $ne: userId },
        });
        if (exist) throw new Error("Số điện thoại đã được sử dụng");
    }

    const user = await User.findByIdAndUpdate(
        userId,
        { $set: updates },
        { new: true, runValidators: true }
    ).select("-password -resetToken -resetTokenExpire -__v");

    return user;
};
