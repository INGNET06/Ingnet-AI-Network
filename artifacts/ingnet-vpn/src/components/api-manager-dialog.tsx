import { useState } from "react";
import { X, Settings2, Save, Loader2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useGetAllSettings, useUpdateSetting } from "@workspace/api-client-react";
import { useLang } from "@/lib/lang-context";
import { useToast } from "@/hooks/use-toast";

const PROVIDERS = [
  { value: "openai", label: "OpenAI", baseUrl: "https://api.openai.com/v1", models: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo"] },
  { value: "openrouter", label: "OpenRouter", baseUrl: "https://openrouter.ai/api/v1", models: ["anthropic/claude-3-haiku", "openai/gpt-4o-mini", "meta-llama/llama-3-70b"] },
  { value: "groq", label: "Groq", baseUrl: "https://api.groq.com/openai/v1", models: ["llama3-70b-8192", "mixtral-8x7b-32768"] },
  { value: "together", label: "Together AI", baseUrl: "https://api.together.xyz/v1", models: ["mistralai/Mixtral-8x7B-Instruct-v0.1"] },
  { value: "anthropic", label: "Anthropic", baseUrl: "https://api.anthropic.com/v1", models: ["claude-3-5-sonnet-20241022", "claude-3-haiku-20240307"] },
  { value: "custom", label: "Custom", baseUrl: "", models: [] },
];

export function ApiManagerDialog({ onClose }: { onClose: () => void }) {
  const { lang } = useLang();
  const { data: settings, refetch } = useGetAllSettings();
  const updateSetting = useUpdateSetting();
  const { toast } = useToast();

  const settingsMap = (settings || {}) as Record<string, unknown>;
  const [provider, setProvider] = useState((settingsMap["ai_provider"] as string) || "openai");
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [baseUrl, setBaseUrl] = useState((settingsMap["ai_base_url"] as string) || "");
  const [model, setModel] = useState((settingsMap["ai_model"] as string) || "gpt-4o-mini");
  const [saving, setSaving] = useState(false);

  const providerInfo = PROVIDERS.find(p => p.value === provider);

  const handleProviderChange = (val: string) => {
    setProvider(val);
    const info = PROVIDERS.find(p => p.value === val);
    if (info) {
      setBaseUrl(info.baseUrl);
      if (info.models.length > 0) setModel(info.models[0]);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSetting.mutateAsync({ data: { key: "ai_provider", value: provider } });
      await updateSetting.mutateAsync({ data: { key: "ai_base_url", value: baseUrl } });
      await updateSetting.mutateAsync({ data: { key: "ai_model", value: model } });
      if (apiKey) await updateSetting.mutateAsync({ data: { key: "ai_api_key", value: apiKey } });
      refetch();
      toast({ title: lang === "ru" ? "API-конфиг сохранён" : "API config saved" });
      onClose();
    } catch {
      toast({ title: lang === "ru" ? "Ошибка" : "Error", variant: "destructive" });
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            <Settings2 className="h-5 w-5 text-primary" />
            <span className="font-black uppercase tracking-wider">API Manager</span>
          </div>
          <button onClick={onClose} className="p-1.5 text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1.5 block">{lang === "ru" ? "Провайдер" : "Provider"}</label>
            <Select value={provider} onValueChange={handleProviderChange}>
              <SelectTrigger className="h-9 text-sm font-mono"><SelectValue /></SelectTrigger>
              <SelectContent>
                {PROVIDERS.map(p => <SelectItem key={p.value} value={p.value} className="text-sm font-mono">{p.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1.5 block">{lang === "ru" ? "API-ключ" : "API Key"}</label>
            <div className="flex gap-2">
              <Input
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                placeholder={lang === "ru" ? "Оставьте пустым чтобы не менять" : "Leave blank to keep current"}
                className="h-9 text-xs font-mono flex-1"
              />
              <button onClick={() => setShowKey(!showKey)} className="p-2 text-muted-foreground hover:text-foreground">
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1.5 block">Base URL</label>
            <Input className="h-9 text-xs font-mono" value={baseUrl} onChange={e => setBaseUrl(e.target.value)} />
          </div>

          <div>
            <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1.5 block">{lang === "ru" ? "Модель" : "Model"}</label>
            {providerInfo && providerInfo.models.length > 0 ? (
              <Select value={model} onValueChange={setModel}>
                <SelectTrigger className="h-9 text-sm font-mono"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {providerInfo.models.map(m => <SelectItem key={m} value={m} className="text-xs font-mono">{m}</SelectItem>)}
                </SelectContent>
              </Select>
            ) : (
              <Input className="h-9 text-xs font-mono" value={model} onChange={e => setModel(e.target.value)} />
            )}
          </div>

          <Button className="w-full h-9 font-mono" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
            {lang === "ru" ? "Сохранить конфиг" : "Save Config"}
          </Button>
        </div>
      </div>
    </div>
  );
}
