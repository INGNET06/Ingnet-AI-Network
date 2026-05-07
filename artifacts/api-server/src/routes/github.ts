import { Router } from "express";
import { db } from "@workspace/db";
import { githubSessions, extraKeys } from "@workspace/db";

const router = Router();

interface ParsedConfig {
  keyValue: string;
  label: string;
  protocol: string;
  password: string | null;
  expiresAt: string | null;
}

function parseVpnLine(line: string): ParsedConfig | null {
  line = line.trim();
  if (!line || line.startsWith("#")) return null;

  if (line.startsWith("vmess://")) {
    try {
      const b64 = line.slice(8);
      const json = JSON.parse(Buffer.from(b64, "base64").toString("utf-8"));
      return { keyValue: line, label: json.ps || json.add || "VMESS", protocol: "vmess", password: null, expiresAt: null };
    } catch {
      return { keyValue: line, label: "VMESS", protocol: "vmess", password: null, expiresAt: null };
    }
  }

  const protoMap: Record<string, string> = {
    "vless://": "vless", "trojan://": "trojan", "ss://": "ss",
    "hysteria2://": "hysteria2", "hy2://": "hysteria2", "tuic://": "tuic",
  };

  for (const [prefix, proto] of Object.entries(protoMap)) {
    if (line.startsWith(prefix)) {
      const hashIdx = line.lastIndexOf("#");
      const label = hashIdx >= 0 ? decodeURIComponent(line.slice(hashIdx + 1)) : proto.toUpperCase();
      return { keyValue: line, label, protocol: proto, password: null, expiresAt: null };
    }
  }

  if (line.includes("[Interface]") || line.includes("PrivateKey")) {
    return { keyValue: line, label: "WireGuard Config", protocol: "wg", password: null, expiresAt: null };
  }
  if (line.includes("AmneziaWG") || line.includes("Jc =")) {
    return { keyValue: line, label: "AmneziaWG Config", protocol: "amnezia", password: null, expiresAt: null };
  }
  return null;
}

async function fetchRaw(url: string): Promise<string> {
  let rawUrl = url;
  if (url.includes("github.com") && url.includes("/blob/")) {
    rawUrl = url.replace("github.com", "raw.githubusercontent.com").replace("/blob/", "/");
  }
  const res = await fetch(rawUrl, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

router.post("/github/parse", async (req, res) => {
  const { url, day } = req.body as { url: string; day: string };
  const rawUrl = url.includes("github.com") && url.includes("/blob/")
    ? url.replace("github.com", "raw.githubusercontent.com").replace("/blob/", "/")
    : url;
  try {
    const text = await fetchRaw(url);
    const configs: ParsedConfig[] = [];
    for (const line of text.split("\n")) {
      const p = parseVpnLine(line);
      if (p) configs.push(p);
    }
    const [session] = await db.insert(githubSessions).values({ day, rawUrl, parsedConfigs: configs as never, status: "success" }).returning();
    res.json({ sessionId: session.id, configs, rawUrl });
  } catch (err) {
    const [session] = await db.insert(githubSessions).values({ day, rawUrl, parsedConfigs: [] as never, status: "failed" }).returning();
    res.status(500).json({ error: (err as Error).message, sessionId: session.id, configs: [], rawUrl });
  }
});

router.post("/github/import", async (req, res) => {
  const { day, configs } = req.body as { day: string; configs: ParsedConfig[] };
  let imported = 0, skipped = 0;
  for (const cfg of configs) {
    try {
      await db.insert(extraKeys).values({
        day, keyValue: cfg.keyValue, label: cfg.label,
        protocol: cfg.protocol, password: cfg.password ?? null,
        expiresAt: cfg.expiresAt ? new Date(cfg.expiresAt) : null, sourceType: "github",
      });
      imported++;
    } catch { skipped++; }
  }
  res.json({ imported, skipped });
});

export default router;
