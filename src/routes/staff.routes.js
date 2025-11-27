// src/routes/staff.routes.js
import express from "express";

import { protect } from "../middleware/protect.js";
import { authorize } from "../middleware/authorize.js";
import {
    createProductStaff,
    deleteProductStaff, getAllProductsStaff,
    getProductDetailStaff,
    toggleStatusStaff,
    updateProductStaff
} from "../controllers/productController.js";
import {uploadThumbnail} from "../middleware/upload.js";

const router = express.Router();
router.use(protect);
router.use(authorize("staff"));

router.post("/products", uploadThumbnail, createProductStaff);
router.put("/products/:id", uploadThumbnail, updateProductStaff);

// GET, DELETE, PATCH không cần uploadThumbnail
router.get("/products", getAllProductsStaff);
router.get("/products/:id", getProductDetailStaff);
router.patch("/products/:id/toggle", toggleStatusStaff);
router.delete("/products/:id", deleteProductStaff);

export default router;
