import { useState } from "react";
import { useListKeys, useGetSettings, useListKeyComments, useCreateKeyComment } from "@workspace/api-client-react";
import { useVip } from "@/lib/vip-context";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Check, MessageSquare, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";

export default function KeysBrowser() {
  const [dayFilter, setDayFilter] = useState<string>("all");
  const [protocolFilter, setProtocolFilter] = useState<string>("all");
  const { data: keys, isLoading } = useListKeys({
    day: dayFilter === "all" ? undefined : dayFilter as any,
    protocol: protocolFilter === "all" ? undefined : protocolFilter,
  });
  const { data: settings } = useGetSettings();
  const { isUnlocked } = useVip();
  const { toast } = useToast();
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const protocols = ["all", "VLESS", "VMESS", "TROJAN", "SS", "WireGuard", "Amnezia", "OVPN"];
  const days = ["all", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

  const copyConfig = (key: any) => {
    if (key.copyProtected && !isUnlocked) {
      toast({ title: "LOCKED", description: "VIP access required to copy this config.", variant: "destructive" });
      return;
    }
    navigator.clipboard.writeText(key.configUrl);
    setCopiedId(key.id);
    setTimeout(() => setCopiedId(null), 2000);
    toast({ title: "COPIED", description: "Config payload copied to clipboard." });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-border pb-4">
        <h1 className="text-3xl font-black uppercase tracking-tighter">Key Browser</h1>
        <div className="flex gap-2 w-full md:w-auto">
          <Select value={dayFilter} onValueChange={setDayFilter}>
            <SelectTrigger className="w-[140px] font-mono">
              <SelectValue placeholder="Day" />
            </SelectTrigger>
            <SelectContent>
              {days.map(d => <SelectItem key={d} value={d} className="uppercase">{d}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={protocolFilter} onValueChange={setProtocolFilter}>
            <SelectTrigger className="w-[140px] font-mono">
              <SelectValue placeholder="Protocol" />
            </SelectTrigger>
            <SelectContent>
              {protocols.map(p => <SelectItem key={p} value={p} className="uppercase">{p}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      ) : keys?.length === 0 ? (
        <div className="text-center p-12 border border-dashed border-border rounded-lg text-muted-foreground uppercase tracking-widest font-mono">
          No keys match current parameters.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {keys?.map(key => (
            <KeyCard key={key.id} vpnKey={key} isUnlocked={isUnlocked} onCopy={() => copyConfig(key)} copied={copiedId === key.id} aiCommsEnabled={settings?.aiCommsEnabled} />
          ))}
        </div>
      )}
    </div>
  );
}

function KeyCard({ vpnKey, isUnlocked, onCopy, copied, aiCommsEnabled }: { vpnKey: any, isUnlocked: boolean, onCopy: () => void, copied: boolean, aiCommsEnabled?: boolean }) {
  const [showComms, setShowComms] = useState(false);

  return (
    <Card className="flex flex-col overflow-hidden bg-card/50 hover:bg-card transition-colors">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2">
              {vpnKey.name}
              {!vpnKey.isActive && <Badge variant="destructive" className="text-[10px]">OFFLINE</Badge>}
            </CardTitle>
            <div className="flex gap-2">
              <Badge variant="outline" className="font-mono text-[10px] uppercase text-primary border-primary/30 bg-primary/5">
                {vpnKey.protocol}
              </Badge>
              <Badge variant="outline" className="font-mono text-[10px] uppercase">
                {vpnKey.dayOfWeek}
              </Badge>
            </div>
          </div>
          {vpnKey.label && <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">{vpnKey.label}</span>}
        </div>
      </CardHeader>
      <CardContent className="pb-4 flex-1">
        <div className="font-mono text-xs bg-black/40 text-muted-foreground p-2 rounded break-all line-clamp-2">
          {vpnKey.copyProtected && !isUnlocked ? "************************ [ENCRYPTED PAYLOAD] ************************" : vpnKey.configUrl}
        </div>
      </CardContent>
      <CardFooter className="pt-0 flex gap-2">
        <Button 
          variant={vpnKey.copyProtected && !isUnlocked ? "secondary" : "default"} 
          className="flex-1 font-mono text-xs uppercase"
          onClick={onCopy}
        >
          {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
          {vpnKey.copyProtected && !isUnlocked ? "VIP Locked" : "Copy Payload"}
        </Button>
        {aiCommsEnabled && (
          <Button variant="outline" size="icon" onClick={() => setShowComms(!showComms)}>
            <MessageSquare className="h-4 w-4" />
          </Button>
        )}
      </CardFooter>
      {showComms && <KeyCommsPanel keyId={vpnKey.id} />}
    </Card>
  );
}

function KeyCommsPanel({ keyId }: { keyId: number }) {
  const { data: comments } = useListKeyComments();
  const createComment = useCreateKeyComment();
  const [text, setText] = useState("");
  
  const keyComments = comments?.filter(c => c.keyId === keyId) || [];

  const handleSend = () => {
    if (!text.trim()) return;
    createComment.mutate({ data: { comment: text } }, { 
    });
  };

  return (
    <div className="bg-muted/30 p-4 border-t border-border space-y-3">
      <div className="text-xs font-mono font-bold text-primary uppercase">AI Comms Link</div>
      <div className="space-y-2 max-h-32 overflow-y-auto text-xs">
        {keyComments.map(c => (
          <div key={c.id} className="bg-background/50 p-2 rounded">
            {c.comment} {c.aiFlagged && <Badge variant="destructive" className="ml-2 text-[8px]">Flagged</Badge>}
          </div>
        ))}
        {keyComments.length === 0 && <div className="text-muted-foreground">No comms.</div>}
      </div>
      <div className="flex gap-2">
        <Input size={1} value={text} onChange={e => setText(e.target.value)} placeholder="Transmission..." className="text-xs h-8" />
        <Button size="icon" variant="secondary" className="h-8 w-8"><Send className="h-3 w-3" /></Button>
      </div>
    </div>
  );
}
