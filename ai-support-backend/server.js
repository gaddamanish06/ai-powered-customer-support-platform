import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import productRoutes from "./routes/productRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";

dotenv.config();

const app = express();
const PROJECT_NAME = "AI-powered platform for enterprises to automate customer support at scale using conversational bots across various channels";

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/products", productRoutes);
app.use("/api", chatRoutes);

// MongoDB
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB connected"))
.catch(err => console.error("MongoDB Error:", err));

app.get("/", (req, res) => {
  res.send(`${PROJECT_NAME} backend is running`);
});

app.get("/health", (req, res) => {
  const mongoConnected = mongoose.connection.readyState === 1;
  res.json({
    status: "ok",
    project: PROJECT_NAME,
    mongodb: mongoConnected ? "connected" : "unavailable",
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
