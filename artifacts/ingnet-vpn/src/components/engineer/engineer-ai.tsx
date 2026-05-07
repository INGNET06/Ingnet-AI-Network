import { useState } from "react";
import { useGetAllSettings, useUpdateSetting } from "@workspace/api-client-react";
import { useLang } from "@/lib/lang-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const AI_FLAGS: { key: string; labelRu: string; labelEn: string }[] = [
  { key: "ai_chat_enabled", labelRu: "ИИ-чат включён", labelEn: "AI Chat enabled" },
  { key: "ai_dev_mode_enabled", labelRu: "AI Dev Mode", labelEn: "AI Dev Mode" },
  { key: "ai_time_machine_enabled", labelRu: "AI Time Machine", labelEn: "AI Time Machine" },
  { key: "ai_api_manager_enabled", labelRu: "API Manager", labelEn: "API Manager" },
  { key: "ai_monitoring_enabled", labelRu: "AI Мониторинг", labelEn: "AI Monitoring" },
  { key: "ai_instructions_enabled", labelRu: "Автоинструкции", labelEn: "Auto Instructions" },
  { key: "ai_ide_enabled", labelRu: "AI IDE", labelEn: "AI IDE" },
  { key: "ai_patch_enabled", labelRu: "AI Патчи CSS", labelEn: "AI CSS Patches" },
  { key: "ai_autocomplete_enabled", labelRu: "Автодополнение", labelEn: "Autocomplete" },
  { key: "ai_analytics_enabled", labelRu: "AI Аналитика", labelEn: "AI Analytics" },
  { key: "ai_vip_assistant_enabled", labelRu: "VIP-ассистент", labelEn: "VIP Assistant" },
  { key: "ai_github_parser_enabled", labelRu: "AI GitHub Parser", labelEn: "AI GitHub Parser" },
  { key: "ai_key_recommender_enabled", labelRu: "AI Рекомендатор ключей", labelEn: "AI Key Recommender" },
  { key: "ai_threat_detector_enabled", labelRu: "AI Детектор угроз", labelEn: "AI Threat Detector" },
  { key: "ai_localization_enabled", labelRu: "AI Локализация", labelEn: "AI Localization" },
];

const PROVIDERS = ["openai", "openrouter", "groq", "together", "anthropic", "custom"];

export function EngineerAiModules({ settings: initialSettings }: { settings: Record<string, unknown> }) {
  const { t, lang } = useLang();
  const { data: settings, refetch } = useGetAllSettings();
  const updateSetting = useUpdateSetting();
  const { toast } = useToast();

  const [provider, setProvider] = useState((initialSettings["ai_provider"] as string) || "openai");
  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState((initialSettings["ai_base_url"] as string) || "");
  const [model, setModel] = useState((initialSettings["ai_model"] as string) || "gpt-4o-mini");
  const [systemPrompt, setSystemPrompt] = useState((initialSettings["ai_system_prompt"] as string) || "");
  const [temperature, setTemperature] = useState(String(initialSettings["ai_temperature"] || "0.7"));
  const [saving, setSaving] = useState(false);

  const current = (settings || initialSettings) as Record<string, unknown>;

  const toggleFlag = async (key: string) => {
    const currentVal = current[key] as boolean;
    await updateSetting.mutateAsync({ data: { key, value: !currentVal } });
    refetch();
  };

  const handleSaveConfig = async () => {
    setSaving(true);
    try {
      const items: Array<{ key: string; value: unknown }> = [
        { key: "ai_provider", value: provider },
        { key: "ai_base_url", value: baseUrl },
        { key: "ai_model", value: model },
        { key: "ai_system_prompt", value: systemPrompt },
        { key: "ai_temperature", value: parseFloat(temperature) },
      ];
      if (apiKey) items.push({ key: "ai_api_key", value: apiKey });
      for (const item of items) {
        await updateSetting.mutateAsync({ data: { key: item.key, value: item.value } });
      }
      refetch();
      toast({ title: lang === "ru" ? "ИИ-конфиг сохранён" : "AI config saved" });
      setApiKey("");
    } catch {
      toast({ title: lang === "ru" ? "Ошибка сохранения" : "Save error", variant: "destructive" });
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xs font-mono uppercase text-muted-foreground mb-3">{lang === "ru" ? "Провайдер и ключ" : "Provider & Key"}</h3>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1 block">{t("ai_provider")}</label>
              <Select value={provider} onValueChange={setProvider}>
                <SelectTrigger className="h-8 text-xs font-mono"><SelectValue /></SelectTrigger>
                <SelectContent>{PROVIDERS.map(p => <SelectItem key={p} value={p} className="text-xs font-mono uppercase">{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1 block">{t("ai_model")}</label>
              <Input className="h-8 text-xs font-mono" value={model} onChange={e => setModel(e.target.value)} placeholder="gpt-4o-mini" />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1 block">{t("ai_key")} ({lang === "ru" ? "оставьте пустым, чтобы не менять" : "leave blank to keep current"})</label>
            <Input className="h-8 text-xs font-mono" type="password" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="sk-..." />
          </div>
          {(provider === "openrouter" || provider === "custom") && (
            <div>
              <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1 block">{t("ai_base_url")}</label>
              <Input className="h-8 text-xs font-mono" value={baseUrl} onChange={e => setBaseUrl(e.target.value)} placeholder="https://openrouter.ai/api/v1" />
            </div>
          )}
          <div>
            <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1 block">{t("ai_system_prompt")}</label>
            <textarea
              className="w-full bg-background border border-border rounded px-3 py-2 text-xs font-mono h-20 resize-y focus:outline-none focus:ring-1 focus:ring-primary"
              value={systemPrompt}
              onChange={e => setSystemPrompt(e.target.value)}
              placeholder={lang === "ru" ? "Ты NEXUS — внутренний AI-ассистент платформы INGNET VPN..." : "You are NEXUS — internal AI assistant for INGNET VPN..."}
            />
          </div>
          <div className="flex items-center gap-3">
            <div>
              <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1 block">{t("ai_temperature")}</label>
              <Input className="h-8 text-xs font-mono w-24" value={temperature} onChange={e => setTemperature(e.target.value)} placeholder="0.7" />
            </div>
            <div className="flex-1 flex justify-end items-end pb-0 pt-5">
              <Button size="sm" className="h-8 text-xs font-mono" onClick={handleSaveConfig} disabled={saving}>
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : <Save className="h-3.5 w-3.5 mr-1" />}
                {t("ai_save")}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-mono uppercase text-muted-foreground mb-3">{lang === "ru" ? "Модули (15 флагов)" : "Modules (15 flags)"}</h3>
        <div className="grid sm:grid-cols-2 gap-2">
          {AI_FLAGS.map(flag => {
            const enabled = !!(current[flag.key]);
            return (
              <button
                key={flag.key}
                onClick={() => toggleFlag(flag.key)}
                className={`flex items-center justify-between px-3 py-2.5 rounded border text-xs font-mono text-left transition-all ${
                  enabled
                    ? "bg-primary/10 border-primary/40 text-primary"
                    : "border-border text-muted-foreground hover:border-border/70 hover:text-foreground"
                }`}
              >
                <span>{lang === "ru" ? flag.labelRu : flag.labelEn}</span>
                <div className={`h-4 w-7 rounded-full transition-colors relative ${enabled ? "bg-primary" : "bg-muted"}`}>
                  <div className={`absolute top-0.5 h-3 w-3 rounded-full bg-background transition-transform ${enabled ? "translate-x-3.5" : "translate-x-0.5"}`} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-mono uppercase text-muted-foreground mb-3">{lang === "ru" ? "Настройки платформы" : "Platform Settings"}</h3>
        <PlatformSettings settings={current} refetch={refetch} lang={lang} />
      </div>
    </div>
  );
}

function PlatformSettings({ settings, refetch, lang }: { settings: Record<string, unknown>; refetch: () => void; lang: string }) {
  const updateSetting = useUpdateSetting();
  const { toast } = useToast();
  const [pw, setPw] = useState((settings["admin_password"] as string) || "");
  const [ann, setAnn] = useState((settings["announcement"] as { text?: string })?.text || "");
  const [annEnabled, setAnnEnabled] = useState(!!(settings["announcement"] as { enabled?: boolean })?.enabled);
  const [unlockSeq, setUnlockSeq] = useState(JSON.stringify(settings["unlock_sequence"] || ["Обычная", 10, "Steampunk", 10, "Void", 5]));

  const handleSave = async () => {
    try {
      await updateSetting.mutateAsync({ data: { key: "admin_password", value: pw } });
      await updateSetting.mutateAsync({ data: { key: "announcement", value: { enabled: annEnabled, text: ann } } });
      let seqVal: unknown = ["Обычная", 10, "Steampunk", 10, "Void", 5];
      try { seqVal = JSON.parse(unlockSeq); } catch {}
      await updateSetting.mutateAsync({ data: { key: "unlock_sequence", value: seqVal } });
      refetch();
      toast({ title: lang === "ru" ? "Настройки сохранены" : "Settings saved" });
    } catch {
      toast({ title: lang === "ru" ? "Ошибка" : "Error", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1 block">{lang === "ru" ? "Пароль администратора" : "Admin password"}</label>
        <Input className="h-8 text-xs font-mono" type="password" value={pw} onChange={e => setPw(e.target.value)} />
      </div>
      <div>
        <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1 block">{lang === "ru" ? "Последовательность разблокировки (JSON)" : "Unlock sequence (JSON)"}</label>
        <Input className="h-8 text-xs font-mono" value={unlockSeq} onChange={e => setUnlockSeq(e.target.value)} placeholder='["Обычная",10,"Steampunk",10,"Void",5]' />
      </div>
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <label className="text-[10px] font-mono text-muted-foreground uppercase">{lang === "ru" ? "Объявление" : "Announcement"}</label>
          <button
            onClick={() => setAnnEnabled(!annEnabled)}
            className={`h-4 w-7 rounded-full transition-colors relative ${annEnabled ? "bg-primary" : "bg-muted"}`}
          >
            <div className={`absolute top-0.5 h-3 w-3 rounded-full bg-background transition-transform ${annEnabled ? "translate-x-3.5" : "translate-x-0.5"}`} />
          </button>
        </div>
        <Input className="h-8 text-xs font-mono" value={ann} onChange={e => setAnn(e.target.value)} placeholder={lang === "ru" ? "Текст объявления..." : "Announcement text..."} disabled={!annEnabled} />
      </div>
      <div className="flex justify-end">
        <Button size="sm" className="h-8 text-xs font-mono" onClick={handleSave}>
          <Save className="h-3.5 w-3.5 mr-1" />{lang === "ru" ? "Сохранить" : "Save"}
        </Button>
      </div>
    </div>
  );
}
