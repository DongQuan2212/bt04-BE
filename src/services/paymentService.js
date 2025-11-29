// services/paymentService.js
import crypto from "crypto";
import querystring from "qs";
import Payment from "../models/Payment.js";
import Booking from "../models/Booking.js";
import { vnpConfig } from "../config/vnpay.js";

const DEPOSIT_AMOUNT = 100000; // 100k cố định như em chọn

export const createPaymentUrl = async (bookingId, ipAddr) => {
    const booking = await Booking.findById(bookingId).populate("user");
    if (!booking) throw new Error("Booking not found");
    if (booking.paymentStatus === "paid") throw new Error("Đã thanh toán rồi");

    const date = new Date();
    const createDate = date.toISOString().slice(0, 19).replace(/[-T:]/g, "");
    const orderId = Date.now().toString();

    // Fix: Encode OrderInfo UTF-8
    const orderInfo = encodeURIComponent(`Thanh toan coc dat ban #${booking._id}`);

    let vnp_Params = {
        vnp_Version: '2.1.0',
        vnp_Command: 'pay',
        vnp_TmnCode: vnpConfig.vnp_TmnCode,
        vnp_Locale: 'vn',
        vnp_CurrCode: 'VND',
        vnp_TxnRef: orderId,
        vnp_OrderInfo: orderInfo,  // Đã encode
        vnp_OrderType: '160045',   // ID chuẩn cho "other" (fix lỗi format)
        vnp_Amount: (DEPOSIT_AMOUNT * 100).toString(),  // Chuyển thành string để chắc chắn
        vnp_ReturnUrl: vnpConfig.vnp_ReturnUrl,
        vnp_IpnUrl: vnpConfig.vnp_IpnUrl,
        vnp_CreateDate: createDate,
        vnp_ExpireDate: new Date(date.getTime() + 15 * 60000)
            .toISOString()
            .slice(0, 19)
            .replace(/[-T:]/g, ""),
        vnp_IpAddr: ipAddr || '127.0.0.1',
    };

    // Tạo payment record
    const payment = await Payment.create({
        booking: booking._id,
        user: booking.user._id,
        amount: DEPOSIT_AMOUNT,
        vnp_TxnRef: orderId,
    });

    // Sort params alphabetically (VNPAY yêu cầu strict order)
    const sortedParams = Object.keys(vnp_Params)
        .sort()
        .map(key => `${key}=${vnp_Params[key]}`)
        .join('&');

    const signData = crypto
        .createHmac("sha512", vnpConfig.vnp_HashSecret)
        .update(new Buffer.from(sortedParams, 'utf8'))
        .digest("hex");

    vnp_Params.vnp_SecureHash = signData;

    // Query string với encode false cho special chars
    const queryString = Object.keys(vnp_Params)
        .sort()
        .map(key => `${key}=${encodeURIComponent(vnp_Params[key])}`)
        .join('&');

    const paymentUrl = vnpConfig.vnp_Url + '?' + queryString;

    // Debug log
    console.log('=== VNPAY DEBUG ===');
    console.log('Sorted for hash:', sortedParams);
    console.log('SecureHash:', signData);
    console.log('Full URL:', paymentUrl);
    console.log('==================');

    return { paymentUrl, payment };
};

export const handleVnpayIpn = async (vnp_Params) => {
    let vnp_SecureHash = vnp_Params.vnp_SecureHash;
    delete vnp_Params.vnp_SecureHash;
    delete vnp_Params.vnp_SecureHashType;

    const sorted = querystring.stringify(vnp_Params, { encode: false });
    const computedHash = crypto
        .createHmac("sha512", vnpConfig.vnp_HashSecret)
        .update(sorted)
        .digest("hex");

    if (vnp_SecureHash !== computedHash) return { RspCode: "97", Message: "Checksum fail" };

    const orderId = vnp_Params.vnp_TxnRef;
    const rspCode = vnp_Params.vnp_ResponseCode;

    const payment = await Payment.findOne({ vnp_TxnRef: orderId });
    if (!payment) return { RspCode: "01", Message: "Order not found" };

    if (rspCode === "00") {
        payment.status = "success";
        payment.paidAt = new Date();
        payment.vnp_TransactionNo = vnp_Params.vnp_TransactionNo;
        payment.vnp_ResponseCode = rspCode;
        payment.vnp_BankCode = vnp_Params.vnp_BankCode;
        payment.vnp_PayDate = vnp_Params.vnp_PayDate;
        await payment.save();

        await Booking.findByIdAndUpdate(payment.booking, {
            status: "confirmed",
            paymentStatus: "paid",
        });

        return { RspCode: "00", Message: "Confirm Success" };
    } else {
        payment.status = "failed";
        await payment.save();
        return { RspCode: "24", Message: "Payment failed" };
    }
};
