import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { trustPages } from "@/content/trust";
import { FEEDBACK_URL, feedbackCopy } from "@/lib/feedback";
import { useLocale } from "@/lib/i18n";
import { localizedPath } from "@/lib/locales";
import { SiteShell } from "./SiteShell";

export function InfoPage({ path }: { path: "/about" | "/privacy" }) {
  const locale = useLocale();
  const page = trustPages[locale][path];
  return (
    <SiteShell>
      <section className="hero-ambient border-b border-border/80">
        <div className="relative z-10 mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-primary">
            openplist.com
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-foreground sm:text-4xl">
            {page.h1}
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
            {page.tagline}
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="divide-y divide-border/70">
          {page.sections.map((section, index) => (
            <section
              key={section.heading}
              className="grid gap-4 py-8 first:pt-0 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10"
            >
              <div>
                <span className="font-mono text-[11px] font-medium text-primary">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="mt-1 text-[18px] font-semibold tracking-tight text-foreground">
                  {section.heading}
                </h2>
              </div>
              <p className="text-[14.5px] leading-relaxed text-muted-foreground">{section.body}</p>
            </section>
          ))}
          {page.faq.map((faq) => (
            <section
              key={faq.q}
              className="grid gap-4 py-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10"
            >
              <h2 className="text-[16px] font-semibold tracking-tight text-foreground">{faq.q}</h2>
              <p className="text-[14.5px] leading-relaxed text-muted-foreground">{faq.a}</p>
            </section>
          ))}
          {path === "/about" && (
            <section className="grid gap-4 py-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
              <h2 className="text-[18px] font-semibold tracking-tight text-foreground">
                {feedbackCopy[locale].heading}
              </h2>
              <div>
                <p className="text-[14.5px] leading-relaxed text-muted-foreground">
                  {feedbackCopy[locale].body}
                </p>
                <a
                  href={FEEDBACK_URL}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-surface px-3.5 py-2 text-[13px] font-medium text-foreground transition-colors hover:border-primary/60 hover:text-primary"
                >
                  <span>{feedbackCopy[locale].label} · GitHub Issues</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </section>
          )}
        </div>

        <nav className="mt-10 flex flex-wrap gap-3 border-t border-border/80 pt-8">
          {(["/about", "/privacy"] as const)
            .filter((to) => to !== path)
            .map((to) => (
              <Link
                key={to}
                className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-card px-3.5 py-2 text-[13px] font-medium text-foreground transition-colors hover:border-primary/60 hover:text-primary"
                to={localizedPath(to, locale)}
              >
                {trustPages[locale][to].h1}
              </Link>
            ))}
          <Link
            className="editor-action-primary px-4 py-2 text-[13px]"
            to={localizedPath("/", locale)}
          >
            {{ en: "Open the editor", zh: "打开编辑器", ja: "エディターを開く" }[locale]}
          </Link>
        </nav>
      </article>
    </SiteShell>
  );
}
