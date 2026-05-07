import { useState } from "react";
import { useListVipUsers, useCreateVipUser, useDeleteVipUser, useUpdateVipUser, useUnbindVipDevice, useListVipKeys, useCreateVipKey, useDeleteVipKey } from "@workspace/api-client-react";
import { useLang } from "@/lib/lang-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Loader2, Key, Link2Off, ChevronDown, ChevronUp, Save, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface UserForm { nickname: string; telegram: string; code: string; expiresAt: string; }
const emptyUserForm = (): UserForm => ({ nickname: "", telegram: "", code: "", expiresAt: "" });
function randomCode() { return Math.random().toString(36).slice(2, 8).toUpperCase(); }

export function EngineerVip() {
  const { t, lang } = useLang();
  const { data: users, isLoading, refetch } = useListVipUsers();
  const createUser = useCreateVipUser();
  const deleteUser = useDeleteVipUser();
  const unbind = useUnbindVipDevice();
  const { toast } = useToast();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyUserForm());
  const [expanded, setExpanded] = useState<number | null>(null);

  const handleCreate = async () => {
    if (!form.nickname.trim() || !form.code.trim()) {
      toast({ title: lang === "ru" ? "Имя и код обязательны" : "Name and code required", variant: "destructive" });
      return;
    }
    try {
      await createUser.mutateAsync({ data: { ...form, expiresAt: form.expiresAt || undefined, telegram: form.telegram || undefined } });
      toast({ title: lang === "ru" ? "VIP добавлен" : "VIP added" });
      setForm(emptyUserForm());
      setShowForm(false);
      refetch();
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: string } } };
      toast({ title: err?.response?.data?.error || (lang === "ru" ? "Ошибка" : "Error"), variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(lang === "ru" ? "Удалить VIP-пользователя?" : "Delete VIP user?")) return;
    await deleteUser.mutateAsync({ id });
    refetch();
    toast({ title: lang === "ru" ? "Удалено" : "Deleted" });
  };

  const handleUnbind = async (id: number) => {
    await unbind.mutateAsync({ id });
    refetch();
    toast({ title: lang === "ru" ? "Устройство отвязано" : "Device unbound" });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" className="h-8 text-xs font-mono" onClick={() => { setShowForm(true); setForm({ ...emptyUserForm(), code: randomCode() }); }}>
          <Plus className="h-3.5 w-3.5 mr-1" />{t("vip_add_user")}
        </Button>
      </div>

      {showForm && (
        <div className="border border-primary/40 rounded-lg p-4 bg-primary/5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1 block">{t("vip_nickname")} *</label>
              <Input className="h-8 text-xs font-mono" value={form.nickname} onChange={e => setForm(f => ({ ...f, nickname: e.target.value }))} />
            </div>
            <div>
              <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1 block">{t("vip_telegram")}</label>
              <Input className="h-8 text-xs font-mono" placeholder="@username" value={form.telegram} onChange={e => setForm(f => ({ ...f, telegram: e.target.value }))} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1 block">{t("vip_code_field")} *</label>
              <div className="flex gap-1">
                <Input className="h-8 text-xs font-mono uppercase" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} />
                <Button size="icon" variant="outline" className="h-8 w-8 shrink-0 text-xs" onClick={() => setForm(f => ({ ...f, code: randomCode() }))}>↻</Button>
              </div>
            </div>
            <div>
              <label className="text-[10px] font-mono text-muted-foreground uppercase mb-1 block">{t("vip_expires")}</label>
              <Input type="date" className="h-8 text-xs font-mono" value={form.expiresAt} onChange={e => setForm(f => ({ ...f, expiresAt: e.target.value }))} />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setShowForm(false)}><X className="h-3 w-3 mr-1" />{t("keys_cancel")}</Button>
            <Button size="sm" className="h-7 text-xs" onClick={handleCreate} disabled={createUser.isPending}><Save className="h-3 w-3 mr-1" />{t("keys_save")}</Button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
      ) : !users?.length ? (
        <div className="text-center py-8 text-muted-foreground font-mono text-sm border border-dashed border-border rounded-lg">{t("vip_empty")}</div>
      ) : (
        <div className="space-y-2">
          {users.map(user => (
            <div key={user.id} className="border border-border rounded-lg overflow-hidden">
              <div className="flex items-center gap-3 px-3 py-3 bg-card/40 hover:bg-card/60 transition-colors">
                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-black shrink-0">
                  {user.nickname.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{user.nickname}</span>
                    {user.telegram && <span className="text-xs text-muted-foreground font-mono">@{user.telegram}</span>}
                    <Badge variant="outline" className="text-[10px] font-mono px-1.5 py-0">{user.code}</Badge>
                    {user.isDeviceBound && <Badge variant="outline" className="text-[10px] font-mono px-1.5 py-0 text-primary border-primary/30">🔒</Badge>}
                  </div>
                  {user.expiresAt && (
                    <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                      {t("vip_expires")}: {new Date(user.expiresAt).toLocaleDateString("ru-RU")}
                    </div>
                  )}
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => setExpanded(expanded === user.id ? null : user.id)} className="p-1.5 text-muted-foreground hover:text-primary transition-colors">
                    {expanded === user.id ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </button>
                  {user.isDeviceBound && (
                    <button onClick={() => handleUnbind(user.id)} className="p-1.5 text-muted-foreground hover:text-yellow-500 transition-colors" title={t("vip_unbind")}>
                      <Link2Off className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button onClick={() => handleDelete(user.id)} className="p-1.5 text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              {expanded === user.id && <VipUserKeys userId={user.id} t={t} lang={lang} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function VipUserKeys({ userId, t, lang }: { userId: number; t: (k: string) => string; lang: string }) {
  const { data: keys, refetch } = useListVipKeys({ userId });
  const createKey = useCreateVipKey();
  const deleteKey = useDeleteVipKey();
  const [showAdd, setShowAdd] = useState(false);
  const [kv, setKv] = useState("");
  const [kl, setKl] = useState("");
  const [kp, setKp] = useState("vless");
  const { toast } = useToast();

  const handleAdd = async () => {
    if (!kl.trim() || !kv.trim()) return;
    await createKey.mutateAsync({ data: { userId, keyValue: kv, label: kl, protocol: kp } });
    setKv(""); setKl(""); setShowAdd(false); refetch();
    toast({ title: lang === "ru" ? "Ключ добавлен" : "Key added" });
  };

  return (
    <div className="border-t border-border bg-muted/20 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono text-muted-foreground uppercase">{t("vip_keys_title")}</span>
        <button onClick={() => setShowAdd(!showAdd)} className="p-1 text-muted-foreground hover:text-primary">
          <Key className="h-3.5 w-3.5" />
        </button>
      </div>
      {showAdd && (
        <div className="flex gap-1.5 flex-wrap">
          <Input className="h-7 text-xs font-mono w-24" placeholder="Label" value={kl} onChange={e => setKl(e.target.value)} />
          <Input className="h-7 text-xs font-mono flex-1 min-w-[120px]" placeholder="Key value" value={kv} onChange={e => setKv(e.target.value)} />
          <Button size="sm" className="h-7 text-xs" onClick={handleAdd}>+</Button>
        </div>
      )}
      {keys?.length === 0 && <div className="text-[10px] text-muted-foreground font-mono">{t("keys_empty")}</div>}
      {keys?.map(k => (
        <div key={k.id} className="flex items-center gap-2 group">
          <span className="text-xs font-mono text-muted-foreground flex-1 truncate">{k.label}</span>
          <button onClick={async () => { await deleteKey.mutateAsync({ id: k.id }); refetch(); }} className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-destructive">
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      ))}
    </div>
  );
}
