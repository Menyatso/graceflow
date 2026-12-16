/**
 * Single server-side AI provider boundary for GRACEFLOW.
 * Configure an OpenAI-compatible chat-completions endpoint using AI_API_URL,
 * AI_API_KEY and AI_MODEL. Keep this module server-only by importing it only
 * from route handlers/server actions. Provider credentials must never reach
 * browser code. End-to-end generation requires valid provider credentials.
 */
import "server-only";

export type CaptionInput = {
  brief: string;
  ministryName?: string;
  masterPrompt?: string;
};

export async function generateCaption(input: CaptionInput): Promise<string> {
  const apiUrl = process.env.AI_API_URL;
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;

  if (!apiUrl || !apiKey || !model) {
    throw new Error("AI provider is not configured. Add AI_API_URL, AI_API_KEY and AI_MODEL in the server environment.");
  }

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: "Write a clear, engaging social media caption. Do not invent dates, venues, names or facts. Ask for missing specifics only when necessary." },
        { role: "user", content: [input.ministryName ? `Ministry/organisation: ${input.ministryName}` : "", input.masterPrompt ?? "", `Brief: ${input.brief}`].filter(Boolean).join("\n\n") }
      ],
      temperature: 0.7
    }),
    signal: AbortSignal.timeout(30000)
  });

  if (!response.ok) throw new Error(`AI provider request failed (${response.status}).`);
  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) throw new Error("AI provider returned an empty response.");
  return content.trim();
}
