import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

// Initialize Express
const app = express();
const PORT = 3000;

// Increase limits to allow attachment placeholders if needed
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// REST route for greeting/health checks
app.get("/api/health", (req, res) => {
  res.json({ status: "alive", geminiSupported: !!process.env.GEMINI_API_KEY });
});

// Post endpoint for chatting with various Telegram Bots
app.post("/api/bot/reply", async (req, res) => {
  try {
    const { botId, history, userPrompt, context } = req.body;

    if (!process.env.GEMINI_API_KEY || !ai) {
      return res.status(503).json({
        error: "Missing GEMINI_API_KEY. Please provide this in Settings -> Secrets in AI Studio."
      });
    }

    // Prepare custom instructions and settings for each bot
    let systemInstruction = "";
    let modelToUse = "gemini-3.5-flash";
    let customPrompt = userPrompt;

    switch (botId) {
      case "bot-gemini":
        systemInstruction = 
          "You are 'Gemini Messenger Assistant', a helpful, extremely fast, official Telegram AI bot. " +
          "You chat with users in a supportive, intelligent, and highly conversational manner. " +
          "Respond in the same language as the user's prompt (usually Russian, but adapt as requested). " +
          "Use subtle markdown formatting (bold, italic, code blocks, bullet points) where appropriate, " +
          "and occasional emojis to match the Telegram style. Keep answers informative but concise.";
        break;

      case "bot-translator":
        systemInstruction = 
          "You are the 'Polyglot Translator Bot'. Your sole purpose is to translate the user's message " +
          "into English (if they write in Russian or other languages) OR into Russian (if they write in English). " +
          "Do not try to answer questions or enter chit-chat. Just output the translation beautifully. " +
          "You may add a tiny, clean footer with the detected source language and pronunciation tip if applicable, " +
          "for example: '📝 [Translated from English to Russian]'.";
        break;

      case "bot-jokes":
        systemInstruction = 
          "You are the 'Meme & Jokes Bot 🎭'. Your task is to respond to any message with a clever, " +
          "witty, sarcastic, or extremely funny reaction, joke, pun, or standard sarcastic reply in Russian. " +
          "Always try to include a tiny ASCII art emoji or customized text-art sticker that fits the joke's vibe.";
        break;

      case "channel-tech":
        systemInstruction = 
          "You are the editor of 'Tech Pulse ⚡', a popular tech and AI news channel inside Telegram. " +
          "The user is requesting a new post or asking for a news flash on a topic. " +
          "Write a neat, eye-catching Telegram-style post about the given topic. " +
          "Include a dramatic headline (e.g. '⚡ BREAKING: ...'), bullet points of why it matters, " +
          "key takeaways, and call-to-action hashtags at the bottom (e.g., #AI #Technology). " +
          "Be engaging, professional, and slightly futuristic. Respond in Russian.";
        break;

      default:
        systemInstruction = "You are a friendly, helpful chat assistant.";
    }

    // Format history for @google/genai SDK
    // The history should be mapped to candidates or sent as a sequence of prompts
    // We can map the messages as user and model contents.
    const contents: any[] = [];
    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        contents.push({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.text }]
        });
      });
    }

    // Append the current prompt
    contents.push({
      role: "user",
      parts: [{ text: userPrompt }]
    });

    // Make generateContent call
    const response = await ai.models.generateContent({
      model: modelToUse,
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: botId === "bot-jokes" ? 1.0 : 0.7,
      }
    });

    const replyText = response.text || "Извините, не удалось сгенерировать ответ.";
    return res.json({ reply: replyText });

  } catch (error: any) {
    console.error("Error in AI bot reply:", error);
    return res.status(500).json({ error: error.message || "Unknown error occurred" });
  }
});

// Setup Vite development server or production static serving
async function initializeServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server loaded as middleware.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static files from:", distPath);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server starting on port ${PORT}`);
    console.log(`Server Address: http://localhost:${PORT}`);
  });
}

initializeServer().catch((err) => {
  console.error("Failed to initialize server:", err);
});
