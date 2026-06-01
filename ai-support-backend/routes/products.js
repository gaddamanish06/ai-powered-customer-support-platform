import express from "express";
import Product from "../models/product.js";

const router = express.Router();

/* SEARCH PRODUCTS */
router.post("/search", async (req, res) => {
  try {
    const { keyword, category, maxPrice } = req.body;

    const query = {};

    /* Search by product name */
    if (keyword) {
      query.product_name = { $regex: keyword, $options: "i" };
    }

    /* Search by category */
    if (category) {
      query.product_category_tree = { $regex: category, $options: "i" };
    }

    /* Search by price */
    if (maxPrice) {
      query.retail_price = { $lte: maxPrice };
    }

    const products = await Product.find(query).limit(10);

    res.json(products);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Search failed" });
  }
});

export default router;