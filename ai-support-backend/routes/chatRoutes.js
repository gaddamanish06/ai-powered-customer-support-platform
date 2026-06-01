import express from "express";
import { getAIResponse } from "../utils/aiService.js";

const router = express.Router();

/* ---------------- CHAT API ---------------- */

router.post("/chat", async (req, res) => {

  try {

    const { message } = req.body;

    // Validate input
    if (!message || message.trim() === "") {
      return res.status(400).json({
        error: "Message is required"
      });
    }

    // Call AI service
    const aiResponse = await getAIResponse(message);

    // Send response back to frontend
    res.json(aiResponse);

  } catch (error) {

    console.error("Chat error:", error);

    res.status(500).json({
      error: "Chat processing failed"
    });

  }

});

export default router;