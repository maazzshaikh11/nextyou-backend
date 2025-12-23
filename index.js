import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

/* ---------- Health check ---------- */
app.get("/", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "NextYou backend is running",
  });
});

/* ---------- OpenAI client ---------- */
if (!process.env.OPENAI_API_KEY) {
  console.error("❌ OPENAI_API_KEY is missing");
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/* ---------- Chat endpoint ---------- */
app.post("/chat", async (req, res) => {
  try {
    const { message, userContext = {} } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const {
      personality = "chill",
      usageMinutes = 5,
      movement = 3000,
      sleepHours = 6.5,
    } = userContext;

    const systemPrompt = `
You are NextYou, an AI fitness companion.

User context:
- personality: ${personality}
- usageMinutes: ${usageMinutes}
- movement: ${movement}
- sleepHours: ${sleepHours}

Rules:
1. Adapt tone to personality.
2. If usageMinutes < 10, suggest a micro action <= 5 minutes.
3. If sleep < 6, focus on recovery.
4. End with ONE short next action.
5. Max 120 words.
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
      temperature: 0.7,
      max_tokens: 300,
    });

    const reply =
      completion?.choices?.[0]?.message?.content ||
      "Sorry, I couldn't generate a response.";

    res.json({ reply });
  } catch (error) {
    console.error("🔥 OpenAI error:", error?.response?.data || error.message);

    res.status(500).json({
      error: "OpenAI request failed",
      details: error?.response?.data || error.message,
    });
  }
});

/* ---------- Server ---------- */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
