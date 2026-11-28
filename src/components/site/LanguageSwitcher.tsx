import { useLocation, useNavigate } from "@tanstack/react-router";
import { Check, ChevronDown, Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLocale, useT } from "@/lib/i18n";
import { HTML_LANG, LANGUAGE_NAMES, LOCALES, localizedPath, splitLocalePath } from "@/lib/locales";
import { cn } from "@/lib/utils";

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useT();
  const location = useLocation();
  const navigate = useNavigate();
  const { path } = splitLocalePath(location.pathname);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t.language_switch()}
          lang={HTML_LANG[locale]}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-border/80 bg-surface px-2.5 text-[12.5px] font-medium text-foreground/90 transition-colors hover:border-border hover:bg-accent hover:text-foreground"
        >
          <Globe className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <span className="hidden sm:inline">{LANGUAGE_NAMES[locale]}</span>
          <span className="font-mono text-[11px] uppercase sm:hidden">{locale}</span>
          <ChevronDown className="size-3 text-muted-foreground" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40 border-border/80 p-1">
        {LOCALES.map((target) => (
          <DropdownMenuItem
            key={target}
            lang={HTML_LANG[target]}
            onSelect={() => {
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
              "flex min-h-8 cursor-pointer items-center justify-between gap-2 rounded-sm px-2.5 text-[13px]",
              target === locale && "bg-accent/70 font-medium text-foreground",
            )}
          >
            <span>{LANGUAGE_NAMES[target]}</span>
            {target === locale && <Check className="size-3.5 text-primary" aria-hidden="true" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
