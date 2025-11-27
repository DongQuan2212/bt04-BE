// src/routes/customer.routes.js
import express from "express";

import {getProductDetailForUser, getProductsForUser} from "../controllers/productController.js";

const router = express.Router();

router.get("/products", getProductsForUser);
router.get("/products/:id", getProductDetailForUser);

export default router;
