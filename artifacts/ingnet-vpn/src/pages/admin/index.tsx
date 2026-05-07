import { useState } from "react";
import { useLocation, Link, Switch, Route } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LockKeyhole, Terminal, KeyRound, Users, Github, Cpu, Bot } from "lucide-react";
import { useLang } from "@/lib/lang-context";
import AdminKeys from "./keys";
import AdminVip from "./vip";
import AdminGithub from "./github";
import AdminEngineer from "./engineer";
import AdminAi from "./ai";

export default function AdminLayout() {
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [location] = useLocation();
  const { t } = useLang();

  const handleAuth = () => {
    setIsAuthenticated(true);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center animate-in fade-in zoom-in duration-500">
        <Card className="w-full max-w-md border-primary/20 bg-background shadow-2xl shadow-primary/5">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <LockKeyhole className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-2xl font-black uppercase tracking-widest">{t("admin_auth_title")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              type="password"
              placeholder={t("admin_auth_placeholder")}
              className="font-mono text-center"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAuth()}
            />
            <Button className="w-full font-bold uppercase tracking-widest" onClick={handleAuth}>
              {t("admin_auth_btn")}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const tabs = [
    { href: "/admin", label: t("admin_tab_keys"), icon: KeyRound },
    { href: "/admin/vip", label: t("admin_tab_vip"), icon: Users },
    { href: "/admin/github", label: t("admin_tab_github"), icon: Github },
    { href: "/admin/engineer", label: t("admin_tab_engineer"), icon: Cpu },
    { href: "/admin/ai", label: t("admin_tab_ai"), icon: Bot },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 border-b border-border pb-4">
        <Terminal className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tighter">{t("admin_title")}</h1>
          <p className="text-muted-foreground font-mono text-sm">{t("admin_subtitle")}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map(tab => {
          const active = location === tab.href;
          return (
            <Link key={tab.href} href={tab.href}>
              <Button variant={active ? "default" : "outline"} className="uppercase font-mono text-xs">
                <tab.icon className="h-4 w-4 mr-2" />
                {tab.label}
              </Button>
            </Link>
          );
        })}
      </div>

      <div className="pt-4">
        <Switch>
          <Route path="/admin" component={AdminKeys} />
          <Route path="/admin/vip" component={AdminVip} />
          <Route path="/admin/github" component={AdminGithub} />
          <Route path="/admin/engineer" component={AdminEngineer} />
          <Route path="/admin/ai" component={AdminAi} />
        </Switch>
      </div>
    </div>
  );
}
