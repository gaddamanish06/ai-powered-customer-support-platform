import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  product_name: String,
  product_category_tree: String,
  retail_price: Number,
  discounted_price: Number,
  product_url: String,
  brand: String,
  description: String
});

export default mongoose.model("Product", productSchema);