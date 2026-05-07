import { useState } from "react";
import { useLocation, Link, Switch, Route } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LockKeyhole, Terminal, KeyRound, Users, Github, Cpu } from "lucide-react";
import AdminKeys from "./keys";
import AdminVip from "./vip";
import AdminGithub from "./github";
import AdminEngineer from "./engineer";

export default function AdminLayout() {
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [location] = useLocation();

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center animate-in fade-in zoom-in duration-500">
        <Card className="w-full max-w-md border-primary/20 bg-background shadow-2xl shadow-primary/5">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <LockKeyhole className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-2xl font-black uppercase tracking-widest">SysAdmin Auth</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Input
                type="password"
                placeholder="Enter command phrase..."
                className="font-mono text-center"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && setIsAuthenticated(true)}
              />
            </div>
            <Button className="w-full font-bold uppercase tracking-widest" onClick={() => setIsAuthenticated(true)}>
              Override
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const tabs = [
    { href: "/admin", label: "Keys", icon: KeyRound },
    { href: "/admin/vip", label: "VIP Codes", icon: Users },
    { href: "/admin/github", label: "GitHub Sync", icon: Github },
    { href: "/admin/engineer", label: "Engineer", icon: Cpu },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 border-b border-border pb-4">
        <Terminal className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tighter">Command Center</h1>
          <p className="text-muted-foreground font-mono text-sm">System administration and override controls</p>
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
          )
        })}
      </div>

      <div className="pt-4">
        <Switch>
          <Route path="/admin" component={AdminKeys} />
          <Route path="/admin/vip" component={AdminVip} />
          <Route path="/admin/github" component={AdminGithub} />
          <Route path="/admin/engineer" component={AdminEngineer} />
        </Switch>
      </div>
    </div>
  );
}
