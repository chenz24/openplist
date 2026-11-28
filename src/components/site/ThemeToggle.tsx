import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { type ThemePreference, useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const t = useT();
  const { preference, resolved, setTheme } = useTheme();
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

  const options: { value: ThemePreference; label: string; Icon: typeof Moon }[] = [
    { value: "dark", label: t.theme_dark(), Icon: Moon },
    { value: "light", label: t.theme_light(), Icon: Sun },
    { value: "system", label: t.theme_system(), Icon: Monitor },
  ];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={t.theme_switch()}
        aria-haspopup="menu"
        aria-expanded={open}
        title={t.theme_switch()}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-border/80 bg-surface text-muted-foreground transition-colors hover:border-border hover:bg-accent hover:text-foreground",
          className,
        )}
      >
        {resolved === "dark" ? (
          <Moon className="size-4" aria-hidden="true" />
        ) : (
          <Sun className="size-4" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-1.5 w-36 rounded-lg border border-border/80 bg-popover p-1 text-popover-foreground shadow-lg"
        >
          {options.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              role="menuitemradio"
              aria-checked={preference === value}
              onClick={() => {
                setTheme(value);
                setOpen(false);
              }}
              className={cn(
                "flex min-h-8 w-full cursor-pointer items-center gap-2 rounded-sm px-2.5 text-left text-[13px] transition-colors hover:bg-accent hover:text-accent-foreground",
                preference === value && "bg-accent/70 font-medium text-foreground",
              )}
            >
              <Icon className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span className="flex-1">{label}</span>
              {preference === value && (
                <Check className="size-3.5 text-primary" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
