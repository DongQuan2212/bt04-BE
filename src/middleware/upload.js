// src/middleware/upload.js
import multer from "multer";

const upload = multer({
    storage: multer.memoryStorage(), // hoặc multer.diskStorage nếu muốn lưu file tạm
});

export const uploadThumbnail = upload.single("avatar");
