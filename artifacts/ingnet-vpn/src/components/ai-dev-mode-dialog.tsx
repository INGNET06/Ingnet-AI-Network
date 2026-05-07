import { useState, useRef, useEffect } from "react";
import { X, Send, Loader2, Bot, Code, GitBranch, Clock, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAiChat, useListPatches, useGetAllSettings } from "@workspace/api-client-react";
import { useLang } from "@/lib/lang-context";
import { AiTimeMachineDialog } from "@/components/ai-time-machine-dialog";
import { ApiManagerDialog } from "@/components/api-manager-dialog";

interface Msg { role: "user" | "assistant"; content: string; }

export function AiDevModeDialog({ onClose }: { onClose: () => void }) {
  const { lang } = useLang();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showTimeMachine, setShowTimeMachine] = useState(false);
  const [showApiMgr, setShowApiMgr] = useState(false);
  const chatAi = useAiChat();
  const { data: patches } = useListPatches();
  const { data: settings } = useGetAllSettings();
  const settingsMap = (settings || {}) as Record<string, unknown>;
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
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "⚠️ Error" }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-xl w-full max-w-3xl h-[85vh] flex flex-col shadow-2xl shadow-primary/20 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-3">
            <Code className="h-5 w-5 text-primary" />
            <span className="font-black uppercase tracking-wider">AI Dev Mode</span>
            <span className="text-[10px] font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded">
              {patches?.length || 0} {lang === "ru" ? "патчей" : "patches"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {!!settingsMap["ai_time_machine_enabled"] && (
              <Button size="sm" variant="outline" className="h-7 text-xs font-mono" onClick={() => setShowTimeMachine(true)}>
                <Clock className="h-3.5 w-3.5 mr-1" />Time Machine
              </Button>
            )}
            {!!settingsMap["ai_api_manager_enabled"] && (
              <Button size="sm" variant="outline" className="h-7 text-xs font-mono" onClick={() => setShowApiMgr(true)}>
                <Settings2 className="h-3.5 w-3.5 mr-1" />API
              </Button>
            )}
            <button onClick={onClose} className="p-1.5 text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
          </div>
        </div>

        <Tabs defaultValue="chat" className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="mx-4 mt-3 h-8 shrink-0">
            <TabsTrigger value="chat" className="text-xs font-mono">
              <Bot className="h-3 w-3 mr-1.5" />{lang === "ru" ? "Чат" : "Chat"}
            </TabsTrigger>
            <TabsTrigger value="patches" className="text-xs font-mono">
              <GitBranch className="h-3 w-3 mr-1.5" />{lang === "ru" ? "Патчи" : "Patches"}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="chat" className="flex-1 flex flex-col overflow-hidden m-0 px-4 pb-4">
            <div className="flex-1 overflow-y-auto py-3 space-y-3">
              {messages.length === 0 && (
                <div className="text-center py-8 space-y-3">
                  <Code className="h-12 w-12 text-primary/30 mx-auto" />
                  <div className="text-sm font-mono text-muted-foreground">
                    {lang === "ru" ? "AI Dev Mode — генерация CSS-патчей и команд платформы" : "AI Dev Mode — generate CSS patches and platform commands"}
                  </div>
                  {[
                    lang === "ru" ? "Сделай заголовок больше и жирнее" : "Make headers larger and bolder",
                    lang === "ru" ? "Добавь анимацию появления карточек" : "Add card appearance animation",
                    lang === "ru" ? "Измени цвет кнопок на фиолетовый" : "Change button color to purple",
                  ].map(s => (
                    <button key={s} onClick={() => setInput(s)} className="block w-full max-w-xs mx-auto text-xs font-mono text-muted-foreground border border-border/50 rounded px-3 py-2 hover:border-primary/50 hover:text-foreground transition-all">{s}</button>
                  ))}
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[90%] rounded-lg px-4 py-3 text-sm font-mono ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
                    <pre className="whitespace-pre-wrap break-words">{m.content}</pre>
                  </div>
                </div>
              ))}
              {loading && <div className="flex justify-start"><div className="bg-muted rounded-lg px-4 py-3"><Loader2 className="h-4 w-4 animate-spin text-primary" /></div></div>}
              <div ref={bottomRef} />
            </div>
            <div className="flex gap-2 pt-2 border-t border-border">
              <Input value={input} onChange={e => setInput(e.target.value)} placeholder={lang === "ru" ? "Опишите что нужно изменить..." : "Describe what to change..."} className="text-xs font-mono" onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()} />
              <Button size="icon" onClick={send} disabled={loading} className="shrink-0">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="patches" className="flex-1 overflow-y-auto m-0 px-4 pb-4">
            <div className="pt-3 space-y-2">
              {!patches?.length ? (
                <div className="text-center py-8 text-muted-foreground font-mono text-xs">{lang === "ru" ? "Нет патчей" : "No patches"}</div>
              ) : [...patches].reverse().map(p => (
                <div key={p.id} className="border border-border rounded-lg p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">{p.name}</span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${p.isApplied ? "bg-green-500/20 text-green-500" : "bg-muted text-muted-foreground"}`}>
                      {p.isApplied ? "✓" : "✗"}
                    </span>
                  </div>
                  {p.newContent && <pre className="text-[10px] font-mono text-muted-foreground bg-black/30 rounded p-2 overflow-x-auto">{p.newContent.slice(0, 200)}{p.newContent.length > 200 ? "..." : ""}</pre>}
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {showTimeMachine && <AiTimeMachineDialog onClose={() => setShowTimeMachine(false)} />}
      {showApiMgr && <ApiManagerDialog onClose={() => setShowApiMgr(false)} />}
    </div>
  );
}
