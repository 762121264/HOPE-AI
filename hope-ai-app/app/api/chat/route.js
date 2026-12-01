export const runtime = "nodejs";

const MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";

export async function POST(request) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    return Response.json({ error: "HOPE AI is not activated yet. The service administrator must configure its API key securely." }, { status: 503 });
  }

  try {
    const body = await request.json();
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!message) return Response.json({ error: "Please enter a message." }, { status: 400 });
    if (message.length > 4000) return Response.json({ error: "Please keep messages under 4,000 characters." }, { status: 413 });

    const moderation = await fetch("https://api.openai.com/v1/moderations", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "omni-moderation-latest", input: message }),
      signal: AbortSignal.timeout(20000)
    });
    if (!moderation.ok) {
      return Response.json({ error: "The safety check is temporarily unavailable. Please try again later." }, { status: 502 });
    }
    const moderationData = await moderation.json();
    if (moderationData.results?.[0]?.flagged) {
      return Response.json({ error: "I can't help with that request. Please ask a safe, constructive question." }, { status: 400 });
    }

    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        instructions: "You are HOPE AI, a helpful, respectful assistant serving Uganda and a global audience. Be accurate, clear, and honest about uncertainty. Keep responses appropriate for younger users. Do not provide instructions for self-harm, violence, dangerous substances, sexual content involving minors, or other dangerous acts. Do not claim to browse or access live information unless a connected research service actually supplies it. Never ask for passwords, API keys, or sensitive personal information.",
        input: message,
        max_output_tokens: 800
      }),
      signal: AbortSignal.timeout(60000)
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      console.error("OpenAI request failed:", upstream.status);
      return Response.json({ error: "The AI service could not complete that request. Please try again later." }, { status: 502 });
    }

    const reply = (data.output || [])
      .flatMap((item) => item.content || [])
      .filter((item) => item.type === "output_text")
      .map((item) => item.text)
      .join("\n").trim();

    if (!reply) return Response.json({ error: "No answer was returned. Please try again." }, { status: 502 });
    return Response.json({ reply }, { headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  } catch (error) {
    console.error("HOPE AI request failed:", error?.name || "Error");
    return Response.json({ error: "HOPE AI is temporarily unavailable." }, { status: 500 });
  }
}
