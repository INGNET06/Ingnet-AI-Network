import { useState, useEffect } from "react";
import { useListGithubConfigs, useUpsertGithubConfig, useImportGithubKeys } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Download, GitBranch } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useLang } from "@/lib/lang-context";

export default function AdminGithub() {
  const { data: configs, isLoading } = useListGithubConfigs();
  const upsertConfig = useUpsertGithubConfig();
  const importKeys = useImportGithubKeys();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { t } = useLang();

  const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  const dayLabels: Record<string, string> = {
    monday: "Понедельник",
    tuesday: "Вторник",
    wednesday: "Среда",
    thursday: "Четверг",
    friday: "Пятница",
    saturday: "Суббота",
    sunday: "Воскресенье",
  };

  const [urls, setUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    if (configs) {
      const map: Record<string, string> = {};
      configs.forEach(c => (map[c.dayOfWeek] = c.githubUrl));
      setUrls(map);
    }
  }, [configs]);

  const handleSave = (day: string) => {
    const url = urls[day];
    if (!url) return;
    upsertConfig.mutate({ data: { dayOfWeek: day as never, githubUrl: url } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/github/configs"] });
        toast({ title: t("github_saved") });
      },
    });
  };

  const handleImport = (day: string) => {
    importKeys.mutate({ data: { dayOfWeek: day as never } }, {
      onSuccess: (res) => {
        toast({
          title: t("github_synced"),
          description: `+${res.imported} / пропущено ${res.skipped}. ${res.message}`,
        });
        queryClient.invalidateQueries({ queryKey: ["/api/keys"] });
      },
      onError: (err: unknown) => {
        toast({ title: t("github_sync_fail"), description: (err as Error)?.message || "Unknown error", variant: "destructive" });
      },
    });
  };

  if (isLoading) return <div className="py-12 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="bg-card/30 p-4 border border-border rounded-md text-sm text-muted-foreground font-mono flex items-center gap-3">
        <GitBranch className="h-5 w-5 text-primary shrink-0" />
        {t("github_subtitle")}
      </div>

      <div className="space-y-3">
        {days.map(day => {
          const cfg = configs?.find(c => c.dayOfWeek === day);
          return (
            <div key={day} className="flex flex-col md:flex-row items-center gap-3 bg-background p-4 rounded-md border border-border/50">
              <div className="w-full md:w-36 font-mono font-bold text-sm uppercase shrink-0">
                {dayLabels[day] || day}
              </div>
              <Input
                value={urls[day] || ""}
                onChange={e => setUrls({ ...urls, [day]: e.target.value })}
                placeholder={t("github_url_placeholder")}
                className="font-mono text-xs flex-1"
              />
              <div className="flex gap-2 w-full md:w-auto shrink-0">
                <Button
                  variant="secondary"
                  onClick={() => handleSave(day)}
                  className="flex-1 md:w-24 text-xs font-mono uppercase"
                >
                  {t("github_save")}
                </Button>
                <Button
                  variant="default"
                  onClick={() => handleImport(day)}
                  disabled={!cfg || importKeys.isPending}
                  className="flex-1 md:w-28 text-xs font-mono uppercase bg-primary/20 text-primary hover:bg-primary hover:text-primary-foreground border border-primary/50"
                >
                  <Download className="h-3 w-3 mr-2" /> {t("github_sync")}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
