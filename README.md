# AI-powered platform for enterprises to automate customer support at scale using conversational bots across various channels

This repository contains the working academic prototype described in the project report. The current implementation focuses on conversational e-commerce support: parsing product queries, applying keyword, color, and price filters, and rendering product recommendations in a React chat interface.

The broader report also describes planned enterprise-scale capabilities such as FAISS-based RAG, transformer embeddings, Gemini response generation, social-channel workflows, confidence scoring, human escalation, and analytics. Those are roadmap items unless implemented in this repository.

## Local Services

- `ai-support-frontend`: React + Vite frontend on `http://127.0.0.1:5173`
- `ai-support-backend`: Express API on `http://127.0.0.1:5000`
- `ai-ai-service`: FastAPI query parser and product search service on `http://127.0.0.1:8000`

## Run Locally

From the project root:

```powershell
.\start-dev.ps1
```

The backend expects MongoDB to be available at the URI in `ai-support-backend\.env`. The FastAPI service uses MongoDB when available and falls back to a small built-in catalog for reproducible demonstrations.

## Import Product Data

Place a Flipkart-style CSV catalog in `ai-support-backend\data\flipkart_products_catalog.csv`, or provide a custom path:

```powershell
cd ai-support-backend
$env:CSV_PATH = "C:\path\to\products.csv"
node scripts\importCsv.js
```

Supported fields include `product_name`, `product_category_tree`, `retail_price`, `discounted_price`, `product_url`, `brand`, and `description`.

## Verify

```powershell
Invoke-WebRequest http://127.0.0.1:5000/
Invoke-WebRequest http://127.0.0.1:5000/health
Invoke-WebRequest http://127.0.0.1:8000/docs
Invoke-WebRequest http://127.0.0.1:8000/health
Invoke-WebRequest http://127.0.0.1:5173/
```

## Build Frontend

```powershell
cd ai-support-frontend
npm run build
```
