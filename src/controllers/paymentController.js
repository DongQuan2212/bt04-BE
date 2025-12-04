// controllers/paymentController.js
import { createPaymentUrl, handleVnpayIpn } from "../services/paymentService.js";
import Payment from "../models/Payment.js";
import Booking from "../models/Booking.js";

// 1. Tạo URL thanh toán (giữ nguyên, chỉ thêm log nhẹ)
export const createVnpayPayment = async (req, res) => {
    try {
        const { bookingId } = req.body;

        if (!bookingId) {
            return res.status(400).json({ success: false, message: "Thiếu bookingId" });
        }

        let ipAddr = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
            req.connection?.remoteAddress ||
            req.socket?.remoteAddress ||
            req.ip || "127.0.0.1";


        const { paymentUrl } = await createPaymentUrl(bookingId, ipAddr);

        return res.json({
            success: true,
            paymentUrl
        });
    } catch (error) {
        console.error("Lỗi tạo thanh toán VNPay:", error.message);
        return res.status(400).json({
            success: false,
            message: error.message || "Có lỗi xảy ra"
        });
    }
};


// 2. VNPAY Return - User quay về sau khi thanh toán
export const vnpayReturn = async (req, res) => {
    const params = req.query;

    console.log("=== VNPAY RETURN CALLED ===");
    console.log("Params:", params);
    console.log("==========================");

    const queryString = new URLSearchParams(params).toString();
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

    // Redirect về frontend với query params
    return res.redirect(`${frontendUrl}/booking?${queryString}`);
};

// 3. VNPAY IPN – VNPay gọi ngầm để cập nhật DB (QUAN TRỌNG NHẤT)
export const vnpayIpn = async (req, res) => {

    console.log("=== VNPAY IPN CALLED ===");
    console.log("Time:", new Date().toISOString());
    console.log("Query Params:", req.query);
    console.log("========================");

    try {
        const result = await handleVnpayIpn(req.query);

        console.log("=== IPN RESULT ===");
        console.log(result);
        console.log("==================");

        // VNPay yêu cầu trả về JSON đúng định dạng
        return res.json(result);
    } catch (error) {
        console.error("❌ Lỗi IPN VNPay:", error);
        return res.json({ RspCode: "99", Message: "Unknown error" });
    }
};
