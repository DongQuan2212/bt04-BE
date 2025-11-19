import rateLimit from "express-rate-limit";

export const loginRateLimit = rateLimit({
    windowMs: 1*60*1000,
    max: 10,
    message: {
        success: false,
        message: "Bạn đã gửi yêu cầu đăng nhập quá nhiều lần. Thử lại sau 1 phút"
    },
    standardHeaders: true,
    legacyHeaders: false,
})

export const registerRateLimit = rateLimit({
    windowMs: 1*60*1000,
    max: 10,
    message: {
        success: false,
        message: "Bạn đã gửi yêu cầu đăng ký quá nhiều lần. Thử lại sau 1 phút"
    },
})
export const forgotPasswordRateLimit= rateLimit({
    windowMs: 1*60*1000,
    max: 10,
    message: {
        success: false,
        message: "Bạn đã yêu cầu reset password quá nhiều lần. Vui lòng thử lại sau"
    },
})
export const globalRateLimit = rateLimit({
    windowMs: 1 * 60 * 1000,  // 1 phút
    max: 100, // mỗi IP chỉ gọi tối đa 100 request/phút
    message: "Too many requests from this IP, please try again later.",
});
