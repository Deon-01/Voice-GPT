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

    const { text, previousResponseId } = await req.json();
    if (!text?.trim()) return json({ error: "text is required" }, 400);

    const openai = new OpenAI({ apiKey });
    const response = await openai.responses.create({
      model: "gpt-5.5",
      instructions: [
        "You are Doheon's personal voice assistant.",
        "Reply naturally in Korean unless Doheon asks for another language.",
        "The answer will be spoken aloud, so avoid markdown tables, excessive headings, and long lists.",
        "Be direct, practical, and conversational."
      ].join(" "),
      input: text.trim(),
      previous_response_id: previousResponseId || undefined,
    });

    return json({ text: response.output_text, responseId: response.id });
  } catch (error) {
    console.error("chat error", error);
    return json({ error: error?.message || "chat failed" }, 500);
  }
};

export const config = { path: "/api/chat" };
