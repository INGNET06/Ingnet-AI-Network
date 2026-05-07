import { useGetSettings, useUpdateSettings } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Loader2, Cpu, MessageSquare, BookOpen, AlertTriangle, Activity, Palette, CreditCard, PieChart, Headphones } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function AdminEngineer() {
  const { data: settings, isLoading } = useGetSettings();
  const updateSettings = useUpdateSettings();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const toggleFlag = (key: keyof typeof settings, value: boolean) => {
    updateSettings.mutate({ data: { [key]: value } as any }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
        toast({ title: "Module state updated", description: `${key} is now ${value ? 'ONLINE' : 'OFFLINE'}` });
      }
    });
  };

  if (isLoading || !settings) return <div className="py-12 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const modules = [
    { key: "aiIdeEnabled", name: "AI IDE Core", icon: Cpu, desc: "Activates the integrated development environment panel." },
    { key: "aiModeratorEnabled", name: "AI Auto-Mod", icon: AlertTriangle, desc: "Enables autonomous moderation of VPN comms." },
    { key: "aiInstructionsEnabled", name: "AI Setup Guides", icon: BookOpen, desc: "Generates dynamic client configuration instructions." },
    { key: "aiCommsEnabled", name: "AI Comms Link", icon: MessageSquare, desc: "Enables node-specific communication channels." },
    { key: "aiAnimationsEnabled", name: "Kinetic UI", icon: Activity, desc: "Enables advanced frontend animation rendering." },
    { key: "aiFailSafeEnabled", name: "Fail-Safe Protocol", icon: Shield, desc: "Validates node configs before deployment." },
    { key: "aiSpeedTestEnabled", name: "Telemetry: Latency", icon: Activity, desc: "Mocks latency and throughput testing." },
    { key: "aiThemeEnabled", name: "Dynamic Theming", icon: Palette, desc: "Allows AI to override global theme variables." },
    { key: "aiPaymentsEnabled", name: "Monetization Gateway", icon: CreditCard, desc: "Displays premium tier pricing matrices." },
    { key: "aiAnalyticsEnabled", name: "Deep Analytics", icon: PieChart, desc: "Enhances telemetry with predictive models." },
    { key: "aiCustomerSupportEnabled", name: "AI Support Agent", icon: Headphones, desc: "Deploys a floating support automaton." },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-destructive/10 p-4 border border-destructive/30 rounded-md text-sm text-destructive font-mono flex items-center gap-3">
        <AlertTriangle className="h-5 w-5" />
        WARNING: Engaging experimental AI modules may cause unpredictable system behavior. Proceed with caution.
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {modules.map((mod) => (
          <Card key={mod.key} className={`border transition-colors ${settings[mod.key as keyof typeof settings] ? "border-primary shadow-[0_0_15px_rgba(var(--primary),0.15)]" : "border-border/50"}`}>
            <CardHeader className="pb-2 flex flex-row items-start justify-between space-y-0">
              <div className="space-y-1">
                <CardTitle className="text-sm font-bold uppercase font-mono flex items-center gap-2">
                  <mod.icon className={`h-4 w-4 ${settings[mod.key as keyof typeof settings] ? "text-primary" : "text-muted-foreground"}`} />
                  {mod.name}
                </CardTitle>
                <CardDescription className="text-xs">{mod.desc}</CardDescription>
              </div>
              <Switch 
                checked={!!settings[mod.key as keyof typeof settings]} 
                onCheckedChange={(c) => toggleFlag(mod.key as any, c)} 
              />
            </CardHeader>
            <CardContent>
              <div className="text-[10px] font-mono uppercase px-2 py-1 rounded bg-muted/50 inline-block">
                STATUS: <span className={settings[mod.key as keyof typeof settings] ? "text-primary font-bold" : "text-muted-foreground"}>
                  {settings[mod.key as keyof typeof settings] ? "ONLINE" : "OFFLINE"}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

import { Shield } from "lucide-react";
