function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    const voiceId = process.env.ELEVENLABS_VOICE_ID;
    if (!apiKey) return json({ error: "ELEVENLABS_API_KEY is not configured" }, 500);
    if (!voiceId) return json({ error: "ELEVENLABS_VOICE_ID is not configured" }, 500);

    const { text } = await req.json();
    if (!text?.trim()) return json({ error: "text is required" }, 400);

    const elevenResponse = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/stream?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          "Accept": "audio/mpeg",
        },
        body: JSON.stringify({
          text: text.trim(),
          model_id: "eleven_multilingual_v2",
        }),
      },
    );

    if (!elevenResponse.ok || !elevenResponse.body) {
      const detail = await elevenResponse.text();
      return json({ error: detail || "speech failed" }, elevenResponse.status || 500);
    }

    return new Response(elevenResponse.body, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("speak error", error);
    return json({ error: error?.message || "speech failed" }, 500);
  }
};

export const config = { path: "/api/speak" };
