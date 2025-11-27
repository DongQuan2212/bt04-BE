// src/routes/api.js
import express from "express";
import authRoutes from "./auth.router.js";
import customerRoutes from "./customer.routes.js";
import staffRoutes from "./staff.routes.js";
import adminRoutes from "./admin.routes.js";
import profileRoutes from "./profile.routes.js";
import { protect } from "../middleware/protect.js";
import { authorize } from "../middleware/authorize.js";

const router = express.Router();

// PUBLIC ROUTES
router.use("/auth", authRoutes);
router.use("/", customerRoutes);

// PROTECTED ROUTES
router.use("/me", profileRoutes);

// STAFF ROUTES
router.use("/staff", protect, authorize("staff", "admin"), staffRoutes);


export default router;
