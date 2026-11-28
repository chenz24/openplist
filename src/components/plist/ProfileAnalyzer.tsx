import { useServerFn } from "@tanstack/react-start";
import { FolderOpen, Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { localizeDiagnostic } from "@/lib/diagnostics";
import { useLocale, useT } from "@/lib/i18n";

import { buildXmlPlist, type PValue, parsePlist, redactProfile } from "@/lib/plist";
import { analyzeProfile, type ProfileAnalysis } from "@/lib/profile-ai.functions";
import { cn } from "@/lib/utils";

const SEV: Record<string, string> = {
  high: "bg-destructive/12 text-destructive border-destructive/35",
  medium: "bg-primary/12 text-primary border-primary/35",
  low: "bg-accent text-foreground border-border",
  info: "bg-surface-raised text-muted-foreground border-border",
};

/** AI explanation of a configuration profile. Pass `doc` to analyze the editor's profile; otherwise the user pastes or picks a file. */
export function ProfileAnalyzer({
  doc,
  signedBy,
}: {
  doc?: PValue | null;
  signedBy?: string[] | null;
}) {
  const t = useT();
  const locale = useLocale();
  const analyze = useServerFn(analyzeProfile);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProfileAnalysis | null>(null);

  const run = async (source: PValue | null) => {
    setError(null);
    setResult(null);
    let value = source;
    try {
      if (!value) value = parsePlist(text).value;
    } catch (e) {
      setError(
        t.profile_error({
          detail: e instanceof Error ? localizeDiagnostic(e.message, locale) : "",
        }),
      );
      return;
    }
    setLoading(true);
    try {
      const note = signedBy
        ? `<!-- Note: the original file was CMS-signed; signature removed for display. Certificate names: ${signedBy.join(", ") || "unknown"}. Signature not verified. -->\n`
        : "<!-- Note: signing status unknown (content may have been pasted). -->\n";
      setResult(
        await analyze({ data: { locale, profile: note + buildXmlPlist(redactProfile(value)) } }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t.ai_failed());
    } finally {
      setLoading(false);
    }
  };

  const onFile = async (f: File) => {
    try {
      const parsed = parsePlist(new Uint8Array(await f.arrayBuffer()));
      setText(buildXmlPlist(parsed.value));
      setError(null);
    } catch (e) {
      setError(
        t.file_error({
          name: f.name,
          detail: e instanceof Error ? localizeDiagnostic(e.message, locale) : "",
        }),
      );
    }
  };

  return (
    <div className="rounded-xl border border-border/80 bg-card p-4 text-[13px] shadow-xs">
      {!doc && (
        <>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            placeholder={t.paste_profile()}
            className="h-40 w-full resize-y rounded-lg border border-border bg-background px-3 py-2 font-mono text-[12px] text-foreground outline-none transition-colors focus:border-ring"
          />
          <label className="editor-action mt-2.5 cursor-pointer">
            <FolderOpen className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span>{t.choose_profile()}</span>
            <input
              type="file"
              accept=".mobileconfig,.plist,.xml"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void onFile(f);
                e.target.value = "";
              }}
            />
          </label>
        </>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={loading || (!doc && !text.trim())}
          onClick={() => void run(doc ?? null)}
          className="editor-action-primary min-h-9 px-3.5 text-[13px]"
        >
          {loading ? (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="size-3.5" aria-hidden="true" />
          )}
          {loading ? t.analyzing() : t.analyze_ai()}
        </button>
        <span className="text-[12px] text-muted-foreground">{t.ai_privacy()}</span>
      </div>

      {error && (
        <p className="mt-3 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-[12.5px] text-destructive">
          {localizeDiagnostic(error, locale)}
        </p>
      )}

      {result && (
        <div className="mt-4 space-y-4 border-t border-border/70 pt-4">
          <p className="leading-relaxed text-foreground">{result.summary}</p>
          <div>
            <h3 className="mb-2.5 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {t.security_review()}
            </h3>
            <ul className="space-y-2">
              {result.risks.map((r, i) => (
                <li key={i} className="rounded-lg border border-border/80 bg-surface/70 p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase",
                        SEV[r.severity],
                      )}
                    >
                      {
                        {
                          high: t.severity_high(),
                          medium: t.severity_medium(),
                          low: t.severity_low(),
                          info: t.severity_info(),
                        }[r.severity]
                      }
                    </span>
                    <span className="font-medium text-foreground">{r.title}</span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-muted-foreground">{r.detail}</p>
                  <p className="mt-1.5 text-foreground/90">
                    <span className="font-medium text-muted-foreground">{t.fix()} </span>
                    {r.recommendation}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2.5 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {t.settings_explained()}
            </h3>
            <dl className="divide-y divide-border/60 rounded-lg border border-border/70 bg-surface/50">
              {result.settings.map((s, i) => (
                <div key={i} className="px-3 py-2.5">
                  <dt className="font-mono text-[12px] font-medium text-primary">{s.payload}</dt>
                  <dd className="mt-0.5 text-foreground/90">{s.explanation}</dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="text-[11.5px] text-muted-foreground">{t.ai_caveat()}</p>
        </div>
      )}
    </div>
  );
}
