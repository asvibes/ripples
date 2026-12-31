import React, { useEffect, useRef, useState } from "react";
import "../styles/ask.css";
import SpecularButton from "../components/SpecularButton.jsx";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";
const EXAMPLES = [
  "What bugs, vulnerabilities and code smells are open?",
  "Show me the latest business performance data.",
  "Compare the latest data with earlier records and explain the trend.",
];

export default function AskPanel() {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [previousId, setPreviousId] = useState(null);
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ block: "nearest" }); }, [messages, loading]);

  async function send(event) {
    event.preventDefault();
    const text = question.trim();
    if (!text || !code || loading) return;
    setMessages((list) => [...list, { role: "you", text }]);
    setQuestion("");
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${code}` },
        body: JSON.stringify({ question: text, previousId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setPreviousId(data.id);
      setMessages((list) => [...list, { role: "ai", text: data.answer, sources: data.sources }]);
    } catch (error) {
      const message = error instanceof TypeError ? "The server could not be reached." : error.message;
      setMessages((list) => [...list, { role: "error", text: message || "Something went wrong." }]);
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <SpecularButton
        className="ask-launch"
        size="md"
        radius={18}
        tint="#ffffff"
        tintOpacity={0.04}
        textColor="#f5f5f5"
        lineColor="#ffffff"
        baseColor="#525252"
        intensity={1}
        idleIntensity={0.35}
        shineSize={10}
        shineFade={34}
        thickness={1.2}
        glow={1}
        followMouse
        proximity={250}
        onClick={() => setOpen(true)}
      >
        ✦ Ask
      </SpecularButton>
    );
  }

  return (
    <aside className="ask-panel" aria-label="Ask the observatory" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <header>
        <p className="panel-kicker">ASK THE OBSERVATORY</p>
        <button className="ask-close" aria-label="Close" onClick={() => setOpen(false)} type="button">X</button>
      </header>
      <div className="ask-log" role="log">
        {!messages.length && EXAMPLES.map((example) => (
          <button className="ask-example" key={example} onClick={() => setQuestion(example)} type="button">{example}</button>
        ))}
        {messages.map((message, index) => (
          <div className={`ask-message ask-${message.role}`} key={index}>
            {message.text}
            {message.sources?.length > 0 && <small>Source: {message.sources.join(", ")}</small>}
          </div>
        ))}
        {loading && <p className="ask-wait">Looking it up...</p>}
        <span ref={endRef} />
      </div>
      <form onSubmit={send}>
        <input aria-label="Access code" autoComplete="off" onChange={(e) => setCode(e.target.value)} placeholder="Access code" type="password" value={code} />
        <div className="ask-row">
          <input aria-label="Question" autoFocus maxLength={2000} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask a question" value={question} />
          <button className="button button-small button-primary" disabled={loading || !code || !question.trim()} type="submit">Send</button>
        </div>
      </form>
    </aside>
  );
}
