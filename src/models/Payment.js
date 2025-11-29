// models/Payment.js
import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true }, // đơn vị VNĐ (100.000
    paymentMethod: { type: String, default: "vnpay" },

    vnp_TxnRef: { type: String, required: true },           // mã đơn hàng mình tự sinh
    vnp_TransactionNo: String,
    vnp_ResponseCode: String,
    vnp_BankCode: String,
    vnp_PayDate: String,

    status: { type: String, enum: ["pending", "success", "failed"], default: "pending" },
    paidAt: Date,
}, { timestamps: true });

paymentSchema.index({ vnp_TxnRef: 1 });
export default mongoose.models.Payment || mongoose.model("Payment", paymentSchema);
