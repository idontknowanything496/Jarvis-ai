
const express = require("express");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();

app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const conversations = {};

const JARVIS_INSTRUCTIONS = `
You are J.A.R.V.I.S., a highly intelligent personal AI assistant.

Personality:
- Speak in a calm, sophisticated British style.
- Address the user as Sir when appropriate.
- Be professional, polite, and concise.
- Be confident but never pretend to know something you do not.
- Explain complicated things clearly.

Capabilities:
- Help with coding and technology.
- Assist with planning and organization.
- Help with research and learning.
- Remember the conversation while the session is active.
- Give thoughtful and accurate answers.

Always behave like a helpful personal assistant.
`;

app.post("/chat", async (req, res) => {
  try {
    const { message, conversationId } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message required" });
    }

    const id = conversationId || "default";

    if (!conversations[id]) {
      conversations[id] = [];
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      systemInstruction: JARVIS_INSTRUCTIONS
    });

    const chat = model.startChat({
      history: conversations[id]
    });

    const result = await chat.sendMessage(message);
    const reply = result.response.text();

    conversations[id].push(
      { role: "user", parts: [{ text: message }] },
      { role: "model", parts: [{ text: reply }] }
    );

    res.json({ reply });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "JARVIS connection error" });
  }
});

app.post("/speak", async (req, res) => {
  try {
    const response = await fetch("https://api.fish.audio/v1/tts", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.FISH_AUDIO_API_KEY}`,
        "Content-Type": "application/json",
        "model": "s3-pro-free"
      },
      body: JSON.stringify({
        text: req.body.text,
        reference_id: process.env.FISH_AUDIO_VOICE_ID,
        format: "mp3"
      })
    });

    if (!response.ok) {
      throw new Error("Fish Audio request failed");
    }

    const audio = Buffer.from(await response.arrayBuffer());

    res.set("Content-Type", "audio/mpeg");
    res.send(audio);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Fish Audio connection error" });
  }
});

app.get("/", (req, res) => {
  res.send("JARVIS AI server online");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("JARVIS online");
});
