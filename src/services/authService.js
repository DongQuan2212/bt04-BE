// services/auth.service.js
import User from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import crypto from "crypto";

// Cấu hình nodemailer (chỉ tạo 1 lần)
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

export const registerService = async ({ name, email, password }) => {
    const exist = await User.findOne({ email });
    if (exist) {
        return { success: false, message: "Email đã tồn tại" };
    }

    const hash = await bcrypt.hash(password, 12); // 12 tốt hơn 10 một chút
    const user = await User.create({ name, email, password: hash });

    return {
        success: true,
        message: "Đăng ký thành công",
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    };
};

export const loginService = async ({ email, password }) => {
    const user = await User.findOne({ email }).select("+password"); // cần password để compare
    if (!user) {
        return { success: false, message: "Email hoặc mật khẩu không đúng" };
    }

    if (!user.isActive) {
        return { success: false, message: "Tài khoản đã bị khóa" };
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
        return { success: false, message: "Email hoặc mật khẩu không đúng" };
    }

    // Cập nhật lần đăng nhập cuối
    user.lastLoginAt = new Date();
    await user.save();

    const token = jwt.sign(
        {
            id: user._id,
            email: user.email,
            role: user.role,           // QUAN TRỌNG: thêm role vào token
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }          // 1d → 7d cho tiện dev, production có thể 1d + refresh token
    );

    // Trả về thông tin user (không có password)
    const userInfo = {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        isVerified: user.isVerified,
    };

    return { success: true, token, user: userInfo };
};

export const sendMail = async ({ to, subject, html }) => {
    await transporter.sendMail({
        from: `"Your App Name" <no-reply@yourdomain.com>`,
        to,
        subject,
        html,
    });
};

export const forgotPasswordService = async (email) => {
    const user = await User.findOne({ email });
    if (!user) {
        // Luôn trả về success để tránh lộ thông tin ai có tài khoản
        return { success: true, message: "Nếu email tồn tại, chúng tôi đã gửi link đặt lại mật khẩu" };
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

    user.resetToken = hashedToken;
    user.resetTokenExpire = Date.now() + 15 * 60 * 1000; // 15 phút
    await user.save({ validateBeforeSave: false });

    const link = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;
    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd;">
      <h2>Đặt lại mật khẩu</h2>
      <p>Xin chào ${user.name || ""},</p>
      <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.</p>
      <p>Nhấn vào nút bên dưới để đặt lại (link chỉ có hiệu lực trong 15 phút):</p>
      <a href="${link}" style="display: inline-block; padding: 12px 24px; background: #007bff; color: white; text-decoration: none; border-radius: 6px;">
        Đặt lại mật khẩu
      </a>
      <p>Nếu bạn không yêu cầu, vui lòng bỏ qua email này.</p>
      <hr>
      <small>© 2025 Your App Name. All rights reserved.</small>
    </div>
  `;

    await sendMail({
        to: email,
        subject: "Đặt lại mật khẩu - Your App Name",
        html,
    });

    return { success: true, message: "Nếu email tồn tại, chúng tôi đã gửi link đặt lại mật khẩu" };
};

export const resetPasswordService = async (token, password) => {
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
        resetToken: hashedToken,
        resetTokenExpire: { $gt: Date.now() },
    });

    if (!user) {
        return { success: false, message: "Token không hợp lệ hoặc đã hết hạn" };
    }

    user.password = await bcrypt.hash(password, 12);
    user.resetToken = undefined;
    user.resetTokenExpire = undefined;
    await user.save();

    return { success: true, message: "Đặt lại mật khẩu thành công" };
};
