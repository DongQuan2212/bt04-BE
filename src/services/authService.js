import User from "../models/user.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import crypto from "crypto";

export const registerService = async ({ name, email, password }) => {
    const exist = await User.findOne({ email });
    if (exist) return { success: false, message: "Email đã tồn tại" };

    const hash = await bcrypt.hash(password, 10);

    await User.create({ name, email, password: hash });

    return { success: true, message: "Đăng ký thành công" };
};
export const loginService = async ({ email, password }) => {
    const user = await User.findOne({ email });
    if (!user) return { success: false, message: "User không tồn tại" };

    const match = await bcrypt.compare(password, user.password);
    if (!match) return { success: false, message: "Sai mật khẩu" };

    const token = jwt.sign(
        { id: user._id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );

    return {
        success: true,
        token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            phone: user.phone,
            gender: user.gender,
            birthday: user.birthday,
            bio: user.bio,
            address: user.address,
            role: user.role,
        }
    };

};
// services/auth.service.js


export const sendMail = async ({ to, subject, html }) => {
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT,
        auth: {
            user: process.env.SMTP_USER,  // api
            pass: process.env.SMTP_PASS,  // token từ Mailtrap
        },
    });

    await transporter.sendMail({
        from: `"Support" <hello@demomailtrap.co>`, // ✅ email hợp lệ, không để "api"
        to,
        subject,
        html,
    });
};

export const forgotPasswordService = async (email) => {
    const user = await User.findOne({ email });
    if (!user) return { success: false, message: "Email không tồn tại" };

    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetToken = resetToken;
    user.resetTokenExpire = Date.now() + 10 * 60 * 1000; // 10 phút
    await user.save();

    const link = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    await sendMail({
        to: email,
        subject: "Reset Password",
        html: `<a href="${link}">Click vào đây để đặt lại mật khẩu</a>`,
    });

    return { success: true, message: "Đã gửi email reset password" };
};


export const resetPasswordService = async (token, password) => {
    const user = await User.findOne({
        resetToken: token,
        resetTokenExpire: { $gt: Date.now() }
    });

    if (!user) return { success: false, message: "Token không hợp lệ" };

    const hash = await bcrypt.hash(password, 10);

    user.password = hash;
    user.resetToken = undefined;
    user.resetTokenExpire = undefined;

    await user.save();

    return { success: true, message: "Đặt lại mật khẩu thành công" };
};

export const updateProfileService = async (userId, data) => {
    if (data.birthday) data.birthday = new Date(data.birthday);

    const user = await User.findByIdAndUpdate(userId, data, { new: true });
    return { success: true, user };
};

