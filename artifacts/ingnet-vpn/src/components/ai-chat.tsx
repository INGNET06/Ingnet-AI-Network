import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLang } from "@/lib/lang-context";
import { useQueryClient } from "@tanstack/react-query";
import { Bot, Send, X, Trash2, ChevronDown, ChevronUp, Zap } from "lucide-react";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  actions?: { tool: string; result: string }[];
  error?: boolean;
};

interface AiChatProps {
  onClose?: () => void;
  inline?: boolean;
}

const TOOL_LABELS: Record<string, string> = {
  list_keys: "Получение ключей",
  create_key: "Создание ключа",
  update_key: "Обновление ключа",
  delete_key: "Удаление ключа",
  list_vip_codes: "Получение VIP-кодов",
  create_vip_code: "Создание VIP-кода",
  delete_vip_code: "Удаление VIP-кода",
  get_analytics: "Аналитика",
  get_settings: "Чтение настроек",
  update_settings: "Обновление настроек",
};

export function AiChat({ onClose, inline = false }: AiChatProps) {
  const { t } = useLang();
  const queryClient = useQueryClient();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: t("ai_welcome"),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [expandedActions, setExpandedActions] = useState<Set<string>>(new Set());
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      const apiMessages = newMessages
        .filter((m) => m.id !== "welcome")
        .map((m) => ({ role: m.role, content: m.content }));

      const resp = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = await resp.json() as { message: string; actions: { tool: string; result: string }[] };

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.message,
        actions: data.actions?.length ? data.actions : undefined,
        error: !resp.ok,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      if (data.actions?.some((a) => ["create_key", "update_key", "delete_key", "create_vip_code", "delete_vip_code", "update_settings"].includes(a.tool))) {
        queryClient.invalidateQueries();
      }
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now().toString(), role: "assistant", content: `Ошибка соединения: ${String(e)}`, error: true },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const toggleActions = (id: string) => {
    setExpandedActions((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const clearChat = () => {
    setMessages([{ id: "welcome", role: "assistant", content: t("ai_welcome") }]);
  };

  return (
    <div className={`flex flex-col ${inline ? "h-[600px]" : "h-full"} bg-background border border-border rounded-lg overflow-hidden`}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/50">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-full bg-primary/20 flex items-center justify-center">
            <Bot className="h-4 w-4 text-primary" />
          </div>
          <div>
            <div className="text-sm font-bold font-mono uppercase tracking-widest text-primary">NEXUS</div>
            <div className="text-[10px] text-muted-foreground font-mono">AI COMMAND INTERFACE</div>
          </div>
          <Badge variant="outline" className="text-[9px] font-mono border-green-500/50 text-green-500 ml-1">ONLINE</Badge>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground" onClick={clearChat} title={t("ai_clear")}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
          {onClose && (
            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1 px-4 py-3" ref={scrollRef as React.RefObject<HTMLDivElement>}>
        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] space-y-2`}>
                <div
                  className={`rounded-lg px-3 py-2.5 text-sm font-mono whitespace-pre-wrap break-words leading-relaxed ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : msg.error
                      ? "bg-destructive/10 border border-destructive/30 text-destructive"
                      : "bg-card border border-border text-foreground"
                  }`}
                >
                  {msg.content}
                </div>

                {msg.actions && msg.actions.length > 0 && (
                  <div className="ml-1">
                    <button
                      onClick={() => toggleActions(msg.id)}
                      className="flex items-center gap-1 text-[10px] font-mono text-muted-foreground hover:text-primary transition-colors"
                    >
                      <Zap className="h-3 w-3" />
                      {t("ai_actions")} ({msg.actions.length})
                      {expandedActions.has(msg.id) ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                    </button>
                    {expandedActions.has(msg.id) && (
                      <div className="mt-1 space-y-1">
                        {msg.actions.map((a, i) => (
                          <div key={i} className="text-[10px] font-mono bg-muted/50 rounded px-2 py-1 flex items-center gap-2">
                            <span className="text-primary">{TOOL_LABELS[a.tool] || a.tool}</span>
                            <span className="text-muted-foreground truncate">{a.result.slice(0, 80)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-card border border-border rounded-lg px-3 py-2.5 text-sm font-mono text-muted-foreground flex items-center gap-2">
                <span className="inline-flex gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:0ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:300ms]" />
                </span>
                {t("ai_thinking")}
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="px-4 py-3 border-t border-border bg-card/30">
        <div className="flex gap-2 items-end">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t("ai_placeholder")}
            className="min-h-[40px] max-h-[120px] resize-none font-mono text-xs flex-1"
            rows={1}
            disabled={isLoading}
          />
          <Button
            size="icon"
            onClick={sendMessage}
            disabled={isLoading || !input.trim()}
            className="shrink-0 h-10 w-10"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <div className="text-[10px] text-muted-foreground font-mono mt-1.5 text-center">
          Enter — отправить · Shift+Enter — новая строка
        </div>
      </div>
    </div>
  );
}
