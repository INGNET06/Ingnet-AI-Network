import { useGetAnalyticsOverview } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { ShieldAlert, Users, Key, Activity, GitCommit } from "lucide-react";
import { useLang } from "@/lib/lang-context";

export default function Analytics() {
  const { data: analytics, isLoading } = useGetAnalyticsOverview();
  const { t } = useLang();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-1/3" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!analytics) return <div className="text-muted-foreground font-mono p-8">Ошибка загрузки телеметрии</div>;

  const protocolData = Object.entries(analytics.keysByProtocol).map(([name, count]) => ({ name, count }));
  const dayData = Object.entries(analytics.keysByDay).map(([name, count]) => ({ name: name.substring(0, 3).toUpperCase(), count }));

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="border-b border-border pb-4">
        <h1 className="text-3xl font-black uppercase tracking-tighter">{t("analytics_title")}</h1>
        <p className="text-muted-foreground font-mono text-sm">{t("analytics_subtitle")}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title={t("analytics_total_keys")} value={analytics.totalKeys} icon={<Key className="h-4 w-4 text-primary" />} />
        <StatCard title={t("analytics_vip_codes")} value={analytics.totalVipCodes} icon={<Users className="h-4 w-4 text-primary" />} />
        <StatCard title={t("analytics_active_vips")} value={analytics.activeVipCodes} icon={<Activity className="h-4 w-4 text-primary" />} />
        <StatCard title={t("analytics_comments")} value={analytics.totalComments} icon={<ShieldAlert className="h-4 w-4 text-primary" />} />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-card/50">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase text-primary">{t("analytics_proto")}</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={protocolData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: "hsl(var(--muted))" }}
                  contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", fontFamily: "monospace", fontSize: 12 }}
                />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-card/50">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase text-primary">{t("analytics_schedule")}</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dayData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: "hsl(var(--muted))" }}
                  contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", fontFamily: "monospace", fontSize: 12 }}
                />
                <Bar dataKey="count" fill="hsl(var(--primary))" opacity={0.8} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/50">
        <CardHeader>
          <CardTitle className="font-mono text-sm uppercase flex items-center gap-2">
            <GitCommit className="h-4 w-4 text-primary" />
            {t("analytics_recent")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {analytics.recentKeys.length === 0 ? (
            <div className="text-muted-foreground font-mono text-sm">{t("analytics_no_keys")}</div>
          ) : (
            <div className="space-y-4">
              {analytics.recentKeys.map((k) => (
                <div key={k.id} className="flex justify-between items-center border-b border-border/50 pb-2 last:border-0 last:pb-0">
                  <div>
                    <div className="font-bold text-sm">{k.name}</div>
                    <div className="text-xs text-muted-foreground font-mono">{k.protocol} // {k.dayOfWeek}</div>
                  </div>
                  <div className="text-xs text-muted-foreground font-mono">
                    {new Date(k.createdAt).toLocaleDateString("ru-RU")}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ title, value, icon }: { title: string; value: number; icon: React.ReactNode }) {
  return (
    <Card className="bg-card/50">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-xs font-medium text-muted-foreground uppercase font-mono leading-tight">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold font-mono text-foreground">{value}</div>
      </CardContent>
    </Card>
  );
}
