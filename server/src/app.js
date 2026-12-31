import crypto from "node:crypto";
import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import { ask, buildTools } from "./agent.js";

const digest = (value) => crypto.createHash("sha256").update(value).digest();

export function createApp({ env, client }) {
  const app = express();
  const tools = buildTools(env);
  const expected = digest(`Bearer ${env.APP_ACCESS_CODE}`);

  app.set("trust proxy", 1); // Render sits behind one proxy
  app.use(cors({ origin: (env.ALLOWED_ORIGINS || "http://localhost:5173").split(",").map((s) => s.trim()) }));
  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.post("/api/ask", (req, res, next) => {
    req.askStartedAt = Date.now();
    console.info("Ask request started.");
    res.on("finish", () => {
      console.info(`Ask request finished in ${Date.now() - req.askStartedAt}ms (status ${res.statusCode}).`);
    });
    next();
  });
  app.use("/api", rateLimit({ windowMs: 60000, limit: 10, message: { error: "Too many requests. Wait a minute." } }));
  app.use(express.json({ limit: "10kb" }));

  app.post("/api/ask", async (req, res) => {
    if (!crypto.timingSafeEqual(digest(req.get("authorization") || ""), expected)) {
      return res.status(401).json({ error: "Wrong access code." });
    }
    const { question, previousId } = req.body ?? {};
    if (typeof question !== "string" || !question.trim() || question.length > 2000) {
      return res.status(400).json({ error: "Enter a question under 2000 characters." });
    }
    try {
      res.json(await ask({
        client,
        tools,
        model: env.GEMINI_MODEL || "gemini-3.5-flash-lite",
        question: question.trim(),
        previousId: typeof previousId === "string" ? previousId : undefined,
      }));
    } catch (error) {
      console.error(`Ask failed in ${Date.now() - req.askStartedAt}ms:`, error.message);
      res.status(502).json({ error: "The AI service could not answer. Check the server logs." });
    }
  });
  return app;
}
