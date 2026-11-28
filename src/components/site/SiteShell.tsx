import { Link } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  Binary,
  BookOpen,
  ChevronDown,
  Cpu,
  FileCode2,
  FileJson,
  FileKey2,
  FileText,
  Languages,
  Menu,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { FEEDBACK_URL, feedbackCopy } from "@/lib/feedback";
import { useLocale, useT } from "@/lib/i18n";
import { localizedPath } from "@/lib/locales";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle";

export function BrandMark({ className = "size-6" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={className}
    >
      <rect
        width="64"
        height="64"
        rx="14"
        className="fill-foreground/95 dark:fill-surface-raised"
      />
      <rect
        x="1"
        y="1"
        width="62"
        height="62"
        rx="13"
        fill="none"
        className="stroke-border/80"
        strokeWidth="2"
      />
      <g className="fill-primary">
        <rect x="16" y="12" width="32" height="24" rx="6" />
        <rect x="16" y="18" width="8" height="34" rx="2" />
        <rect x="32" y="40" width="16" height="4" rx="2" />
        <rect x="32" y="48" width="12" height="4" rx="2" />
      </g>
      <rect
        x="24"
        y="20"
        width="16"
        height="8"
        rx="1.5"
        className="fill-foreground/95 dark:fill-surface-raised"
      />
    </svg>
  );
}

interface NavItem {
  to: string;
  label: string;
  tag?: string;
  Icon: typeof FileCode2;
}

export function SiteShell({
  children,
  focused = false,
}: {
  children: ReactNode;
  focused?: boolean;
}) {
  const t = useT();
  const locale = useLocale();
  const PRIMARY_TOOL: NavItem = {
    to: "/",
    label: t.editor(),
    tag: ".plist",
    Icon: FileCode2,
  };
  const CONVERT_TOOLS: readonly NavItem[] = [
    { to: "/plist-to-xml", label: "Plist → XML", tag: "xml1", Icon: ArrowLeftRight },
    { to: "/xml-to-plist", label: "XML → Plist", tag: "bplist00", Icon: Binary },
    { to: "/plist-to-json", label: "Plist → JSON", tag: ".json", Icon: FileJson },
    { to: "/json-to-plist", label: "JSON → Plist", tag: ".plist", Icon: FileCode2 },
  ];
  const APPLE_TOOLS: readonly NavItem[] = [
    { to: "/mobileconfig-editor", label: "Mobileconfig", tag: ".mobileconfig", Icon: Shield },
    { to: "/entitlements-editor", label: t.entitlements(), tag: ".entitlements", Icon: FileKey2 },
    {
      to: "/mobileprovision-viewer",
      label: t.provisioning(),
      tag: ".mobileprovision",
      Icon: ShieldCheck,
    },
    { to: "/xcconfig-editor", label: "xcconfig", tag: ".xcconfig", Icon: SlidersHorizontal },
    { to: "/opencore-config-editor", label: "OpenCore", tag: "config.plist", Icon: Cpu },
    { to: "/strings-editor", label: ".strings", tag: "i18n", Icon: Languages },
    { to: "/stringsdict-editor", label: ".stringsdict", tag: "plurals", Icon: Languages },
  ];
  const TOOLS: readonly NavItem[] = [PRIMARY_TOOL, ...CONVERT_TOOLS, ...APPLE_TOOLS];

  const GUIDES: readonly NavItem[] = [
    { to: "/how-to-open-plist-on-windows", label: t.windows_guide(), Icon: BookOpen },
    { to: "/what-is-a-plist-file", label: t.what_plist(), Icon: FileText },
    { to: "/xml-vs-binary-plist", label: t.xml_binary(), Icon: Binary },
  ];

  const [menuOpen, setMenuOpen] = useState(false);
  const navigation = useRef<HTMLElement>(null);

  useEffect(() => {
    const close = (event: PointerEvent | KeyboardEvent) => {
      const nav = navigation.current;
      if (!nav) return;
      if (event instanceof KeyboardEvent) {
        if (event.key !== "Escape") return;
        const active = nav.querySelector<HTMLDetailsElement>("details[open]");
        if (active?.contains(document.activeElement)) active.querySelector("summary")?.focus();
      } else if (nav.contains(event.target as Node)) return;
      for (const details of nav.querySelectorAll("details[open]"))
        (details as HTMLDetailsElement).open = false;
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  const navGroups = [
    { title: t.convert(), items: CONVERT_TOOLS },
    { title: t.apple_files(), items: APPLE_TOOLS },
    { title: t.guides(), items: GUIDES },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 py-2 text-sm font-medium focus:text-primary-foreground"
      >
        {t.skip_content()}
      </a>
      <header
        hidden={focused}
        className="sticky top-0 z-30 border-b border-border/80 bg-background/85 backdrop-blur-md"
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:gap-3 sm:px-6">
          <Link
            to={localizedPath("/", locale)}
            className="group inline-flex min-w-0 items-center gap-2.5 rounded-md py-1 pr-1 font-mono text-[14.5px] font-semibold tracking-tight text-foreground transition-opacity hover:opacity-90"
          >
            <BrandMark className="size-6 shrink-0 transition-transform group-hover:scale-[1.03]" />
            <span className="truncate">
              openplist<span className="text-primary">.com</span>
            </span>
          </Link>

          <nav
            ref={navigation}
            aria-label={t.tools()}
            className="hidden items-center gap-0.5 lg:ml-6 lg:flex"
          >
            <Link
              to={localizedPath(PRIMARY_TOOL.to, locale)}
              activeOptions={{ exact: true }}
              className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground [&.active]:bg-accent/70 [&.active]:text-foreground"
            >
              {PRIMARY_TOOL.label}
            </Link>
            {navGroups.map((group) => (
              <details
                key={group.title}
                className="group relative"
                onToggle={(event) => {
                  const current = event.currentTarget;
                  if (!current.open) return;
                  for (const other of navigation.current?.querySelectorAll("details[open]") ?? []) {
                    if (other !== current) (other as HTMLDetailsElement).open = false;
                  }
                }}
              >
                <summary className="flex h-8 cursor-pointer list-none items-center gap-1 rounded-md px-2.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground group-open:bg-accent group-open:text-foreground [&::-webkit-details-marker]:hidden">
                  {group.title}
                  <ChevronDown
                    className="size-3 opacity-70 transition-transform duration-150 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div className="absolute left-0 top-full z-40 mt-1.5 w-64 rounded-md border border-border/80 bg-popover p-1.5 text-popover-foreground shadow-lg">
                  {group.items.map(({ to, label, tag, Icon }) => (
                    <Link
                      key={to}
                      to={localizedPath(to, locale)}
                      className="flex min-h-9 w-full items-center gap-2.5 rounded-sm px-2.5 py-1.5 text-[13px] text-foreground/90 transition-colors hover:bg-accent hover:text-foreground focus-visible:bg-accent [&.active]:bg-accent/80 [&.active]:font-medium [&.active]:text-primary"
                      onClick={(event) => {
                        const details = event.currentTarget.closest("details");
                        if (details) details.open = false;
                      }}
                    >
                      <Icon
                        className="size-3.5 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1 truncate">{label}</span>
                      {tag && (
                        <span className="shrink-0 rounded bg-surface-raised px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                          {tag}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </details>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <ThemeToggle />
            <LanguageSwitcher />
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              aria-label={t.open_menu()}
              className="inline-flex size-9 items-center justify-center rounded-md border border-border/80 bg-surface text-muted-foreground transition-colors hover:border-border hover:bg-accent hover:text-foreground lg:hidden"
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? (
                <X className="size-4" aria-hidden="true" />
              ) : (
                <Menu className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            id="mobile-navigation"
            className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-border/80 bg-background px-4 pb-5 pt-3 lg:hidden"
          >
            <div className="space-y-4">
              <div>
                <Link
                  to={localizedPath(PRIMARY_TOOL.to, locale)}
                  activeOptions={{ exact: true }}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between rounded-md border border-border/70 bg-surface px-3 py-2 text-[13.5px] font-medium text-foreground [&.active]:border-primary/50 [&.active]:text-primary"
                >
                  <span className="inline-flex items-center gap-2">
                    <PRIMARY_TOOL.Icon className="size-4 text-primary" aria-hidden="true" />
                    {PRIMARY_TOOL.label}
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">.plist</span>
                </Link>
              </div>
              {navGroups.map((group) => (
                <div key={group.title}>
                  <p className="mb-1.5 px-2 font-mono text-[10.5px] uppercase tracking-wider text-muted-foreground">
                    {group.title}
                  </p>
                  <div className="grid gap-0.5 sm:grid-cols-2">
                    {group.items.map(({ to, label, tag, Icon }) => (
                      <Link
                        key={to}
                        to={localizedPath(to, locale)}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 rounded-md px-2.5 py-2 text-[13px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground [&.active]:bg-accent/70 [&.active]:text-primary"
                      >
                        <Icon className="size-3.5 shrink-0 opacity-75" aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate">{label}</span>
                        {tag && (
                          <span className="font-mono text-[10px] text-muted-foreground/80">
                            {tag}
                          </span>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1">
        {children}
      </main>

      <footer hidden={focused} className="border-t border-border/80 bg-surface">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-[2fr_1fr] sm:px-6 lg:grid-cols-[1.2fr_2fr_1fr]">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              to={localizedPath("/", locale)}
              className="inline-flex items-center gap-2 font-mono text-sm font-semibold text-foreground"
            >
              <BrandMark className="size-5 shrink-0" />
              <span>
                openplist<span className="text-primary">.com</span>
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
              {t.footer_privacy()}
            </p>
            <p className="mt-2.5 text-[12.5px] text-muted-foreground">
              {t.footer_open_source()}{" "}
              <a
                className="font-medium text-foreground/90 underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
                href="https://github.com/chenz24/openplist"
              >
                GitHub
              </a>
            </p>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-border/60 pt-3 text-xs text-muted-foreground">
              <Link
                className="py-1 transition-colors hover:text-primary"
                to={localizedPath("/about", locale)}
              >
                {{ en: "About", zh: "关于", ja: "このサイトについて" }[locale]}
              </Link>
              <Link
                className="py-1 transition-colors hover:text-primary"
                to={localizedPath("/privacy", locale)}
              >
                {{ en: "Privacy", zh: "隐私", ja: "プライバシー" }[locale]}
              </Link>
              <a className="py-1 transition-colors hover:text-primary" href={FEEDBACK_URL}>
                {feedbackCopy[locale].label}
              </a>
            </div>
          </div>
          <FooterList title={t.tools()} multiColumn items={TOOLS} />
          <FooterList title={t.guides()} items={GUIDES} />
        </div>
      </footer>
    </div>
  );
}

function FooterList({
  title,
  items,
  multiColumn = false,
}: {
  title: string;
  items: readonly { to: string; label: string }[];
  multiColumn?: boolean;
}) {
  const locale = useLocale();
  return (
    <div>
      <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {title}
      </p>
      <ul
        className={`mt-3 grid gap-x-5 gap-y-1 ${multiColumn ? "grid-cols-2 lg:grid-cols-3" : "grid-cols-1"}`}
      >
        {items.map((i) => (
          <li key={i.to}>
            <Link
              to={localizedPath(i.to, locale)}
              className="inline-flex min-h-7 items-center py-0.5 text-[13px] leading-5 text-foreground/80 transition-colors hover:text-primary"
            >
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
