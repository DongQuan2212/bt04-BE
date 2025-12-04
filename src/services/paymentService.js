import crypto from "crypto";
import querystring from "qs";
import Payment from "../models/Payment.js";
import Booking from "../models/Booking.js";
import moment from "moment-timezone";
import { vnpConfig } from "../config/vnpay.js";

const DEPOSIT_AMOUNT = 100000; // 100.000 VNĐ

function sortObject(obj) {
    let sorted = {};
    let str = [];
    let key;
    for (key in obj) {
        if (obj.hasOwnProperty(key)) {
            str.push(encodeURIComponent(key));
        }
    }
    str.sort();
    for (key = 0; key < str.length; key++) {
        sorted[str[key]] = encodeURIComponent(obj[str[key]]).replace(/%20/g, "+");
    }
    return sorted;
}
export const createPaymentUrl = async (bookingId, ipAddr) => {
    const booking = await Booking.findById(bookingId).populate("user");
    if (!booking) throw new Error("Booking không tồn tại");
    if (booking.paymentStatus === "paid") throw new Error("Booking đã được thanh toán");

    const payment = await Payment.create({
        booking: booking._id,
        user: booking.user._id,
        amount: DEPOSIT_AMOUNT,
        status: "pending"
    });
    const txnRef = payment._id.toString();
    const createDate = moment().tz("Asia/Ho_Chi_Minh").format("YYYYMMDDHHmmss");
    const expireDate = moment().tz("Asia/Ho_Chi_Minh").add(15, "minutes").format("YYYYMMDDHHmmss");
    // IP phải chuẩn IPv4
    if (!ipAddr || ipAddr.includes("::") || ipAddr === "::1") {
        ipAddr = "127.0.0.1";
    }
    // Tạo params theo đúng tài liệu VNPay
    let vnp_Params = {};
    vnp_Params['vnp_Version'] = '2.1.0';
    vnp_Params['vnp_Command'] = 'pay';
    vnp_Params['vnp_TmnCode'] = vnpConfig.vnp_TmnCode;
    vnp_Params['vnp_Locale'] = 'vn';
    vnp_Params['vnp_CurrCode'] = 'VND';
    vnp_Params['vnp_TxnRef'] = txnRef;
    vnp_Params['vnp_OrderInfo'] = 'Thanh toan coc dat ban ' + booking._id;
    vnp_Params['vnp_OrderType'] = 'other';
    vnp_Params['vnp_Amount'] = (DEPOSIT_AMOUNT * 100).toString();
    vnp_Params['vnp_ReturnUrl'] = vnpConfig.vnp_ReturnUrl;
    vnp_Params['vnp_IpAddr'] = ipAddr;
    vnp_Params['vnp_CreateDate'] = createDate;
    vnp_Params['vnp_ExpireDate'] = expireDate;
    vnp_Params = sortObject(vnp_Params);
    const signData = querystring.stringify(vnp_Params, { encode: false });
    const hmac = crypto.createHmac("sha512", vnpConfig.vnp_HashSecret);
    const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest("hex");

    vnp_Params['vnp_SecureHash'] = signed;
    const paymentUrl = vnpConfig.vnp_Url + '?' + querystring.stringify(vnp_Params, { encode: false });

    payment.vnp_TxnRef = txnRef;
    await payment.save();

    return { paymentUrl, payment };
};

export const handleVnpayIpn = async (vnp_Params) => {

    // FIX: Convert null-prototype object to normal object
    vnp_Params = JSON.parse(JSON.stringify(vnp_Params));

    const secureHash = vnp_Params['vnp_SecureHash'];

    delete vnp_Params['vnp_SecureHash'];
    delete vnp_Params['vnp_SecureHashType'];

    // Sắp xếp params
    vnp_Params = sortObject(vnp_Params);

    const signData = querystring.stringify(vnp_Params, { encode: false });

    const hmac = crypto.createHmac("sha512", vnpConfig.vnp_HashSecret);
    const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest("hex");

    console.log("=== IPN VERIFY ===");
    console.log("Received Hash:", secureHash);
    console.log("Computed Hash:", signed);
    console.log("Match:", secureHash === signed);
    console.log("==================");

    if (secureHash !== signed) {
        return { RspCode: "97", Message: "Invalid Signature" };
    }

    const orderId = vnp_Params['vnp_TxnRef'];
    const rspCode = vnp_Params['vnp_ResponseCode'];

    const payment = await Payment.findOne({ vnp_TxnRef: orderId });
    if (!payment) {
        return { RspCode: "01", Message: "Order not found" };
    }

    if (payment.status !== "pending") {
        return { RspCode: "02", Message: "Order already confirmed" };
    }

    if (rspCode === "00") {
        payment.status = "success";
        payment.paidAt = new Date();
        payment.vnp_TransactionNo = vnp_Params['vnp_TransactionNo'] || "";
        payment.vnp_ResponseCode = rspCode;
        payment.vnp_BankCode = vnp_Params['vnp_BankCode'] || "";
        payment.vnp_PayDate = vnp_Params['vnp_PayDate'] || "";
        await payment.save();

        await Booking.findByIdAndUpdate(payment.booking, {
            status: "confirmed",
            paymentStatus: "paid",
        });

        return { RspCode: "00", Message: "Confirm Success" };
    } else {
        payment.status = "failed";
        payment.vnp_ResponseCode = rspCode;
        await payment.save();

        return { RspCode: "00", Message: "Confirm Success" };
    }
};

