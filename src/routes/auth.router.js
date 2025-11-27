// src/routes/auth.routes.js
import express from "express";
import {
    register,
    login,
    forgotPasswordController,
    resetPasswordController,
} from "../controllers/authController.js";
import {
    registerRateLimit,
    loginRateLimit,
    forgotPasswordRateLimit,
} from "../middleware/rateLimit.js";

const router = express.Router();

router.post("/register", registerRateLimit, register);
router.post("/login", loginRateLimit, login);
router.post("/forgot-password", forgotPasswordRateLimit, forgotPasswordController);
router.post("/reset-password/:token", resetPasswordController);

export default router;
