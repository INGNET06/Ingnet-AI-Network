import { useState } from "react";
import { useListKeys, useCreateKey, useUpdateKey, useDeleteKey } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Trash2, Edit, Plus, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useLang } from "@/lib/lang-context";

export default function AdminKeys() {
  const { data: keys, isLoading } = useListKeys();
  const deleteKey = useDeleteKey();
  const createKey = useCreateKey();
  const updateKey = useUpdateKey();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { t } = useLang();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    protocol: "VLESS",
    configUrl: "",
    label: "",
    dayOfWeek: "monday",
    isActive: true,
    copyProtected: true,
  });

  const protocols = ["VLESS", "VMESS", "TROJAN", "SS", "WireGuard", "Amnezia", "OVPN"];
  const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "all"];

  const dayLabels: Record<string, string> = {
    monday: "Пн", tuesday: "Вт", wednesday: "Ср", thursday: "Чт",
    friday: "Пт", saturday: "Сб", sunday: "Вс", all: "Все",
  };

  const handleEdit = (key: { id: number; name: string; protocol: string; configUrl: string; label?: string | null; dayOfWeek: string; isActive: boolean; copyProtected: boolean }) => {
    setEditingId(key.id);
    setFormData({
      name: key.name,
      protocol: key.protocol,
      configUrl: key.configUrl,
      label: key.label || "",
      dayOfWeek: key.dayOfWeek,
      isActive: key.isActive,
      copyProtected: key.copyProtected,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (!confirm(t("keys_delete_confirm"))) return;
    deleteKey.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/keys"] });
        toast({ title: t("keys_terminated") });
      },
    });
  };

  const handleSubmit = () => {
    if (editingId) {
      updateKey.mutate({ id: editingId, data: formData as never }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/keys"] });
          setIsDialogOpen(false);
          toast({ title: t("keys_reconfigured") });
        },
      });
    } else {
      createKey.mutate({ data: formData as never }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/keys"] });
          setIsDialogOpen(false);
          toast({ title: t("keys_deployed") });
        },
      });
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ name: "", protocol: "VLESS", configUrl: "", label: "", dayOfWeek: "monday", isActive: true, copyProtected: true });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold uppercase font-mono">{t("keys_admin_title")}</h2>
        <Dialog open={isDialogOpen} onOpenChange={(o) => { setIsDialogOpen(o); if (!o) resetForm(); }}>
          <DialogTrigger asChild>
            <Button size="sm" className="uppercase font-mono text-xs">
              <Plus className="h-4 w-4 mr-2" /> {t("keys_new")}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] border-primary/20 bg-background/95 backdrop-blur">
            <DialogHeader>
              <DialogTitle className="uppercase tracking-widest text-primary">
                {editingId ? t("keys_edit_title") : t("keys_create_title")}
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs uppercase font-mono text-muted-foreground">{t("keys_field_id")}</label>
                  <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="font-mono text-xs" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase font-mono text-muted-foreground">{t("keys_field_label")}</label>
                  <Input value={formData.label} onChange={e => setFormData({ ...formData, label: e.target.value })} className="font-mono text-xs" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs uppercase font-mono text-muted-foreground">{t("keys_field_protocol")}</label>
                  <Select value={formData.protocol} onValueChange={v => setFormData({ ...formData, protocol: v })}>
                    <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>{protocols.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase font-mono text-muted-foreground">{t("keys_field_schedule")}</label>
                  <Select value={formData.dayOfWeek} onValueChange={v => setFormData({ ...formData, dayOfWeek: v })}>
                    <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>{days.map(d => <SelectItem key={d} value={d} className="uppercase">{d}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase font-mono text-muted-foreground">{t("keys_field_payload")}</label>
                <Input value={formData.configUrl} onChange={e => setFormData({ ...formData, configUrl: e.target.value })} className="font-mono text-xs" placeholder="vless://..." />
              </div>
              <div className="flex gap-6 mt-2">
                <label className="flex items-center gap-2 text-xs font-mono uppercase cursor-pointer">
                  <Checkbox checked={formData.isActive} onCheckedChange={(c) => setFormData({ ...formData, isActive: !!c })} /> {t("keys_field_active")}
                </label>
                <label className="flex items-center gap-2 text-xs font-mono uppercase cursor-pointer text-primary">
                  <Checkbox checked={formData.copyProtected} onCheckedChange={(c) => setFormData({ ...formData, copyProtected: !!c })} /> {t("keys_field_vip")}
                </label>
              </div>
            </div>
            <Button onClick={handleSubmit} disabled={createKey.isPending || updateKey.isPending} className="w-full uppercase font-bold">
              {createKey.isPending || updateKey.isPending ? <Loader2 className="animate-spin h-4 w-4" /> : t("keys_execute")}
            </Button>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border border-border rounded-md overflow-hidden bg-card/30">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="font-mono text-xs uppercase">{t("keys_col_node")}</TableHead>
              <TableHead className="font-mono text-xs uppercase">{t("keys_col_protocol")}</TableHead>
              <TableHead className="font-mono text-xs uppercase">{t("keys_col_schedule")}</TableHead>
              <TableHead className="font-mono text-xs uppercase">{t("keys_col_status")}</TableHead>
              <TableHead className="font-mono text-xs uppercase text-right">{t("keys_col_actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8"><Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" /></TableCell></TableRow>
            ) : keys?.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 font-mono text-muted-foreground">{t("keys_empty_admin")}</TableCell></TableRow>
            ) : keys?.map(key => (
              <TableRow key={key.id}>
                <TableCell className="font-medium">
                  {key.name}
                  {key.copyProtected && <Badge variant="outline" className="ml-2 text-[8px] text-primary border-primary">VIP</Badge>}
                </TableCell>
                <TableCell className="font-mono text-xs">{key.protocol}</TableCell>
                <TableCell className="font-mono text-xs uppercase">{dayLabels[key.dayOfWeek] || key.dayOfWeek}</TableCell>
                <TableCell>
                  {key.isActive
                    ? <Badge variant="default" className="bg-green-500/20 text-green-500 border-none text-[10px]">{t("keys_status_active")}</Badge>
                    : <Badge variant="destructive" className="text-[10px]">{t("keys_status_inactive")}</Badge>}
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(key)}><Edit className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(key.id)}><Trash2 className="h-4 w-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
