import express from "express";
import { register, login, forgotPasswordController, resetPasswordController } from "../controllers/authController.js";
import {profileController, updateProfileController} from "../controllers/profileController.js";
import { registerRateLimit, loginRateLimit, forgotPasswordRateLimit } from "../middleware/rateLimit.js";

import {
    createProductStaff, deleteProductStaff,
    getAllProductsStaff,
    getProductDetailForUser, getProductDetailStaff,
    getProductsForUser, toggleStatusStaff, updateProductStaff
} from "../controllers/productController.js";

import {
    createTable,
    getAllTables,
    getTableById,
    updateTable,
    deleteTable,
    getAvailableTables
} from "../controllers/tableController.js";

import {
    createBookingForTable,
    getAllBookings,
    getUserBookings,
    getBookingById,
    updateBooking,
    deleteBooking,

} from "../controllers/bookingController.js";

import { createVnpayPayment, vnpayReturn, vnpayIpn } from "../controllers/paymentController.js";
import {
    getRevenueByDay,
    getRevenueByWeek,
    getRevenueByMonth,
    getTopCustomers,
    getSummaryToday,
    getSummaryMonth
} from "../controllers/staff/staffController.js";

import {uploadThumbnail} from "../middleware/upload.js";
import authorize from "../middleware/authorize.js";
import protect from "../middleware/protect.js";
import {verifyToken} from "../middleware/authMiddleware.js";

const router = express.Router();


// auth
router.post("/auth/register",registerRateLimit ,register);
router.post("/auth/login",loginRateLimit, login);
router.post("/forgot-password",forgotPasswordRateLimit, forgotPasswordController);
router.post("auth/reset-password/:token", resetPasswordController);


//User
router.get("/products",verifyToken ,getProductsForUser);
router.get("/products/:id", verifyToken,getProductDetailForUser);
router.get("/profile", profileController);
router.put("/profile", updateProfileController);

// Table
router.get("/tables/available", verifyToken, getAvailableTables);
router.get("/tables/:id", verifyToken,getTableById); // Lấy cái table

router.post("/tables/:id/booking", verifyToken, createBookingForTable);
router.get("/booking", verifyToken,  getUserBookings); // Xem booking cua minh
router.get("/booking/:id", verifyToken,  getBookingById); // Xem chi tiet cai booking do


router.post("/payments/create", protect, createVnpayPayment);
router.get("/payments/vnpay_return", vnpayReturn);
router.get("/payments/vnpay_ipn", vnpayIpn);






// Staff

router.use(protect, authorize("staff")); // BẮT BUỘC STAFF

router.get("/staff/revenue/day", getRevenueByDay);
router.get("/staff/revenue/week", getRevenueByWeek);
router.get("/staff/revenue/month", getRevenueByMonth);

router.get("/staff/top-customers", getTopCustomers);

router.get("/staff/summary/today", getSummaryToday);
router.get("/staff/summary/month", getSummaryMonth);


//Table
router.post("/staff/tables", verifyToken, createTable); // Tao bàn
router.put("/staff/tables/:id", verifyToken, updateTable); // Cập nhật
router.delete("/staff/tables/:id", verifyToken, deleteTable); // Xós cai bàn
router.get("/staff/tables", verifyToken, getAllTables); // Xem danh sách bàn
router.get("/staff/tables/available", verifyToken, getAvailableTables); // xem danh sách bàn trống
router.get("/staff/tables/:id", verifyToken, getTableById); // Lấy cái table

//Booking
router.get("/staff/booking",verifyToken,getAllBookings);
router.get("/staff/booking/:id", verifyToken,  getBookingById); // Xem chi tiet cai luot booking cua user
router.put("/staff/booking/:id",verifyToken,  updateBooking); // cap nhat
router.delete("/staff/booking/:id",verifyToken, deleteBooking); // xoa

// Payment



// ProDuct
router.post("/staff/products", uploadThumbnail,createProductStaff); // tạo product
router.get("/staff/products", getAllProductsStaff);           // danh sách product
router.get("/staff/products/:id", getProductDetailStaff);         // chi tiết để sửa
router.put("/staff/products/:id", uploadThumbnail,updateProductStaff); // sửa
router.patch("/staff/products:id/toggle", toggleStatusStaff); // tìm kims
router.delete("/staff/products/:id", deleteProductStaff);  // xóa

export default router;
