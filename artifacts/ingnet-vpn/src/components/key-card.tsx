import { useState } from "react";
import { Copy, Check, Eye, EyeOff, Wifi, QrCode, ExternalLink, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useIncrementKeyCopy, usePingKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/lib/lang-context";
import { Input } from "@/components/ui/input";

const PROTO_COLORS: Record<string, string> = {
  vless: "text-cyan-400 bg-cyan-400/10 border-cyan-400/30",
  vmess: "text-blue-400 bg-blue-400/10 border-blue-400/30",
  trojan: "text-red-400 bg-red-400/10 border-red-400/30",
  ss: "text-green-400 bg-green-400/10 border-green-400/30",
  hysteria2: "text-purple-400 bg-purple-400/10 border-purple-400/30",
  tuic: "text-orange-400 bg-orange-400/10 border-orange-400/30",
  amnezia: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
  wg: "text-teal-400 bg-teal-400/10 border-teal-400/30",
  ovpn: "text-emerald-400 bg-emerald-400/10 border-emerald-400/30",
  unknown: "text-muted-foreground bg-muted border-border",
};

interface KeyCardProps {
  id: number;
  label: string;
  keyValue: string;
  protocol?: string | null;
  day?: string;
  sourceType?: string | null;
  password?: string | null;
  copyCount?: number | null;
  expiresAt?: string | null;
  showPing?: boolean;
  compact?: boolean;
}

export function KeyCard({ id, label, keyValue, protocol, day, sourceType, password, copyCount, expiresAt, showPing, compact }: KeyCardProps) {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pwInput, setPwInput] = useState("");
  const [pwUnlocked, setPwUnlocked] = useState(!password);
  const [showPwField, setShowPwField] = useState(false);
  const [ping, setPing] = useState<{ latency: number; alive: boolean } | null>(null);
  const [pinging, setPinging] = useState(false);
  const { toast } = useToast();
  const { t, lang } = useLang();
  const incrementCopy = useIncrementKeyCopy();
  const pingMut = usePingKey();

  const proto = (protocol || "unknown").toLowerCase();
  const colorClass = PROTO_COLORS[proto] || PROTO_COLORS.unknown;

  const handleCopy = () => {
    if (!pwUnlocked) { setShowPwField(true); return; }
    navigator.clipboard.writeText(keyValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    incrementCopy.mutate({ id });
    toast({ title: t("copied"), description: label });
  };

  const handlePwCheck = () => {
    if (pwInput === password) { setPwUnlocked(true); setShowPwField(false); } 
    else { toast({ title: lang === "ru" ? "Неверный пароль" : "Wrong password", variant: "destructive" }); }
  };

  const handlePing = async () => {
    setPinging(true);
    try {
      const res = await pingMut.mutateAsync({ data: { url: keyValue } });
      setPing(res);
    } finally { setPinging(false); }
  };

  const deepLinks = [
    { label: "V2RayNG", scheme: `v2rayng://install-config?url=${encodeURIComponent(keyValue)}` },
    { label: "NekoBox", scheme: `nekobox://import?url=${encodeURIComponent(keyValue)}` },
    { label: "Karing", scheme: `karingvpn://import?url=${encodeURIComponent(keyValue)}` },
  ];

  return (
    <div className={`border border-border rounded-lg bg-card/50 hover:bg-card transition-colors ${compact ? "p-3" : "p-4"} space-y-3`}>
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1 min-w-0">
          <div className="font-bold text-sm truncate">{label}</div>
          <div className="flex gap-1.5 flex-wrap">
            <Badge variant="outline" className={`text-[10px] font-mono uppercase border ${colorClass} px-1.5 py-0`}>{proto}</Badge>
            {day && <Badge variant="outline" className="text-[10px] font-mono uppercase px-1.5 py-0">{day.substring(0, 3).toUpperCase()}</Badge>}
            {sourceType === "github" && <Badge variant="outline" className="text-[10px] font-mono px-1.5 py-0 text-primary border-primary/30">GH</Badge>}
            {password && !pwUnlocked && <Badge variant="outline" className="text-[10px] font-mono px-1.5 py-0"><Lock className="h-2.5 w-2.5 mr-1" />{t("locked")}</Badge>}
            {copyCount != null && copyCount > 0 && <Badge variant="outline" className="text-[10px] font-mono px-1.5 py-0">{copyCount}×</Badge>}
          </div>
        </div>
        <div className="flex gap-1 shrink-0">
          <button
            onClick={() => setRevealed(!revealed)}
            className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
            title={revealed ? t("locked") : t("unlock")}
          >
            {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {revealed && (
        <div className="bg-black/30 rounded p-2 font-mono text-xs text-muted-foreground break-all select-all border border-border/50">
          {pwUnlocked ? keyValue : "████ " + t("enter_password") + " ████"}
        </div>
      )}

      {showPwField && !pwUnlocked && (
        <div className="flex gap-2">
          <Input
            type="password"
            placeholder={t("enter_password")}
            value={pwInput}
            onChange={e => setPwInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handlePwCheck()}
            className="h-7 text-xs font-mono"
          />
          <Button size="sm" className="h-7 text-xs" onClick={handlePwCheck}>{lang === "ru" ? "ОК" : "OK"}</Button>
        </div>
      )}

      <div className="flex gap-1.5 flex-wrap">
        <Button
          size="sm"
          className="h-7 text-xs font-mono flex-1 min-w-[80px]"
          onClick={handleCopy}
          variant={pwUnlocked ? "default" : "secondary"}
        >
          {copied ? <><Check className="h-3 w-3 mr-1" />{t("copied")}</> : <><Copy className="h-3 w-3 mr-1" />{t("copy")}</>}
        </Button>

        {showPing && (
          <Button size="sm" variant="outline" className="h-7 text-xs font-mono" onClick={handlePing} disabled={pinging}>
            <Wifi className="h-3 w-3 mr-1" />
            {pinging ? "..." : ping ? (
              <span className={ping.alive ? "text-green-500" : "text-destructive"}>{ping.latency}ms</span>
            ) : t("ping")}
          </Button>
        )}

        {(proto === "vless" || proto === "vmess" || proto === "trojan" || proto === "ss") && pwUnlocked && (
          <div className="flex gap-1">
            {deepLinks.map(dl => (
              <a key={dl.label} href={dl.scheme} className="p-1.5 text-muted-foreground hover:text-primary transition-colors" title={dl.label}>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        )}
      </div>

      {expiresAt && (
        <div className="text-[10px] text-muted-foreground font-mono">
          {t("expires")}: {new Date(expiresAt).toLocaleDateString("ru-RU")}
        </div>
      )}
    </div>
  );
}
