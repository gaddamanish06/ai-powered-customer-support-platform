import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import csv from "csv-parser";
import dotenv from "dotenv";
import Product from "../models/product.js";

dotenv.config();

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Mongo Connected for Import"))
  .catch(err => console.error(err));

const results = [];
const csvPath = process.env.CSV_PATH || "./data/flipkart_products_catalog.csv";

if (!fs.existsSync(csvPath)) {
  console.error(`CSV file not found: ${path.resolve(csvPath)}`);
  console.error("Set CSV_PATH to the Flipkart product catalog file before importing.");
  process.exit(1);
}

fs.createReadStream(csvPath)
  .pipe(csv())
  .on("data", (data) => {
    results.push({
      product_name: data.product_name || data.ProductName || "No Name",
      product_category_tree: data.product_category_tree || data.Gender || "Fashion",
      retail_price: Number(data.retail_price || data["Price (INR)"]) || 0,
      discounted_price: Number(data.discounted_price || data["Price (INR)"]) || 0,
      product_url: data.product_url || "",
      brand: data.brand || data.ProductBrand || "Unknown",
      description: data.description || data.Description || "",
    });
  })
  .on("end", async () => {
    try {
      await Product.deleteMany({});
      await Product.insertMany(results);
      console.log("Products imported successfully:", results.length);
      mongoose.connection.close();
    } catch (error) {
      console.error("Import error:", error);
    }
  });
