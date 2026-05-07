import { useState, useEffect, useRef } from "react";
import { useLang } from "@/lib/lang-context";
import { useTheme } from "@/lib/theme-context";
import { useGetAllSettings, useCreateAccessLog } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Lock, Cpu, AlertTriangle, ShieldOff } from "lucide-react";
import { EngineerPanel } from "@/components/engineer-panel";
import type { Theme } from "@/lib/theme-context";

const LOCKOUT_KEY = "ingnet_eng_lockout";
const ATTEMPTS_KEY = "ingnet_eng_attempts";
const MAX_ATTEMPTS = 3;
const LOCKOUT_DURATION = 30 * 60 * 1000;

export default function EngineerPage() {
  const { t, lang } = useLang();
  const { theme, setTheme } = useTheme();
  const { data: settings } = useGetAllSettings();
  const createLog = useCreateAccessLog();

  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState("");
  const [attempts, setAttempts] = useState(() => Number(localStorage.getItem(ATTEMPTS_KEY) || "0"));
  const [lockUntil, setLockUntil] = useState<number | null>(() => {
    const v = localStorage.getItem(LOCKOUT_KEY);
    return v ? Number(v) : null;
  });
  const [timeLeft, setTimeLeft] = useState(0);

  const seqRef = useRef<{ theme: string; count: number }[]>([]);
  const seqTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [seqProgress, setSeqProgress] = useState<string[]>([]);

  useEffect(() => {
    if (!lockUntil) return;
    const interval = setInterval(() => {
      const left = lockUntil - Date.now();
      if (left <= 0) {
        setLockUntil(null);
        setAttempts(0);
        localStorage.removeItem(LOCKOUT_KEY);
        localStorage.removeItem(ATTEMPTS_KEY);
        clearInterval(interval);
      } else {
        setTimeLeft(Math.ceil(left / 1000));
      }
    }, 500);
    return () => clearInterval(interval);
  }, [lockUntil]);

  const sequence: (string | number)[] = settings?.["unlock_sequence"] as (string | number)[] || ["Обычная", 10, "Steampunk", 10, "Void", 5];

  const handleThemeClick = (clickedTheme: string) => {
    if (seqTimerRef.current) clearTimeout(seqTimerRef.current);

    const themeMap: Record<string, string> = { default: "Обычная", steampunk: "Steampunk", cyberneon: "КиберНеон", void: "Void", sakura: "Сакура" };
    const clickedLabel = themeMap[clickedTheme] || clickedTheme;

    const current = seqRef.current;
    const last = current[current.length - 1];

    if (last && last.theme === clickedLabel) {
      last.count++;
    } else {
      current.push({ theme: clickedLabel, count: 1 });
    }
    setSeqProgress([...current.map(s => `${s.theme}×${s.count}`)]);

    if (checkSequence(current, sequence)) {
      seqRef.current = [];
      setSeqProgress([]);
      setUnlocked(true);
      createLog.mutate({ data: { action: "admin_login", success: true, message: "sequence_matched" } });
      return;
    }

    if (isSequenceFailed(current, sequence)) {
      seqRef.current = [];
      setSeqProgress([]);
    }

    seqTimerRef.current = setTimeout(() => {
      seqRef.current = [];
      setSeqProgress([]);
    }, 1500);
  };

  const handlePasswordSubmit = () => {
    const correctPw = settings?.["admin_password"] as string || "dasada_1111";
    if (password === correctPw) {
      setUnlocked(true);
      setAttempts(0);
      localStorage.removeItem(ATTEMPTS_KEY);
      createLog.mutate({ data: { action: "admin_login", success: true, message: "password_ok" } });
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      localStorage.setItem(ATTEMPTS_KEY, String(newAttempts));
      setPassword("");
      createLog.mutate({ data: { action: "admin_login", success: false, message: `wrong_password_${newAttempts}` } });
      if (newAttempts >= MAX_ATTEMPTS) {
        const until = Date.now() + LOCKOUT_DURATION;
        setLockUntil(until);
        localStorage.setItem(LOCKOUT_KEY, String(until));
      }
    }
  };

  if (lockUntil && Date.now() < lockUntil) {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="max-w-md w-full text-center space-y-6 p-8 border border-destructive/50 rounded-xl bg-destructive/5">
          <ShieldOff className="h-16 w-16 text-destructive mx-auto" />
          <div>
            <div className="font-black text-2xl uppercase text-destructive">{t("engineer_lockout")}</div>
            <div className="text-sm text-muted-foreground font-mono mt-2">{t("engineer_lockout_desc")}</div>
          </div>
          <div className="font-black text-5xl font-mono text-destructive tabular-nums">
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </div>
          <div className="text-xs text-muted-foreground font-mono">
            {lang === "ru" ? "Ошибка безопасности зафиксирована. Все попытки записаны." : "Security violation recorded. All attempts logged."}
          </div>
        </div>
      </div>
    );
  }

  if (unlocked) {
    return <EngineerPanel settings={settings as Record<string, unknown>} onThemeClick={handleThemeClick} />;
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="max-w-sm w-full space-y-6">
        <div className="text-center space-y-2">
          <div className="h-14 w-14 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto">
            <Cpu className="h-7 w-7 text-primary" />
          </div>
          <div className="font-black text-xl uppercase tracking-widest">{t("engineer_title")}</div>
          <div className="text-xs font-mono text-muted-foreground">
            {lang === "ru" ? "Авторизация через последовательность тем" : "Authorize via theme sequence"}
          </div>
        </div>

        {seqProgress.length > 0 && (
          <div className="bg-muted/30 border border-border rounded p-3 font-mono text-xs text-center space-y-1">
            <div className="text-muted-foreground uppercase tracking-widest text-[10px]">
              {lang === "ru" ? "Прогресс последовательности" : "Sequence progress"}
            </div>
            <div className="text-primary">{seqProgress.join(" → ")}</div>
          </div>
        )}

        <ThemeSequencePanel currentTheme={theme} onThemeClick={(t) => { setTheme(t); handleThemeClick(t); }} />

        <div className="relative">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-background px-2 text-muted-foreground font-mono uppercase">
              {lang === "ru" ? "или пароль" : "or password"}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {attempts === 1 && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded p-3 text-xs font-mono text-yellow-500 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {t("engineer_attempt")} 1/3
            </div>
          )}
          {attempts === 2 && (
            <div className="bg-orange-500/10 border border-orange-500/30 rounded p-3 text-xs font-mono text-orange-500 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {t("engineer_warning")}
            </div>
          )}
          <div className="flex gap-2">
            <Input
              type="password"
              placeholder={t("engineer_password")}
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handlePasswordSubmit()}
              className="font-mono"
            />
            <Button onClick={handlePasswordSubmit} className="shrink-0 font-mono uppercase">
              <Lock className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ThemeSequencePanel({ currentTheme, onThemeClick }: { currentTheme: Theme; onThemeClick: (t: Theme) => void }) {
  const themes: { key: Theme; label: string }[] = [
    { key: "default", label: "Обычная" },
    { key: "steampunk", label: "Steampunk" },
    { key: "cyberneon", label: "КиберНеон" },
    { key: "void", label: "Void" },
    { key: "sakura", label: "Сакура" },
  ];
  return (
    <div className="grid grid-cols-3 gap-2">
      {themes.map(t => (
        <button
          key={t.key}
          onClick={() => onThemeClick(t.key)}
          className={`py-2 px-3 rounded border text-xs font-mono uppercase transition-all ${
            currentTheme === t.key
              ? "bg-primary text-primary-foreground border-primary"
              : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function checkSequence(current: { theme: string; count: number }[], seq: (string | number)[]): boolean {
  const expected: { theme: string; count: number }[] = [];
  let i = 0;
  while (i < seq.length) {
    if (typeof seq[i] === "string") {
      const theme = seq[i] as string;
      const count = typeof seq[i + 1] === "number" ? (seq[i + 1] as number) : 1;
      expected.push({ theme, count });
      i += 2;
    } else { i++; }
  }
  if (current.length !== expected.length) return false;
  return expected.every((e, idx) => current[idx]?.theme === e.theme && current[idx]?.count === e.count);
}

function isSequenceFailed(current: { theme: string; count: number }[], seq: (string | number)[]): boolean {
  const expected: { theme: string; count: number }[] = [];
  let i = 0;
  while (i < seq.length) {
    if (typeof seq[i] === "string") {
      const theme = seq[i] as string;
      const count = typeof seq[i + 1] === "number" ? (seq[i + 1] as number) : 1;
      expected.push({ theme, count });
      i += 2;
    } else { i++; }
  }
  const idx = current.length - 1;
  if (idx < 0 || idx >= expected.length) return true;
  const exp = expected[idx];
  const cur = current[idx];
  if (cur.theme !== exp.theme) return true;
  if (cur.count > exp.count) return true;
  return false;
}
