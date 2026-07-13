import "dotenv/config";
import express from "express";
import multer from "multer";
import OpenAI from "openai";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";

const app = express();
const upload = multer({ dest: os.tmpdir(), limits: { fileSize: 20 * 1024 * 1024 } });
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const port = Number(process.env.PORT || 3000);

app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured`);
  return value;
}

app.post("/api/transcribe", upload.single("audio"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "audio file is required" });

  const originalExt = path.extname(req.file.originalname || "") || ".webm";
  const renamedPath = `${req.file.path}-${crypto.randomUUID()}${originalExt}`;

  try {
    fs.renameSync(req.file.path, renamedPath);
    const transcription = await openai.audio.transcriptions.create({
      file: fs.createReadStream(renamedPath),
      model: process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-mini-transcribe",
      language: "ko"
    });
    res.json({ text: transcription.text });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error?.message || "transcription failed" });
  } finally {
    try { fs.unlinkSync(renamedPath); } catch {}
    try { fs.unlinkSync(req.file.path); } catch {}
  }
});

app.post("/api/chat", async (req, res) => {
  try {
    const { text, previousResponseId } = req.body || {};
    if (!text?.trim()) return res.status(400).json({ error: "text is required" });

    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.5",
      instructions: [
        "You are Doheon's personal voice assistant.",
        "Reply naturally in Korean unless Doheon asks for another language.",
        "The answer will be spoken aloud, so avoid markdown tables, excessive headings, and long lists.",
        "Be direct, practical, and conversational."
      ].join(" "),
      input: text.trim(),
      previous_response_id: previousResponseId || undefined
    });

    res.json({ text: response.output_text, responseId: response.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error?.message || "chat failed" });
  }
});

app.post("/api/speak", async (req, res) => {
  try {
    const { text } = req.body || {};
    if (!text?.trim()) return res.status(400).json({ error: "text is required" });

    const apiKey = requireEnv("ELEVENLABS_API_KEY");
    const voiceId = requireEnv("ELEVENLABS_VOICE_ID");
    const modelId = process.env.ELEVENLABS_MODEL || "eleven_multilingual_v2";

    const elevenResponse = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/stream?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          Accept: "audio/mpeg"
        },
        body: JSON.stringify({
          text: text.trim(),
          model_id: modelId
        })
      }
    );

    if (!elevenResponse.ok || !elevenResponse.body) {
      const detail = await elevenResponse.text();
      return res.status(elevenResponse.status || 500).json({ error: detail || "speech failed" });
    }

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "no-store");

    const reader = elevenResponse.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(Buffer.from(value));
    }
    res.end();
  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.status(500).json({ error: error?.message || "speech failed" });
    else res.end();
  }
});

app.get("/health", (_req, res) => res.json({ ok: true }));

app.listen(port, () => {
  console.log(`DOHEON Voice GPT running on http://localhost:${port}`);
});
