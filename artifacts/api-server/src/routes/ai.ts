import { Router } from "express";
import { db } from "@workspace/db";
import { adminSettings, accessLogs } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.post("/ai/chat", async (req, res) => {
  const { messages } = req.body as { messages: { role: string; content: string }[] };

  const rows = await db.select().from(adminSettings);
  const settings: Record<string, unknown> = {};
  for (const r of rows) settings[r.key] = r.value;

  const apiKey = settings["ai_api_key"] as string | null;
  const baseUrl = (settings["ai_base_url"] as string) || "https://api.openai.com/v1";
  const model = (settings["ai_model"] as string) || "gpt-4o-mini";
  const systemPrompt = (settings["ai_system_prompt"] as string) || "You are NEXUS, the INGNET VPN admin assistant.";
  const temperature = Number(settings["ai_temperature"] ?? 0.7);

  if (!apiKey) {
    res.status(400).json({ error: "No API key configured" });
    return;
  }

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        temperature,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (response.status === 429) {
      await db.insert(accessLogs).values({ action: "ai_token_exhausted", success: false, message: "429 quota exceeded" });
      res.status(429).json({ error: "TOKEN_EXHAUSTED" });
      return;
    }

    if (!response.ok) {
      const text = await response.text();
      res.status(response.status).json({ error: text });
      return;
    }

    const data = await response.json() as { choices?: { message?: { content?: string } }[]; usage?: { total_tokens?: number } };
    const content = data.choices?.[0]?.message?.content ?? "";
    const tokensUsed = data.usage?.total_tokens ?? null;
    res.json({ content, tokensUsed });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post("/key/ping", async (req, res) => {
  const { url } = req.body as { url: string };
  try {
    let pingUrl = url;
    if (url.startsWith("vmess://") || url.startsWith("vless://") || url.startsWith("trojan://") || url.startsWith("ss://")) {
      const match = url.match(/@([^:/?#]+)/);
      pingUrl = match ? `https://${match[1]}` : url;
    }
    const start = Date.now();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    try {
      await fetch(pingUrl, { method: "HEAD", signal: ctrl.signal });
    } catch { /* ignore */ }
    clearTimeout(timer);
    const latency = Date.now() - start;
    res.json({ alive: latency < 4900, latency });
  } catch {
    res.json({ alive: false, latency: 9999 });
  }
});

export default router;
