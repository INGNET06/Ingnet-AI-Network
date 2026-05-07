import { useState } from "react";
import { useListVipCodes, useCreateVipCode, useDeleteVipCode } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus, Loader2, Fingerprint } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useLang } from "@/lib/lang-context";

export default function AdminVip() {
  const { data: codes, isLoading } = useListVipCodes();
  const createCode = useCreateVipCode();
  const deleteCode = useDeleteVipCode();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { t } = useLang();

  const [newCode, setNewCode] = useState("");

  const handleCreate = () => {
    if (!newCode.trim()) return;
    createCode.mutate({ data: { code: newCode } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/vip"] });
        setNewCode("");
        toast({ title: t("vip_created") });
      },
    });
  };

  const handleDelete = (id: number) => {
    if (!confirm(t("vip_revoke_confirm"))) return;
    deleteCode.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/vip"] });
        toast({ title: t("vip_revoked") });
      },
    });
  };

  const generateRandom = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let res = "ING-";
    for (let i = 0; i < 8; i++) res += chars.charAt(Math.floor(Math.random() * chars.length));
    setNewCode(res);
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-4 items-end bg-card/30 p-4 border border-border rounded-md">
        <div className="space-y-2 flex-1">
          <label className="text-xs uppercase font-mono text-muted-foreground">{t("vip_field_code")}</label>
          <div className="flex gap-2">
            <Input
              value={newCode}
              onChange={e => setNewCode(e.target.value.toUpperCase())}
              className="font-mono uppercase"
              placeholder="ING-XXXXXXXX"
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            />
            <Button variant="outline" onClick={generateRandom} className="font-mono text-xs shrink-0">
              {t("vip_generate")}
            </Button>
          </div>
        </div>
        <Button onClick={handleCreate} disabled={createCode.isPending} className="uppercase font-bold shrink-0">
          {createCode.isPending ? <Loader2 className="animate-spin h-4 w-4" /> : <><Plus className="h-4 w-4 mr-2" /> {t("vip_create_btn")}</>}
        </Button>
      </div>

      <div className="border border-border rounded-md overflow-hidden bg-card/30">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="font-mono text-xs uppercase">{t("vip_col_code")}</TableHead>
              <TableHead className="font-mono text-xs uppercase">{t("vip_col_device")}</TableHead>
              <TableHead className="font-mono text-xs uppercase">{t("vip_col_status")}</TableHead>
              <TableHead className="font-mono text-xs uppercase text-right">{t("vip_col_actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8"><Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" /></TableCell></TableRow>
            ) : codes?.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 font-mono text-muted-foreground">{t("vip_empty")}</TableCell></TableRow>
            ) : codes?.map(code => (
              <TableRow key={code.id}>
                <TableCell className="font-mono font-bold text-primary">{code.code}</TableCell>
                <TableCell className="font-mono text-xs">
                  {code.deviceId ? (
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Fingerprint className="h-3 w-3" /> {code.deviceId.substring(0, 8)}...
                    </span>
                  ) : (
                    <span className="text-muted-foreground/50">{t("vip_unbound")}</span>
                  )}
                </TableCell>
                <TableCell>
                  {code.isActive
                    ? <Badge variant="default" className="bg-green-500/20 text-green-500 border-none text-[10px]">{t("vip_active")}</Badge>
                    : <Badge variant="destructive" className="text-[10px]">{t("vip_expired")}</Badge>}
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(code.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
