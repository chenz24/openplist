import { Check, Monitor, Moon, Sun } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useT } from "@/lib/i18n";
import { type ThemePreference, useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const t = useT();
  const { preference, resolved, setTheme } = useTheme();

  const options: { value: ThemePreference; label: string; Icon: typeof Moon }[] = [
    { value: "dark", label: t.theme_dark(), Icon: Moon },
    { value: "light", label: t.theme_light(), Icon: Sun },
    { value: "system", label: t.theme_system(), Icon: Monitor },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t.theme_switch()}
          title={t.theme_switch()}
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
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-36 border-border/80 p-1">
        {options.map(({ value, label, Icon }) => (
          <DropdownMenuItem
            key={value}
            onSelect={() => setTheme(value)}
            className={cn(
              "flex min-h-8 cursor-pointer items-center gap-2 rounded-sm px-2.5 text-[13px]",
              preference === value && "bg-accent/70 font-medium text-foreground",
            )}
          >
            <Icon className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span className="flex-1">{label}</span>
            {preference === value && <Check className="size-3.5 text-primary" aria-hidden="true" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
