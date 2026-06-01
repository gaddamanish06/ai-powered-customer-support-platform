from __future__ import annotations

import logging
import os
import re
from typing import Optional, TypedDict
from urllib.parse import quote_plus

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from pymongo import MongoClient
from pymongo.errors import PyMongoError, ServerSelectionTimeoutError

# ---------------- LOGGING ----------------
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("ai_parser")

PROJECT_NAME = (
    "AI-powered platform for enterprises to automate customer support at scale "
    "using conversational bots across various channels"
)

app = FastAPI(title=PROJECT_NAME)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5173", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- MONGODB ----------------
MONGO_URI = os.getenv("MONGO_URI", "mongodb://127.0.0.1:27017")
client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=1500)
db = client.get_default_database("ai_support_db1")
products_collection = db["products"]

FALLBACK_PRODUCTS = [
    {
        "product_name": "Campus Men's Running Shoes",
        "product_category_tree": "Footwear > Men > Shoes",
        "retail_price": 1499,
        "discounted_price": 899,
        "brand": "Campus",
        "description": "Lightweight black running shoes for daily wear",
    },
    {
        "product_name": "Sparx Blue Sports Shoes",
        "product_category_tree": "Footwear > Men > Sports Shoes",
        "retail_price": 1299,
        "discounted_price": 799,
        "brand": "Sparx",
        "description": "Blue sports shoes with cushioned sole",
    },
    {
        "product_name": "Bata Women's Casual Shoes",
        "product_category_tree": "Footwear > Women > Shoes",
        "retail_price": 1199,
        "discounted_price": 999,
        "brand": "Bata",
        "description": "Comfortable white casual shoes for women",
    },
    {
        "product_name": "Fastrack Analog Watch",
        "product_category_tree": "Accessories > Watches",
        "retail_price": 1999,
        "discounted_price": 1499,
        "brand": "Fastrack",
        "description": "Black analog wrist watch",
    },
    {
        "product_name": "Women Printed Kurti",
        "product_category_tree": "Clothing > Women > Kurti",
        "retail_price": 999,
        "discounted_price": 699,
        "brand": "Anouk",
        "description": "Pink printed cotton kurti",
    },
    {
        "product_name": "Roadster Men's Formal Shirt",
        "product_category_tree": "Clothing > Men > Shirts",
        "retail_price": 1199,
        "discounted_price": 799,
        "brand": "Roadster",
        "description": "Blue formal shirt for men",
    },
    {
        "product_name": "Highlander Men's Casual Shirt",
        "product_category_tree": "Clothing > Men > Shirts",
        "retail_price": 999,
        "discounted_price": 649,
        "brand": "Highlander",
        "description": "Red checked casual shirt for men",
    },
    {
        "product_name": "Women Embroidered Kurta",
        "product_category_tree": "Clothing > Women > Ethnic Wear",
        "retail_price": 1299,
        "discounted_price": 849,
        "brand": "Libas",
        "description": "Green embroidered kurta for women",
    },
    {
        "product_name": "Women Printed Saree",
        "product_category_tree": "Clothing > Women > Ethnic Wear",
        "retail_price": 1499,
        "discounted_price": 999,
        "brand": "Sangria",
        "description": "Pink printed saree for women",
    },
]

# ---------------- REQUEST MODEL ----------------
class ParseRequest(BaseModel):
    text: str = Field(..., min_length=1)

class ParseResponse(BaseModel):
    intent: Optional[str]
    category: Optional[str]
    keyword: Optional[str]
    color: Optional[str]
    maxPrice: Optional[int]

class ParsedFilters(TypedDict, total=False):
    intent: Optional[str]
    category: Optional[str]
    keyword: Optional[str]
    color: Optional[str]
    maxPrice: Optional[int]

# ---------------- INTENT ----------------
def detect_intent(text: str):
    t = text.lower()

    if any(w in t for w in ["shoe","shoes","watch","bag","kurta","kurti","saree","shirt","shirts"]):
        return "search_product"

    if any(w in t for w in ["buy","show","find","search","under","below"]):
        return "search_product"

    return "other"

# ---------------- PRICE ----------------
def extract_price(text: str):
    match = re.search(r"(below|under)\s*(\d+)", text.lower())
    if match:
        return int(match.group(2))

    numbers = re.findall(r"\d+", text)
    return int(numbers[-1]) if numbers else None

# ---------------- COLOR ----------------
def detect_color(text: str):
    for c in ["red","blue","black","white","green","pink"]:
        if c in text.lower():
            return c
    return None

# ---------------- KEYWORD ----------------
def extract_keyword(text: str):
    text = text.lower()
    text = re.sub(r"(below|under)\s*\d+", "", text)
    text = re.sub(r"\d+", "", text)

    stopwords = {
        "i", "want", "show", "me", "find", "under", "below", "price", "for",
        "and", "in", "only", "some", "please", "red", "blue", "black", "white",
        "green", "pink",
    }

    words = text.split()
    keywords = [w for w in words if w not in stopwords]

    return " ".join(keywords) if keywords else None

# ---------------- PARSER ----------------
def parse_text_to_filters(text: str) -> ParsedFilters:
    return {
        "intent": detect_intent(text),
        "keyword": extract_keyword(text),
        "color": detect_color(text),
        "maxPrice": extract_price(text),
    }

# ---------------- SEARCH ----------------
def database_available():
    try:
        client.admin.command("ping")
        return True
    except PyMongoError:
        return False

def semantic_search(query_text, max_price=None, color=None):
    query_terms = [term for term in query_text.lower().split() if len(term) > 1]
    regex_terms = query_terms or [query_text]

    try:
        candidates = list(
            products_collection.find({
                "$or": [
                    {field: {"$regex": term, "$options": "i"}}
                    for term in regex_terms
                    for field in ["product_name", "product_category_tree", "description", "brand"]
                ]
            }).limit(50)
        )
    except (ServerSelectionTimeoutError, PyMongoError) as exc:
        logger.warning("MongoDB product search unavailable: %s", exc)
        candidates = FALLBACK_PRODUCTS

    if not candidates:
        candidates = FALLBACK_PRODUCTS

    results = []

    for p in candidates:
        searchable_text = " ".join([
            str(p.get("product_name", "")),
            str(p.get("product_category_tree", "")),
            str(p.get("description", "")),
            str(p.get("brand", "")),
        ]).lower()

        if query_terms and not any(term in searchable_text for term in query_terms):
            continue

        if color and color.lower() not in searchable_text:
            continue

        # price filter
        if max_price and p.get("discounted_price"):
            try:
                price = int(re.sub(r"\D", "", str(p["discounted_price"])))
            except:
                continue

            if price > max_price:
                continue

        results.append(p)

    return results[:5]

# ---------------- CLEAN OUTPUT ----------------
def clean_products(results):

    cleaned = []

    for p in results:

        price_raw = str(p.get("discounted_price", ""))
        price = int(re.sub(r"\D", "", price_raw)) if price_raw else None

        cleaned.append({
            "title": p.get("product_name"),
            "price": price,
            "brand": p.get("brand"),
            "link": f"https://www.flipkart.com/search?q={quote_plus(str(p.get('product_name', '')))}"
        })

    return cleaned

# ---------------- REPLY ----------------
def generate_reply(products, filters):

    keyword = filters.get("keyword")
    price = filters.get("maxPrice")

    if products:
        if price:
            return f"Here are some {keyword} under Rs. {price}."
        return f"I found {len(products)} {keyword} products."

    return f"Sorry, no {keyword} found."

# ---------------- ROUTES ----------------
@app.get("/health")
def health_api():
    mongo_connected = database_available()
    return {
        "status": "ok",
        "project": PROJECT_NAME,
        "mongodb": "connected" if mongo_connected else "unavailable",
        "catalog": "mongodb" if mongo_connected else "fallback",
    }

@app.post("/parse")
def parse_api(req: ParseRequest):
    return parse_text_to_filters(req.text)

@app.post("/chat")
def chat_api(req: ParseRequest):

    filters = parse_text_to_filters(req.text)

    query = filters.get("keyword") or req.text

    results = semantic_search(
        query,
        max_price=filters.get("maxPrice"),
        color=filters.get("color"),
    )

    products = clean_products(results)

    return {
        "reply": generate_reply(products, filters),
        "filters": filters,
        "products": products,
    }

# ---------------- ERROR HANDLER ----------------
@app.exception_handler(RequestValidationError)
async def validation_handler(_, exc):
    return JSONResponse(
        status_code=422,
        content={"detail": exc.errors()}
    )
