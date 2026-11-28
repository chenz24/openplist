import { Link, useLocation } from "@tanstack/react-router";
import { ArrowUpRight, Check, ChevronDown } from "lucide-react";
import { type ReactNode, useState } from "react";
import { PlistConverter } from "@/components/plist/PlistConverter";
import {
  type EditorTab,
  emptyPlistSnapshot,
  PlistEditor,
  type PlistSnapshot,
} from "@/components/plist/PlistEditor";
import { getLocalizedPage } from "@/content/localized";
import { createHistory, type EditorHistory } from "@/lib/editor-history";
import { useEditorState } from "@/lib/editor-session";
import { useLocale, useT } from "@/lib/i18n";
import { localizedPath, splitLocalePath } from "@/lib/locales";
import type { AppleKind } from "@/lib/plist";
import type { ConversionMode } from "@/lib/plist/conversion";
import { PAGES, type PagePath } from "@/lib/site";
import { cn } from "@/lib/utils";
import { SiteShell } from "./SiteShell";
import { TaskDetails } from "./TaskDetails";

export interface FaqItem {
  q: string;
  a: ReactNode;
}

export interface Section {
  heading: string;
  body: ReactNode;
}

export function ToolPage({
  h1,
  tagline,
  bullets,
  editorTab = "xml",
  profile = false,
  kind,
  loc,
  sections = [],
  faq = [],
  related = [],
  editor,
  conversion,
  sectionWidgets = {},
}: {
  h1: string;
  tagline: string;
  bullets: string[];
  editorTab?: EditorTab;
  profile?: boolean;
  kind?: AppleKind;
  loc?: "strings" | "stringsdict";
  sections?: Section[];
  faq?: FaqItem[];
  related?: { to: string; label: string }[];
  editor?: ReactNode;
  conversion?: ConversionMode;
  sectionWidgets?: Partial<Record<number, ReactNode>>;
}) {
  const [history] = useEditorState<EditorHistory<PlistSnapshot>>(
    "PlistEditor.history",
    createHistory({ ...emptyPlistSnapshot, tab: editorTab }),
  );
  const [focusMode] = useEditorState("PlistEditor.focused", false);
  const hasDocument = !editor && !conversion && !!history.present.doc;
  const focused = hasDocument && focusMode;
  const [showDetails, setShowDetails] = useState(false);
  const locale = useLocale();
  const t = useT();
  const { pathname } = useLocation();
  const path = splitLocalePath(pathname).path;
  const copy = path in PAGES ? getLocalizedPage(path as PagePath, locale) : undefined;
  if (copy) ({ h1, tagline, bullets, sections, faq } = copy);

  return (
    <SiteShell focused={focused}>
      <section className={cn("border-b border-border/80", !focused && "hero-ambient")}>
        <div
          className={cn(
            "relative z-10 mx-auto max-w-7xl px-4 pb-10 sm:px-6",
            hasDocument ? "pt-3" : "pt-7 sm:pt-10",
            focused && "max-w-none p-0 sm:px-0",
          )}
        >
          <div className={focused ? "hidden" : undefined}>
            <div className="flex items-center justify-between gap-3">
              <h1
                className={cn(
                  "max-w-3xl font-semibold tracking-[-0.02em] text-foreground",
                  hasDocument ? "text-lg" : "text-2xl sm:text-[32px] sm:leading-tight",
                )}
              >
                {h1}
              </h1>
              {hasDocument && (
                <button
                  type="button"
                  className="editor-action shrink-0"
                  aria-expanded={showDetails}
                  aria-controls="tool-introduction"
                  onClick={() => setShowDetails(!showDetails)}
                >
                  {showDetails ? t.hide_details() : t.show_details()}
                </button>
              )}
            </div>
            <div id="tool-introduction" hidden={hasDocument && !showDetails}>
              <p className="mt-2.5 max-w-3xl text-[14.5px] leading-relaxed text-muted-foreground">
                {tagline}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {bullets.map((b) => (
                  <li
                    key={b}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-surface/75 px-2.5 py-1 text-[12px] text-foreground/90"
                  >
                    <Check className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className={focused ? "" : hasDocument ? "mt-3" : "mt-6"}>
            {editor ??
              (conversion ? (
                <PlistConverter key={path} mode={conversion} />
              ) : (
                <PlistEditor
                  key={path}
                  initialTab={editorTab}
                  profile={profile}
                  kind={kind}
                  loc={loc}
                />
              ))}
          </div>
        </div>
      </section>

      {!focused && sections.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
          <div className="divide-y divide-border/70">
            {sections.map((s, index) => (
              <article
                key={s.heading}
                className="grid gap-4 py-9 first:pt-0 last:pb-0 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10"
              >
                <div>
                  <span className="font-mono text-[11px] font-medium tracking-wider text-primary">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h2 className="mt-1 text-[18px] font-semibold leading-snug tracking-tight text-foreground">
                    {s.heading}
                  </h2>
                </div>
                <div className="space-y-3.5 text-[14.5px] leading-relaxed text-muted-foreground">
                  {s.body}
                  {sectionWidgets[index] && <div className="pt-2">{sectionWidgets[index]}</div>}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {!focused && <TaskDetails path={path} />}

      {!focused && faq.length > 0 && (
        <section className="border-t border-border/80 bg-surface/65">
          <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
            <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-primary">FAQ</p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
                  {t.faq()}
                </h2>
              </div>
              <div className="overflow-hidden rounded-xl border border-border/80 bg-card divide-y divide-border/70">
                {faq.map((f, index) => (
                  <details key={f.q} open={index === 0} className="group px-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[14.5px] font-medium text-foreground transition-colors hover:text-primary [&::-webkit-details-marker]:hidden">
                      <span>{f.q}</span>
                      <ChevronDown
                        className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <div className="pb-4 text-[14px] leading-relaxed text-muted-foreground">
                      {f.a}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {!focused && related.length > 0 && (
        <section className="border-t border-border/80">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {t.related_tools()}
            </p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.to}
                  to={localizedPath(r.to, locale)}
                  className="group flex items-center justify-between gap-3 rounded-lg border border-border/80 bg-card px-4 py-3 text-[13.5px] font-medium text-foreground/90 transition-all hover:border-primary/60 hover:bg-surface hover:text-foreground"
                >
                  <span className="truncate">
                    {r.to === "/"
                      ? `OpenPlist · ${t.editor()}`
                      : (getLocalizedPage(r.to as PagePath, locale)?.h1 ?? r.label)}
                  </span>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </SiteShell>
  );
}
