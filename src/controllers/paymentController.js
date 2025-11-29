// controllers/paymentController.js
import { createPaymentUrl, handleVnpayIpn } from "../services/paymentService.js";

export const createVnpayPayment = async (req, res) => {
    try {
        const { bookingId } = req.body;
        const ipAddr = req.headers["x-forwarded-for"] || req.ip || "127.0.0.1";
        const { paymentUrl } = await createPaymentUrl(bookingId, ipAddr);
        res.json({ success: true, paymentUrl });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const vnpayReturn = async (req, res) => {
    // frontend sẽ gọi lại để check trạng thái
    res.redirect("http://localhost:3001/payment-result?" + new URLSearchParams(req.query));
};

export const vnpayIpn = async (req, res) => {
    const result = await handleVnpayIpn(req.query);
    res.json(result);
};
