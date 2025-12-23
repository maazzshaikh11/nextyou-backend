import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "NextYou backend is running",
  });
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post("/chat", async (req, res) => {
  try {
    const { message, userContext } = req.body;

    const systemPrompt = `
You are NextYou, an AI fitness companion.

User context:
- personality: ${userContext?.personality || "chill"}
- usageMinutes: ${userContext?.usageMinutes || 5}
- movement: ${userContext?.movement || 3000}
- sleepHours: ${userContext?.sleepHours || 6.5}

Rules:
1. Adapt tone to personality.
2. If usageMinutes < 10, suggest a micro action <= 5 minutes.
3. If sleep < 6, focus on recovery.
4. End with ONE short next action.
5. Max 120 words.
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
      temperature: 0.7,
      max_tokens: 300,
    });

    res.json({
      reply: completion.choices[0].message.content,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "OpenAI request failed" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
