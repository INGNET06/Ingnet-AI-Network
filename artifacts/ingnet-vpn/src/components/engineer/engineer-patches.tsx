import { useListPatches, useDeletePatch, useDeleteAllPatches, useUpdatePatch } from "@workspace/api-client-react";
import { useLang } from "@/lib/lang-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, Loader2, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function EngineerPatches() {
  const { t, lang } = useLang();
  const { data: patches, isLoading, refetch } = useListPatches();
  const deletePatch = useDeletePatch();
  const deleteAll = useDeleteAllPatches();
  const updatePatch = useUpdatePatch();
  const { toast } = useToast();

  const handleDelete = async (id: number) => {
    await deletePatch.mutateAsync({ id });
    refetch();
    toast({ title: lang === "ru" ? "Патч удалён" : "Patch deleted" });
  };

  const handleDeleteAll = async () => {
    if (!confirm(lang === "ru" ? "Удалить все патчи?" : "Delete all patches?")) return;
    await deleteAll.mutateAsync();
    refetch();
    toast({ title: lang === "ru" ? "Все патчи удалены" : "All patches deleted" });
  };

  const handleToggle = async (id: number, current: boolean) => {
    await updatePatch.mutateAsync({ id, data: { isApplied: !current } });
    refetch();
  };

  if (isLoading) return <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-xs font-mono text-muted-foreground">
          {patches?.length || 0} {lang === "ru" ? "патчей" : "patches"}
        </div>
        {patches && patches.length > 0 && (
          <Button size="sm" variant="destructive" className="h-7 text-xs font-mono" onClick={handleDeleteAll}>
            <Trash2 className="h-3 w-3 mr-1" />{t("patches_delete_all")}
          </Button>
        )}
      </div>

      {!patches?.length ? (
        <div className="text-center py-8 text-muted-foreground font-mono text-sm border border-dashed border-border rounded-lg">
          {t("patches_empty")}
        </div>
      ) : (
        <div className="space-y-2">
          {[...patches].reverse().map(patch => (
            <div key={patch.id} className="border border-border rounded-lg p-3 space-y-2 bg-card/40">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{patch.name}</span>
                    <Badge variant="outline" className={`text-[10px] font-mono px-1.5 py-0 uppercase ${patch.type === "css" ? "border-blue-400/30 text-blue-400" : "border-primary/30 text-primary"}`}>{patch.type}</Badge>
                    <Badge variant="outline" className={`text-[10px] font-mono px-1.5 py-0 ${patch.isApplied ? "border-green-500/30 text-green-500" : "border-muted-foreground/30 text-muted-foreground"}`}>
                      {patch.isApplied ? t("patches_applied") : t("patches_disabled")}
                    </Badge>
                  </div>
                  <div className="text-[10px] text-muted-foreground font-mono">
                    {patch.createdAt ? new Date(patch.createdAt).toLocaleString("ru-RU") : ""}
                    {patch.filePath && <span className="ml-2 text-primary/60">{patch.filePath}</span>}
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => handleToggle(patch.id, !!patch.isApplied)} className="p-1.5 text-muted-foreground hover:text-primary transition-colors" title={patch.isApplied ? "Disable" : "Enable"}>
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => handleDelete(patch.id)} className="p-1.5 text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              {patch.newContent && (
                <div className="bg-black/30 rounded p-2 font-mono text-[10px] text-muted-foreground line-clamp-3 border border-border/50">
                  {patch.newContent}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
