import { useGetTodayKeys, useVerifyVipCode, useGetSettings } from "@workspace/api-client-react";
import { useVip } from "@/lib/vip-context";
import { useTheme } from "@/lib/theme-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, Terminal } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: keys, isLoading } = useGetTodayKeys();
  const { data: settings } = useGetSettings();
  const verifyVip = useVerifyVipCode();
  const { deviceId, isUnlocked, setUnlocked } = useVip();
  const { theme, setTheme } = useTheme();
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
            toast({ title: "ACCESS GRANTED", description: "VIP mode engaged." });
          } else {
            toast({ title: "ACCESS DENIED", description: res.message, variant: "destructive" });
          }
        },
      }
    );
  };

  const copyConfig = (key: any) => {
    if (key.copyProtected && !isUnlocked) {
      toast({ title: "LOCKED", description: "VIP access required to copy this config.", variant: "destructive" });
      return;
    }
    navigator.clipboard.writeText(key.configUrl);
    setCopiedId(key.id);
    setTimeout(() => setCopiedId(null), 2000);
    toast({ title: "COPIED", description: "Config payload copied to clipboard." });
  };

  const themes: any[] = ["default", "steampunk", "cyberneon", "void", "sakura"];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase">
          INGNET<span className="text-primary">_SECURE</span>
        </h1>
        <p className="text-muted-foreground max-w-lg mx-auto">
          Censorship-resistant transmission protocols. Daily rotated keys. Secure your connection.
        </p>
      </div>

      <div className="flex justify-center gap-2 flex-wrap">
        {themes.map((t) => (
          <Button
            key={t}
            variant={theme === t ? "default" : "outline"}
            size="sm"
            onClick={() => setTheme(t)}
            className="uppercase text-xs"
          >
            {t}
          </Button>
        ))}
      </div>

      {!isUnlocked && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 uppercase">
              <Terminal className="h-5 w-5 text-primary" /> VIP Override
            </CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Input
              value={vipCode}
              onChange={(e) => setVipCode(e.target.value)}
              placeholder="Enter VIP clearance code..."
              className="font-mono"
            />
            <Button onClick={handleVerify} disabled={verifyVip.isPending} className="uppercase font-bold">
              Verify
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight border-b border-border pb-2 uppercase">
          Today's Active Nodes
        </h2>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full" />)}
          </div>
        ) : keys?.length === 0 ? (
          <div className="text-center p-8 border border-dashed border-border rounded-lg text-muted-foreground">
            No active nodes currently assigned for today.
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
                    {key.copyProtected && !isUnlocked ? "Locked" : "Copy Payload"}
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
