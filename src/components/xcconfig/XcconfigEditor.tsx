import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FilePlus2,
  FolderOpen,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { localizeDiagnostic } from "@/lib/diagnostics";
import { useEditorState } from "@/lib/editor-session";
import { useLocale, useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

import {
  buildXcconfig,
  editSetting,
  NEW_XCCONFIG,
  parseXcconfig,
  SAMPLE_XCCONFIG,
  validateXcconfig,
  type XcLine,
} from "@/lib/xcconfig";

type Setting = XcLine & { kind: "setting" };

export function XcconfigEditor() {
  const t = useT();
  const locale = useLocale();
  const [lines, setLines] = useEditorState<XcLine[] | null>("XcconfigEditor.lines", null);
  const [fileName, setFileName] = useEditorState("XcconfigEditor.fileName", "Config.xcconfig");
  const [draft, setDraft] = useEditorState<string | null>("XcconfigEditor.draft", null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const text = useMemo(() => (lines ? buildXcconfig(lines) : ""), [lines]);
  const issues = useMemo(() => (lines ? validateXcconfig(lines) : []), [lines]);
  const errors = issues.filter((i) => i.level === "error").length;
  const settingCount = lines?.filter((l) => l.kind === "setting").length ?? 0;
  const includes = lines?.filter((l) => l.kind === "include").length ?? 0;

  const open = (content: string, name: string) => {
    setLines(parseXcconfig(content));
    setFileName(name);
    setDraft(null);
  };
  const load = async (f: File) => open(await f.text(), f.name);

  const update = (i: number, patch: Partial<Pick<Setting, "key" | "conditions" | "value">>) => {
    setDraft(null);
    setLines(
      (ls) =>
        ls?.map((l, n) => (n === i && l.kind === "setting" ? editSetting(l, patch) : l)) ?? null,
    );
  };
  const remove = (i: number) => {
    setDraft(null);
    setLines((ls) => ls?.filter((_, n) => n !== i) ?? null);
  };
  const add = () => {
    setDraft(null);
    setLines((ls) => {
      const base = ls ?? [];
      const keys = new Set(base.flatMap((l) => (l.kind === "setting" ? [l.key] : [])));
      let k = "NEW_SETTING";
      for (let n = 2; keys.has(k); n++) k = `NEW_SETTING_${n}`;
      return [
        ...base,
        editSetting(
          { kind: "setting", raw: "", key: k, conditions: "", value: "", comment: "" },
          {},
        ),
      ];
    });
  };

  const download = () => {
    const blob = new Blob([text], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = /\.xcconfig$/i.test(fileName)
      ? fileName
      : `${fileName.replace(/\.[^.]*$/, "")}.xcconfig`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Drag and drop supplements the keyboard-accessible Open file button.
    <div
      className="workbench-shell overflow-hidden rounded-xl"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const f = e.dataTransfer.files[0];
        if (f) void load(f);
      }}
    >
      <div className="flex flex-wrap items-center gap-1.5 border-b border-border/80 bg-surface-raised/90 px-3 py-2">
        <button
          type="button"
          className={lines ? "editor-action" : "editor-action-primary"}
          onClick={() => inputRef.current?.click()}
        >
          <FolderOpen className="size-3.5" aria-hidden="true" /> {t.open_file()}
        </button>
        <button
          type="button"
          className="editor-action"
          onClick={() => open(NEW_XCCONFIG, "Untitled.xcconfig")}
        >
          <FilePlus2 className="size-3.5 text-muted-foreground" aria-hidden="true" /> {t.new_file()}
        </button>
        <button
          type="button"
          className="editor-action"
          onClick={() => open(SAMPLE_XCCONFIG, "Shared.xcconfig")}
        >
          <Sparkles className="size-3.5 text-primary" aria-hidden="true" /> {t.load_sample()}
        </button>
        <div className="ml-auto">
          <button
            type="button"
            className={lines ? "editor-action-primary" : "editor-action"}
            disabled={!lines}
            onClick={download}
          >
            <Download className="size-3.5" aria-hidden="true" /> {t.xcconfig_download()}
          </button>
        </div>
      </div>

      {/* status bar */}
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-b border-border/80 bg-surface px-3.5 py-1.5 font-mono text-[11px] text-muted-foreground">
        <span className="inline-flex min-w-0 items-center gap-2 text-foreground">
          <span
            aria-hidden="true"
            className={cn(
              "size-2 shrink-0 rounded-full",
              lines ? "bg-type-string" : "bg-muted-foreground/45",
            )}
          />
          <span className="truncate font-medium">{lines ? fileName : t.ready_to_open()}</span>
        </span>
        <span className="rounded bg-surface-raised px-1.5 py-0.5 text-[10.5px] text-foreground/80">
          .xcconfig
        </span>
        <span className="ml-auto inline-flex items-center gap-1.5 text-type-string">
          <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{t.local_processing()}</span>
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".xcconfig,text/plain"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void load(f);
          e.target.value = "";
        }}
      />

      {!lines ? (
        <div className="p-4 sm:p-5">
          <div
            className={cn(
              "group flex min-h-[18rem] w-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background/50 px-6 py-10 text-center transition-all",
              dragging
                ? "border-primary bg-primary/10 ring-2 ring-primary/25"
                : "hover:border-primary/50 hover:bg-surface/60",
            )}
          >
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex flex-col items-center focus-visible:outline-none"
            >
              <span className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary shadow-sm transition-transform group-hover:scale-105">
                <Upload className="size-6" aria-hidden="true" />
              </span>
              <span className="text-[17px] font-semibold tracking-tight text-foreground">
                {t.drop_xcconfig()}
              </span>
              <span className="mt-1.5 max-w-md text-[13.5px] text-muted-foreground">
                {t.hint_xcconfig()}
              </span>
            </button>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="editor-action-primary min-h-9 px-4 text-[13px]"
              >
                <FolderOpen className="size-4" aria-hidden="true" />
                {t.browse_files()}
              </button>
            </div>
            <ul
              aria-label={t.supported_formats()}
              className="mt-6 flex flex-wrap items-center justify-center gap-1.5"
            >
              {[".xcconfig", "#include", "[sdk=…]", "[config=…]"].map((chip) => (
                <li
                  key={chip}
                  className="rounded-md border border-border/70 bg-surface px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                >
                  {chip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <>
          <div className="border-b border-border/80 bg-surface/70 px-3.5 py-2.5 text-[13px]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="rounded bg-surface-raised px-2 py-0.5 font-mono text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
                {t.build_settings()}
              </span>
              {errors === 0 ? (
                <span className="inline-flex items-center gap-1 text-type-string">
                  <CheckCircle2 className="size-3.5" aria-hidden="true" /> {t.valid_syntax()}
                  {issues.length > 0 && ` · ${t.warnings_count({ count: issues.length })}`}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-destructive">
                  <XCircle className="size-3.5" aria-hidden="true" />{" "}
                  {t.errors_count({ count: errors })}
                  {issues.length > errors &&
                    `, ${t.warnings_count({ count: issues.length - errors })}`}
                </span>
              )}
              <span className="text-muted-foreground">
                {t.settings_count({ count: settingCount, includes })}
              </span>
            </div>
            {issues.length > 0 && (
              <ul className="mt-2.5 max-h-40 space-y-1 overflow-auto rounded-md border border-border/70 bg-background/60 p-2">
                {issues.map((i, n) => (
                  <li key={n} className="flex items-start gap-2 font-mono text-[12px]">
                    {i.level === "error" ? (
                      <XCircle className="mt-0.5 size-3.5 shrink-0 text-destructive" />
                    ) : (
                      <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    )}
                    <span>
                      <span className="text-muted-foreground">{i.where}:</span>{" "}
                      {localizeDiagnostic(i.message, locale)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid lg:grid-cols-2 lg:divide-x lg:divide-border/80">
            <div className="max-h-[32rem] overflow-auto">
              <table className="w-full font-mono text-[12.5px]">
                <thead className="sticky top-0 z-10 border-b border-border bg-surface-raised/95 text-left text-[10.5px] uppercase tracking-wider text-muted-foreground backdrop-blur-sm">
                  <tr>
                    <th className="px-2.5 py-2 font-medium">{t.setting()}</th>
                    <th className="px-2.5 py-2 font-medium">{t.condition()}</th>
                    <th className="px-2.5 py-2 font-medium">{t.value()}</th>
                    <th className="w-9" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {lines.map((l, i) =>
                    l.kind === "setting" ? (
                      <tr key={i} className="group transition-colors hover:bg-accent/45">
                        <td className="px-1.5 py-1">
                          <input
                            aria-label={t.setting_name()}
                            value={l.key}
                            onChange={(e) => update(i, { key: e.target.value })}
                            className="w-full rounded border border-transparent bg-transparent px-1.5 py-0.5 font-medium text-type-key outline-none hover:border-border/80 focus:border-ring focus:bg-background"
                          />
                        </td>
                        <td className="px-1.5 py-1">
                          <input
                            aria-label={t.condition()}
                            value={l.conditions}
                            placeholder="—"
                            onChange={(e) => update(i, { conditions: e.target.value })}
                            className="w-full rounded border border-transparent bg-transparent px-1.5 py-0.5 text-type-binary outline-none hover:border-border/80 focus:border-ring focus:bg-background"
                          />
                        </td>
                        <td className="px-1.5 py-1">
                          <input
                            aria-label={t.value_of({ name: l.key })}
                            value={l.value}
                            onChange={(e) => update(i, { value: e.target.value })}
                            className="w-full rounded border border-transparent bg-transparent px-1.5 py-0.5 text-type-string outline-none hover:border-border/80 focus:border-ring focus:bg-background"
                          />
                        </td>
                        <td className="px-1.5 py-1 text-right">
                          <button
                            type="button"
                            aria-label={t.delete_named({ name: l.key })}
                            onClick={() => remove(i)}
                            className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground opacity-40 transition-all hover:bg-destructive/12 hover:text-destructive group-hover:opacity-100"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </td>
                      </tr>
                    ) : l.kind === "include" ? (
                      <tr key={i} className="bg-surface/40 text-muted-foreground">
                        <td colSpan={4} className="px-3 py-1.5 text-[12px]">
                          <span className="text-type-bool">#include{l.optional ? "?" : ""}</span>{" "}
                          <span className="text-type-string">"{l.path}"</span>
                        </td>
                      </tr>
                    ) : l.kind === "invalid" ? (
                      <tr key={i} className="bg-destructive/8 text-destructive">
                        <td colSpan={4} className="px-3 py-1.5 text-[12px]">
                          {l.raw}
                        </td>
                      </tr>
                    ) : null,
                  )}
                </tbody>
              </table>
              <div className="border-t border-border/60 p-2.5">
                <button type="button" onClick={add} className="editor-action text-[12px]">
                  <Plus className="size-3.5 text-primary" aria-hidden="true" /> {t.add_setting()}
                </button>
              </div>
            </div>
            <div className="flex min-h-[20rem] flex-col border-t border-border/80 lg:border-t-0">
              <div className="border-b border-border/80 bg-surface-raised/90 px-3 py-2 font-mono text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
                {t.source()}
              </div>
              <textarea
                aria-label={t.xcconfig_source()}
                value={draft ?? text}
                spellCheck={false}
                onChange={(e) => {
                  setDraft(e.target.value);
                  setLines(parseXcconfig(e.target.value));
                }}
                className="h-[30rem] w-full flex-1 resize-none bg-background px-3.5 py-2.5 font-mono text-[12.5px] leading-relaxed text-foreground outline-none"
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
