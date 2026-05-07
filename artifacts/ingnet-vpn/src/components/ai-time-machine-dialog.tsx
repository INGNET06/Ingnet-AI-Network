import { useState } from "react";
import { X, Clock, RotateCcw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useListPatches, useDeletePatch } from "@workspace/api-client-react";
import { useLang } from "@/lib/lang-context";
import { useToast } from "@/hooks/use-toast";

export function AiTimeMachineDialog({ onClose }: { onClose: () => void }) {
  const { lang } = useLang();
  const { data: patches, refetch } = useListPatches();
  const deletePatch = useDeletePatch();
  const { toast } = useToast();
  const [reverting, setReverting] = useState<number | null>(null);

  const handleRevert = async (id: number, name: string) => {
    setReverting(id);
    try {
      await deletePatch.mutateAsync({ id });
      refetch();
      toast({ title: lang === "ru" ? `Откат "${name}" выполнен` : `Reverted "${name}"` });
    } finally { setReverting(null); }
  };

  const sortedPatches = [...(patches || [])].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

  return (
    <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-primary" />
            <span className="font-black uppercase tracking-wider">AI Time Machine</span>
          </div>
          <button onClick={onClose} className="p-1.5 text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
        </div>

        <div className="p-4 space-y-3 max-h-[60vh] overflow-y-auto">
          <div className="text-xs font-mono text-muted-foreground">
            {lang === "ru" ? "История изменений AI Dev Mode. Откатите нежелательные патчи." : "AI Dev Mode change history. Revert unwanted patches."}
          </div>

          {sortedPatches.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground font-mono text-sm">{lang === "ru" ? "История пуста" : "No history"}</div>
          ) : (
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
              <div className="space-y-4">
                {sortedPatches.map((patch, i) => (
                  <div key={patch.id} className="pl-8 relative group">
                    <div className="absolute left-3 top-2 h-2.5 w-2.5 rounded-full border-2 border-primary bg-background" />
                    <div className="border border-border rounded-lg p-3 space-y-2 bg-card/40 hover:bg-card/60 transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-sm">{patch.name}</div>
                          <div className="text-[10px] text-muted-foreground font-mono">
                            {patch.createdAt ? new Date(patch.createdAt).toLocaleString("ru-RU") : ""}
                            {" · "}
                            <span className="text-primary/60 uppercase">{patch.type}</span>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs font-mono shrink-0"
                          onClick={() => handleRevert(patch.id, patch.name)}
                          disabled={reverting === patch.id}
                        >
                          {reverting === patch.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <><RotateCcw className="h-3 w-3 mr-1" />{lang === "ru" ? "Откат" : "Revert"}</>}
                        </Button>
                      </div>
                      {patch.newContent && (
                        <pre className="text-[10px] font-mono text-muted-foreground bg-black/30 rounded p-2 overflow-x-auto line-clamp-2">
                          {patch.newContent.slice(0, 100)}{patch.newContent.length > 100 ? "..." : ""}
                        </pre>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
