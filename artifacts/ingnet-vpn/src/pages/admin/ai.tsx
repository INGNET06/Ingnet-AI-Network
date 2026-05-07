import { useLang } from "@/lib/lang-context";
import { AiChat } from "@/components/ai-chat";
import { Bot } from "lucide-react";

export default function AdminAi() {
  const { t } = useLang();
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Bot className="h-6 w-6 text-primary" />
        <div>
          <h2 className="text-xl font-bold uppercase font-mono">{t("ai_title")}</h2>
          <p className="text-sm text-muted-foreground font-mono">{t("ai_subtitle")}</p>
        </div>
      </div>
      <AiChat inline />
    </div>
  );
}
