export const runtime = "nodejs";

export async function POST(request) {
  try {
    const { query } = await request.json();

    if (typeof query !== "string" || !query.trim() || query.length > 2000) {
      return Response.json({ error: "Enter a valid research query." }, { status: 400 });
    }

    const key = process.env.TINYFISH_API_KEY;
    if (!key) {
      return Response.json({ error: "Web research is not configured yet. A TinyFish API key is required." }, { status: 503 });
    }

    const params = new URLSearchParams({
      query: query.trim(),
      purpose: "Find useful, current, source-backed information for a HOPE AI user.",
      location: "UG",
      language: "en",
      domain_type: "web",
      page: "0"
    });

    const upstream = await fetch("https://api.search.tinyfish.ai/?" + params.toString(), {
      method: "GET",
      headers: { "X-API-Key": key, "Accept": "application/json" },
      signal: AbortSignal.timeout(30000)
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      console.error("TinyFish API error:", upstream.status, data);
      return Response.json({ error: "The web research service could not complete the search." }, { status: 502 });
    }

    return Response.json({
      query: data.query,
      results: (data.results || []).slice(0, 8).map((item) => ({
        title: item.title,
        url: item.url,
        snippet: item.snippet,
        source: item.site_name
      }))
    });
  } catch (error) {
    console.error("HOPE AI research error:", error);
    return Response.json({ error: "Web research is temporarily unavailable." }, { status: 500 });
  }
}
