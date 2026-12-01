"use client";

import { useState } from "react";

export default function Home() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Welcome to HOPE AI. What would you like help with today?" }
  ]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [research, setResearch] = useState(false);
  const [notice, setNotice] = useState("");

  async function submit(event) {
    event.preventDefault();
    const text = message.trim();
    if (!text || busy) return;

    setMessages((old) => [...old, { role: "user", content: text }]);
    setMessage("");
    setBusy(true);
    setNotice("");

    try {
      let answer;
      if (research) {
        const response = await fetch("/api/research", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: text })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Research unavailable.");
        answer = (data.results || []).map((item, index) =>
          (index + 1) + ". " + item.title + "\n" + (item.snippet || "") + "\n" + item.url
        ).join("\n\n") || "No search results were returned.";
      } else {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "AI service unavailable.");
        answer = data.reply;
      }
      setMessages((old) => [...old, { role: "assistant", content: answer }]);
    } catch (error) {
      setMessages((old) => [...old, { role: "assistant", content: error.message }]);
    } finally {
      setBusy(false);
      setResearch(false);
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="/">✦ HOPE AI</a>
        <span className="tag">AI ASSISTANT</span>
      </header>
      <section className="intro">
        <div className="mark">✦</div>
        <p className="eyebrow">THINK · EXPLORE · CREATE</p>
        <h1>Ideas begin here.</h1>
        <p className="sub">A helpful assistant for questions, learning, technology and everyday work.</p>
      </section>
      <section className="chat" aria-label="HOPE AI conversation">
        <div className="messages" aria-live="polite">
          {messages.map((item, index) => (
            <article className={"message " + item.role} key={index}>
              <span className="role">{item.role === "assistant" ? "HOPE AI" : "YOU"}</span>
              <p>{item.content}</p>
            </article>
          ))}
          {busy && <div className="thinking">HOPE AI is working…</div>}
        </div>
        <form className="composer" onSubmit={submit}>
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Message HOPE AI…"
            maxLength={4000}
            rows={2}
            required
          />
          <div className="composer-actions">
            <label className="research-toggle">
              <input type="checkbox" checked={research} onChange={(event) => setResearch(event.target.checked)} />
              Search the web
            </label>
            <button disabled={busy || !message.trim()} type="submit">
              {busy ? "Working…" : "Send"}
            </button>
          </div>
        </form>
      </section>
      <p className="disclaimer">AI responses can be inaccurate. Check important information with reliable sources.</p>
      <footer>© 2026 HOPE AI · All rights reserved</footer>
    </main>
  );
}
