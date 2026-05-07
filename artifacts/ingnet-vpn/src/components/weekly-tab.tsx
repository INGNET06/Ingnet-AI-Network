import { useState, useEffect } from "react";
import { useListDays, useListKeys } from "@workspace/api-client-react";
import { useLang } from "@/lib/lang-context";
import { KeyCard } from "@/components/key-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Download, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const DAY_ORDER = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const DAY_TO_DOW: Record<string, number> = { sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 };

function getTodayKey(): string {
  const dow = new Date().getDay();
  return DAY_ORDER.find(d => DAY_TO_DOW[d] === dow) || "monday";
}

export function WeeklyTab() {
  const { t, lang } = useLang();
  const { data: days } = useListDays();
  const [activeDay, setActiveDay] = useState(() => getTodayKey());
  const [search, setSearch] = useState("");
  const [proto, setProto] = useState("all");
  const { data: keys, isLoading } = useListKeys({ day: activeDay });
  const { toast } = useToast();

  const dayLabels: Record<string, string> = lang === "ru"
    ? { monday: "Пн", tuesday: "Вт", wednesday: "Ср", thursday: "Чт", friday: "Пт", saturday: "Сб", sunday: "Вс" }
    : { monday: "Mon", tuesday: "Tue", wednesday: "Wed", thursday: "Thu", friday: "Fri", saturday: "Sat", sunday: "Sun" };

  const dayFull: Record<string, string> = lang === "ru"
    ? { monday: "Понедельник", tuesday: "Вторник", wednesday: "Среда", thursday: "Четверг", friday: "Пятница", saturday: "Суббота", sunday: "Воскресенье" }
    : { monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday", friday: "Friday", saturday: "Saturday", sunday: "Sunday" };

  const today = getTodayKey();

  const filtered = (keys || []).filter(k => {
    const matchSearch = !search || k.label.toLowerCase().includes(search.toLowerCase()) || k.keyValue.toLowerCase().includes(search.toLowerCase());
    const matchProto = proto === "all" || k.protocol === proto;
    return matchSearch && matchProto;
  });

  const protocols = [...new Set((keys || []).map(k => k.protocol).filter(Boolean))];

  const copyAll = () => {
    const all = (keys || []).filter(k => !k.password).map(k => k.keyValue).join("\n");
    navigator.clipboard.writeText(all);
    toast({ title: lang === "ru" ? "Все ключи скопированы" : "All keys copied" });
  };

  const downloadDay = () => {
    const content = (keys || []).map(k => `# ${k.label}\n${k.keyValue}`).join("\n\n");
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${activeDay}-keys.txt`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
        {DAY_ORDER.map(day => {
          const cfg = days?.find(d => d.day === day);
          const isToday = day === today;
          return (
            <button
              key={day}
              onClick={() => setActiveDay(day)}
              className={`px-3 py-1.5 rounded font-mono text-xs uppercase whitespace-nowrap border transition-all ${
                activeDay === day
                  ? "bg-primary text-primary-foreground border-primary font-bold"
                  : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
              }`}
            >
              {dayLabels[day]}
              {isToday && <span className="ml-1 text-[9px] opacity-70">●</span>}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="text-lg font-black uppercase tracking-tighter">
          {dayFull[activeDay]}
          {activeDay === today && <span className="ml-2 text-xs text-primary font-mono normal-case">{lang === "ru" ? "сегодня" : "today"}</span>}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={copyAll} className="text-xs font-mono h-7">
            <Copy className="h-3 w-3 mr-1" />{t("copy_all")}
          </Button>
          <Button variant="outline" size="sm" onClick={downloadDay} className="text-xs font-mono h-7">
            <Download className="h-3 w-3 mr-1" />{t("download")}
          </Button>
        </div>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder={t("search")}
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="h-8 text-xs font-mono flex-1"
        />
        <Select value={proto} onValueChange={setProto}>
          <SelectTrigger className="h-8 text-xs font-mono w-[130px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs font-mono">{t("filter_all")}</SelectItem>
            {protocols.map(p => (
              <SelectItem key={p!} value={p!} className="text-xs font-mono uppercase">{p}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground font-mono uppercase tracking-widest text-sm border border-dashed border-border rounded-lg">
          {t("keys_empty")}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {filtered.map(key => (
            <KeyCard key={key.id} {...key} showPing />
          ))}
        </div>
      )}
    </div>
  );
}
