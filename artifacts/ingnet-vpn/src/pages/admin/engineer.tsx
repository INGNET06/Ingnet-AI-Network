import { useState } from "react";
import { useGetSettings, useUpdateSettings } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Cpu, MessageSquare, BookOpen, AlertTriangle, Activity, Palette, CreditCard, PieChart, Headphones, Shield, Bot, Settings2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/lib/lang-context";

export default function AdminEngineer() {
  const { data: settings, isLoading } = useGetSettings();
  const updateSettings = useUpdateSettings();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useLang();

  const [aiProviderType, setAiProviderType] = useState("");
  const [aiApiKey, setAiApiKey] = useState("");
  const [aiApiBaseUrl, setAiApiBaseUrl] = useState("");
  const [aiModel, setAiModel] = useState("");
  const [configLoaded, setConfigLoaded] = useState(false);

  if (!configLoaded && settings) {
    setAiProviderType(settings.aiProviderType || "openai");
    setAiApiKey(settings.aiApiKey || "");
    setAiApiBaseUrl(settings.aiApiBaseUrl || "");
    setAiModel(settings.aiModel || "gpt-4o-mini");
    setConfigLoaded(true);
  }

  const toggleFlag = (key: string, value: boolean) => {
    updateSettings.mutate({ data: { [key]: value } as never }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
        toast({ title: `${key} → ${value ? t("eng_online") : t("eng_offline")}` });
      },
    });
  };

  const saveConfig = () => {
    updateSettings.mutate(
      { data: { aiProviderType, aiApiKey, aiApiBaseUrl, aiModel } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
          toast({ title: t("eng_config_saved") });
        },
      }
    );
  };

  if (isLoading || !settings) {
    return <div className="py-12 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const modules = [
    { key: "aiChatEnabled", name: t("eng_chat_enabled"), icon: Bot, desc: "Активирует плавающий ИИ-чат (NEXUS) на всех страницах." },
    { key: "aiIdeEnabled", name: "AI IDE Core", icon: Cpu, desc: "Активирует панель интегрированной среды разработки." },
    { key: "aiModeratorEnabled", name: "AI Auto-Mod", icon: AlertTriangle, desc: "Включает автономную модерацию коммуникаций VPN." },
    { key: "aiInstructionsEnabled", name: "AI Инструкции", icon: BookOpen, desc: "Генерирует динамические инструкции по настройке клиента." },
    { key: "aiCommsEnabled", name: "AI Comms Link", icon: MessageSquare, desc: "Включает каналы связи для узлов." },
    { key: "aiAnimationsEnabled", name: "Kinetic UI", icon: Activity, desc: "Включает расширенную анимацию интерфейса." },
    { key: "aiFailSafeEnabled", name: "Fail-Safe Протокол", icon: Shield, desc: "Проверяет конфиги узлов перед развёртыванием." },
    { key: "aiSpeedTestEnabled", name: "Telemetry: Latency", icon: Activity, desc: "Тестирование задержки и пропускной способности." },
    { key: "aiThemeEnabled", name: "Dynamic Theming", icon: Palette, desc: "Позволяет ИИ переопределять переменные темы." },
    { key: "aiPaymentsEnabled", name: "Monetization Gateway", icon: CreditCard, desc: "Отображает матрицы цен премиум-уровня." },
    { key: "aiAnalyticsEnabled", name: "Deep Analytics", icon: PieChart, desc: "Улучшает телеметрию предиктивными моделями." },
    { key: "aiCustomerSupportEnabled", name: "AI Support Agent", icon: Headphones, desc: "Запускает плавающего агента поддержки." },
  ];

  const providers = [
    { value: "openai", label: "OpenAI (api.openai.com)" },
    { value: "openrouter", label: "OpenRouter (openrouter.ai)" },
    { value: "groq", label: "Groq (groq.com)" },
    { value: "together", label: "Together AI" },
    { value: "anthropic", label: "Anthropic (Claude)" },
    { value: "custom", label: "Кастомный API" },
  ];

  const providerBaseUrls: Record<string, string> = {
    openai: "https://api.openai.com/v1",
    openrouter: "https://openrouter.ai/api/v1",
    groq: "https://api.groq.com/openai/v1",
    together: "https://api.together.xyz/v1",
    anthropic: "https://api.anthropic.com/v1",
  };

  return (
    <div className="space-y-8">
      <div className="bg-destructive/10 p-4 border border-destructive/30 rounded-md text-sm text-destructive font-mono flex items-center gap-3">
        <AlertTriangle className="h-5 w-5 shrink-0" />
        {t("eng_warning")}
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-mono font-bold uppercase text-sm">
          <Settings2 className="h-4 w-4" />
          {t("eng_ai_config")}
        </div>

        <div className="grid md:grid-cols-2 gap-4 p-4 border border-border rounded-lg bg-card/30">
          <div className="space-y-2">
            <label className="text-xs uppercase font-mono text-muted-foreground">{t("eng_provider")}</label>
            <Select
              value={aiProviderType}
              onValueChange={(v) => {
                setAiProviderType(v);
                if (v !== "custom" && providerBaseUrls[v]) setAiApiBaseUrl(providerBaseUrls[v]);
              }}
            >
              <SelectTrigger className="font-mono text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {providers.map((p) => (
                  <SelectItem key={p.value} value={p.value} className="font-mono text-xs">{p.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase font-mono text-muted-foreground">{t("eng_model")}</label>
            <Input
              value={aiModel}
              onChange={(e) => setAiModel(e.target.value)}
              placeholder={t("eng_model_placeholder")}
              className="font-mono text-xs"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-xs uppercase font-mono text-muted-foreground">{t("eng_api_key")}</label>
            <Input
              type="password"
              value={aiApiKey}
              onChange={(e) => setAiApiKey(e.target.value)}
              placeholder={t("eng_api_key_placeholder")}
              className="font-mono text-xs"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-xs uppercase font-mono text-muted-foreground">{t("eng_base_url")}</label>
            <Input
              value={aiApiBaseUrl}
              onChange={(e) => setAiApiBaseUrl(e.target.value)}
              placeholder={t("eng_base_url_placeholder")}
              className="font-mono text-xs"
            />
          </div>

          <div className="md:col-span-2">
            <Button onClick={saveConfig} disabled={updateSettings.isPending} className="w-full uppercase font-bold font-mono text-xs">
              {updateSettings.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : t("eng_save_config")}
            </Button>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {modules.map((mod) => {
          const isOn = !!settings[mod.key as keyof typeof settings];
          return (
            <Card key={mod.key} className={`border transition-colors ${isOn ? "border-primary shadow-[0_0_15px_rgba(var(--primary-rgb,0,180,220),0.15)]" : "border-border/50"}`}>
              <CardHeader className="pb-2 flex flex-row items-start justify-between space-y-0">
                <div className="space-y-1">
                  <CardTitle className="text-sm font-bold uppercase font-mono flex items-center gap-2">
                    <mod.icon className={`h-4 w-4 ${isOn ? "text-primary" : "text-muted-foreground"}`} />
                    {mod.name}
                  </CardTitle>
                  <CardDescription className="text-xs">{mod.desc}</CardDescription>
                </div>
                <Switch checked={isOn} onCheckedChange={(c) => toggleFlag(mod.key, c)} />
              </CardHeader>
              <CardContent>
                <div className="text-[10px] font-mono uppercase px-2 py-1 rounded bg-muted/50 inline-block">
                  {t("eng_status")}: <span className={isOn ? "text-primary font-bold" : "text-muted-foreground"}>
                    {isOn ? t("eng_online") : t("eng_offline")}
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
