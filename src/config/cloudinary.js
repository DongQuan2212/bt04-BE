import dotenv from "dotenv";
dotenv.config();
import { v2 as cloudinaryLib } from "cloudinary";

cloudinaryLib.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

console.log("Cloudinary config:", {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY ? "OK" : "MISSING!!!",
    api_secret: process.env.CLOUDINARY_API_SECRET ? "OK" : "MISSING!!!",
});

// UPLOAD 1 ẢNH – CHỈ CẦN CÁI NÀY THÔI!
export const uploadSingle = async (file, folder = "cocktails") => {
    if (!file) return null;

    // Dùng buffer (memoryStorage) hoặc path (diskStorage)
    const source = file.buffer
        ? `data:${file.mimetype};base64,${file.buffer.toString("base64")}`
        : file.path;

    const result = await cloudinaryLib.uploader.upload(source, {
        folder,
        resource_type: "image",
        quality: "auto:good",
        fetch_format: "auto",
        transformation: [{ width: 1200, height: 1200, crop: "limit" }],
    });

    return {
        url: result.secure_url,
        public_id: result.public_id,
    };
};

// XÓA 1 ẢNH (khi sửa/sản phẩm bị xóa)
export const deleteSingle = async (publicId) => {
    if (!publicId) return;
    try {
        await cloudinaryLib.uploader.destroy(publicId);
        console.log("Đã xóa ảnh Cloudinary:", publicId);
    } catch (err) {
        console.warn("Lỗi xóa ảnh Cloudinary:", publicId, err.message);
    }
};

// Export instance để dùng trực tiếp nếu cần
export const cloudinary = cloudinaryLib;

export default cloudinaryLib;
