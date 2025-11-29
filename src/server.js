import express from "express";
import dotenv from "dotenv";
dotenv.config();
import cors from "cors";
import connectDB from "./config/database.js";
import apiRoutes from "./routes/api.js";



const app = express();
app.use(cors());
app.use(express.json());

connectDB();
app.use("/api", apiRoutes);

app.listen(process.env.PORT, () => {
    console.log("Server is running on", process.env.PORT);
});
