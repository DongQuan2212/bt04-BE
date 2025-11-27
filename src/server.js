// src/server.js hoặc index.js
// DÒNG ĐẦU TIÊN – BẮT BUỘC!!!
import "dotenv/config";   // ← PHẢI LÀ DÒNG ĐẦU TIÊN – KHÔNG CÓ IMPORT NÀO TRƯỚC NÓ!

import express from "express";
import cors from "cors";
import connectDB from "./config/database.js";
import apiRoutes from "./routes/api.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Connect DB
connectDB();

// Routes
app.use("/api", apiRoutes);

// Start server
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`http://localhost:${PORT}`);
});
