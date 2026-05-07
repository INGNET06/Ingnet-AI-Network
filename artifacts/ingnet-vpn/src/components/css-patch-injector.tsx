import { useEffect } from "react";
import { useGetCssBundle } from "@workspace/api-client-react";

export function CssPatchInjector() {
  const { data } = useGetCssBundle();

  useEffect(() => {
    if (!data) return;
    const existing = document.getElementById("ai-dev-patches");
    if (existing) existing.remove();
    if (typeof data === "string" && data.trim()) {
      const style = document.createElement("style");
      style.id = "ai-dev-patches";
      style.textContent = data;
      document.head.appendChild(style);
    }
  }, [data]);

  return null;
}
