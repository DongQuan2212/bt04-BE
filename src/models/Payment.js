// models/Payment.js
import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true },
    paymentMethod: { type: String, default: "vnpay" },

    // Chỉ required khi đã có giao dịch (sau khi tạo URL hoặc IPN về)
    vnp_TxnRef: { type: String, unique: true, sparse: true }, // ← bỏ required, thêm sparse + unique
    vnp_TransactionNo: String,
    vnp_ResponseCode: String,
    vnp_BankCode: String,
    vnp_PayDate: String,

    status: { type: String, enum: ["pending", "success", "failed"], default: "pending" },
    paidAt: Date,
}, { timestamps: true });

// Index vẫn giữ để tìm nhanh
paymentSchema.index({ vnp_TxnRef: 1 });

export default mongoose.models.Payment || mongoose.model("Payment", paymentSchema);
