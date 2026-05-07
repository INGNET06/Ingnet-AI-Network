import { useListKeys, usePingKey } from "@workspace/api-client-react";
import { useLang } from "@/lib/lang-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Copy, Wifi, Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export function OtherTab() {
  const { t, lang } = useLang();
  const { data: keys, isLoading } = useListKeys();
  const otherKeys = (keys || []).filter(k => ["amnezia", "wg", "ovpn"].includes(k.protocol || ""));

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  if (otherKeys.length === 0) {
    return <div className="text-center py-12 text-muted-foreground font-mono uppercase tracking-widest text-sm border border-dashed border-border rounded-lg">{t("keys_empty")}</div>;
  }

  return (
    <div className="space-y-4">
      <div className="text-sm font-mono text-muted-foreground">
        {lang === "ru" ? "OpenVPN, WireGuard, AmneziaWG — файловые конфиги" : "OpenVPN, WireGuard, AmneziaWG — file-based configs"}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {otherKeys.map(key => <FileCard key={key.id} {...key} t={t} lang={lang} />)}
      </div>
    </div>
  );
}

function FileCard({ id, label, keyValue, protocol, t, lang }: {
  id: number; label: string; keyValue: string; protocol?: string | null;
  t: (k: string) => string; lang: string;
}) {
  const [ping, setPing] = useState<{ latency: number; alive: boolean } | null>(null);
  const [pinging, setPinging] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const pingMut = usePingKey();
  const { toast } = useToast();
  const proto = (protocol || "unknown").toLowerCase();

  const protoColors: Record<string, string> = {
    amnezia: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
    wg: "text-teal-400 bg-teal-400/10 border-teal-400/30",
    ovpn: "text-emerald-400 bg-emerald-400/10 border-emerald-400/30",
  };

  const handlePing = async () => {
    setPinging(true);
    try {
      const res = await pingMut.mutateAsync({ data: { url: keyValue } });
      setPing(res);
    } finally { setPinging(false); }
  };

  const handleDownload = () => {
    const ext = proto === "ovpn" ? "ovpn" : proto === "amnezia" ? "conf" : "conf";
    const blob = new Blob([keyValue], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${label}.${ext}`; a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(keyValue);
    toast({ title: t("copied"), description: label });
  };

  const isAmnezia = proto === "amnezia";
  const amneziaParams = isAmnezia ? parseAmneziaParams(keyValue) : null;

  return (
    <div className="border border-border rounded-lg bg-card/50 p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1.5">
          <div className="font-bold text-sm">{label}</div>
          <div className="flex gap-1.5 flex-wrap">
            <Badge variant="outline" className={`text-[10px] font-mono uppercase border px-1.5 py-0 ${protoColors[proto] || ""}`}>
              {proto}
            </Badge>
            {isAmnezia && <Badge variant="outline" className="text-[10px] font-mono uppercase border border-yellow-400/30 text-yellow-400 bg-yellow-400/5 px-1.5 py-0">OBFS</Badge>}
          </div>
        </div>
      </div>

      <div
        className="bg-black/30 rounded p-2 font-mono text-xs text-muted-foreground cursor-pointer border border-border/50"
        onClick={() => setExpanded(!expanded)}
      >
        <div className={expanded ? "whitespace-pre-wrap break-all" : "line-clamp-2"}>{keyValue}</div>
      </div>

      {amneziaParams && Object.keys(amneziaParams).length > 0 && (
        <div className="grid grid-cols-3 gap-1.5">
          {Object.entries(amneziaParams).map(([k, v]) => (
            <div key={k} className="bg-muted/30 rounded px-2 py-1 text-[10px] font-mono">
              <span className="text-yellow-400">{k}</span>
              <span className="text-muted-foreground"> = {v}</span>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-1.5 flex-wrap">
        <Button size="sm" variant="default" className="h-7 text-xs flex-1" onClick={handleCopy}>
          <Copy className="h-3 w-3 mr-1" />{t("copy")}
        </Button>
        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={handleDownload}>
          <Download className="h-3 w-3 mr-1" />{t("download")}
        </Button>
        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={handlePing} disabled={pinging}>
          <Wifi className="h-3 w-3 mr-1" />
          {pinging ? "..." : ping ? <span className={ping.alive ? "text-green-500" : "text-destructive"}>{ping.latency}ms</span> : t("ping")}
        </Button>
      </div>
    </div>
  );
}

function parseAmneziaParams(config: string): Record<string, string> {
  const result: Record<string, string> = {};
  const params = ["Jc", "Jmin", "Jmax", "S1", "S2", "H1", "H2", "H3", "H4"];
  for (const p of params) {
    const match = config.match(new RegExp(`${p}\\s*=\\s*(\\S+)`));
    if (match) result[p] = match[1];
  }
  return result;
}
