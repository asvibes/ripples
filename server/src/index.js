import { GoogleGenAI } from "@google/genai";
import { createApp } from "./app.js";

const env = process.env;
for (const name of ["GEMINI_API_KEY", "APP_ACCESS_CODE"]) {
  if (!env[name]) {
    console.error(`Missing required environment variable ${name}`);
    process.exit(1);
  }
}
const port = env.PORT || 3001;
createApp({ env, client: new GoogleGenAI({ apiKey: env.GEMINI_API_KEY }) })
  .listen(port, "0.0.0.0", () => console.log(`Ask server listening on ${port}`));
