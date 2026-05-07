import { Link } from "wouter";
import { Shield } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-4">
      <Shield className="h-16 w-16 text-primary opacity-30" />
      <div className="font-black text-6xl text-primary font-mono">404</div>
      <div className="font-mono text-muted-foreground uppercase tracking-widest">Страница не найдена</div>
      <Link href="/" className="text-primary font-mono text-sm underline underline-offset-4">← Вернуться</Link>
    </div>
  );
}
