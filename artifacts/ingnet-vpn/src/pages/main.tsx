import { useState } from "react";
import { useLang } from "@/lib/lang-context";
import { WeeklyTab } from "@/components/weekly-tab";
import { GeneralTab } from "@/components/general-tab";
import { VipTab } from "@/components/vip-tab";
import { OtherTab } from "@/components/other-tab";

type Tab = "weekly" | "general" | "vip" | "other";

export default function MainPage() {
  const { t } = useLang();
  const [activeTab, setActiveTab] = useState<Tab>("weekly");

  const tabs: { key: Tab; label: string }[] = [
    { key: "weekly", label: t("nav_weekly") },
    { key: "general", label: t("nav_general") },
    { key: "vip", label: t("nav_vip") },
    { key: "other", label: t("nav_other") },
  ];

  return (
    <div className="space-y-4">
      <div className="flex gap-1 overflow-x-auto border-b border-border pb-0 scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2.5 text-sm font-mono uppercase tracking-wider whitespace-nowrap transition-all border-b-2 -mb-px ${
              activeTab === tab.key
                ? "border-primary text-primary font-bold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="animate-in fade-in duration-300">
        {activeTab === "weekly" && <WeeklyTab />}
        {activeTab === "general" && <GeneralTab />}
        {activeTab === "vip" && <VipTab />}
        {activeTab === "other" && <OtherTab />}
      </div>
    </div>
  );
}
