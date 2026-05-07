import { Link, useLocation } from "wouter";
import { Shield, Key, BarChart3, Settings, Activity } from "lucide-react";
import { useHealthCheck, useGetSettings } from "@workspace/api-client-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: health } = useHealthCheck();
  const { data: settings } = useGetSettings();

  const navItems = [
    { href: "/", label: "Hub", icon: Shield },
    { href: "/keys", label: "Browser", icon: Key },
    { href: "/analytics", label: "Intel", icon: BarChart3 },
    { href: "/admin", label: "Command", icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground font-mono selection:bg-primary selection:text-primary-foreground relative">
      <header className="border-b border-border bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <span className="font-bold tracking-tighter text-lg">INGNET<span className="text-primary">VPN</span></span>
          </div>
          <nav className="flex items-center gap-4 sm:gap-6 text-sm overflow-x-auto">
            {navItems.map((item) => {
              const active = location === item.href || (item.href !== "/" && location.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 transition-colors whitespace-nowrap hover:text-primary ${
                    active ? "text-primary font-bold" : "text-muted-foreground"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      
      <main className="flex-1 container mx-auto p-4 md:p-8">
        {settings?.aiIdeEnabled && (
          <div className="mb-4 p-4 bg-black/80 border border-primary/30 rounded text-xs text-primary/70 font-mono">
            <div>// AI_IDE_CORE: ONLINE</div>
            <div>{`> System nominal. Awaiting developer input...`}</div>
          </div>
        )}
        
        {settings?.aiInstructionsEnabled && (
          <div className="mb-4 p-4 bg-card border border-border rounded text-xs text-muted-foreground font-mono">
            <div className="font-bold text-foreground uppercase mb-2">Setup Instructions (Auto-Generated)</div>
            1. Install V2RayNG or NekoBox.<br/>
            2. Copy the VIP payload from the Hub.<br/>
            3. Import from clipboard.<br/>
            4. Connect and bypass the firewall.
          </div>
        )}

        {children}
        
      </main>

      <footer className="border-t border-border mt-auto py-4">
        <div className="container mx-auto px-4 flex justify-between items-center text-xs text-muted-foreground">
          <div>&copy; 2026 INGNET_SECURE</div>
          <div className="flex items-center gap-2 uppercase tracking-widest">
            <Activity className="h-3 w-3" />
            Sys: {health?.status === "ok" ? <span className="text-green-500 font-bold">ONLINE</span> : <span className="text-destructive font-bold">OFFLINE</span>}
          </div>
        </div>
      </footer>

      {settings?.aiCustomerSupportEnabled && (
        <div className="fixed bottom-4 right-4 h-12 w-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg shadow-primary/20 cursor-pointer hover:scale-110 transition-transform z-50">
          <Shield className="h-6 w-6" />
        </div>
      )}
    </div>
  );
}
