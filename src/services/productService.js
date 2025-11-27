// src/services/productService.js
import Product from "../models/Product.js";
import { uploadSingle, deleteSingle } from "../config/cloudinary.js";

// TẠO SẢN PHẨM
export const createProduct = async (body, thumbnailFile) => {
    const { product_name, category, base_alcohol, description, price, stock = 100 } = body;

    // Validate bắt buộc
    if (!product_name || !price) {
        throw new Error("Tên sản phẩm và giá là bắt buộc");
    }

    // Kiểm tra trùng tên
    const existing = await Product.findOne({
        product_name: { $regex: `^${product_name.trim()}$`, $options: "i" },
        isActive: true,
    });
    if (existing) throw new Error("Tên sản phẩm đã tồn tại");

    // Upload ảnh nếu có
    let avatar = body.avatar || null;
    if (thumbnailFile) {
        const result = await uploadSingle(thumbnailFile, "cocktails");
        avatar = result.url;
    }

    const product = await Product.create({
        product_name: product_name.trim(),
        avatar,
        category: category || "Uncategorized",
        base_alcohol: base_alcohol || "Không xác định",
        description: description || "",
        price: Number(price),
        stock: Number(stock),
        isActive: true,
    });

    return product;
};

// LẤY DANH SÁCH + PHÂN TRANG + SEARCH
export const getProducts = async ({
                                      page = 1,
                                      limit = 10,
                                      search = "",
                                      category = "",
                                      sort = "-createdAt",
                                  }) => {
    const query = { isActive: true };

    if (search) {
        query.product_name = { $regex: search.trim(), $options: "i" };
    }
    if (category) {
        query.category = { $regex: category.trim(), $options: "i" };
    }

    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
        Product.find(query).sort(sort).skip(skip).limit(limitNum),
        Product.countDocuments(query),
    ]);

    return {
        products,
        pagination: {
            current: Number(page),
            pages: Math.ceil(total / limit),
            total,
            hasNext: page < Math.ceil(total / limit),
            hasPrev: page > 1,
        },
    };
};

// LẤY CHI TIẾT 1 SẢN PHẨM
export const getProductById = async (id) => {
    const product = await Product.findById(id).lean();
    if (!product) throw new Error("Sản phẩm không tồn tại");
    if (!product.isActive) throw new Error("Sản phẩm đã bị ẩn");
    return product;
};

// CẬP NHẬT SẢN PHẨM
export const updateProduct = async (id, body, thumbnailFile) => {
    const product = await Product.findById(id);
    if (!product) throw new Error("Sản phẩm không tồn tại");

    const { product_name, price } = body;

    // Kiểm tra trùng tên (trừ chính nó)
    if (product_name && product_name.trim() !== product.product_name) {
        const existing = await Product.findOne({
            product_name: { $regex: `^${product_name.trim()}$`, $options: "i" },
            _id: { $ne: id },
            isActive: true,
        });
        if (existing) throw new Error("Tên sản phẩm đã được sử dụng");
    }
    if (body.avatar && !thumbnailFile) {
        product.avatar = body.avatar;
    }
    // Xử lý ảnh mới
    if (thumbnailFile) {
        if (product.avatar) {
            const oldPublicId = product.avatar.split("/").pop().split(".")[0];
            await deleteSingle(oldPublicId).catch(() => {});
        }

        const result = await uploadSingle(thumbnailFile, "cocktails");
        product.avatar = result.url;
    }
    if (product_name) product.product_name = product_name.trim();
    if (body.description !== undefined) product.description = body.description;
    if (body.category) product.category = body.category;
    if (body.base_alcohol) product.base_alcohol = body.base_alcohol;
    if (price !== undefined) product.price = Number(price);
    if (body.stock !== undefined) product.stock = Number(body.stock);
    if (body.isActive !== undefined) product.isActive = body.isActive;
    await product.save();
    return product;
};

// ẨN / HIỆN SẢN PHẨM
export const toggleProductStatus = async (id) => {
    const product = await Product.findById(id);
    if (!product) throw new Error("Sản phẩm không tồn tại");

    product.isActive = !product.isActive;
    await product.save();
    return product;
};

// XÓA VĨNH VIỄN + XÓA ẢNH CLOUDINARY
export const deleteProductPermanently = async (id) => {
    const product = await Product.findByIdAndDelete(id);
    if (!product) throw new Error("Sản phẩm không tồn tại");

    // Xóa ảnh Cloudinary
    if (product.avatar) {
        const publicId = product.avatar.split("/").pop().split(".")[0];
        await deleteSingle(publicId).catch(() => {});
    }

    return { message: "Xóa thành công" };
};
