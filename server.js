
const express = require("express");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();

app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Gemini chat
app.post("/chat", async (req, res) => {
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite"
    });

    const result = await model.generateContent(req.body.message);
    res.json({ reply: result.response.text() });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "JARVIS connection error" });
  }
});

// Fish Audio voice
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
app.listen(PORT, () => console.log("JARVIS online"));
