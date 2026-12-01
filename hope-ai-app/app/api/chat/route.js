export const runtime = "nodejs";

export async function POST(request) {
  try {
    const { message } = await request.json();

    if (typeof message !== "string" || !message.trim() || message.length > 4000) {
      return Response.json({ error: "Please enter a message under 4,000 characters." }, { status: 400 });
    }

    const key = process.env.OPENAI_API_KEY;
    if (!key) {
      return Response.json({ error: "HOPE AI setup is incomplete: the OpenAI service key has not been configured." }, { status: 503 });
    }

    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + key,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        instructions: "You are HOPE AI, a helpful, accurate and respectful AI assistant. Be clear about uncertainty and do not invent sources.",
        input: message.trim()
      }),
      signal: AbortSignal.timeout(60000)
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      console.error("OpenAI API error:", upstream.status, data);
      return Response.json({ error: "The AI service could not complete the request." }, { status: 502 });
    }

    const reply = (data.output || [])
      .flatMap((item) => item.content || [])
      .filter((item) => item.type === "output_text")
      .map((item) => item.text)
      .join("\n");

    return Response.json({ reply: reply || "I could not generate a response." });
  } catch (error) {
    console.error("HOPE AI chat error:", error);
    return Response.json({ error: "HOPE AI is temporarily unavailable." }, { status: 500 });
  }
}
