// models/tableService.js
import mongoose from "mongoose";

const tableSchema = new mongoose.Schema(
    {
        tableNumber: {
            type: String,
            required: true,
            unique: true,
            // Mã bàn hiển thị: T1, T2, VIP01...
        },

        capacity: {
            type: Number,
            required: true,
            // Số khách tối đa mà bàn có thể phục vụ
        },

        location: {
            type: String,
        },

        status: {
            type: String,
            enum: ["available", "maintenance"],
            default: "available",
            // Trạng thái bàn: hoạt động hoặc đang bảo trì
        }
    },
    { timestamps: true }
);

export default mongoose.models.Table || mongoose.model("Table", tableSchema);
