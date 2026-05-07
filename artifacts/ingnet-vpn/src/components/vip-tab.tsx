import { useState } from "react";
import { useVipLogin, useListVipKeys, useIncrementKeyCopy } from "@workspace/api-client-react";
import { useLang } from "@/lib/lang-context";
import { useVip, type VipUser } from "@/lib/vip-context";
import { getDeviceId } from "@/lib/device-id";
import { KeyCard } from "@/components/key-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Fingerprint, ChevronDown, ChevronUp, Share2, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function VipTab() {
  const { t, lang } = useLang();
  const { vipUser, setVipUser, isVip } = useVip();

  if (!isVip) return <VipLogin onSuccess={setVipUser} t={t} lang={lang} />;
  return <VipProfile user={vipUser!} t={t} lang={lang} />;
}

function VipLogin({ onSuccess, t, lang }: { onSuccess: (u: VipUser) => void; t: (k: string) => string; lang: string }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [memoOpen, setMemoOpen] = useState(false);
  const login = useVipLogin();
  const { toast } = useToast();

  const handleLogin = async () => {
    if (!code.trim()) return;
    setError(null);
    const deviceId = getDeviceId();
    try {
      const res = await login.mutateAsync({ data: { code: code.trim(), deviceId } });
      if (res.ok && res.user) {
        onSuccess(res.user as VipUser);
        toast({ title: `${t("vip_welcome")}, ${res.user.nickname}!` });
      } else {
        const errMap: Record<string, string> = {
          INVALID_CODE: t("vip_error_invalid"),
          EXPIRED: t("vip_error_expired"),
          DEVICE_BLOCKED: t("vip_error_device"),
        };
        setError(errMap[res.error || ""] || res.error || "Unknown error");
      }
    } catch {
      setError(lang === "ru" ? "Ошибка соединения" : "Connection error");
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6 py-8">
      <div>
        <h2 className="text-2xl font-black uppercase tracking-tighter">{t("vip_login")}</h2>
        <p className="text-sm text-muted-foreground font-mono mt-1">
          {lang === "ru" ? "Персональный доступ к зашифрованным узлам" : "Personal access to encrypted nodes"}
        </p>
      </div>

      <div className="space-y-3">
        <Input
          value={code}
          onChange={e => setCode(e.target.value.toUpperCase())}
          placeholder={t("vip_code_placeholder")}
          className="font-mono uppercase text-sm"
          onKeyDown={e => e.key === "Enter" && handleLogin()}
        />
        {error && (
          <div className={`text-xs font-mono p-3 rounded border ${
            error.includes("DEVICE") || error.includes("устройство")
              ? "bg-destructive/10 text-destructive border-destructive/30"
              : "bg-yellow-500/10 text-yellow-500 border-yellow-500/30"
          }`}>
            ⚠ {error}
          </div>
        )}
        <Button onClick={handleLogin} disabled={login.isPending} className="w-full font-mono uppercase">
          {login.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : t("vip_verify")}
        </Button>
      </div>

      <div className="border border-border rounded-lg overflow-hidden">
        <button
          onClick={() => setMemoOpen(!memoOpen)}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-mono text-muted-foreground hover:text-foreground transition-colors"
        >
          <span className="flex items-center gap-2">
            <Fingerprint className="h-4 w-4 text-primary" />
            {lang === "ru" ? "Правило одного устройства" : "Single device policy"}
          </span>
          {memoOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        {memoOpen && (
          <div className="px-4 pb-4 text-xs text-muted-foreground font-mono leading-relaxed border-t border-border bg-muted/20">
            <p className="mt-3">{t("vip_device_policy")}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function VipProfile({ user, t, lang }: { user: VipUser; t: (k: string) => string; lang: string }) {
  const { data: keys, isLoading } = useListVipKeys({ userId: user.id });
  const [memoOpen, setMemoOpen] = useState(false);

  const now = new Date();
  const expiry = user.expiresAt ? new Date(user.expiresAt) : null;
  const daysLeft = expiry ? Math.max(0, Math.ceil((expiry.getTime() - now.getTime()) / 86400000)) : null;
  const totalDays = user.createdAt && expiry ? Math.ceil((expiry.getTime() - new Date(user.createdAt).getTime()) / 86400000) : null;
  const progress = totalDays && daysLeft != null ? Math.round((daysLeft / totalDays) * 100) : null;

  const handleShare = () => {
    navigator.clipboard.writeText(user.referralCode || user.code);
    alert(lang === "ru" ? "Реферальный код скопирован!" : "Referral code copied!");
  };

  return (
    <div className="space-y-6">
      <div className="border border-border rounded-xl bg-card/50 p-5 space-y-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-2xl font-black text-primary-foreground shrink-0">
            {user.nickname.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-black text-xl flex items-center gap-2">
              {user.nickname}
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
            </div>
            {user.telegram && <div className="text-sm text-muted-foreground font-mono">@{user.telegram}</div>}
          </div>
          <Badge variant="outline" className="text-[10px] font-mono border-primary/50 text-primary shrink-0">VIP</Badge>
        </div>

        {expiry && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono text-muted-foreground">
              <span>{t("vip_premium_until")}: {expiry.toLocaleDateString("ru-RU")}</span>
              {daysLeft != null && <span className={daysLeft <= 7 ? "text-destructive font-bold" : ""}>{daysLeft} {t("vip_days_left")}</span>}
            </div>
            {progress != null && (
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progress}%` }} />
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-3 gap-3 text-center">
          <StatCell label={t("vip_logins")} value={user.loginCount ?? 0} />
          <StatCell label={t("vip_keys_copied")} value={user.keyCount ?? 0} />
          <StatCell label={user.isDeviceBound ? t("vip_device_bound") : t("vip_device_unbound")} value={user.isDeviceBound ? "🔒" : "○"} />
        </div>

        {user.referralCode && (
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-muted rounded px-3 py-1.5 font-mono text-xs">{user.referralCode}</div>
            <Button variant="outline" size="sm" className="h-7 text-xs" onClick={handleShare}>
              <Share2 className="h-3 w-3 mr-1" />{t("vip_share")}
            </Button>
          </div>
        )}
      </div>

      <div>
        <h3 className="font-bold uppercase tracking-widest text-sm mb-3">{t("vip_keys_title")}</h3>
        {isLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
        ) : !keys?.length ? (
          <div className="text-center py-8 text-muted-foreground font-mono text-sm border border-dashed border-border rounded-lg">{t("keys_empty")}</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-3">
            {keys.map(k => <KeyCard key={k.id} {...k} showPing />)}
          </div>
        )}
      </div>

      <div className="border border-border rounded-lg overflow-hidden">
        <button
          onClick={() => setMemoOpen(!memoOpen)}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-mono text-muted-foreground hover:text-foreground"
        >
          <span>{t("vip_memo")}</span>
          {memoOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        {memoOpen && (
          <div className="px-4 pb-4 border-t border-border bg-muted/20 text-xs font-mono text-muted-foreground space-y-2 leading-relaxed">
            <p className="mt-3">{lang === "ru" ? "1. Установите V2RayNG, NekoBox или Karing." : "1. Install V2RayNG, NekoBox or Karing."}</p>
            <p>{lang === "ru" ? "2. Скопируйте ключ кнопкой выше." : "2. Copy the key using the button above."}</p>
            <p>{lang === "ru" ? "3. Импортируйте из буфера обмена." : "3. Import from clipboard."}</p>
            <p>{lang === "ru" ? "4. Для AmneziaWG — используйте раздел «Другие»." : "4. For AmneziaWG — use the 'Other' tab."}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCell({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="bg-muted/30 rounded p-2">
      <div className="text-lg font-black">{value}</div>
      <div className="text-[9px] text-muted-foreground font-mono uppercase leading-tight mt-0.5">{label}</div>
    </div>
  );
}
