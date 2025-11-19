import express from "express";
import { register, login, forgotPasswordController, resetPasswordController } from "../controllers/authController.js";
import {profileController} from "../controllers/profileController.js";
import { registerRateLimit, loginRateLimit, forgotPasswordRateLimit } from "../middleware/rateLimit.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";
const router = express.Router();

//api admin
router.get("/admin", verifyToken,authorizeRoles("admin"),profileController)
router.get("/admin/users", verifyToken,authorizeRoles("admin"))

router.delete("/admin/users/:id", verifyToken, authorizeRoles("admin"));
// api user
router.post("/register",registerRateLimit ,register);
router.post("/login",loginRateLimit, login);
router.post("/forgot-password",forgotPasswordRateLimit, forgotPasswordController);
router.post("/reset-password/:token", resetPasswordController);
router.get("/profile",verifyToken, profileController);

export default router;
