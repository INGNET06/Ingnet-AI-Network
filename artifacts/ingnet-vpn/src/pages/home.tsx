import { useGetTodayKeys, useVerifyVipCode, useGetSettings } from "@workspace/api-client-react";
import { useVip } from "@/lib/vip-context";
import { useTheme } from "@/lib/theme-context";
import { useLang } from "@/lib/lang-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, Terminal, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

const THEME_LABELS: Record<string, Record<string, string>> = {
  ru: { default: "Базовая", steampunk: "Стимпанк", cyberneon: "Киберпанк", void: "Войд", sakura: "Сакура" },
  en: { default: "Default", steampunk: "Steampunk", cyberneon: "CyberNeon", void: "Void", sakura: "Sakura" },
};

export default function Home() {
  const { data: keys, isLoading } = useGetTodayKeys();
  const { data: settings } = useGetSettings();
  const verifyVip = useVerifyVipCode();
  const { deviceId, isUnlocked, setUnlocked } = useVip();
  const { theme, setTheme } = useTheme();
  const { t, lang } = useLang();
  const [vipCode, setVipCode] = useState("");
  const { toast } = useToast();
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const handleVerify = () => {
    verifyVip.mutate(
      { data: { code: vipCode, deviceId } },
      {
        onSuccess: (res) => {
          if (res.valid) {
            setUnlocked(true);
            toast({ title: t("home_access_granted"), description: t("home_vip_engaged") });
          } else {
            toast({ title: t("home_access_denied"), description: res.message, variant: "destructive" });
          }
        },
      }
    );
  };

  const copyConfig = (key: { id: number; configUrl: string; copyProtected: boolean }) => {
    if (key.copyProtected && !isUnlocked) {
      toast({ title: "LOCKED", description: t("home_locked_desc"), variant: "destructive" });
      return;
    }
    navigator.clipboard.writeText(key.configUrl);
    setCopiedId(key.id);
    setTimeout(() => setCopiedId(null), 2000);
    toast({ title: t("home_copied"), description: t("home_copy_desc") });
  };

  const themes = ["default", "steampunk", "cyberneon", "void", "sakura"] as const;
  const themeLabels = THEME_LABELS[lang] || THEME_LABELS.ru;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase">
          INGNET<span className="text-primary">_SECURE</span>
        </h1>
        <p className="text-muted-foreground max-w-lg mx-auto">{t("home_subtitle")}</p>
      </div>

      <div className="flex justify-center gap-2 flex-wrap">
        {themes.map((th) => (
          <Button
            key={th}
            variant={theme === th ? "default" : "outline"}
            size="sm"
            onClick={() => setTheme(th)}
            className="uppercase text-xs font-mono"
          >
            {themeLabels[th]}
          </Button>
        ))}
      </div>

      {isUnlocked ? (
        <div className="flex items-center justify-center gap-2 py-2 text-sm font-mono text-primary border border-primary/20 rounded-lg bg-primary/5">
          <ShieldCheck className="h-4 w-4" />
          {t("home_vip_active")}
        </div>
      ) : (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 uppercase">
              <Terminal className="h-5 w-5 text-primary" /> {t("home_vip_title")}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Input
              value={vipCode}
              onChange={(e) => setVipCode(e.target.value)}
              placeholder={t("home_vip_placeholder")}
              className="font-mono"
              onKeyDown={(e) => e.key === "Enter" && handleVerify()}
            />
            <Button onClick={handleVerify} disabled={verifyVip.isPending} className="uppercase font-bold shrink-0">
              {t("home_vip_verify")}
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight border-b border-border pb-2 uppercase">
          {t("home_nodes_title")}
        </h2>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full" />)}
          </div>
        ) : keys?.length === 0 ? (
          <div className="text-center p-8 border border-dashed border-border rounded-lg text-muted-foreground">
            {t("home_nodes_empty")}
          </div>
        ) : (
          <div className="grid gap-3">
            {keys?.map((key) => (
              <Card key={key.id} className="overflow-hidden group">
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="font-mono bg-primary/10 text-primary border-primary/20">
                        {key.protocol}
                      </Badge>
                      <span className="font-bold">{key.name}</span>
                    </div>
                    {key.label && <p className="text-sm text-muted-foreground">{key.label}</p>}
                  </div>
                  <Button
                    variant={key.copyProtected && !isUnlocked ? "secondary" : "default"}
                    onClick={() => copyConfig(key)}
                    className="font-mono text-xs uppercase shrink-0"
                  >
                    {copiedId === key.id ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                    {key.copyProtected && !isUnlocked ? t("home_locked") : t("home_copy")}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
