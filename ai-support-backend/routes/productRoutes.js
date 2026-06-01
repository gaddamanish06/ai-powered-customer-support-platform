import express from "express";
import Product from "../models/product.js";
import { parseQuery } from "../utils/aiParser.js";

const router = express.Router();

// AI Product Chat Search
// POST /api/products/chat
router.post("/chat", async (req, res) => {
  try {
    const userQuery = req.body.message || req.body.query || req.body.text;

    if (!userQuery || typeof userQuery !== "string" || !userQuery.trim()) {
      return res.status(400).json({ error: "User query is required." });
    }

    // 1️⃣ Call AI parser utility to get structured filters
    const filters = await parseQuery(userQuery);

    // 2️⃣ Build MongoDB query from filters
    const mongoFilters = {};

    // Category → regex (case-insensitive)
    if (filters.category) {
      mongoFilters.category = {
        $regex: filters.category,
        $options: "i",
      };
    }

    // Title → regex keyword (case-insensitive)
    const titleKeyword = filters.title || filters.keyword;
    if (titleKeyword) {
      mongoFilters.title = {
        $regex: titleKeyword,
        $options: "i",
      };
    }

    // Price → less than maxPrice
    if (typeof filters.maxPrice === "number") {
      mongoFilters.price = { $lte: filters.maxPrice };
    }

    // 3️⃣ Query MongoDB, limit to 5 results
    const products = await Product.find(mongoFilters).limit(5);

    // 4️⃣ Generate a simple reply message
    const reply = `Found ${products.length} products matching your request.`;

    res.json({
      reply,
      filters,
      products,
    });
  } catch (error) {
    console.error("AI Product Chat Search Error:", error.message || error);
    res.status(500).json({ error: "AI product search failed." });
  }
});

export default router;
