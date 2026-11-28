import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeftRight,
  Binary,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Download,
  FileCode2,
  FolderOpen,
  ListTree,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { lazy, Suspense, useMemo, useRef, useState } from "react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { SimpleMenu } from "@/components/ui/simple-menu";
import { useIsMobile } from "@/hooks/use-mobile";
import { localizeDiagnostic } from "@/lib/diagnostics";
import { useEditorSessionActions, useEditorState } from "@/lib/editor-session";
import { useLocale, useT } from "@/lib/i18n";
import { localizedPath } from "@/lib/locales";
import {
  appendChild,
  buildXmlPlist,
  coerce,
  duplicateAt,
  emptyOf,
  fromJsonPreservingTypes,
  getAt,
  type OutputFormat,
  type Path,
  type PlistFormat,
  type PType,
  type PValue,
  parsePlist,
  removeAt,
  serialize,
  setKeyAt,
  setValueAt,
  toJson,
} from "@/lib/plist";
import {
  CONVERSION_SAMPLE,
  type ConversionMode,
  JSON_SAMPLE,
  JsonPlistInputError,
  OPENSTEP_SAMPLE,
  parseJsonForPlist,
} from "@/lib/plist/conversion";
import { getErrorLocation, type SourceLocation } from "@/lib/source-location";
import { cn } from "@/lib/utils";
import { PlistTree } from "./PlistTree";

const SourceEditor = lazy(() =>
  import("./SourceEditor").then((m) => ({ default: m.SourceEditor })),
);

interface BinaryFileInfo {
  size: number;
  previewBytes: number;
  rows: { offset: string; hex: string; ascii: string }[];
  signedBy: string[] | null;
}

function buildHexRows(bytes: Uint8Array, limit = 192) {
  const slice = bytes.slice(0, limit);
  const rows: { offset: string; hex: string; ascii: string }[] = [];
  for (let i = 0; i < slice.length; i += 16) {
    const chunk = slice.slice(i, i + 16);
    const hexParts = Array.from(chunk, (b) => b.toString(16).padStart(2, "0"));
    const left = hexParts.slice(0, 8).join(" ").padEnd(23, " ");
    const right = hexParts.slice(8).join(" ").padEnd(23, " ");
    const ascii = Array.from(chunk, (b) =>
      b >= 32 && b < 127 ? String.fromCharCode(b) : ".",
    ).join("");
    rows.push({
      offset: i.toString(16).padStart(6, "0"),
      hex: `${left}  ${right}`,
      ascii,
    });
  }
  return { previewBytes: slice.length, rows };
}

function formatByteSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isBinaryBuffer(bytes: Uint8Array): boolean {
  if (bytes.length >= 6) {
    const magic = new TextDecoder().decode(bytes.slice(0, 6));
    if (magic === "bplist") return true;
  }
  // Check for NUL bytes in the first 512 bytes (binary or CMS DER wrapper)
  const checkLen = Math.min(bytes.length, 512);
  let nonPrintable = 0;
  for (let i = 0; i < checkLen; i++) {
    const b = bytes[i] ?? 0;
    if (b === 0) return true;
    if (b < 9 || (b > 13 && b < 32)) nonPrintable++;
  }
  return checkLen > 0 && nonPrintable / checkLen > 0.15;
}

export function PlistConverter({ mode, className }: { mode: ConversionMode; className?: string }) {
  const t = useT();
  const locale = useLocale();
  const isMobile = useIsMobile();
  const { getSessionValue, setSessionValue } = useEditorSessionActions();

  const normalizedMode = mode === "binary-to-xml" ? "plist-to-xml" : mode;
  const defaultOutputTab: "xml" | "json" = normalizedMode === "plist-to-json" ? "json" : "xml";
  const primaryOutputFormat: OutputFormat =
    normalizedMode === "plist-to-json"
      ? "json"
      : normalizedMode === "xml-to-plist"
        ? "binary"
        : "xml";

  const [rawText, setRawText] = useEditorState("PlistConverter.rawText", "");
  const [binaryInfo, setBinaryInfo] = useEditorState<BinaryFileInfo | null>(
    "PlistConverter.binaryInfo",
    null,
  );
  const [doc, setDoc] = useEditorState<PValue | null>("PlistConverter.doc", null);
  const [detectedFormat, setDetectedFormat] = useEditorState<PlistFormat | "json" | null>(
    "PlistConverter.detectedFormat",
    null,
  );
  const [fileName, setFileName] = useEditorState("PlistConverter.fileName", "");
  const [error, setError] = useEditorState<string | null>("PlistConverter.error", null);
  const [outputView, setOutputView] = useState<"source" | "tree">("source");
  const [outputTab, setOutputTab] = useState<"xml" | "json">(defaultOutputTab);
  const [outputDraft, setOutputDraft] = useState<string | null>(null);
  const [outputError, setOutputError] = useState<string | null>(null);
  const [outputLocation, setOutputLocation] = useState<SourceLocation | null>(null);
  const [dragging, setDragging] = useState(false);
  const [copied, setCopied] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const inputError = (e: unknown) =>
    e instanceof JsonPlistInputError
      ? e.reason === "null"
        ? t.json_null_error()
        : t.json_number_error()
      : e instanceof Error
        ? localizeDiagnostic(e.message, locale)
        : t.invalid_source();

  const parseInputText = (text: string) => {
    setRawText(text);
    setBinaryInfo(null);
    setOutputDraft(null);
    setOutputError(null);
    setOutputLocation(null);
    if (!text.trim()) {
      setDoc(null);
      setDetectedFormat(null);
      setError(null);
      return;
    }
    try {
      if (normalizedMode === "json-to-plist") {
        setDoc(parseJsonForPlist(text));
        setDetectedFormat("json");
      } else {
        const parsed = parsePlist(text);
        setDoc(parsed.value);
        setDetectedFormat(parsed.format);
      }
      setError(null);
    } catch (e) {
      setDoc(null);
      setDetectedFormat(null);
      setError(inputError(e));
    }
  };

  const loadFile = async (file: File) => {
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      setOutputDraft(null);
      setOutputError(null);
      setOutputLocation(null);

      if (normalizedMode === "json-to-plist") {
        const text = new TextDecoder().decode(bytes);
        setFileName(file.name);
        parseInputText(text);
        return;
      }

      const parsed = parsePlist(bytes);
      setFileName(file.name);
      setDoc(parsed.value);
      setDetectedFormat(parsed.format);
      setError(null);

      if (parsed.format === "binary" || parsed.signedBy || isBinaryBuffer(bytes)) {
        const { previewBytes, rows } = buildHexRows(bytes);
        setRawText("");
        setBinaryInfo({
          size: bytes.length,
          previewBytes,
          rows,
          signedBy: parsed.signedBy ?? null,
        });
      } else {
        setBinaryInfo(null);
        setRawText(new TextDecoder().decode(bytes));
      }
    } catch (e) {
      setDoc(null);
      setDetectedFormat(null);
      setBinaryInfo(null);
      setError(
        e instanceof Error
          ? t.file_error({ name: file.name, detail: inputError(e) })
          : t.file_error({ name: file.name, detail: "" }),
      );
    }
  };

  const loadTextSample = () => {
    setOutputDraft(null);
    setOutputError(null);
    setOutputLocation(null);
    if (normalizedMode === "json-to-plist") {
      setFileName("example.json");
      parseInputText(JSON_SAMPLE);
    } else if (normalizedMode === "plist-to-xml") {
      setFileName("Example.strings.plist");
      parseInputText(OPENSTEP_SAMPLE);
    } else {
      setFileName("Example.plist");
      parseInputText(buildXmlPlist(CONVERSION_SAMPLE));
    }
  };

  const loadBinarySample = () => {
    const bytes = serialize(CONVERSION_SAMPLE, "binary");
    const parsed = parsePlist(bytes);
    const { previewBytes, rows } = buildHexRows(bytes);
    setOutputDraft(null);
    setOutputError(null);
    setOutputLocation(null);
    setFileName("example-binary.plist");
    setRawText("");
    setDoc(parsed.value);
    setDetectedFormat("binary");
    setError(null);
    setBinaryInfo({
      size: bytes.length,
      previewBytes,
      rows,
      signedBy: null,
    });
  };

  const clearAll = () => {
    setRawText("");
    setBinaryInfo(null);
    setDoc(null);
    setDetectedFormat(null);
    setFileName("");
    setError(null);
    setOutputDraft(null);
    setOutputError(null);
    setOutputLocation(null);
  };

  const outputText = useMemo(() => {
    if (outputDraft !== null) return outputDraft;
    if (!doc) return "";
    return outputTab === "json" ? toJson(doc) : buildXmlPlist(doc);
  }, [outputDraft, doc, outputTab]);

  const onOutputSourceEdit = (text: string) => {
    setOutputDraft(text);
    setOutputError(null);
    setOutputLocation(null);
    try {
      const nextDoc =
        outputTab === "json" ? fromJsonPreservingTypes(text, doc) : parsePlist(text).value;
      setDoc(nextDoc);
    } catch (e) {
      setOutputError(inputError(e));
      setOutputLocation(getErrorLocation(e, text));
    }
  };

  const mutateDoc = (next: PValue) => {
    setDoc(next);
    setOutputDraft(null);
    setOutputError(null);
    setOutputLocation(null);
  };

  const treeActions = {
    onPendingChange: () => {},
    onKeyChange: (path: Path, key: string) => doc && mutateDoc(setKeyAt(doc, path, key)),
    onValueChange: (path: Path, value: PValue) => doc && mutateDoc(setValueAt(doc, path, value)),
    onTypeChange: (path: Path, type: PType) => {
      if (!doc) return;
      const current = getAt(doc, path);
      if (!current) return;
      mutateDoc(setValueAt(doc, path, coerce(current, type)));
    },
    onAddChild: (path: Path) =>
      doc && mutateDoc(appendChild(doc, path, "New item", emptyOf("string"))),
    onDuplicate: (path: Path) => doc && mutateDoc(duplicateAt(doc, path)),
    onRemove: (path: Path) => doc && mutateDoc(removeAt(doc, path)),
  };

  const copyOutput = () => {
    if (!outputText) return;
    void navigator.clipboard.writeText(outputText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const download = (out: OutputFormat) => {
    if (!doc || outputError) return;
    const bytes = serialize(doc, out);
    const ext = out === "json" ? ".json" : ".plist";
    const base = (fileName || "converted").replace(
      /\.(plist|json|xml|mobileconfig|strings|stringsdict|entitlements|mobileprovision|provisionprofile)$/i,
      "",
    );
    const blob = new Blob([bytes as BlobPart], {
      type: out === "json" ? "application/json" : "application/x-plist",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${base}${out === "binary" ? "-binary" : ""}${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    setMenuOpen(false);
  };

  const FORMAT_LABEL: Record<PlistFormat | "json", string> = {
    xml: "XML plist",
    binary: t.format_binary(),
    openstep: "OpenStep / ASCII",
    json: "JSON",
  };

  const swapTarget =
    normalizedMode === "plist-to-xml"
      ? { to: "/xml-to-plist", label: "XML → Plist" }
      : normalizedMode === "xml-to-plist"
        ? { to: "/plist-to-xml", label: "Plist → XML" }
        : normalizedMode === "plist-to-json"
          ? { to: "/json-to-plist", label: "JSON → Plist" }
          : { to: "/plist-to-json", label: "Plist → JSON" };

  const carryOutputToSwapTarget = () => {
    if (!doc || outputError) return;
    const targetPath = swapTarget.to;
    const existingRaw = getSessionValue<string>(targetPath, "PlistConverter.rawText") ?? "";
    const existingBin = getSessionValue<BinaryFileInfo | null>(
      targetPath,
      "PlistConverter.binaryInfo",
    );
    // Respect any draft the user already has on the target converter page.
    if (existingRaw.trim() || existingBin) return;

    const baseName = (fileName || "converted").replace(
      /\.(plist|json|xml|mobileconfig|strings|stringsdict|entitlements|mobileprovision|provisionprofile)$/i,
      "",
    );

    if (targetPath === "/plist-to-xml") {
      try {
        const bytes = serialize(doc, "binary");
        const parsed = parsePlist(bytes);
        const { previewBytes, rows } = buildHexRows(bytes);
        setSessionValue(targetPath, "PlistConverter.rawText", "");
        setSessionValue(targetPath, "PlistConverter.binaryInfo", {
          size: bytes.length,
          previewBytes,
          rows,
          signedBy: null,
        });
        setSessionValue(targetPath, "PlistConverter.doc", parsed.value);
        setSessionValue(targetPath, "PlistConverter.detectedFormat", "binary");
        setSessionValue(targetPath, "PlistConverter.fileName", `${baseName}-binary.plist`);
        setSessionValue(targetPath, "PlistConverter.error", null);
      } catch {
        // Fallback to XML text if binary serialization throws.
        const xmlText = buildXmlPlist(doc);
        setSessionValue(targetPath, "PlistConverter.rawText", xmlText);
        setSessionValue(targetPath, "PlistConverter.binaryInfo", null);
        setSessionValue(targetPath, "PlistConverter.doc", doc);
        setSessionValue(targetPath, "PlistConverter.detectedFormat", "xml");
        setSessionValue(targetPath, "PlistConverter.fileName", `${baseName}.plist`);
        setSessionValue(targetPath, "PlistConverter.error", null);
      }
      return;
    }

    if (targetPath === "/json-to-plist") {
      const jsonText = toJson(doc);
      setSessionValue(targetPath, "PlistConverter.rawText", jsonText);
      setSessionValue(targetPath, "PlistConverter.binaryInfo", null);
      setSessionValue(targetPath, "PlistConverter.fileName", `${baseName}.json`);
      try {
        setSessionValue(targetPath, "PlistConverter.doc", parseJsonForPlist(jsonText));
        setSessionValue(targetPath, "PlistConverter.detectedFormat", "json");
        setSessionValue(targetPath, "PlistConverter.error", null);
      } catch (e) {
        setSessionValue(targetPath, "PlistConverter.doc", null);
        setSessionValue(targetPath, "PlistConverter.detectedFormat", null);
        setSessionValue(targetPath, "PlistConverter.error", inputError(e));
      }
      return;
    }

    // /xml-to-plist and /plist-to-json both accept XML plist text directly.
    const xmlText = buildXmlPlist(doc);
    setSessionValue(targetPath, "PlistConverter.rawText", xmlText);
    setSessionValue(targetPath, "PlistConverter.binaryInfo", null);
    setSessionValue(targetPath, "PlistConverter.doc", doc);
    setSessionValue(targetPath, "PlistConverter.detectedFormat", "xml");
    setSessionValue(targetPath, "PlistConverter.fileName", `${baseName}.plist`);
    setSessionValue(targetPath, "PlistConverter.error", null);
  };

  const inputTitle =
    normalizedMode === "json-to-plist"
      ? `${t.input_label()} · JSON`
      : normalizedMode === "xml-to-plist"
        ? `${t.input_label()} · XML plist`
        : `${t.input_label()} · Plist (bplist00 / OpenStep / XML)`;

  const inputPlaceholder =
    normalizedMode === "json-to-plist"
      ? JSON_SAMPLE
      : normalizedMode === "plist-to-xml"
        ? OPENSTEP_SAMPLE
        : '<?xml version="1.0" encoding="UTF-8"?>\n<plist version="1.0">\n<dict>\n\t<key>Name</key>\n\t<string>Example</string>\n</dict>\n</plist>';

  const conversionNote =
    normalizedMode === "plist-to-json"
      ? t.json_conversion_note()
      : normalizedMode === "json-to-plist"
        ? t.plist_conversion_note()
        : normalizedMode === "xml-to-plist"
          ? t.xml_conversion_note()
          : t.plist_xml_conversion_note();

  const primaryDownloadLabel =
    primaryOutputFormat === "json"
      ? t.download_json()
      : primaryOutputFormat === "binary"
        ? t.download_binary()
        : t.download_xml();

  const supportsBinaryInput =
    normalizedMode === "plist-to-xml" || normalizedMode === "plist-to-json";
  const hasInput = !!rawText.trim() || !!binaryInfo;

  const inputPane = (
    // biome-ignore lint/a11y/noStaticElementInteractions: Drag-and-drop supplements the keyboard-accessible Open file button.
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const f = e.dataTransfer.files?.[0];
        if (f) void loadFile(f);
      }}
      className={cn(
        "relative flex h-full min-h-[28rem] flex-col bg-background/40 transition-colors",
        dragging && "bg-primary/8 ring-2 ring-inset ring-primary/50",
      )}
    >
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/80 bg-surface-raised/85 px-3 py-1.5">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          {inputTitle}
        </span>
        {hasInput && (
          <button
            type="button"
            onClick={clearAll}
            aria-label={t.clear()}
            className="inline-flex h-6 items-center gap-1 rounded px-2 font-mono text-[11px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <Trash2 className="size-3" aria-hidden="true" />
            {t.clear()}
          </button>
        )}
      </div>

      {binaryInfo ? (
        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/80 bg-surface p-3">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                <Binary className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-mono text-[13px] font-medium text-foreground">
                  {fileName || "binary.plist"}
                </p>
                <p className="font-mono text-[11.5px] text-muted-foreground">
                  {t.binary_file_loaded()} · {formatByteSize(binaryInfo.size)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="editor-action text-[12px]"
              >
                <Upload className="size-3.5" aria-hidden="true" />
                {t.open_file()}
              </button>
              <button
                type="button"
                onClick={() => {
                  setBinaryInfo(null);
                  setRawText("");
                  setDoc(null);
                  setDetectedFormat(null);
                  setFileName("");
                }}
                className="editor-action text-[12px]"
              >
                {t.switch_to_text()}
              </button>
            </div>
          </div>

          {binaryInfo.signedBy && (
            <div className="flex items-start gap-2 rounded-lg border border-primary/25 bg-primary/8 px-3 py-2 text-[12.5px] text-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>
                {t.signed_profile({
                  certificates: binaryInfo.signedBy.join(", ") || t.none(),
                })}
              </span>
            </div>
          )}

          <div className="flex flex-1 flex-col overflow-hidden rounded-lg border border-border/80 bg-background">
            <div className="border-b border-border/70 bg-surface px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-wider text-muted-foreground">
              {t.hex_preview({ count: binaryInfo.previewBytes })}
            </div>
            <div className="flex-1 overflow-auto p-3 font-mono text-[11.5px] leading-6">
              {binaryInfo.rows.map((row) => (
                <div key={row.offset} className="flex gap-3 whitespace-pre">
                  <span className="select-none text-muted-foreground/65">{row.offset}</span>
                  <span className="text-type-number">{row.hex}</span>
                  <span className="text-type-string">{row.ascii}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="relative flex flex-1 flex-col">
          <textarea
            aria-label={inputTitle}
            value={rawText}
            onChange={(e) => parseInputText(e.target.value)}
            spellCheck={false}
            placeholder={inputPlaceholder}
            className="min-h-[24rem] w-full flex-1 resize-none bg-transparent p-3.5 font-mono text-[12.5px] leading-7 text-foreground placeholder:text-muted-foreground/45 outline-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 bg-surface px-3 py-1.5 font-mono text-[11px] text-muted-foreground">
            <span>{t.drop_or_paste_hint()}</span>
            {rawText && <span>{rawText.split("\n").length} lines</span>}
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 border-t border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-[12.5px] text-foreground"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
          <span className="break-words font-mono text-[12px]">{error}</span>
        </div>
      )}
    </div>
  );

  const outputPane = (
    <div className="flex h-full min-h-[28rem] min-w-0 flex-col bg-background/20">
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/80 bg-surface-raised/85 px-3 py-1.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {t.output_label()}
          </span>
          <div className="inline-flex rounded-md border border-border/80 bg-background/70 p-0.5">
            <button
              type="button"
              aria-pressed={outputView === "source"}
              onClick={() => setOutputView("source")}
              className={cn(
                "inline-flex h-6 items-center gap-1 rounded-sm px-2 font-mono text-[11px] font-medium transition-colors",
                outputView === "source"
                  ? "bg-accent text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Code2 className="size-3" aria-hidden="true" />
              {outputTab.toUpperCase()}
            </button>
            <button
              type="button"
              aria-pressed={outputView === "tree"}
              disabled={!doc}
              onClick={() => setOutputView("tree")}
              className={cn(
                "inline-flex h-6 items-center gap-1 rounded-sm px-2 font-mono text-[11px] font-medium transition-colors disabled:opacity-40",
                outputView === "tree"
                  ? "bg-accent text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <ListTree className="size-3" aria-hidden="true" />
              {t.tree_view()}
            </button>
          </div>
          {outputView === "source" && doc && (
            <div className="hidden sm:inline-flex rounded-md border border-border/70 bg-background/50 p-0.5">
              {(["xml", "json"] as const).map((tabOption) => (
                <button
                  key={tabOption}
                  type="button"
                  aria-pressed={outputTab === tabOption}
                  disabled={!!outputError && outputTab !== tabOption}
                  onClick={() => {
                    if (outputTab === tabOption) return;
                    setOutputTab(tabOption);
                    setOutputDraft(null);
                    setOutputError(null);
                    setOutputLocation(null);
                  }}
                  className={cn(
                    "h-5 rounded-sm px-1.5 font-mono text-[10.5px] uppercase transition-colors disabled:opacity-40",
                    outputTab === tabOption
                      ? "bg-surface-raised font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {tabOption}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          disabled={!outputText}
          onClick={copyOutput}
          className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border/80 bg-background/70 px-2.5 font-mono text-[11.5px] font-medium text-foreground/90 transition-colors hover:border-border hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-type-string" aria-hidden="true" />
              <span className="text-type-string">{t.copied()}</span>
            </>
          ) : (
            <>
              <Copy className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span>{t.copy()}</span>
            </>
          )}
        </button>
      </div>

      {!doc ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
          <span className="flex size-12 items-center justify-center rounded-xl border border-border/80 bg-surface text-muted-foreground">
            <FileCode2 className="size-5" aria-hidden="true" />
          </span>
          <p className="max-w-xs text-[13.5px] text-muted-foreground">{t.output_placeholder()}</p>
        </div>
      ) : outputView === "tree" ? (
        <div className="max-h-[33.5rem] flex-1 overflow-auto">
          <PlistTree root={doc} matches={new Set()} hasQuery={false} actions={treeActions} />
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col">
          {outputError && (
            <div
              role="alert"
              className="flex items-start gap-2 border-b border-destructive/30 bg-destructive/10 px-3 py-2 text-[12px] text-foreground"
            >
              <AlertTriangle
                className="mt-0.5 size-3.5 shrink-0 text-destructive"
                aria-hidden="true"
              />
              <span className="break-words font-mono">{outputError}</span>
            </div>
          )}
          <Suspense
            fallback={
              <div className="min-h-[26rem] p-4 font-mono text-xs text-muted-foreground">
                {t.loading_editor()}
              </div>
            }
          >
            <SourceEditor
              value={outputText}
              language={outputTab}
              onChange={onOutputSourceEdit}
              error={outputError}
              errorLocation={outputLocation}
              focused={false}
            />
          </Suspense>
        </div>
      )}
    </div>
  );

  return (
    <section
      aria-label={t.editor()}
      className={cn("workbench-shell overflow-hidden rounded-xl", className)}
    >
      {/* top toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-border/80 bg-surface-raised/90 px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={doc ? "editor-action" : "editor-action-primary"}
          >
            <FolderOpen className="size-3.5" aria-hidden="true" />
            {t.open_file()}
          </button>
          <button type="button" onClick={loadTextSample} className="editor-action">
            <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
            {normalizedMode === "plist-to-xml" ? t.load_openstep_sample() : t.load_sample()}
          </button>
          {supportsBinaryInput && (
            <button type="button" onClick={loadBinarySample} className="editor-action">
              <Binary className="size-3.5 text-muted-foreground" aria-hidden="true" />
              {t.load_binary_sample()}
            </button>
          )}
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          <Link
            to={localizedPath(swapTarget.to, locale)}
            onClick={carryOutputToSwapTarget}
            title={t.swap_direction()}
            className="editor-action hidden md:inline-flex"
          >
            <ArrowLeftRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span>{swapTarget.label}</span>
          </Link>
          <button
            type="button"
            disabled={!doc || !!outputError}
            onClick={() => download(primaryOutputFormat)}
            className="editor-action-primary"
          >
            <Download className="size-3.5" aria-hidden="true" />
            {primaryDownloadLabel}
          </button>
          <SimpleMenu
            open={menuOpen}
            onOpenChange={setMenuOpen}
            contentClassName="w-56"
            trigger={
              <button
                type="button"
                disabled={!doc || !!outputError}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
                className="editor-action"
              >
                {t.other_formats()}
                <ChevronDown className="size-3 opacity-75" aria-hidden="true" />
              </button>
            }
          >
            {doc &&
              (
                [
                  ["xml", "XML plist (.plist)"],
                  ["binary", t.download_binary()],
                  ["json", "JSON (.json)"],
                ] as [OutputFormat, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="menuitem"
                  onClick={() => download(value)}
                  className="flex min-h-9 w-full cursor-pointer items-center rounded-sm px-2.5 text-left text-[13px] transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  {label}
                </button>
              ))}
          </SimpleMenu>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={
          normalizedMode === "json-to-plist"
            ? ".json,application/json"
            : ".plist,.strings,.stringsdict,.entitlements,.mobileconfig,.mobileprovision,.provisionprofile,.xml,.json,application/x-plist"
        }
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void loadFile(f);
          e.target.value = "";
        }}
      />

      {/* status bar */}
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-b border-border/80 bg-surface px-3.5 py-1.5 font-mono text-[11px] text-muted-foreground">
        <span className="inline-flex min-w-0 items-center gap-2 text-foreground">
          <span
            aria-hidden="true"
            className={cn(
              "size-2 shrink-0 rounded-full",
              error ? "bg-destructive" : doc ? "bg-type-string" : "bg-muted-foreground/45",
            )}
          />
          <span className="truncate font-medium">
            {fileName || (doc ? t.input_label() : t.ready_to_open())}
          </span>
        </span>
        {detectedFormat && (
          <span className="rounded bg-surface-raised px-1.5 py-0.5 text-[10.5px] text-foreground/80">
            {FORMAT_LABEL[detectedFormat]}
          </span>
        )}
        {doc && (doc.type === "dict" || doc.type === "array") && (
          <span className="text-muted-foreground/85">
            {doc.type === "dict"
              ? t.keys_count({ count: doc.value.length })
              : t.items_count({ count: doc.value.length })}
          </span>
        )}
        <span className="ml-auto inline-flex items-center gap-1.5 text-type-string">
          <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{t.local_processing()}</span>
        </span>
      </div>

      <p className="border-b border-border/80 bg-surface/65 px-3.5 py-2 text-[12.5px] leading-relaxed text-muted-foreground">
        {conversionNote}
      </p>

      {isMobile ? (
        <div className="divide-y divide-border/80">
          {inputPane}
          {outputPane}
        </div>
      ) : (
        <ResizablePanelGroup orientation="horizontal" className="min-h-[30rem]">
          <ResizablePanel defaultSize="48%" minSize="28%">
            {inputPane}
          </ResizablePanel>
          <ResizableHandle
            withHandle
            className="bg-border/80 transition-colors hover:bg-primary/50"
          />
          <ResizablePanel defaultSize="52%" minSize="30%">
            {outputPane}
          </ResizablePanel>
        </ResizablePanelGroup>
      )}
    </section>
  );
}
