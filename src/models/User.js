// models/User.js
import mongoose from "mongoose";

// 1. PHẢI KHAI BÁO addressSchema TRƯỚC
const addressSchema = new mongoose.Schema(
    {
        street: { type: String, default: "" },
        ward: { type: String, default: "" },
        district: { type: String, default: "" },
        city: { type: String, default: "" },
        country: { type: String, default: "Việt Nam" },
        isDefault: { type: Boolean, default: false },
    },
    { _id: false }
);

// 2. SAU ĐÓ MỚI DÙNG TRONG userSchema
const userSchema = new mongoose.Schema(
    {
        name: { type: String, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true },
        password: { type: String, required: true },
        role: {
            type: String,
            enum: ["user", "staff", "admin"],
            default: "user",
        },

        avatar: {
            type: String,
            default: "https://example.com/default-avatar.jpg",
        },
        phone: { type: String, sparse: true, unique: true },
        gender: {
            type: String,
            enum: ["male", "female", "other", null],
            default: null,
        },
        birthday: { type: Date, default: null },
        bio: { type: String, maxlength: 500, default: "" },

        // ĐÚNG RỒI – addressSchema đã tồn tại
        address: { type: addressSchema, default: () => ({}) },

        isVerified: { type: Boolean, default: false },
        isActive: { type: Boolean, default: true },
        lastLoginAt: { type: Date },

        resetToken: String,
        resetTokenExpire: Date,
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("User", userSchema);
