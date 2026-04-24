import OpenAI from "openai";

let client: OpenAI | null = null;

export function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("Missing OPENAI_API_KEY in .env.local.");
  }

  if (!client) {
    client = new OpenAI({ apiKey });
  }

  return client;
}

