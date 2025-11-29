import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        avatar: { type: String }, // URL avatar
        phone: { type: String },
        gender: { type: String, enum: ["male", "female", "other"], default: "male" },
        birthday: { type: Date },
        bio: { type: String, maxlength: 500 },
        role: { type: String, enum: ["user", "admin", "staff"], default: "user" },
        address: {
            street: { type: String },
            ward: { type: String },
            district: { type: String },
            city: { type: String },
            country: { type: String, default: "Việt Nam" },
        },
        resetToken: { type: String },
        resetTokenExpire: { type: Date },
    },
    { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", userSchema);
