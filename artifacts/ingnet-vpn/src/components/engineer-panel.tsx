import { useState } from "react";
import { useLang } from "@/lib/lang-context";
import { Cpu, Key, Users, BarChart3, Github, Bot, Code, Layers } from "lucide-react";
import { EngineerKeys } from "@/components/engineer/engineer-keys";
import { EngineerVip } from "@/components/engineer/engineer-vip";
import { EngineerStats } from "@/components/engineer/engineer-stats";
import { EngineerGithub } from "@/components/engineer/engineer-github";
import { EngineerAiModules } from "@/components/engineer/engineer-ai";
import { EngineerPatches } from "@/components/engineer/engineer-patches";
import { AiDevModeDialog } from "@/components/ai-dev-mode-dialog";

type Tab = "keys" | "vip" | "stats" | "github" | "ai" | "patches";

interface EngineerPanelProps {
  settings: Record<string, unknown>;
  onThemeClick?: (theme: string) => void;
}

export function EngineerPanel({ settings }: EngineerPanelProps) {
  const { t } = useLang();
  const [activeTab, setActiveTab] = useState<Tab>("keys");
  const [showAiDev, setShowAiDev] = useState(false);

  const tabs: { key: Tab; label: string; icon: React.ElementType }[] = [
    { key: "keys", label: t("engineer_tabs_keys"), icon: Key },
    { key: "vip", label: t("engineer_tabs_vip"), icon: Users },
    { key: "stats", label: t("engineer_tabs_stats"), icon: BarChart3 },
    { key: "github", label: t("engineer_tabs_github"), icon: Github },
    { key: "ai", label: t("engineer_tabs_ai"), icon: Bot },
    { key: "patches", label: t("engineer_tabs_patches"), icon: Layers },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Cpu className="h-5 w-5 text-primary" />
          <h1 className="font-black text-xl uppercase tracking-tighter">{t("engineer_title")}</h1>
        </div>
        {!!settings["ai_dev_mode_enabled"] && (
          <button
            onClick={() => setShowAiDev(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded border border-primary/50 text-primary text-xs font-mono uppercase hover:bg-primary/10 transition-colors"
          >
            <Code className="h-3.5 w-3.5" />
            AI Dev
          </button>
        )}
      </div>

      <div className="flex gap-1 overflow-x-auto border-b border-border pb-0 scrollbar-hide">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-mono uppercase tracking-wider whitespace-nowrap transition-all border-b-2 -mb-px ${
              activeTab === tab.key
                ? "border-primary text-primary font-bold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <tab.icon className="h-3.5 w-3.5 hidden sm:block" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="animate-in fade-in duration-200">
        {activeTab === "keys" && <EngineerKeys />}
        {activeTab === "vip" && <EngineerVip />}
        {activeTab === "stats" && <EngineerStats />}
        {activeTab === "github" && <EngineerGithub />}
        {activeTab === "ai" && <EngineerAiModules settings={settings} />}
        {activeTab === "patches" && <EngineerPatches />}
      </div>

      {showAiDev && <AiDevModeDialog onClose={() => setShowAiDev(false)} />}
    </div>
  );
}
