import { useState } from "react";
import { useListKeys } from "@workspace/api-client-react";
import { useLang } from "@/lib/lang-context";
import { KeyCard } from "@/components/key-card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";

const PROTOCOLS = ["all", "vless", "vmess", "trojan", "ss", "hysteria2", "tuic", "amnezia", "wg", "ovpn"];

export function GeneralTab() {
  const { t } = useLang();
  const { data: keys, isLoading } = useListKeys();
  const [search, setSearch] = useState("");
  const [proto, setProto] = useState("all");
  const [dayFilter, setDayFilter] = useState("all");

  const days = [...new Set((keys || []).map(k => k.day))].sort();

  const filtered = (keys || []).filter(k => {
    const matchSearch = !search || k.label.toLowerCase().includes(search.toLowerCase()) || k.keyValue.toLowerCase().includes(search.toLowerCase());
    const matchProto = proto === "all" || k.protocol === proto;
    const matchDay = dayFilter === "all" || k.day === dayFilter;
    return matchSearch && matchProto && matchDay;
  });

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <Input
          placeholder={t("search")}
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="h-8 text-xs font-mono flex-1 min-w-[150px]"
        />
        <Select value={proto} onValueChange={setProto}>
          <SelectTrigger className="h-8 text-xs font-mono w-[130px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PROTOCOLS.map(p => (
              <SelectItem key={p} value={p} className="text-xs font-mono uppercase">{p === "all" ? t("filter_all") : p}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={dayFilter} onValueChange={setDayFilter}>
          <SelectTrigger className="h-8 text-xs font-mono w-[130px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs font-mono">{t("filter_day_all")}</SelectItem>
            {days.map(d => <SelectItem key={d} value={d} className="text-xs font-mono uppercase">{d.substring(0, 3).toUpperCase()}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="text-xs text-muted-foreground font-mono">{filtered.length} ключей</div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground font-mono uppercase tracking-widest text-sm border border-dashed border-border rounded-lg">{t("keys_empty")}</div>
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {filtered.map(key => <KeyCard key={key.id} {...key} showPing />)}
        </div>
      )}
    </div>
  );
}
