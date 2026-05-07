import { useState } from "react";
import { useListKeys, useCreateKey, useUpdateKey, useDeleteKey } from "@workspace/api-client-react";
import { useLang } from "@/lib/lang-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Loader2, Save, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const PROTOCOLS = ["vless", "vmess", "trojan", "ss", "hysteria2", "tuic", "amnezia", "wg", "ovpn"];
const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

interface KeyForm {
  day: string;
  label: string;
  keyValue: string;
  protocol: string;
  password: string;
  expiresAt: string;
}

const emptyForm = (): KeyForm => ({ day: "monday", label: "", keyValue: "", protocol: "vless", password: "", expiresAt: "" });

export function EngineerKeys() {
  const { t, lang } = useLang();
  const { data: keys, isLoading, refetch } = useListKeys();
  const createKey = useCreateKey();
  const updateKey = useUpdateKey();
  const deleteKey = useDeleteKey();
  const { toast } = useToast();

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [search, setSearch] = useState("");
  const [dayFilter, setDayFilter] = useState("all");

  const filtered = (keys || []).filter(k => {
    const matchSearch = !search || k.label.toLowerCase().includes(search.toLowerCase());
    const matchDay = dayFilter === "all" || k.day === dayFilter;
    return matchSearch && matchDay;
  });

  const handleSubmit = async () => {
    if (!form.label.trim() || !form.keyValue.trim()) {
      toast({ title: lang === "ru" ? "Заполните обязательные поля" : "Fill required fields", variant: "destructive" });
      return;
    }
    try {
      if (editId !== null) {
        await updateKey.mutateAsync({ id: editId, data: { ...form, expiresAt: form.expiresAt || undefined, password: form.password || undefined } });
        toast({ title: lang === "ru" ? "Ключ обновлён" : "Key updated" });
      } else {
        await createKey.mutateAsync({ data: { ...form, expiresAt: form.expiresAt || undefined, password: form.password || undefined } });
        toast({ title: lang === "ru" ? "Ключ добавлен" : "Key added" });
      }
      setForm(emptyForm());
      setShowForm(false);
      setEditId(null);
      refetch();
    } catch {
      toast({ title: lang === "ru" ? "Ошибка" : "Error", variant: "destructive" });
    }
  };

  const handleEdit = (key: typeof filtered[0]) => {
    setForm({ day: key.day, label: key.label, keyValue: key.keyValue, protocol: key.protocol || "vless", password: key.password || "", expiresAt: key.expiresAt ? key.expiresAt.slice(0, 10) : "" });
    setEditId(key.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm(lang === "ru" ? "Удалить ключ?" : "Delete key?")) return;
    await deleteKey.mutateAsync({ id });
    refetch();
    toast({ title: lang === "ru" ? "Удалено" : "Deleted" });
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap items-center">
        <Input placeholder={t("search")} value={search} onChange={e => setSearch(e.target.value)} className="h-8 text-xs font-mono flex-1 min-w-[150px]" />
        <Select value={dayFilter} onValueChange={setDayFilter}>
          <SelectTrigger className="h-8 text-xs font-mono w-[120px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs font-mono">{t("filter_day_all")}</SelectItem>
            {DAYS.map(d => <SelectItem key={d} value={d} className="text-xs font-mono uppercase">{d.slice(0, 3).toUpperCase()}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button size="sm" className="h-8 text-xs font-mono" onClick={() => { setShowForm(true); setEditId(null); setForm(emptyForm()); }}>
          <Plus className="h-3.5 w-3.5 mr-1" />{t("keys_add")}
        </Button>
      </div>

      {showForm && (
        <div className="border border-primary/40 rounded-lg p-4 bg-primary/5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1 block">{t("keys_day")}</label>
              <Select value={form.day} onValueChange={v => setForm(f => ({ ...f, day: v }))}>
                <SelectTrigger className="h-8 text-xs font-mono"><SelectValue /></SelectTrigger>
                <SelectContent>{DAYS.map(d => <SelectItem key={d} value={d} className="text-xs font-mono">{d.slice(0, 3).toUpperCase()}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1 block">{t("keys_protocol")}</label>
              <Select value={form.protocol} onValueChange={v => setForm(f => ({ ...f, protocol: v }))}>
                <SelectTrigger className="h-8 text-xs font-mono"><SelectValue /></SelectTrigger>
                <SelectContent>{PROTOCOLS.map(p => <SelectItem key={p} value={p} className="text-xs font-mono uppercase">{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1 block">{t("keys_label")} *</label>
            <Input className="h-8 text-xs font-mono" value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} />
          </div>
          <div>
            <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1 block">{t("keys_value")} *</label>
            <textarea
              className="w-full bg-background border border-border rounded px-3 py-2 text-xs font-mono h-20 resize-y focus:outline-none focus:ring-1 focus:ring-primary"
              value={form.keyValue}
              onChange={e => setForm(f => ({ ...f, keyValue: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1 block">{t("keys_password")}</label>
              <Input className="h-8 text-xs font-mono" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
            </div>
            <div>
              <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1 block">{t("keys_expires")}</label>
              <Input type="date" className="h-8 text-xs font-mono" value={form.expiresAt} onChange={e => setForm(f => ({ ...f, expiresAt: e.target.value }))} />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => { setShowForm(false); setEditId(null); }}>
              <X className="h-3 w-3 mr-1" />{t("keys_cancel")}
            </Button>
            <Button size="sm" className="h-7 text-xs" onClick={handleSubmit} disabled={createKey.isPending || updateKey.isPending}>
              <Save className="h-3 w-3 mr-1" />{t("keys_save")}
            </Button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground font-mono text-sm border border-dashed border-border rounded-lg">{t("keys_empty")}</div>
      ) : (
        <div className="space-y-2">
          {filtered.map(key => (
            <div key={key.id} className="flex items-center gap-3 border border-border rounded-lg px-3 py-2.5 bg-card/40 hover:bg-card transition-colors group">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm truncate">{key.label}</span>
                  <Badge variant="outline" className="text-[10px] font-mono uppercase px-1.5 py-0 shrink-0">{key.protocol}</Badge>
                  <Badge variant="outline" className="text-[10px] font-mono uppercase px-1.5 py-0 shrink-0">{key.day.slice(0, 3).toUpperCase()}</Badge>
                </div>
                <div className="text-xs text-muted-foreground font-mono truncate mt-0.5">{key.keyValue.slice(0, 60)}...</div>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <button onClick={() => handleEdit(key)} className="p-1.5 text-muted-foreground hover:text-primary transition-colors"><Pencil className="h-3.5 w-3.5" /></button>
                <button onClick={() => handleDelete(key.id)} className="p-1.5 text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
