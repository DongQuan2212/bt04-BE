// src/controllers/productController.js
import {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    toggleProductStatus,
    deleteProductPermanently,
} from "../services/productService.js";

// ==================== USER (chỉ được xem) ====================
export const getProductsForUser = async (req, res) => {
    try {
        const { page = 1, limit = 12, search, category } = req.query;

        const result = await getProducts({
            page,
            limit,
            search,
            category,
            sort: "-createdAt", // mới nhất trước
        });

        res.json({
            success: true,
            ...result,
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getProductDetailForUser = async (req, res) => {
    try {
        const product = await getProductById(req.params.id);
        res.json({ success: true, data: product });
    } catch (err) {
        res.status(404).json({ success: false, message: err.message });
    }
};

// ==================== STAFF (toàn quyền) ====================

export const createProductStaff = async (req, res) => {
    try {
        // ĐÚNG: truyền req.body và req.file riêng biệt
        const product = await createProduct(req.body, req.file); // req.file là ảnh

        res.status(201).json({
            success: true,
            message: "Tạo sản phẩm thành công!",
            data: product,
        });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

export const getAllProductsStaff = async (req, res) => {
    try {
        const { page = 1, limit = 10, search, category } = req.query;

        const result = await getProducts({
            page,
            limit,
            search,
            category,
            sort: req.query.sort || "-createdAt",
        });

        res.json({
            success: true,
            message: "Lấy danh sách thành công",
            ...result,
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getProductDetailStaff = async (req, res) => {
    try {
        const product = await getProductById(req.params.id);
        res.json({ success: true, data: product });
    } catch (err) {
        res.status(404).json({ success: false, message: err.message });
    }
};

export const updateProductStaff = async (req, res) => {
    try {
        const product = await updateProduct(req.params.id, req.body, req.file); // req.file là ảnh mới (nếu có)

        res.json({
            success: true,
            message: "Cập nhật thành công!",
            data: product,
        });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};
export const toggleStatusStaff = async (req, res) => {
    try {
        const product = await toggleProductStatus(req.params.id);
        res.json({
            success: true,
            message: product.isActive ? "Đã hiện sản phẩm" : "Đã ẩn sản phẩm",
            data: product,
        });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

export const deleteProductStaff = async (req, res) => {
    try {
        await deleteProductPermanently(req.params.id);
        res.json({ success: true, message: "Xóa vĩnh viễn thành công!" });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};
