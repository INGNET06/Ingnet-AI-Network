import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Theme = "default" | "steampunk" | "cyberneon" | "void" | "sakura";
export type Mode = "dark" | "light";

const THEMES: Record<Theme, Record<Mode, Record<string, string>>> = {
  default: {
    dark: { "--background": "222 47% 9%", "--foreground": "210 40% 95%", "--primary": "195 100% 50%", "--primary-foreground": "0 0% 0%", "--card": "222 47% 12%", "--card-foreground": "210 40% 95%", "--border": "195 50% 20%", "--muted": "222 30% 16%", "--muted-foreground": "215 20% 55%", "--accent": "195 80% 35%", "--accent-foreground": "210 40% 95%", "--destructive": "0 84% 60%", "--destructive-foreground": "0 0% 100%", "--ring": "195 100% 50%", "--radius": "0.5rem" },
    light: { "--background": "210 30% 96%", "--foreground": "222 47% 11%", "--primary": "195 80% 35%", "--primary-foreground": "0 0% 100%", "--card": "0 0% 100%", "--card-foreground": "222 47% 11%", "--border": "195 30% 80%", "--muted": "210 30% 90%", "--muted-foreground": "215 20% 45%", "--accent": "195 60% 45%", "--accent-foreground": "0 0% 100%", "--destructive": "0 84% 60%", "--destructive-foreground": "0 0% 100%", "--ring": "195 80% 35%", "--radius": "0.5rem" },
  },
  steampunk: {
    dark: { "--background": "30 20% 8%", "--foreground": "40 60% 85%", "--primary": "35 90% 55%", "--primary-foreground": "30 20% 8%", "--card": "30 20% 12%", "--card-foreground": "40 60% 85%", "--border": "35 40% 25%", "--muted": "30 15% 16%", "--muted-foreground": "35 25% 50%", "--accent": "35 70% 40%", "--accent-foreground": "40 60% 85%", "--destructive": "0 84% 60%", "--destructive-foreground": "0 0% 100%", "--ring": "35 90% 55%", "--radius": "0.3rem" },
    light: { "--background": "40 30% 92%", "--foreground": "30 30% 15%", "--primary": "35 80% 45%", "--primary-foreground": "0 0% 100%", "--card": "40 20% 97%", "--card-foreground": "30 30% 15%", "--border": "35 30% 75%", "--muted": "40 20% 86%", "--muted-foreground": "35 20% 40%", "--accent": "35 60% 50%", "--accent-foreground": "0 0% 100%", "--destructive": "0 84% 60%", "--destructive-foreground": "0 0% 100%", "--ring": "35 80% 45%", "--radius": "0.3rem" },
  },
  cyberneon: {
    dark: { "--background": "270 40% 5%", "--foreground": "280 80% 90%", "--primary": "290 100% 65%", "--primary-foreground": "270 40% 5%", "--card": "270 40% 9%", "--card-foreground": "280 80% 90%", "--border": "290 60% 20%", "--muted": "270 30% 13%", "--muted-foreground": "280 30% 55%", "--accent": "290 80% 40%", "--accent-foreground": "280 80% 90%", "--destructive": "0 84% 60%", "--destructive-foreground": "0 0% 100%", "--ring": "290 100% 65%", "--radius": "0.75rem" },
    light: { "--background": "280 20% 95%", "--foreground": "270 40% 10%", "--primary": "290 80% 45%", "--primary-foreground": "0 0% 100%", "--card": "0 0% 100%", "--card-foreground": "270 40% 10%", "--border": "290 40% 75%", "--muted": "280 15% 88%", "--muted-foreground": "280 20% 40%", "--accent": "290 60% 55%", "--accent-foreground": "0 0% 100%", "--destructive": "0 84% 60%", "--destructive-foreground": "0 0% 100%", "--ring": "290 80% 45%", "--radius": "0.75rem" },
  },
  void: {
    dark: { "--background": "0 0% 3%", "--foreground": "0 0% 90%", "--primary": "0 0% 95%", "--primary-foreground": "0 0% 3%", "--card": "0 0% 6%", "--card-foreground": "0 0% 90%", "--border": "0 0% 15%", "--muted": "0 0% 10%", "--muted-foreground": "0 0% 45%", "--accent": "0 0% 20%", "--accent-foreground": "0 0% 90%", "--destructive": "0 84% 60%", "--destructive-foreground": "0 0% 100%", "--ring": "0 0% 95%", "--radius": "0.25rem" },
    light: { "--background": "0 0% 97%", "--foreground": "0 0% 8%", "--primary": "0 0% 10%", "--primary-foreground": "0 0% 100%", "--card": "0 0% 100%", "--card-foreground": "0 0% 8%", "--border": "0 0% 80%", "--muted": "0 0% 92%", "--muted-foreground": "0 0% 45%", "--accent": "0 0% 15%", "--accent-foreground": "0 0% 100%", "--destructive": "0 84% 60%", "--destructive-foreground": "0 0% 100%", "--ring": "0 0% 10%", "--radius": "0.25rem" },
  },
  sakura: {
    dark: { "--background": "340 30% 7%", "--foreground": "350 50% 90%", "--primary": "340 80% 70%", "--primary-foreground": "340 30% 7%", "--card": "340 30% 11%", "--card-foreground": "350 50% 90%", "--border": "340 40% 22%", "--muted": "340 20% 15%", "--muted-foreground": "340 25% 55%", "--accent": "340 60% 40%", "--accent-foreground": "350 50% 90%", "--destructive": "0 84% 60%", "--destructive-foreground": "0 0% 100%", "--ring": "340 80% 70%", "--radius": "1rem" },
    light: { "--background": "350 40% 97%", "--foreground": "340 30% 12%", "--primary": "340 65% 55%", "--primary-foreground": "0 0% 100%", "--card": "0 0% 100%", "--card-foreground": "340 30% 12%", "--border": "340 35% 82%", "--muted": "350 30% 90%", "--muted-foreground": "340 20% 42%", "--accent": "340 50% 62%", "--accent-foreground": "0 0% 100%", "--destructive": "0 84% 60%", "--destructive-foreground": "0 0% 100%", "--ring": "340 65% 55%", "--radius": "1rem" },
  },
};

interface ThemeCtx { theme: Theme; mode: Mode; setTheme: (t: Theme) => void; setMode: (m: Mode) => void; themeNames: Theme[]; }
const ThemeContext = createContext<ThemeCtx>({ theme: "default", mode: "dark", setTheme: () => {}, setMode: () => {}, themeNames: [] });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => (localStorage.getItem("ingnet_theme") as Theme) || "default");
  const [mode, setModeState] = useState<Mode>(() => (localStorage.getItem("ingnet_mode") as Mode) || "dark");

  useEffect(() => {
    const vars = THEMES[theme][mode];
    for (const [k, v] of Object.entries(vars)) document.documentElement.style.setProperty(k, v);
  }, [theme, mode]);

  const setTheme = (t: Theme) => { setThemeState(t); localStorage.setItem("ingnet_theme", t); };
  const setMode = (m: Mode) => { setModeState(m); localStorage.setItem("ingnet_mode", m); };

  return <ThemeContext.Provider value={{ theme, mode, setTheme, setMode, themeNames: Object.keys(THEMES) as Theme[] }}>{children}</ThemeContext.Provider>;
}

export function useTheme() { return useContext(ThemeContext); }
