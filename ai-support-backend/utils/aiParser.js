import axios from "axios";

const AI_PARSER_URL = "http://127.0.0.1:8000/parse";
const REQUEST_TIMEOUT_MS = 5000; // 5s timeout per request
const MAX_TIMEOUT_RETRIES = 2; // total attempts = 1 (initial) + retries

function isTimeoutError(error) {
  if (!error) return false;
  if (error.code === "ECONNABORTED") return true;
  if (typeof error.message === "string" && error.message.toLowerCase().includes("timeout")) {
    return true;
  }
  return false;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callAiParser(text, attempt = 1) {
  try {
    const response = await axios.post(
      AI_PARSER_URL,
      { text },
      {
        timeout: REQUEST_TIMEOUT_MS,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
    const timeout = isTimeoutError(error);

    if (timeout && attempt <= MAX_TIMEOUT_RETRIES + 1) {
      const backoffMs = 500 * attempt;
      console.warn(
        `AI parser request timed out (attempt ${attempt}). Retrying in ${backoffMs}ms...`
      );
      await sleep(backoffMs);
      return callAiParser(text, attempt + 1);
    }

    console.error("AI parser request failed:", {
      message: error?.message,
      code: error?.code,
      status: error?.response?.status,
      data: error?.response?.data,
    });

    throw new Error("Failed to parse query via AI service.");
  }
}

/**
 * Send a natural language query to the local FastAPI parser service
 * and return structured filters JSON.
 *
 * @param {string} text - User query text to parse.
 * @returns {Promise<any>} - Parsed filters JSON from the AI service.
 */
export async function parseQuery(text) {
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("parseQuery expects a non-empty string.");
  }

  const filters = await callAiParser(text.trim());

  if (filters == null || typeof filters !== "object") {
    throw new Error("AI service returned invalid filters payload.");
  }

  return filters;
}

export function extractFilters(userInput) {
    const input = userInput.toLowerCase();
  
    const filters = {};
  
    // Gender
    if (input.includes("women")) filters.category = "Women";
    if (input.includes("men")) filters.category = "Men";
  
    // Price filter
    const priceMatch = input.match(/under (\d+)/);
    if (priceMatch) {
      filters.maxPrice = parseInt(priceMatch[1]);
    }
  
    // Keywords
    if (input.includes("kurta")) filters.keyword = "kurta";
    if (input.includes("dress")) filters.keyword = "dress";
    if (input.includes("shirt")) filters.keyword = "shirt";
  
    return filters;
  }
  