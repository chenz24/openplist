import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { useT } from "@/lib/i18n";

export function CodeBlock({ children, label }: { children: string; label?: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    void navigator.clipboard.writeText(children);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="overflow-hidden rounded-lg border border-border/80 bg-surface">
      <div className="flex items-center justify-between border-b border-border/70 bg-surface-raised/80 px-3.5 py-1.5">
        <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          {label ?? "snippet"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          {copied ? (
            <>
              <Check className="size-3 text-type-string" aria-hidden="true" />
              <span className="text-type-string">{t.copied()}</span>
            </>
          ) : (
            <>
              <Copy className="size-3" aria-hidden="true" />
              <span>{t.copy()}</span>
            </>
          )}
        </button>
      </div>
      <pre className="max-w-full overflow-x-auto p-4 font-mono text-[12.5px] leading-6 text-foreground">
        <code>{children}</code>
      </pre>
    </div>
  );
}
