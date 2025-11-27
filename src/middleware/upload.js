// src/middleware/upload.js
import multer from "multer";

// DÙNG memoryStorage → file được lưu dưới dạng Buffer (nhẹ hơn, không tạo file tạm)
const upload = multer({
    storage: multer.memoryStorage(),   // ← ĐÚNG RỒI!
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

export const uploadThumbnail = upload.fields([
    { name: "thumbnail", maxCount: 1 },
    { name: "avatar", maxCount: 1 }
]);

