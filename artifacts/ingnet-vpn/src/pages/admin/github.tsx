import { useState, useEffect } from "react";
import { useListGithubConfigs, useUpsertGithubConfig, useImportGithubKeys } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Download, GitBranch } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminGithub() {
  const { data: configs, isLoading } = useListGithubConfigs();
  const upsertConfig = useUpsertGithubConfig();
  const importKeys = useImportGithubKeys();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  
  const [urls, setUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    if (configs) {
      const map: Record<string, string> = {};
      configs.forEach(c => map[c.dayOfWeek] = c.githubUrl);
      setUrls(map);
    }
  }, [configs]);

  const handleSave = (day: string) => {
    const url = urls[day];
    if (!url) return;
    upsertConfig.mutate({ data: { dayOfWeek: day as any, githubUrl: url } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/github/configs"] });
        toast({ title: `Schedule updated for ${day}` });
      }
    });
  };

  const handleImport = (day: string) => {
    importKeys.mutate({ data: { dayOfWeek: day as any } }, {
      onSuccess: (res) => {
        toast({ 
          title: "Import Complete", 
          description: `Imported ${res.imported}, Skipped ${res.skipped}. ${res.message}` 
        });
        queryClient.invalidateQueries({ queryKey: ["/api/keys"] });
      },
      onError: (err: any) => {
        toast({ title: "Import Failed", description: err?.message || "Unknown error", variant: "destructive" });
      }
    });
  };

  if (isLoading) return <div className="py-12 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="bg-card/30 p-4 border border-border rounded-md text-sm text-muted-foreground font-mono flex items-center gap-3">
        <GitBranch className="h-5 w-5 text-primary" />
        Map raw Github gist/file URLs for automated daily key rotation. The system extracts standard VLESS/VMESS/Trojan URIs.
      </div>

      <div className="space-y-4">
        {days.map(day => {
          const cfg = configs?.find(c => c.dayOfWeek === day);
          return (
            <div key={day} className="flex flex-col md:flex-row items-center gap-4 bg-background p-4 rounded-md border border-border/50">
              <div className="w-full md:w-32 font-mono uppercase font-bold text-sm">{day}</div>
              <Input 
                value={urls[day] || ""} 
                onChange={e => setUrls({...urls, [day]: e.target.value})} 
                placeholder="https://raw.githubusercontent.com/..."
                className="font-mono text-xs flex-1"
              />
              <div className="flex gap-2 w-full md:w-auto">
                <Button variant="secondary" onClick={() => handleSave(day)} className="flex-1 md:w-24 text-xs font-mono uppercase">Save Link</Button>
                <Button 
                  variant="default" 
                  onClick={() => handleImport(day)} 
                  disabled={!cfg || importKeys.isPending}
                  className="flex-1 md:w-32 text-xs font-mono uppercase bg-primary/20 text-primary hover:bg-primary hover:text-primary-foreground border border-primary/50"
                >
                  <Download className="h-3 w-3 mr-2" /> Sync
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
