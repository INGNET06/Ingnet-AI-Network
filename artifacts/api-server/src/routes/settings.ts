import { Router } from "express";
import { db } from "@workspace/db";
import { adminSettings } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const DEFAULTS: Record<string, unknown> = {
  admin_password: "dasada_1111",
  unlock_sequence: ["Обычная", 10, "Steampunk", 10, "Void", 5],
  announcement: { enabled: false, text: "🔥 Новые ключи доступны!" },
  app_links: {
    nekobox: "https://github.com/MatsuriDayo/NekoBoxForAndroid/releases",
    karing: "https://github.com/KaringApp/Karing/releases",
    v2rayng: "https://github.com/2dust/v2rayNG/releases",
    v2raytun: "https://apps.apple.com/app/id6476628951",
  },
  export_format: ["txt", "json"],
  ai_provider: "openai",
  ai_api_key: "",
  ai_base_url: "https://api.openai.com/v1",
  ai_model: "gpt-4o-mini",
  ai_system_prompt: "Ты NEXUS — внутренний ИИ-ассистент платформы INGNET VPN. Помогай администратору управлять VPN-ключами, VIP-пользователями, темами и настройками. Отвечай по-русски, кратко и по делу.",
  ai_temperature: 0.7,
  ai_chat_enabled: false,
  ai_dev_mode_enabled: false,
  ai_time_machine_enabled: false,
  ai_api_manager_enabled: false,
  ai_monitoring_enabled: false,
  ai_instructions_enabled: false,
  ai_ide_enabled: false,
  ai_patch_enabled: false,
  ai_autocomplete_enabled: false,
  ai_analytics_enabled: false,
  ai_vip_assistant_enabled: false,
  ai_github_parser_enabled: false,
  ai_key_recommender_enabled: false,
  ai_threat_detector_enabled: false,
  ai_localization_enabled: false,
};

async function ensureDefaults() {
  for (const [key, value] of Object.entries(DEFAULTS)) {
    try {
      const existing = await db.select().from(adminSettings).where(eq(adminSettings.key, key)).limit(1);
      if (existing.length === 0) {
        await db.insert(adminSettings).values({ key, value: value as never });
      }
    } catch { /* skip */ }
  }
}

router.get("/settings", async (_req, res) => {
  await ensureDefaults();
  const rows = await db.select().from(adminSettings);
  const map: Record<string, unknown> = {};
  for (const row of rows) map[row.key] = row.value;
  res.json(map);
});

router.patch("/settings", async (req, res) => {
  const { key, value } = req.body as { key: string; value: unknown };
  if (!key) {
    res.status(400).json({ error: "key required" });
    return;
  }
  const safeValue = (value === null || value === undefined) ? "" : value;
  const existing = await db.select().from(adminSettings).where(eq(adminSettings.key, key)).limit(1);
  if (existing.length > 0) {
    await db.update(adminSettings).set({ value: safeValue as never }).where(eq(adminSettings.key, key));
  } else {
    await db.insert(adminSettings).values({ key, value: safeValue as never });
  }
  res.json({ ok: true, key, value: safeValue });
});

export { ensureDefaults };
export default router;
