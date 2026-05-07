import { useState } from "react";
import { useListDays, useUpsertDay, useParseGithub, useImportGithubKeys } from "@workspace/api-client-react";
import { useLang } from "@/lib/lang-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Save, Github, Download, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { ParsedConfig } from "@workspace/api-client-react";

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

export function EngineerGithub() {
  const { t, lang } = useLang();
  const { data: days, refetch } = useListDays();
  const upsertDay = useUpsertDay();
  const parseGithub = useParseGithub();
  const importKeys = useImportGithubKeys();
  const { toast } = useToast();

  const [urls, setUrls] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    DAYS.forEach(d => { init[d] = ""; });
    return init;
  });
  const [parsing, setParsing] = useState<string | null>(null);
  const [parsed, setParsed] = useState<Record<string, { keys: ParsedConfig[]; selected: boolean[] }>>({});

  const handleSaveUrl = async (day: string) => {
    await upsertDay.mutateAsync({ day, data: { githubUrl: urls[day] } });
    refetch();
    toast({ title: lang === "ru" ? "URL сохранён" : "URL saved" });
  };

  const handleParse = async (day: string) => {
    const url = urls[day];
    if (!url) return;
    setParsing(day);
    try {
      const res = await parseGithub.mutateAsync({ data: { url, day } });
      const keysData = res.configs || [];
      setParsed(prev => ({ ...prev, [day]: { keys: keysData, selected: keysData.map(() => true) } }));
    } catch {
      toast({ title: lang === "ru" ? "Ошибка парсинга" : "Parse error", variant: "destructive" });
    } finally { setParsing(null); }
  };

  const handleImport = async (day: string) => {
    const info = parsed[day];
    if (!info) return;
    const selectedKeys = info.keys.filter((_, i) => info.selected[i]);
    await importKeys.mutateAsync({ data: { day, configs: selectedKeys } });
    toast({ title: lang === "ru" ? `Импортировано ${selectedKeys.length} ключей` : `Imported ${selectedKeys.length} keys` });
    setParsed(prev => { const n = { ...prev }; delete n[day]; return n; });
  };

  const toggleSelect = (day: string, idx: number) => {
    setParsed(prev => {
      const info = prev[day];
      if (!info) return prev;
      const selected = [...info.selected];
      selected[idx] = !selected[idx];
      return { ...prev, [day]: { ...info, selected } };
    });
  };

  return (
    <div className="space-y-3">
      <div className="text-xs font-mono text-muted-foreground">
        {lang === "ru" ? "Укажите raw-URL GitHub для каждого дня. Поддерживаются JSON-массивы VPN-ключей." : "Set raw GitHub URL for each day. Supports JSON arrays of VPN keys."}
      </div>
      {DAYS.map(day => {
        const cfg = days?.find(d => d.day === day);
        const info = parsed[day];
        return (
          <div key={day} className="border border-border rounded-lg overflow-hidden">
            <div className="px-4 py-3 bg-card/40 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Github className="h-4 w-4 text-primary" />
                  <span className="font-mono font-bold uppercase text-sm">{day.slice(0, 3).toUpperCase()}</span>
                  {cfg?.githubUrl && <Badge variant="outline" className="text-[10px] font-mono border-green-500/30 text-green-500">URL ✓</Badge>}
                </div>
              </div>
              <div className="flex gap-2">
                <Input
                  className="h-8 text-xs font-mono flex-1"
                  placeholder="https://raw.githubusercontent.com/..."
                  value={urls[day]}
                  onChange={e => setUrls(prev => ({ ...prev, [day]: e.target.value }))}
                />
                <Button size="sm" variant="outline" className="h-8 text-xs shrink-0" onClick={() => handleSaveUrl(day)} disabled={upsertDay.isPending}>
                  <Save className="h-3 w-3 mr-1" />{t("github_save")}
                </Button>
                <Button size="sm" variant="outline" className="h-8 text-xs shrink-0" onClick={() => handleParse(day)} disabled={parsing === day || !urls[day]}>
                  {parsing === day ? <Loader2 className="h-3 w-3 animate-spin" /> : t("github_parse")}
                </Button>
              </div>
            </div>

            {info && info.keys.length > 0 && (
              <div className="border-t border-border bg-muted/20 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">{t("github_preview")} ({info.keys.length})</span>
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="ghost" className="h-6 text-[10px] font-mono" onClick={() => setParsed(prev => ({ ...prev, [day]: { ...prev[day], selected: prev[day].keys.map(() => true) } }))}>{t("github_select_all")}</Button>
                    <Button size="sm" variant="ghost" className="h-6 text-[10px] font-mono" onClick={() => setParsed(prev => ({ ...prev, [day]: { ...prev[day], selected: prev[day].keys.map(() => false) } }))}>{t("github_deselect")}</Button>
                    <Button size="sm" className="h-6 text-[10px] font-mono" onClick={() => handleImport(day)} disabled={importKeys.isPending}>
                      <Download className="h-2.5 w-2.5 mr-1" />{t("github_import")}
                    </Button>
                  </div>
                </div>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {info.keys.map((k, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs font-mono">
                      <button
                        onClick={() => toggleSelect(day, i)}
                        className={`h-4 w-4 rounded border shrink-0 flex items-center justify-center ${info.selected[i] ? "bg-primary border-primary" : "border-border"}`}
                      >
                        {info.selected[i] && <Check className="h-2.5 w-2.5 text-primary-foreground" />}
                      </button>
                      <span className="text-foreground">{k.label}</span>
                      <Badge variant="outline" className="text-[9px] px-1 py-0 font-mono uppercase">{k.protocol || "?"}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
