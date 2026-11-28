import { Link, useLocation } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { getLocalizedPage } from "@/content/localized";
import { useLocale, useT } from "@/lib/i18n";
import { localizedPath, splitLocalePath } from "@/lib/locales";
import { PAGES, type PagePath } from "@/lib/site";
import { SiteShell } from "./SiteShell";
import { TaskDetails } from "./TaskDetails";
import type { FaqItem, Section } from "./ToolPage";

export interface GuideCta {
  to: string;
  label: { en: string; zh: string; ja: string };
}

export function GuidePage({
  h1,
  tagline,
  bullets,
  sections = [],
  faq = [],
  related = [],
  sectionWidgets = {},
  primaryCta = {
    to: "/",
    label: {
      en: "Open a .plist file now",
      zh: "立即在线打开 .plist",
      ja: "今すぐ .plist を開く",
    },
  },
  secondaryCta = {
    to: "/plist-to-xml",
    label: {
      en: "Convert Plist to XML",
      zh: "Plist 转 XML 转换器",
      ja: "Plist → XML 変換",
    },
  },
}: {
  h1: string;
  tagline: string;
  bullets: string[];
  sections?: Section[];
  faq?: FaqItem[];
  related?: { to: string; label: string }[];
  sectionWidgets?: Partial<Record<number, ReactNode>>;
  primaryCta?: GuideCta;
  secondaryCta?: GuideCta;
}) {
  const locale = useLocale();
  const t = useT();
  const { pathname } = useLocation();
  const path = splitLocalePath(pathname).path;
  const copy = path in PAGES ? getLocalizedPage(path as PagePath, locale) : undefined;
  if (copy) ({ h1, tagline, bullets, sections, faq } = copy);

  return (
    <SiteShell>
      <section className="hero-ambient border-b border-border/80">
        <div className="relative z-10 mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-surface/90 px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-primary">
            <BookOpen className="size-3" aria-hidden="true" />
            <span>{t.guides()}</span>
          </div>

          <h1 className="mt-3 max-w-3xl text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[34px] sm:leading-tight">
            {h1}
          </h1>

          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-muted-foreground">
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

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <Link
              to={localizedPath(primaryCta.to, locale)}
              className="editor-action-primary min-h-9 px-4 text-[13px]"
            >
              <span>{primaryCta.label[locale]}</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Link
              to={localizedPath(secondaryCta.to, locale)}
              className="editor-action min-h-9 px-3.5 text-[13px]"
            >
              <span>{secondaryCta.label[locale]}</span>
              <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {sections.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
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

      <TaskDetails path={path} />

      {faq.length > 0 && (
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

      {related.length > 0 && (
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
