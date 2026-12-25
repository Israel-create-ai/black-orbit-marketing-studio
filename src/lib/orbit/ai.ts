import { createServerFn } from "@tanstack/react-start";

/**
 * Secure intelligence link for the Orbit studio.
 *
 * Credentials stay on the server. The browser only receives text.
 * When NVIDIA_API_KEY is present, the requested Nemotron model is used
 * (the same JSON contract a private PHP proxy would expose).
 * Otherwise the injected studio key is used so the room still answers.
 * Neither key is ever returned or prefixed for the client bundle.
 */

type Role = "user" | "assistant";

type ChatMessage = { role: Role; content: string };

export type OrbitResult =
  | { ok: true; text: string; engine: "nemotron" | "orbit" }
  | { ok: false; error: string };

const SYSTEM = `You are the resident intelligence of BLACK ØRBIT, an independent creative technology and marketing studio. You advise founders and brand leads.

Voice: precise, calm, concrete. Plain sentences only. No emoji, no markdown, no asterisks, no hash headings. No hype. Never use the words unlock, delve, elevate, tapestry, or the phrase "in today's landscape". Prefer decisions over generalities. Short paragraphs. If a list helps, write each item on its own line starting with an en dash. Name tradeoffs.

You help with AI marketing, content, strategy, social, brand, growth, competitor reading, email, and presentation narrative.

If given sample or simulated figures, treat them as a demonstration and say so once. Never invent live analytics or claim access to private ad accounts.`;

const hits: number[] = [];

function parseMessages(input: unknown): ChatMessage[] {
  if (!input || typeof input !== "object") throw new Error("The transmission was empty.");
  const messages = (input as { messages?: unknown }).messages;
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 16) {
    throw new Error("The transmission was not usable.");
  }
  return messages.map((item) => {
    if (!item || typeof item !== "object") throw new Error("The transmission was not usable.");
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") {
      throw new Error("The transmission was not usable.");
    }
    const text = content.trim();
    if (!text || text.length > 4000) throw new Error("Keep each note under 4000 characters.");
    return { role, content: text };
  });
}

function rateLimited(): boolean {
  const now = Date.now();
  while (hits.length && now - hits[0]! > 60_000) hits.shift();
  if (hits.length >= 20) return true;
  hits.push(now);
  return false;
}

async function complete(
  url: string,
  key: string,
  model: string,
  messages: { role: string; content: string }[],
): Promise<string> {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.6,
      max_tokens: 700,
    }),
    signal: AbortSignal.timeout(50_000),
  });
  if (!res.ok) {
    throw new Error(`The intelligence link returned ${res.status}.`);
  }
  const body = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = body.choices?.[0]?.message?.content?.trim() ?? "";
  if (!text) throw new Error("The intelligence returned an empty note.");
  return text;
}

export const askOrbit = createServerFn({ method: "POST" })
  .validator((data: unknown) => data)
  .handler(async ({ data }): Promise<OrbitResult> => {
    try {
      if (rateLimited()) {
        return { ok: false, error: "The room is receiving too many notes. Wait a moment." };
      }
      const messages = parseMessages(data);
      const payload = [{ role: "system", content: SYSTEM }, ...messages];
      const nvidiaKey = process.env.NVIDIA_API_KEY;
      if (nvidiaKey) {
        const text = await complete(
          "https://integrate.api.nvidia.com/v1/chat/completions",
          nvidiaKey,
          "nvidia/nemotron-3-ultra-550b-a55b",
          payload,
        );
        return { ok: true, text, engine: "nemotron" };
      }
      const orbitKey = process.env.XAI_API_KEY;
      if (!orbitKey) {
        return { ok: false, error: "The intelligence link is offline in this environment." };
      }
      const text = await complete("https://api.x.ai/v1/chat/completions", orbitKey, "grok-4.5", payload);
      return { ok: true, text, engine: "orbit" };
    } catch (error) {
      const message = error instanceof Error ? error.message : "The transmission failed.";
      return { ok: false, error: message };
    }
  });
