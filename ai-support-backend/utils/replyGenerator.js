import axios from "axios";

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";

function buildFallbackReply(filters, products) {
  if (!products || products.length === 0) {
    return "I couldn't find any products that match your request. Try adjusting your filters or search terms.";
  }

  const example = products[0];
  const count = products.length;

  const parts = [];

  if (filters?.category) {
    parts.push(filters.category);
  }

  const keyword = filters?.title || filters?.keyword;
  if (keyword) {
    parts.push(`with "${keyword}" in the title`);
  }

  if (typeof filters?.maxPrice === "number") {
    parts.push(`under ₹${filters.maxPrice}`);
  }

  const descriptor = parts.length > 0 ? parts.join(" ") : "matching your request";

  return `Here are ${count} products ${descriptor}, for example "${example.title}" priced at ₹${example.price}.`;
}

async function callOpenAI(filters, products) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not set.");
  }

  const productSummaries = (products || []).slice(0, 5).map((p, index) => {
    return `${index + 1}. ${p.title || p.name} - ₹${p.price}${p.category ? ` (${p.category})` : ""}`;
  });

  const systemPrompt =
    "You are an e-commerce assistant. Given filters and a short list of products, " +
    "respond with a single friendly sentence describing what was found, similar to: " +
    "\"Here are some Women kurtas under ₹2000\". Do not list every product, just summarize.";

  const userContent = [
    "Filters JSON:",
    JSON.stringify(filters || {}, null, 2),
    "",
    "Products:",
    productSummaries.join("\n") || "No products.",
  ].join("\n");

  const payload = {
    model: OPENAI_MODEL,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userContent },
    ],
    temperature: 0.5,
    max_tokens: 80,
  };

  const response = await axios.post(OPENAI_API_URL, payload, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
  });

  const choice = response.data?.choices?.[0];
  const text = choice?.message?.content || choice?.text;

  if (!text) {
    throw new Error("No reply text from OpenAI.");
  }

  return text.trim();
}

/**
 * Generate a human-friendly reply summarizing the filters and products.
 *
 * @param {object} filters - Filters returned by the AI parser.
 * @param {Array<object>} products - List of product documents from MongoDB.
 * @returns {Promise<string>} - Generated reply text.
 */
export async function generateReply(filters, products) {
  // Fallback if there are no products at all
  if (!products || products.length === 0) {
    return buildFallbackReply(filters, products);
  }

  try {
    const llmReply = await callOpenAI(filters, products);
    if (llmReply && typeof llmReply === "string") {
      return llmReply;
    }
  } catch (error) {
    console.error("GenAI reply generation failed, using fallback:", error.message || error);
  }

  // If LLM call fails or returns nothing, use deterministic fallback
  return buildFallbackReply(filters, products);
}

