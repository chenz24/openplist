import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Code2,
  Columns2,
  Copy,
  Download,
  FilePlus2,
  FolderOpen,
  ListTree,
  Maximize2,
  Minimize2,
  Redo2,
  Search,
  ShieldCheck,
  Sparkles,
  Undo2,
  Upload,
  X,
  XCircle,
} from "lucide-react";
import { lazy, Suspense, useMemo, useRef, useState } from "react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { SimpleMenu } from "@/components/ui/simple-menu";
import { useIsMobile } from "@/hooks/use-mobile";
import { localizeDiagnostic } from "@/lib/diagnostics";
import {
  createHistory,
  type EditorHistory,
  recordEdit,
  redoEdit,
  undoEdit,
} from "@/lib/editor-history";
import { useEditorState } from "@/lib/editor-session";
import { useLocale, useT } from "@/lib/i18n";
import {
  type AppleKind,
  appendChild,
  buildXmlPlist,
  coerce,
  duplicateAt,
  emptyOf,
  fromJsonPreservingTypes,
  getAt,
  isConfigurationProfile,
  isEntitlements,
  isOpenCoreConfig,
  isProvisioningProfile,
  isStringsdict,
  newProfile,
  type OutputFormat,
  type Path,
  type PlistFormat,
  type PType,
  type PValue,
  parsePlist,
  removeAt,
  sampleEntitlements,
  sampleOpenCore,
  sampleProvision,
  sampleStrings,
  sampleStringsdict,
  searchPaths,
  serialize,
  setKeyAt,
  setValueAt,
  summarizePayloads,
  summarizeProvision,
  toJson,
  validateEntitlements,
  validateOpenCore,
  validateProfile,
  validateProvision,
  validateStrings,
  validateStringsdict,
} from "@/lib/plist";
import {
  CONVERSION_SAMPLE,
  type ConversionMode,
  JSON_SAMPLE,
  JsonPlistInputError,
  parseJsonForPlist,
} from "@/lib/plist/conversion";
import { getErrorLocation, type SourceLocation } from "@/lib/source-location";
import { cn } from "@/lib/utils";
import { PlistTree } from "./PlistTree";
import { useUnsavedChanges } from "./UnsavedChanges";

const SourceEditor = lazy(() =>
  import("./SourceEditor").then((m) => ({ default: m.SourceEditor })),
);

export interface PlistSnapshot {
  doc: PValue | null;
  draft: string | null;
  tab: EditorTab;
  sourceError: string | null;
  sourceLocation: SourceLocation | null;
}
export const emptyPlistSnapshot: PlistSnapshot = {
  doc: null,
  draft: null,
  tab: "xml",
  sourceError: null,
  sourceLocation: null,
};

const ProfileAnalyzer = lazy(() =>
  import("./ProfileAnalyzer").then((m) => ({ default: m.ProfileAnalyzer })),
);

const SAMPLE: PValue = {
  type: "dict",
  value: [
    { key: "CFBundleName", value: { type: "string", value: "My App" } },
    { key: "CFBundleShortVersionString", value: { type: "string", value: "1.0" } },
    { key: "CFBundleVersion", value: { type: "integer", value: 1 } },
    { key: "LSMinimumSystemVersion", value: { type: "real", value: 13.0 } },
    { key: "UIRequiresFullScreen", value: { type: "boolean", value: false } },
    {
      key: "UISupportedInterfaceOrientations",
      value: {
        type: "array",
        value: [
          { type: "string", value: "UIInterfaceOrientationPortrait" },
          { type: "string", value: "UIInterfaceOrientationLandscapeLeft" },
        ],
      },
    },
    {
      key: "NSAppTransportSecurity",
      value: {
        type: "dict",
        value: [{ key: "NSAllowsArbitraryLoads", value: { type: "boolean", value: false } }],
      },
    },
  ],
};

export type EditorTab = "xml" | "json";

function formatChips(
  conversion?: ConversionMode,
  profile?: boolean,
  kind?: AppleKind,
  loc?: "strings" | "stringsdict",
): string[] {
  if (conversion === "json-to-plist") return [".json", "UTF-8 JSON"];
  if (conversion === "binary-to-xml") return ["bplist00", ".plist"];
  if (profile) return [".mobileconfig", "CMS signed", "XML plist"];
  if (kind === "entitlements") return [".entitlements", "XML plist"];
  if (kind === "provision") return [".mobileprovision", ".provisionprofile", "CMS"];
  if (kind === "opencore") return ["config.plist", "XML", "Base64 <data>"];
  if (loc === "strings") return [".strings", "OpenStep", "UTF-8 / UTF-16"];
  if (loc === "stringsdict") return [".stringsdict", "XML plist"];
  return ["XML (.plist)", "bplist00", "OpenStep", ".mobileconfig", ".entitlements"];
}

export function PlistEditor({
  initialTab = "xml",
  profile = false,
  kind,
  loc,
  conversion,
  className,
}: {
  /** Tailor the editor to entitlements or provisioning profiles. */
  kind?: AppleKind | undefined;
  /** Tailor the editor to .strings / .stringsdict localization files. */
  loc?: "strings" | "stringsdict" | undefined;
  conversion?: ConversionMode | undefined;
  initialTab?: EditorTab;
  /** Tailor New / sample / drop zone to configuration profiles. */
  profile?: boolean;
  className?: string;
}) {
  const t = useT();
  const locale = useLocale();
  const FORMAT_LABEL: Record<PlistFormat, string> = {
    xml: "XML plist",
    binary: t.format_binary(),
    openstep: "OpenStep / ASCII plist",
  };

  const [history, setHistory] = useEditorState<EditorHistory<PlistSnapshot>>(
    "PlistEditor.history",
    createHistory({ ...emptyPlistSnapshot, tab: initialTab }),
  );
  const { doc, draft, tab, sourceError, sourceLocation } = history.present;
  const [savedDocument, setSavedDocument] = useEditorState<string | null>(
    "PlistEditor.saved",
    null,
  );
  const [pendingFields, setPendingFields] = useState<Set<string>>(() => new Set());
  const [focused, setFocused] = useEditorState("PlistEditor.focused", false);
  const [format, setFormat] = useEditorState<PlistFormat | null>("PlistEditor.format", null);
  const [fileName, setFileName] = useEditorState<string>("PlistEditor.fileName", "untitled.plist");
  const [error, setError] = useEditorState<string | null>("PlistEditor.error", null);
  const [signedBy, setSignedBy] = useEditorState<string[] | null>("PlistEditor.signedBy", null);
  const [pasteText, setPasteText] = useEditorState("PlistEditor.paste", "");
  const documentKey = useMemo(() => (doc ? JSON.stringify(doc) : null), [doc]);
  const dirty =
    (!!doc && (documentKey !== savedDocument || !!sourceError || pendingFields.size > 0)) ||
    !!pasteText.trim();
  const { requestReplace, dialog } = useUnsavedChanges(dirty);
  const resetDocument = (value: PValue, saved = false) => {
    setHistory(createHistory({ ...emptyPlistSnapshot, doc: value, tab }));
    setSavedDocument(saved ? JSON.stringify(value) : null);
    setPendingFields(new Set());
    setPasteText("");
  };
  const undo = () => {
    setHistory(undoEdit);
    setPendingFields(new Set());
  };
  const redo = () => {
    setHistory(redoEdit);
    setPendingFields(new Set());
  };
  const [query, setQuery] = useEditorState("PlistEditor.query", "");
  const [dragging, setDragging] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sourceCopied, setSourceCopied] = useState(false);
  const [view, setView] = useState<"tree" | "source" | "split">("split");
  const isMobile = useIsMobile();
  const activeView = isMobile && view === "split" ? "tree" : view;
  const [aiOpen, setAiOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const loadRequest = useRef(0);
  const inputError = (e: unknown) =>
    e instanceof JsonPlistInputError
      ? e.reason === "null"
        ? t.json_null_error()
        : t.json_number_error()
      : e instanceof Error
        ? localizeDiagnostic(e.message, locale)
        : t.invalid_source();
  const convertPasted = () => {
    try {
      const parsed =
        conversion === "json-to-plist"
          ? { value: parseJsonForPlist(pasteText), format: null }
          : parsePlist(pasteText);
      resetDocument(parsed.value);
      setFormat(parsed.format);
      setFileName("converted.plist");
      setSignedBy(null);
      setQuery("");
      setError(null);
    } catch (e) {
      setError(inputError(e));
    }
  };
  const load = async (file: File) => {
    const request = ++loadRequest.current;
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const parsed =
        conversion === "json-to-plist"
          ? {
              value: parseJsonForPlist(new TextDecoder().decode(bytes)),
              format: null,
              signedBy: undefined,
            }
          : parsePlist(bytes);
      if (request !== loadRequest.current) return;
      requestReplace(() => {
        resetDocument(parsed.value, true);
        setError(null);
        setQuery("");
        setFormat(parsed.format);
        setSignedBy(parsed.signedBy ?? null);
        setFileName(file.name);
      });
    } catch (e) {
      if (request !== loadRequest.current) return;
      setError(
        e instanceof Error
          ? t.file_error({ name: file.name, detail: inputError(e) })
          : t.file_error({ name: file.name, detail: "" }),
      );
    }
  };

  const handleNewFile = () =>
    requestReplace(() => {
      resetDocument(
        profile
          ? newProfile()
          : kind === "entitlements"
            ? sampleEntitlements()
            : kind === "provision"
              ? sampleProvision()
              : kind === "opencore"
                ? sampleOpenCore()
                : loc === "strings"
                  ? sampleStrings()
                  : loc === "stringsdict"
                    ? sampleStringsdict()
                    : { type: "dict", value: [] },
      );
      setFormat("xml");
      setFileName(
        profile
          ? "untitled.mobileconfig"
          : kind === "entitlements"
            ? "untitled.entitlements"
            : kind === "provision"
              ? "untitled.mobileprovision.plist"
              : kind === "opencore"
                ? "config.plist"
                : loc === "strings"
                  ? "Localizable.strings"
                  : loc === "stringsdict"
                    ? "Localizable.stringsdict"
                    : "untitled.plist",
      );
      setError(null);
      setSignedBy(null);
      setQuery("");
    });

  const handleLoadSample = () =>
    requestReplace(() => {
      resetDocument(
        conversion === "json-to-plist"
          ? parseJsonForPlist(JSON_SAMPLE)
          : conversion
            ? parsePlist(
                serialize(CONVERSION_SAMPLE, conversion === "binary-to-xml" ? "binary" : "xml"),
              ).value
            : profile
              ? newProfile()
              : kind === "entitlements"
                ? sampleEntitlements()
                : kind === "provision"
                  ? sampleProvision()
                  : kind === "opencore"
                    ? sampleOpenCore()
                    : loc === "strings"
                      ? sampleStrings()
                      : loc === "stringsdict"
                        ? sampleStringsdict()
                        : SAMPLE,
      );
      setFormat(
        conversion === "binary-to-xml" ? "binary" : conversion === "json-to-plist" ? null : "xml",
      );
      setFileName(
        conversion
          ? "Example.plist"
          : profile
            ? "Example.mobileconfig"
            : kind === "entitlements"
              ? "Example.entitlements"
              : kind === "provision"
                ? "Example.mobileprovision"
                : kind === "opencore"
                  ? "config.plist"
                  : loc === "strings"
                    ? "Localizable.strings"
                    : loc === "stringsdict"
                      ? "Localizable.stringsdict"
                      : "Info.plist",
      );
      setError(null);
      setSignedBy(null);
      setQuery("");
    });

  const mutate = (next: PValue) => {
    setHistory((previous) =>
      recordEdit(previous, {
        ...previous.present,
        doc: next,
        draft: null,
        sourceError: null,
        sourceLocation: null,
      }),
    );
  };

  const isProfile = useMemo(
    () => isConfigurationProfile(doc) || (profile && !!doc && /\.mobileconfig$/i.test(fileName)),
    [doc, profile, fileName],
  );
  const issues = useMemo(() => (doc && isProfile ? validateProfile(doc) : []), [doc, isProfile]);
  const errorCount = issues.filter((i) => i.level === "error").length;
  const payloads = useMemo(
    () => (doc && isProfile ? summarizePayloads(doc) : []),
    [doc, isProfile],
  );

  const appleKind = useMemo<AppleKind | null>(() => {
    if (!doc || isProfile) return null;
    if (kind === "opencore" || isOpenCoreConfig(doc)) return "opencore";
    if (isProvisioningProfile(doc) || /\.(mobileprovision|provisionprofile)$/i.test(fileName))
      return "provision";
    if (kind === "entitlements" || /\.entitlements$/i.test(fileName) || isEntitlements(doc))
      return "entitlements";
    return null;
  }, [doc, isProfile, fileName, kind]);
  const locKind = useMemo<"strings" | "stringsdict" | null>(() => {
    if (!doc || isProfile || appleKind) return null;
    if (loc) return loc;
    if (/\.stringsdict$/i.test(fileName) || isStringsdict(doc)) return "stringsdict";
    if (/\.strings$/i.test(fileName)) return "strings";
    return null;
  }, [doc, isProfile, appleKind, fileName, loc]);
  const appleIssues = useMemo(
    () =>
      !doc
        ? []
        : locKind === "stringsdict"
          ? validateStringsdict(doc)
          : locKind === "strings"
            ? validateStrings(doc)
            : !appleKind
              ? []
              : appleKind === "provision"
                ? validateProvision(doc)
                : appleKind === "opencore"
                  ? validateOpenCore(doc)
                  : validateEntitlements(doc),
    [doc, appleKind, locKind],
  );
  const panelKind = appleKind ?? locKind;
  const appleErrors = appleIssues.filter((i) => i.level === "error").length;
  const provision = useMemo(
    () => (doc && appleKind === "provision" ? summarizeProvision(doc) : null),
    [doc, appleKind],
  );

  const sourceText = useMemo(() => {
    if (draft !== null) return draft;
    if (!doc) return "";
    return tab === "xml" ? buildXmlPlist(doc) : toJson(doc);
  }, [draft, doc, tab]);

  const matches = useMemo(() => (doc ? searchPaths(doc, query) : new Set<string>()), [doc, query]);

  const onSourceEdit = (text: string) => {
    let next: PlistSnapshot = {
      ...history.present,
      draft: text,
      sourceError: null,
      sourceLocation: null,
    };
    try {
      next = {
        ...next,
        doc:
          tab === "json"
            ? conversion === "json-to-plist"
              ? parseJsonForPlist(text)
              : fromJsonPreservingTypes(text, history.present.doc)
            : parsePlist(text).value,
      };
    } catch (e) {
      next.sourceError = inputError(e);
      next.sourceLocation = getErrorLocation(e, text);
    }
    setHistory((previous) => recordEdit(previous, next, `source:${tab}`));
  };

  const download = (out: OutputFormat | "mobileconfig" | "entitlements" | "stringsdict") => {
    if (!doc || sourceError) return;
    let src: PValue = doc;
    if (out === "entitlements" && appleKind === "provision") {
      const e =
        doc.type === "dict" ? doc.value.find((x) => x.key === "Entitlements")?.value : undefined;
      if (!e) return;
      src = e;
    }
    const bytes = serialize(
      src,
      out === "mobileconfig" || out === "entitlements" || out === "stringsdict" ? "xml" : out,
    );
    const ext =
      out === "json"
        ? ".json"
        : out === "mobileconfig"
          ? ".mobileconfig"
          : out === "entitlements"
            ? ".entitlements"
            : out === "strings"
              ? ".strings"
              : out === "stringsdict"
                ? ".stringsdict"
                : ".plist";
    const base = fileName.replace(
      /\.(plist|json|xml|mobileconfig|strings|stringsdict|entitlements|mobileprovision|provisionprofile)$/i,
      "",
    );
    const blob = new Blob([bytes as BlobPart], {
      type:
        out === "json"
          ? "application/json"
          : out === "mobileconfig"
            ? "application/x-apple-aspen-config"
            : out === "strings"
              ? "text/plain"
              : "application/x-plist",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${base}${out === "binary" ? "-binary" : ""}${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    setMenuOpen(false);
    // Extracting a subtree or converting to JSON does not save the original typed document.
    if (src === doc && out !== "json") {
      setSavedDocument(documentKey);
      // A save is an undo boundary even if the user resumes typing immediately.
      setHistory((previous) => ({ ...previous, group: null }));
    }
  };

  const actions = {
    onPendingChange: (id: string, pending: boolean) =>
      setPendingFields((previous) => {
        const next = new Set(previous);
        if (pending) next.add(id);
        else next.delete(id);
        return next;
      }),
    onKeyChange: (path: Path, key: string) => doc && mutate(setKeyAt(doc, path, key)),
    onValueChange: (path: Path, value: PValue) => doc && mutate(setValueAt(doc, path, value)),
    onTypeChange: (path: Path, type: PType) => {
      if (!doc) return;
      const current = getAt(doc, path);
      if (!current) return;
      mutate(setValueAt(doc, path, coerce(current, type)));
    },
    onAddChild: (path: Path) =>
      doc && mutate(appendChild(doc, path, "New item", emptyOf("string"))),
    onDuplicate: (path: Path) => doc && mutate(duplicateAt(doc, path)),
    onRemove: (path: Path) => doc && mutate(removeAt(doc, path)),
  };

  const treePane = doc ? (
    <fieldset
      disabled={!!sourceError}
      aria-label={t.tree_view()}
      className={cn(
        "h-full min-w-0 overflow-auto border-0 p-0 disabled:opacity-50",
        focused ? "max-h-[calc(100dvh-11.5rem)]" : "max-h-[34.5rem]",
      )}
    >
      <PlistTree
        root={doc}
        matches={matches}
        hasQuery={query.trim().length > 0}
        actions={actions}
      />
    </fieldset>
  ) : null;

  const sourcePane = doc ? (
    <div className="flex h-full min-w-0 flex-col">
      <div className="flex min-h-10 items-center gap-1.5 border-b border-border/80 bg-surface-raised/90 px-3 py-1.5">
        <span className="mr-auto font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          {t.source()}
        </span>
        <button
          type="button"
          disabled={!sourceText}
          onClick={() => {
            void navigator.clipboard.writeText(sourceText);
            setSourceCopied(true);
            window.setTimeout(() => setSourceCopied(false), 1500);
          }}
          className="inline-flex h-7 items-center gap-1 rounded-md border border-border/80 bg-background/70 px-2 font-mono text-[11px] font-medium text-foreground/90 transition-colors hover:border-border hover:bg-accent disabled:opacity-40"
        >
          {sourceCopied ? (
            <>
              <Check className="size-3 text-type-string" aria-hidden="true" />
              <span className="text-type-string">{t.copied()}</span>
            </>
          ) : (
            <>
              <Copy className="size-3 text-muted-foreground" aria-hidden="true" />
              <span>{t.copy()}</span>
            </>
          )}
        </button>
        <div className="inline-flex rounded-md border border-border/80 bg-background/70 p-0.5">
          {(["xml", "json"] as EditorTab[]).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={tab === value}
              disabled={!!sourceError && tab !== value}
              onClick={() => {
                if (tab === value) return;
                setHistory((previous) => ({
                  ...previous,
                  group: null,
                  present: {
                    ...previous.present,
                    tab: value,
                    draft: null,
                    sourceError: null,
                    sourceLocation: null,
                  },
                }));
              }}
              className={cn(
                "min-h-6 rounded-sm px-2.5 font-mono text-[11px] font-medium uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                tab === value
                  ? "bg-accent text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {value}
            </button>
          ))}
        </div>
      </div>
      <Suspense
        fallback={
          <div className="min-h-[26rem] p-4 font-mono text-xs text-muted-foreground">
            {t.loading_editor()}
          </div>
        }
      >
        <SourceEditor
          value={sourceText}
          language={tab}
          onChange={onSourceEdit}
          onUndo={undo}
          onRedo={redo}
          error={sourceError ? localizeDiagnostic(sourceError, locale) : null}
          errorLocation={sourceLocation}
          focused={focused}
        />
      </Suspense>
    </div>
  ) : null;

  const chips = formatChips(conversion, profile, kind, loc);

  return (
    <>
      {dialog}
      <section
        aria-label={t.editor()}
        onKeyDown={(event) => {
          if (event.defaultPrevented) return;
          if (event.key === "Escape" && focused) {
            setFocused(false);
            return;
          }
          const target = event.target as HTMLElement;
          if (target.matches("input, textarea, select") || target.isContentEditable) return;
          if ((event.metaKey || event.ctrlKey) && !event.altKey) {
            if (event.key.toLowerCase() === "z") {
              event.preventDefault();
              if (event.shiftKey) redo();
              else undo();
            } else if (event.key.toLowerCase() === "y") {
              event.preventDefault();
              redo();
            }
          }
        }}
        className={cn(
          "workbench-shell overflow-hidden rounded-xl",
          focused && "flex min-h-dvh flex-col rounded-none border-0 shadow-none",
          className,
        )}
      >
        {/* toolbar */}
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
            <button type="button" onClick={handleNewFile} className="editor-action">
              <FilePlus2 className="size-3.5 text-muted-foreground" aria-hidden="true" />
              {profile || kind === "provision" ? t.new_profile() : t.new_file()}
            </button>
            <button type="button" onClick={handleLoadSample} className="editor-action">
              <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
              {t.load_sample()}
            </button>
          </div>

          {doc && (
            <>
              <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-border sm:inline-block" />
              <div className="inline-flex items-center rounded-md border border-border/80 bg-background/60 p-0.5">
                <button
                  type="button"
                  disabled={!history.past.length && pendingFields.size === 0}
                  onClick={undo}
                  title={t.undo_shortcut()}
                  aria-label={t.undo()}
                  className="inline-flex h-7 items-center gap-1 rounded-sm px-2 text-[12px] text-foreground/90 transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Undo2 className="size-3.5" aria-hidden="true" />
                  <span className="hidden md:inline">{t.undo()}</span>
                </button>
                <span aria-hidden="true" className="h-4 w-px bg-border/70" />
                <button
                  type="button"
                  disabled={!history.future.length || pendingFields.size > 0}
                  onClick={redo}
                  title={t.redo_shortcut()}
                  aria-label={t.redo()}
                  className="inline-flex h-7 items-center gap-1 rounded-sm px-2 text-[12px] text-foreground/90 transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Redo2 className="size-3.5" aria-hidden="true" />
                  <span className="hidden md:inline">{t.redo()}</span>
                </button>
              </div>
            </>
          )}

          <div className="ml-auto flex items-center gap-1.5">
            {conversion && (
              <button
                type="button"
                disabled={!doc || !!sourceError}
                onClick={() => download(conversion === "plist-to-json" ? "json" : "xml")}
                className="editor-action-primary"
              >
                <Download className="size-3.5" aria-hidden="true" />
                {conversion === "plist-to-json" ? t.download_json() : t.download_xml()}
              </button>
            )}
            {doc && (
              <button
                type="button"
                onClick={() => setFocused(!focused)}
                aria-pressed={focused}
                aria-label={focused ? t.exit_focus() : t.focus_mode()}
                className="editor-action"
              >
                {focused ? (
                  <Minimize2 className="size-3.5 text-muted-foreground" aria-hidden="true" />
                ) : (
                  <Maximize2 className="size-3.5 text-muted-foreground" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {focused ? t.exit_focus() : t.focus_mode()}
                </span>
              </button>
            )}
            <SimpleMenu
              open={menuOpen}
              onOpenChange={setMenuOpen}
              contentClassName="w-60"
              trigger={
                <button
                  type="button"
                  disabled={!doc || !!sourceError}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen((v) => !v)}
                  className={doc && !conversion ? "editor-action-primary" : "editor-action"}
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  {conversion ? t.other_formats() : t.download()}
                  <ChevronDown className="size-3 opacity-75" aria-hidden="true" />
                </button>
              }
            >
              {doc &&
                (
                  [
                    ...(isProfile ? [["mobileconfig", t.download_profile()]] : []),
                    ...(appleKind === "entitlements"
                      ? [["entitlements", t.download_entitlements()]]
                      : []),
                    ...(appleKind === "provision"
                      ? [["entitlements", t.extract_entitlements()]]
                      : []),
                    ...(locKind === "strings" &&
                    doc.type === "dict" &&
                    doc.value.every((e) => e.value.type === "string")
                      ? [["strings", t.download_strings()]]
                      : []),
                    ...(locKind === "stringsdict"
                      ? [["stringsdict", t.download_stringsdict()]]
                      : []),
                    ["xml", "XML plist (.plist)"],
                    ["binary", t.download_binary()],
                    ["json", "JSON (.json)"],
                  ] as [OutputFormat | "mobileconfig" | "entitlements" | "stringsdict", string][]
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
            conversion === "json-to-plist"
              ? ".json,application/json"
              : ".plist,.strings,.stringsdict,.entitlements,.mobileconfig,.mobileprovision,.provisionprofile,.xml,.json,application/x-plist"
          }
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void load(f);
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
                !doc ? "bg-muted-foreground/45" : dirty ? "bg-primary" : "bg-type-string",
              )}
            />
            <span className="truncate font-medium">{doc ? fileName : t.ready_to_open()}</span>
          </span>
          {format && (
            <span className="rounded bg-surface-raised px-1.5 py-0.5 text-[10.5px] text-foreground/80">
              {FORMAT_LABEL[format]}
            </span>
          )}
          {doc && (doc.type === "dict" || doc.type === "array") && (
            <span className="text-muted-foreground/85">
              {doc.type === "dict"
                ? t.keys_count({ count: doc.value.length })
                : t.items_count({ count: doc.value.length })}
            </span>
          )}
          {doc && (
            <span
              role="status"
              className={cn("text-[11px]", dirty ? "text-primary" : "text-muted-foreground/85")}
            >
              · {dirty ? t.unsaved_changes() : t.no_unsaved_changes()}
            </span>
          )}
          <span className="ml-auto inline-flex items-center gap-1.5 text-type-string">
            <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{t.local_processing()}</span>
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 border-b border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-[13px] text-foreground"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {signedBy && (
          <div className="flex items-start gap-2.5 border-b border-primary/25 bg-primary/8 px-3.5 py-2.5 text-[13px] text-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>{t.signed_profile({ certificates: signedBy.join(", ") || t.none() })}</span>
          </div>
        )}

        {doc && isProfile && (
          <div className="border-b border-border/80 bg-surface/70 px-3.5 py-2.5 text-[13px]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="rounded bg-surface-raised px-2 py-0.5 font-mono text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
                {t.configuration_profile()}
              </span>
              {errorCount === 0 ? (
                <span className="inline-flex items-center gap-1 text-type-string">
                  <CheckCircle2 className="size-3.5" aria-hidden="true" /> {t.valid_structure()}
                  {issues.length > 0 && ` · ${t.warnings_count({ count: issues.length })}`}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-destructive">
                  <XCircle className="size-3.5" aria-hidden="true" />{" "}
                  {t.errors_count({ count: errorCount })}
                  {issues.length > errorCount &&
                    `, ${t.warnings_count({ count: issues.length - errorCount })}`}
                </span>
              )}
              <span className="text-muted-foreground">
                {t.payloads_count({ count: payloads.length })}
                {payloads.length > 0 && ": "}
                {payloads.map((p) => p.name || p.type || t.untitled()).join(", ")}
              </span>
              <button
                type="button"
                onClick={() => setAiOpen((v) => !v)}
                className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-primary/35 bg-primary/10 px-2.5 py-1 text-[12px] font-medium text-primary transition-colors hover:bg-primary/18"
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
                {aiOpen ? t.hide_ai() : t.show_ai()}
              </button>
            </div>
            {aiOpen && (
              <div className="mt-2.5">
                <Suspense fallback={<p role="status">{t.loading_review()}</p>}>
                  <ProfileAnalyzer doc={doc} signedBy={signedBy} />
                </Suspense>
              </div>
            )}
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
        )}

        {doc && panelKind && (
          <div className="border-b border-border/80 bg-surface/70 px-3.5 py-2.5 text-[13px]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="rounded bg-surface-raised px-2 py-0.5 font-mono text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
                {panelKind === "provision"
                  ? `${t.provision_profile()}${provision ? ` · ${provision.kind}` : ""}`
                  : panelKind === "opencore"
                    ? t.opencore_config()
                    : panelKind === "strings"
                      ? t.strings_table()
                      : panelKind === "stringsdict"
                        ? t.stringsdict_plurals()
                        : t.entitlements()}
              </span>
              {appleErrors === 0 ? (
                <span className="inline-flex items-center gap-1 text-type-string">
                  <CheckCircle2 className="size-3.5" aria-hidden="true" /> {t.valid_structure()}
                  {appleIssues.length > 0 &&
                    ` · ${t.warnings_count({ count: appleIssues.length })}`}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-destructive">
                  <XCircle className="size-3.5" aria-hidden="true" />{" "}
                  {t.errors_count({ count: appleErrors })}
                  {appleIssues.length > appleErrors &&
                    `, ${t.warnings_count({ count: appleIssues.length - appleErrors })}`}
                </span>
              )}
              {appleKind === "entitlements" && doc.type === "dict" && (
                <span className="text-muted-foreground">
                  {t.entitlements_count({ count: doc.value.length })}
                </span>
              )}
            </div>
            {provision && (
              <dl className="mt-2.5 grid grid-cols-1 gap-2 font-mono text-[12px] sm:grid-cols-2 lg:grid-cols-4">
                {(
                  [
                    [t.name(), provision.name],
                    ["App ID", provision.appId],
                    [
                      t.team(),
                      [provision.teamName, provision.teamIds.join(", ")]
                        .filter(Boolean)
                        .join(" · "),
                    ],
                    [
                      t.expires(),
                      provision.expires ? provision.expires.toISOString().slice(0, 10) : "—",
                    ],
                    [t.platform(), provision.platforms.join(", ")],
                    [
                      t.devices(),
                      provision.kind === "Enterprise" ? t.all_devices() : String(provision.devices),
                    ],
                    ["UUID", provision.uuid],
                    [
                      t.certificates(),
                      provision.certificates.map((c) => c.name).join(", ") || t.none(),
                    ],
                  ] as [string, string][]
                ).map(([k, v]) => (
                  <div
                    key={k}
                    className="rounded-md border border-border/70 bg-background/70 px-2.5 py-1.5"
                  >
                    <dt className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
                      {k}
                    </dt>
                    <dd className="mt-0.5 truncate text-foreground" title={v}>
                      {v || "—"}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {appleIssues.length > 0 && (
              <ul className="mt-2.5 max-h-40 space-y-1 overflow-auto rounded-md border border-border/70 bg-background/60 p-2">
                {appleIssues.map((i, n) => (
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
        )}

        {conversion && (
          <p className="border-b border-border/80 bg-surface/70 px-4 py-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
            {conversion === "plist-to-json"
              ? t.json_conversion_note()
              : conversion === "json-to-plist"
                ? t.plist_conversion_note()
                : t.binary_conversion_note()}
          </p>
        )}

        {!doc && conversion && conversion !== "binary-to-xml" && (
          <div className="border-b border-border/80 p-4">
            <label
              htmlFor="conversion-input"
              className="mb-2 block font-mono text-[11.5px] font-medium uppercase tracking-wider text-muted-foreground"
            >
              {conversion === "json-to-plist" ? t.paste_json() : t.paste_plist()}
            </label>
            <textarea
              id="conversion-input"
              value={pasteText}
              onChange={(event) => {
                setPasteText(event.target.value);
                setError(null);
              }}
              spellCheck={false}
              placeholder={
                conversion === "json-to-plist"
                  ? JSON_SAMPLE
                  : '<?xml version="1.0"?>\n<plist version="1.0"><dict>...</dict></plist>'
              }
              className="min-h-40 w-full resize-y rounded-lg border border-border bg-background p-3 font-mono text-[13px] outline-none transition-colors focus:border-ring"
            />
            <button
              type="button"
              disabled={!pasteText.trim()}
              onClick={convertPasted}
              className="editor-action-primary mt-3 min-h-9 px-4 text-[13px]"
            >
              {t.convert_preview()}
            </button>
          </div>
        )}

        {!doc ? (
          // biome-ignore lint/a11y/noStaticElementInteractions: Drag-and-drop region wraps explicit interactive buttons for keyboard and screen-reader users.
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
              if (f) void load(f);
            }}
            className="p-4 sm:p-5"
          >
            <div
              className={cn(
                "group relative flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background/50 px-6 text-center transition-all",
                conversion && conversion !== "binary-to-xml" ? "py-7" : "min-h-[19rem] py-12",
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
                <span
                  className={cn(
                    "mb-4 flex size-14 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary shadow-sm transition-transform duration-200 group-hover:scale-105",
                    dragging && "scale-110 bg-primary/20",
                  )}
                >
                  <Upload className="size-6" aria-hidden="true" />
                </span>
                <span className="text-[17px] font-semibold tracking-tight text-foreground">
                  {conversion === "json-to-plist"
                    ? t.drop_json()
                    : profile
                      ? t.drop_profile()
                      : kind === "entitlements"
                        ? t.drop_entitlements()
                        : kind === "provision"
                          ? t.drop_provision()
                          : kind === "opencore"
                            ? t.drop_opencore()
                            : loc === "strings"
                              ? t.drop_strings()
                              : loc === "stringsdict"
                                ? t.drop_stringsdict()
                                : t.drop_plist()}
                </span>
                <span className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-muted-foreground">
                  {conversion === "json-to-plist"
                    ? t.hint_json()
                    : profile
                      ? t.hint_profile()
                      : kind === "entitlements"
                        ? t.hint_entitlements()
                        : kind === "provision"
                          ? t.hint_provision()
                          : kind === "opencore"
                            ? t.hint_opencore()
                            : loc === "strings"
                              ? t.hint_strings()
                              : loc === "stringsdict"
                                ? t.hint_stringsdict()
                                : t.hint_plist()}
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
                {chips.map((chip) => (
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
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border/80 bg-surface/80 px-3 py-2">
              <fieldset
                aria-label={t.editor_view()}
                className="inline-flex rounded-lg border border-border/80 bg-background/70 p-0.5"
              >
                {(
                  [
                    ["tree", t.tree_view(), ListTree],
                    ["source", t.source(), Code2],
                    ...(!isMobile ? [["split", t.split_view(), Columns2] as const] : []),
                  ] as const
                ).map(([value, label, Icon]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={activeView === value}
                    onClick={() => setView(value)}
                    className={cn(
                      "inline-flex min-h-7 items-center gap-1.5 rounded-md px-2.5 text-[12px] font-medium transition-colors",
                      activeView === value
                        ? "bg-accent text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="size-3.5" aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </fieldset>
              <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto sm:flex-1 sm:max-w-sm">
                <div className="relative min-w-0 flex-1">
                  <Search
                    className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    aria-label={t.search_values()}
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      if (activeView === "source") setView("tree");
                    }}
                    placeholder={t.search_values()}
                    className="h-8 w-full rounded-md border border-border/80 bg-background pl-8 pr-8 text-[12.5px] placeholder:text-muted-foreground outline-none transition-colors focus:border-ring"
                  />
                  {query && (
                    <button
                      type="button"
                      aria-label={t.clear_search()}
                      onClick={() => setQuery("")}
                      className="absolute right-1 top-1 flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
            <div
              role="status"
              className="flex items-center justify-between border-b border-border/70 bg-background/30 px-3.5 py-1.5 text-[11.5px] text-muted-foreground"
            >
              <span>
                {query.trim()
                  ? matches.size
                    ? t.search_matches({ count: matches.size })
                    : t.no_matches()
                  : t.edit_hint()}
              </span>
            </div>
            {sourceError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 border-b border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-[13px]"
              >
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{t.source_error_hint()}</p>
                  <p className="mt-0.5 break-words font-mono text-xs text-muted-foreground">
                    {localizeDiagnostic(sourceError, locale)}
                  </p>
                </div>
              </div>
            )}

            {activeView === "split" ? (
              <ResizablePanelGroup
                orientation="horizontal"
                className={cn("min-h-[26rem]", focused && "flex-1")}
              >
                <ResizablePanel defaultSize="58%" minSize="30%">
                  {treePane}
                </ResizablePanel>
                <ResizableHandle
                  withHandle
                  className="bg-border/80 transition-colors hover:bg-primary/50"
                />
                <ResizablePanel defaultSize="42%" minSize="25%">
                  {sourcePane}
                </ResizablePanel>
              </ResizablePanelGroup>
            ) : (
              <div className={cn("min-h-[26rem]", focused && "flex flex-1 flex-col")}>
                {activeView === "tree" ? treePane : sourcePane}
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
