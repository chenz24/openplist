import { useLocation, useNavigate } from "@tanstack/react-router";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocale, useT } from "@/lib/i18n";
import { HTML_LANG, LANGUAGE_NAMES, LOCALES, localizedPath, splitLocalePath } from "@/lib/locales";
import { cn } from "@/lib/utils";

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useT();
  const location = useLocation();
  const navigate = useNavigate();
  const { path } = splitLocalePath(location.pathname);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={t.language_switch()}
        aria-haspopup="menu"
        aria-expanded={open}
        lang={HTML_LANG[locale]}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-border/80 bg-surface px-2.5 text-[12.5px] font-medium text-foreground/90 transition-colors hover:border-border hover:bg-accent hover:text-foreground"
      >
        <Globe className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <span className="hidden sm:inline">{LANGUAGE_NAMES[locale]}</span>
        <span className="font-mono text-[11px] uppercase sm:hidden">{locale}</span>
        <ChevronDown
          className={cn("size-3 text-muted-foreground transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-1.5 w-40 rounded-lg border border-border/80 bg-popover p-1 text-popover-foreground shadow-lg"
        >
          {LOCALES.map((target) => (
            <button
              key={target}
              type="button"
              role="menuitemradio"
              aria-checked={target === locale}
              lang={HTML_LANG[target]}
              onClick={() => {
                setOpen(false);
                if (target === locale) return;
                // Commit a focused editor field before changing routes can unmount its draft.
                if (document.activeElement instanceof HTMLElement) {
                  document.activeElement.blur();
                }
                void navigate({
                  to: localizedPath(path, target),
                  search: (previous) => previous,
                  hash: location.hash,
                  resetScroll: false,
                });
              }}
              className={cn(
                "flex min-h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-sm px-2.5 text-left text-[13px] transition-colors hover:bg-accent hover:text-accent-foreground",
                target === locale && "bg-accent/70 font-medium text-foreground",
              )}
            >
              <span>{LANGUAGE_NAMES[target]}</span>
              {target === locale && <Check className="size-3.5 text-primary" aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
