import { useGetAnalytics, useListAccessLogs } from "@workspace/api-client-react";
import { useLang } from "@/lib/lang-context";
import { Loader2, Shield, Users, Key, Copy } from "lucide-react";

export function EngineerStats() {
  const { t, lang } = useLang();
  const { data: analytics, isLoading } = useGetAnalytics();
  const { data: logs } = useListAccessLogs({ limit: 20 });

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  const stats = [
    { label: lang === "ru" ? "Всего ключей" : "Total keys", value: analytics?.totalKeys ?? 0, icon: Key },
    { label: lang === "ru" ? "VIP-пользователи" : "VIP users", value: analytics?.totalVipUsers ?? 0, icon: Users },
    { label: lang === "ru" ? "VIP-ключи" : "VIP keys", value: analytics?.totalVipKeys ?? 0, icon: Copy },
    { label: lang === "ru" ? "Проверок безопасности" : "Security checks", value: logs?.length ?? 0, icon: Shield },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stats.map((stat) => (
          <div key={stat.label} className="border border-border rounded-lg p-4 bg-card/40 space-y-2">
            <stat.icon className="h-5 w-5 text-primary" />
            <div className="text-2xl font-black tabular-nums">{stat.value}</div>
            <div className="text-[10px] font-mono text-muted-foreground uppercase leading-tight">{stat.label}</div>
          </div>
        ))}
      </div>

      {analytics?.keysByProtocol && Object.keys(analytics.keysByProtocol).length > 0 && (
        <div>
          <h3 className="text-xs font-mono uppercase text-muted-foreground mb-3">{lang === "ru" ? "По протоколам" : "By protocol"}</h3>
          <div className="space-y-2">
            {Object.entries(analytics.keysByProtocol as Record<string, number>)
              .sort((a, b) => b[1] - a[1])
              .map(([proto, count]) => {
                const total = analytics.totalKeys as number;
                const pct = total ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={proto} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="uppercase text-foreground">{proto}</span>
                      <span className="text-muted-foreground">{count} ({pct}%)</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-xs font-mono uppercase text-muted-foreground mb-3">{t("stats_recent")}</h3>
        {!logs?.length ? (
          <div className="text-center py-6 text-muted-foreground font-mono text-xs border border-dashed border-border rounded">{t("no_data")}</div>
        ) : (
          <div className="space-y-1.5">
            {logs.map(log => (
              <div key={log.id} className="flex items-center gap-3 px-3 py-2 rounded bg-muted/30 text-xs font-mono">
                <span className={`shrink-0 h-2 w-2 rounded-full ${log.success ? "bg-green-500" : "bg-destructive"}`} />
                <span className="text-muted-foreground shrink-0 hidden md:inline">{new Date(log.createdAt!).toLocaleString("ru-RU", { hour: "2-digit", minute: "2-digit" })}</span>
                <span className="uppercase text-foreground">{log.action}</span>
                {log.message && <span className="text-muted-foreground truncate">{log.message}</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
