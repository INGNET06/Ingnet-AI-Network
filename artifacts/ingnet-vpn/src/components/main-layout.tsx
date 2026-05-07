import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Shield, Globe, Settings, Sun, Moon, Activity } from "lucide-react";
import { useLang } from "@/lib/lang-context";
import { useTheme } from "@/lib/theme-context";
import { useGetAllSettings } from "@workspace/api-client-react";
import { AiFloatingChat } from "@/components/ai-floating-chat";
import { CssPatchInjector } from "@/components/css-patch-injector";
import type { Theme } from "@/lib/theme-context";

const THEME_LABELS: Record<string, string> = {
  default: "Обычная", steampunk: "Стимпанк", cyberneon: "КиберНеон", void: "Войд", sakura: "Сакура",
};

export function MainLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { lang, setLang, t } = useLang();
  const { theme, mode, setTheme, setMode, themeNames } = useTheme();
  const { data: settings } = useGetAllSettings();

  const aiEnabled = !!settings?.["ai_chat_enabled"];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary/30 selection:text-foreground">
      <CssPatchInjector />

      {!!(settings?.["announcement"]) && !!(settings["announcement"] as { enabled?: boolean })?.enabled && (
        <AnnouncementBanner text={(settings["announcement"] as { text: string }).text} />
      )}

      <header className="border-b border-border bg-card/60 backdrop-blur sticky top-0 z-40">
        <div className="max-w-screen-xl mx-auto px-3 md:px-6 h-14 md:h-16 flex items-center gap-3 md:gap-6">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <Shield className="h-5 w-5 text-primary" />
            <span className="font-black tracking-tighter text-base md:text-lg uppercase">
              INGNET<span className="text-primary">VPN</span>
            </span>
          </Link>

          <div className="flex-1 flex items-center gap-1 overflow-x-auto scrollbar-hide">
            {themeNames.map((t) => (
              <ThemeBtn key={t} name={t as Theme} current={theme} onClick={() => setTheme(t as Theme)} label={THEME_LABELS[t] || t} />
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setMode(mode === "dark" ? "light" : "dark")}
              className="p-1.5 rounded text-muted-foreground hover:text-foreground transition-colors"
              title={mode === "dark" ? "Light mode" : "Dark mode"}
            >
              {mode === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              onClick={() => setLang(lang === "ru" ? "en" : "ru")}
              className="text-xs font-mono uppercase text-muted-foreground hover:text-primary transition-colors px-1"
            >
              <Globe className="h-4 w-4 inline mr-1" />{lang === "ru" ? "EN" : "RU"}
            </button>
            <Link
              href="/engineer"
              className={`p-1.5 rounded transition-colors ${location.startsWith("/engineer") ? "text-primary" : "text-muted-foreground hover:text-primary"}`}
              title={t("engineer_title")}
            >
              <Settings className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-screen-xl mx-auto w-full px-3 md:px-6 py-4 md:py-8">
        {children}
      </main>

      <footer className="border-t border-border py-3 px-4">
        <div className="max-w-screen-xl mx-auto flex justify-between items-center text-xs text-muted-foreground font-mono">
          <span>&copy; 2026 INGNET_SECURE</span>
          <span className="flex items-center gap-2">
            <Activity className="h-3 w-3 text-green-500" />
            <span className="text-green-500 font-bold uppercase tracking-widest">В СЕТИ</span>
          </span>
        </div>
      </footer>

      {aiEnabled && <AiFloatingChat settings={settings as Record<string, unknown>} />}
    </div>
  );
}

function ThemeBtn({ name, current, onClick, label }: { name: Theme; current: Theme; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`px-2.5 py-1 rounded text-xs font-mono uppercase whitespace-nowrap shrink-0 transition-all border ${
        current === name
          ? "bg-primary text-primary-foreground border-primary"
          : "bg-transparent border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );
}

function AnnouncementBanner({ text }: { text: string }) {
  const [visible, setVisible] = useState(() => {
    const dismissed = localStorage.getItem("ingnet_ann_dismissed");
    if (!dismissed) return true;
    return Date.now() - Number(dismissed) > 7 * 24 * 60 * 60 * 1000;
  });
  if (!visible) return null;
  return (
    <div className="bg-primary/15 border-b border-primary/30 px-4 py-2 flex justify-between items-center text-sm">
      <span className="text-foreground font-mono">{text}</span>
      <button onClick={() => { setVisible(false); localStorage.setItem("ingnet_ann_dismissed", Date.now().toString()); }} className="text-muted-foreground hover:text-foreground ml-4 text-lg leading-none">&times;</button>
    </div>
  );
}
