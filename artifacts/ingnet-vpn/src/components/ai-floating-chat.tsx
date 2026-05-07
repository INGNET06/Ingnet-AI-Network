import { useState, useRef, useEffect } from "react";
import { Bot, X, Send, Loader2, Copy, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAiChat } from "@workspace/api-client-react";
import { useLang } from "@/lib/lang-context";

interface Msg { role: "user" | "assistant"; content: string; }

export function AiFloatingChat({ settings }: { settings: Record<string, unknown> }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [tokenAlert, setTokenAlert] = useState(false);
  const chatAi = useAiChat();
  const { lang } = useLang();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg: Msg = { role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const res = await chatAi.mutateAsync({ data: { messages: [...messages, userMsg] } });
      setMessages(prev => [...prev, { role: "assistant", content: res.content }]);
    } catch (err: unknown) {
      const e = err as { response?: { status?: number } };
      if (e?.response?.status === 429) {
        setTokenAlert(true);
      } else {
        setMessages(prev => [...prev, { role: "assistant", content: lang === "ru" ? "⚠️ Ошибка соединения" : "⚠️ Connection error" }]);
      }
    } finally {
      setLoading(false);
    }
  };

  const model = settings["ai_model"] as string || "AI";

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 h-12 w-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-xl shadow-primary/30 hover:scale-110 transition-all z-50 cursor-pointer"
        title="NEXUS AI"
      >
        <Bot className="h-5 w-5" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 w-[380px] max-w-[calc(100vw-2rem)] h-[520px] bg-card border border-border rounded-xl shadow-2xl shadow-primary/20 flex flex-col z-50 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-primary" />
          <span className="font-mono font-bold text-sm uppercase tracking-wider">NEXUS</span>
          <span className="text-[10px] text-muted-foreground font-mono">{model}</span>
        </div>
        <div className="flex gap-1">
          <button onClick={() => setMessages([])} className="p-1.5 text-muted-foreground hover:text-destructive transition-colors" title="Clear"><Trash2 className="h-3.5 w-3.5" /></button>
          <button onClick={() => setOpen(false)} className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"><X className="h-4 w-4" /></button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {tokenAlert && (
          <div className="bg-destructive/20 border border-destructive/50 rounded p-3 text-xs text-destructive font-mono">
            {lang === "ru" ? "⚡ Токены закончились! Замените API-ключ в Инженерном меню → ИИ-модули." : "⚡ Tokens exhausted! Replace API key in Engineer Menu → AI Modules."}
          </div>
        )}
        {messages.length === 0 && (
          <div className="space-y-2">
            {(lang === "ru" ? ["Сколько VIP-пользователей?", "Добавь ключ на понедельник", "Включи тему Сакура"] : ["How many VIP users?", "Add key for Monday", "Enable Sakura theme"]).map(s => (
              <button key={s} onClick={() => setInput(s)} className="w-full text-left text-xs text-muted-foreground border border-border/50 rounded px-3 py-2 hover:border-primary/50 hover:text-foreground transition-all font-mono">{s}</button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-lg px-3 py-2 text-sm font-mono relative group ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
              <pre className="whitespace-pre-wrap break-words">{m.content}</pre>
              {m.role === "assistant" && (
                <button onClick={() => navigator.clipboard.writeText(m.content)} className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity p-1">
                  <Copy className="h-3 w-3 text-muted-foreground" />
                </button>
              )}
            </div>
          </div>
        ))}
        {loading && <div className="flex justify-start"><div className="bg-muted rounded-lg px-3 py-2"><Loader2 className="h-4 w-4 animate-spin text-primary" /></div></div>}
        <div ref={bottomRef} />
      </div>

      <div className="px-3 py-3 border-t border-border flex gap-2">
        <Input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder={lang === "ru" ? "Введите команду NEXUS..." : "Enter NEXUS command..."}
          className="text-xs font-mono h-8"
          onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()}
        />
        <Button size="icon" className="h-8 w-8 shrink-0" onClick={send} disabled={loading}>
          {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
        </Button>
      </div>
    </div>
  );
}
