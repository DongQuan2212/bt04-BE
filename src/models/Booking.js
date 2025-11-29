// models/Booking.js
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            // Người đặt bàn
        },

        table: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Table",
            // Bàn được gán sau khi hệ thống tìm bàn phù hợp
        },

        arrivalTime: {
            type: Date,
            required: true,
            // Thời gian khách dự kiến đến (ví dụ: 19:00)
        },

        estimatedDuration: {
            type: Number,
            default: 120,
            // Thời lượng dự kiến khách ngồi (phút)
            // Mặc định 120 phút = 2 tiếng
            // KHÔNG ép khách rời đi, chỉ dùng để quản lý bàn
        },

        actualCheckoutTime: {
            type: Date,
            // Staff cập nhật khi khách rời bàn thực tế
            // Dùng cho thống kê độ dài phục vụ thực
        },


        note: {
            type: String,
            // Ghi chú thêm từ khách: sinh nhật, anniversary, cần bàn yên tĩnh...
        },

        status: {
            type: String,
            enum: [
                "pending",     // vừa tạo, chưa thanh toán
                "confirmed",   // đã thanh toán thành công
                "checked_in",  // khách đã tới và ngồi
                "completed",   // khách đã rời bàn
                "cancelled",   // khách hủy
                "no_show"      // đặt nhưng không tới
            ],
            default: "pending"
        },

        paymentStatus: {
            type: String,
            enum: ["unpaid", "paid", "refunded"],
            default: "unpaid",
            // Tách biệt trạng thái tiền và trạng thái booking
        },

        expiredAt: {
            type: Date,
            // Thời điểm booking bị hết hiệu lực nếu chưa thanh toán
            // Ví dụ: giữ bàn 15 phút
        }
    },
    { timestamps: true }
);

export default mongoose.models.Booking || mongoose.model("Booking", bookingSchema);
