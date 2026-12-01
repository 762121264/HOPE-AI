const MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }
  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(503).json({ error: "HOPE AI is not activated yet. The service administrator must configure the OpenAI API key securely." });

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!message) return res.status(400).json({ error: "Please enter a message." });
    if (message.length > 4000) return res.status(413).json({ error: "Please keep messages under 4,000 characters." });

    const moderation = await fetch("https://api.openai.com/v1/moderations", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "omni-moderation-latest", input: message })
    });
    if (!moderation.ok) return res.status(502).json({ error: "Safety check is temporarily unavailable. Please try again later." });
    const modData = await moderation.json();
    if (modData.results?.[0]?.flagged) {
      return res.status(400).json({ error: "I can't help with that request. Please try a safer, constructive question." });
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        instructions: "You are HOPE AI, a helpful, respectful assistant serving Uganda and a global audience. Be accurate, clear, and honest about uncertainty. Treat users safely, including younger users: keep content age-appropriate; do not provide instructions for self-harm, violence, dangerous substances, sexual content involving minors, or other dangerous acts. Do not claim to browse or access live information unless a connected tool actually supplies it. Do not request passwords, API keys, or sensitive personal information.",
        input: message,
        max_output_tokens: 700
      })
    });
    if (!response.ok) return res.status(502).json({ error: "The AI service could not complete that request. Please try again later." });
    const data = await response.json();
    const answer = (data.output || []).flatMap(item => item.content || [])
      .filter(part => part.type === "output_text").map(part => part.text).join("\n").trim();
    if (!answer) return res.status(502).json({ error: "No answer was returned. Please try again." });
    return res.status(200).json({ answer });
  } catch (_) {
    return res.status(400).json({ error: "The request could not be processed." });
  }
};
