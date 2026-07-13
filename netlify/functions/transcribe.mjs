import OpenAI from "openai";

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return json({ error: "OPENAI_API_KEY is not configured" }, 500);

    const form = await req.formData();
    const audio = form.get("audio");
    if (!(audio instanceof File)) return json({ error: "audio file is required" }, 400);

    const openai = new OpenAI({ apiKey });
    const transcription = await openai.audio.transcriptions.create({
      file: audio,
      model: "gpt-4o-mini-transcribe",
      language: "ko",
    });

    return json({ text: transcription.text });
  } catch (error) {
    console.error("transcribe error", error);
    return json({ error: error?.message || "transcription failed" }, 500);
  }
};

export const config = { path: "/api/transcribe" };
