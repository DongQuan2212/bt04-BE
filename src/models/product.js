// src/models/Product.js
import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
    {
        product_name: {
            type: String,
            required: true,
            trim: true,
        },
        avatar: {
            type: String, // URL ảnh chính (trước là thumbnail)
        },
        category: {
            type: String,
        },
        base_alcohol: {
            type: String, // tự do: Rum, Vodka, Không cồn, Cà phê, Trà sữa...
        },
        description: {
            type: String,
        },
        price: {
            type: Number,
            required: true,
        },
        stock: {
            type: Number,
            default: 100,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true, // tự động có createdAt & updatedAt
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

export default mongoose.model("Product", productSchema);
