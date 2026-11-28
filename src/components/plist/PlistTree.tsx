import {
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardCopy,
  Copy,
  FoldVertical,
  Plus,
  Trash2,
  UnfoldVertical,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useT } from "@/lib/i18n";

import {
  displayValue,
  P_TYPES,
  type Path,
  type PType,
  type PValue,
  parseScalar,
} from "@/lib/plist";
import { cn } from "@/lib/utils";
import { TYPE_PILL_TONE, TYPE_TEXT_TONE, TypeBadge } from "./TypeBadge";

export interface TreeActions {
  onPendingChange: (id: string, pending: boolean) => void;
  onKeyChange: (path: Path, key: string) => void;
  onValueChange: (path: Path, value: PValue) => void;
  onTypeChange: (path: Path, type: PType) => void;
  onAddChild: (path: Path) => void;
  onDuplicate: (path: Path) => void;
  onRemove: (path: Path) => void;
}

interface RowProps extends TreeActions {
  node: PValue;
  path: Path;
  entryKey?: string | undefined;
  arrayIndex?: number | undefined;
  expanded: Set<string>;
  toggle: (id: string) => void;
  matches: Set<string>;
  hasQuery: boolean;
  depth: number;
}

function collectContainerIds(node: PValue, path: Path, out: Set<string>) {
  if (node.type === "dict") {
    out.add(path.join("."));
    node.value.forEach((entry, index) => {
      collectContainerIds(entry.value, [...path, index], out);
    });
  } else if (node.type === "array") {
    out.add(path.join("."));
    node.value.forEach((item, index) => {
      collectContainerIds(item, [...path, index], out);
    });
  }
}

function Row(props: RowProps) {
  const t = useT();
  const { node, path, entryKey, arrayIndex, expanded, toggle, matches, hasQuery, depth } = props;
  const id = path.join(".");
  const isContainer = node.type === "array" || node.type === "dict";
  const isOpen = isContainer && expanded.has(id);
  const highlight = hasQuery && matches.has(id);
  const [keyDraft, setKeyDraft] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const childCount = isContainer ? node.value.length : 0;
  const displayName = entryKey ?? t.item_index({ index: arrayIndex ?? 0 });

  const copyScalarValue = () => {
    const text = displayValue(node);
    void navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <>
      <div
        className={cn(
          "group relative grid grid-cols-[5.75rem_minmax(0,1fr)_6.75rem] sm:grid-cols-[minmax(14rem,1.4fr)_5.75rem_minmax(9rem,1fr)_6.75rem] items-center gap-2 border-b border-border/50 px-2.5 py-1.5 text-[13px] transition-colors hover:bg-accent/55",
          highlight && "bg-primary/12 hover:bg-primary/16",
        )}
      >
        <div
          className="relative col-span-3 flex min-w-0 items-center gap-1 sm:col-span-1"
          style={{ paddingLeft: depth * 16 }}
        >
          {depth > 0 &&
            Array.from({ length: depth }).map((_, level) => (
              <span
                key={level}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[-6px] top-[-6px] w-px bg-border/60"
                style={{ left: level * 16 + 8 }}
              />
            ))}
          {isContainer ? (
            <button
              type="button"
              aria-label={isOpen ? t.collapse() : t.expand()}
              aria-expanded={isOpen}
              onClick={() => toggle(id)}
              className="flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {isOpen ? (
                <ChevronDown className="size-3.5" />
              ) : (
                <ChevronRight className="size-3.5" />
              )}
            </button>
          ) : (
            <span className="inline-block w-5 shrink-0" />
          )}
          {entryKey !== undefined ? (
            <input
              aria-label={`${t.key()}: ${entryKey}`}
              title={entryKey}
              value={keyDraft ?? entryKey}
              spellCheck={false}
              onChange={(e) => {
                setKeyDraft(e.target.value);
                props.onPendingChange(`key:${id}`, e.target.value !== entryKey);
              }}
              onBlur={() => {
                if (keyDraft !== null && keyDraft !== entryKey) props.onKeyChange(path, keyDraft);
                setKeyDraft(null);
                props.onPendingChange(`key:${id}`, false);
              }}
              onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
              className="w-full min-w-0 truncate rounded border border-transparent bg-transparent px-1.5 py-0.5 font-mono text-[12.5px] font-medium text-type-key outline-none transition-colors hover:border-border/80 focus:border-ring focus:bg-background"
            />
          ) : (
            <span className="rounded bg-surface-raised/70 px-1.5 py-0.5 font-mono text-[11.5px] text-muted-foreground">
              {t.item_index({ index: arrayIndex ?? 0 })}
            </span>
          )}
        </div>

        <div className="relative flex items-center">
          <select
            aria-label={`${t.type()}: ${displayName}`}
            value={node.type}
            onChange={(e) => props.onTypeChange(path, e.target.value as PType)}
            className={cn(
              "w-full cursor-pointer appearance-none rounded border py-0.5 pl-1.5 pr-5 font-mono text-[10.5px] font-medium leading-tight outline-none transition-colors focus:border-ring",
              TYPE_PILL_TONE[node.type],
            )}
          >
            {P_TYPES.map((typeOption) => (
              <option
                key={typeOption}
                value={typeOption}
                className="bg-popover text-popover-foreground"
              >
                {typeOption}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-1.5 size-3 opacity-65"
          />
        </div>

        <div className="min-w-0">
          {isContainer ? (
            <span className="inline-flex items-center rounded bg-surface-raised/80 px-1.5 py-0.5 font-mono text-[11.5px] text-muted-foreground">
              {node.type === "dict"
                ? t.keys_count({ count: childCount })
                : t.items_count({ count: childCount })}
            </span>
          ) : node.type === "boolean" ? (
            <button
              type="button"
              role="switch"
              aria-checked={node.value}
              aria-label={`${t.value()}: ${displayName}`}
              onClick={() => props.onValueChange(path, { type: "boolean", value: !node.value })}
              className={cn(
                "inline-flex items-center gap-2 rounded-md border px-2 py-0.5 font-mono text-[12px] font-medium transition-colors",
                node.value
                  ? "border-type-bool/35 bg-type-bool/12 text-type-bool hover:bg-type-bool/20"
                  : "border-border/80 bg-surface text-muted-foreground hover:border-border hover:text-foreground",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex h-3.5 w-6 items-center rounded-full p-0.5 transition-colors",
                  node.value
                    ? "bg-type-bool/80 justify-end"
                    : "bg-muted-foreground/30 justify-start",
                )}
              >
                <span className="size-2.5 rounded-full bg-background shadow-xs" />
              </span>
              {node.value ? "true" : "false"}
            </button>
          ) : (
            <ValueInput
              node={node}
              onPendingChange={(pending) => props.onPendingChange(`value:${id}`, pending)}
              label={`${t.value()}: ${displayName}`}
              onCommit={(text) => props.onValueChange(path, parseScalar(node.type, text, node))}
            />
          )}
        </div>

        <div className="flex items-center justify-end gap-0.5 opacity-55 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100">
          {isContainer ? (
            <IconButton label={t.add_child()} onClick={() => props.onAddChild(path)}>
              <Plus className="size-3.5" />
            </IconButton>
          ) : (
            <IconButton
              label={copied ? t.copied() : t.copy_value({ name: displayName })}
              onClick={copyScalarValue}
            >
              {copied ? (
                <Check className="size-3.5 text-type-string" />
              ) : (
                <ClipboardCopy className="size-3.5" />
              )}
            </IconButton>
          )}
          <IconButton label={t.duplicate()} onClick={() => props.onDuplicate(path)}>
            <Copy className="size-3.5" />
          </IconButton>
          <IconButton label={t.delete_item()} onClick={() => props.onRemove(path)} danger>
            <Trash2 className="size-3.5" />
          </IconButton>
        </div>
      </div>

      {isOpen &&
        node.type === "dict" &&
        node.value.map((entry, i) => (
          <Row
            {...props}
            key={`${id}.${i}`}
            node={entry.value}
            entryKey={entry.key}
            arrayIndex={undefined}
            path={[...path, i]}
            depth={depth + 1}
          />
        ))}
      {isOpen &&
        node.type === "array" &&
        node.value.map((item, i) => (
          <Row
            {...props}
            key={`${id}.${i}`}
            node={item}
            entryKey={undefined}
            arrayIndex={i}
            path={[...path, i]}
            depth={depth + 1}
          />
        ))}
    </>
  );
}

function ValueInput({
  node,
  label,
  onCommit,
  onPendingChange,
}: {
  node: PValue;
  label: string;
  onCommit: (text: string) => void;
  onPendingChange: (pending: boolean) => void;
}) {
  const initial = displayValue(node);
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      aria-label={label}
      title={initial}
      value={draft ?? initial}
      spellCheck={false}
      onChange={(e) => {
        setDraft(e.target.value);
        onPendingChange(e.target.value !== initial);
      }}
      onBlur={() => {
        if (draft !== null && draft !== initial) onCommit(draft);
        setDraft(null);
        onPendingChange(false);
      }}
      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
      className={cn(
        "w-full min-w-0 rounded border border-transparent bg-transparent px-1.5 py-0.5 font-mono text-[12.5px] outline-none transition-colors hover:border-border/80 focus:border-ring focus:bg-background",
        TYPE_TEXT_TONE[node.type],
      )}
    />
  );
}

function IconButton({
  children,
  label,
  onClick,
  danger,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={cn(
        "inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
        danger && "hover:bg-destructive/12 hover:text-destructive",
      )}
    >
      {children}
    </button>
  );
}

export function PlistTree({
  root,
  matches,
  hasQuery,
  actions,
}: {
  root: PValue;
  matches: Set<string>;
  hasQuery: boolean;
  actions: TreeActions;
}) {
  const t = useT();
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set([""]));
  const visibleExpanded = useMemo(() => {
    if (!hasQuery) return expanded;
    const next = new Set(expanded);
    next.add("");
    for (const match of matches) {
      const parts = match.split(".");
      for (let i = 1; i < parts.length; i++) next.add(parts.slice(0, i).join("."));
    }
    return next;
  }, [expanded, hasQuery, matches]);
  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const expandAll = () => {
    const ids = new Set<string>();
    collectContainerIds(root, [], ids);
    setExpanded(ids);
  };
  const collapseAll = () => setExpanded(new Set([""]));

  return (
    <div className="min-w-0 sm:min-w-[38rem]">
      <div className="sticky top-0 z-10 hidden sm:grid grid-cols-[minmax(14rem,1.4fr)_5.75rem_minmax(9rem,1fr)_6.75rem] items-center gap-2 border-b border-border bg-surface-raised/95 px-2.5 py-2 font-mono text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground backdrop-blur-sm">
        <span className="pl-6">{t.key()}</span>
        <span>{t.type()}</span>
        <span>{t.value()}</span>
        <div className="flex items-center justify-end gap-0.5">
          <button
            type="button"
            title={t.expand_all()}
            aria-label={t.expand_all()}
            onClick={expandAll}
            className="inline-flex size-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <UnfoldVertical className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            title={t.collapse_all()}
            aria-label={t.collapse_all()}
            onClick={collapseAll}
            className="inline-flex size-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <FoldVertical className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="font-sans">
        <div className="grid grid-cols-[minmax(0,1fr)_4.5rem_5.5rem_2.5rem] sm:grid-cols-[minmax(14rem,1.4fr)_5.75rem_minmax(9rem,1fr)_6.75rem] items-center gap-2 border-b border-border/70 bg-surface/80 px-2.5 py-1.5 text-[13px]">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => toggle("")}
              aria-label={t.toggle_root()}
              aria-expanded={visibleExpanded.has("")}
              className="flex size-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {visibleExpanded.has("") ? (
                <ChevronDown className="size-3.5" />
              ) : (
                <ChevronRight className="size-3.5" />
              )}
            </button>
            <span className="px-1 font-mono text-[12.5px] font-semibold text-foreground">
              {t.root()}
            </span>
          </div>
          <div>
            <TypeBadge type={root.type} />
          </div>
          <span className="inline-flex w-fit items-center rounded bg-surface-raised/80 px-1.5 py-0.5 font-mono text-[11.5px] text-muted-foreground">
            {root.type === "dict"
              ? t.keys_count({ count: root.value.length })
              : root.type === "array"
                ? t.items_count({ count: root.value.length })
                : displayValue(root)}
          </span>
          <div className="flex justify-end">
            {(root.type === "dict" || root.type === "array") && (
              <IconButton label={t.add_child()} onClick={() => actions.onAddChild([])}>
                <Plus className="size-3.5" />
              </IconButton>
            )}
          </div>
        </div>
        {visibleExpanded.has("") &&
          root.type === "dict" &&
          root.value.map((entry, i) => (
            <Row
              key={i}
              node={entry.value}
              entryKey={entry.key}
              path={[i]}
              depth={1}
              expanded={visibleExpanded}
              toggle={toggle}
              matches={matches}
              hasQuery={hasQuery}
              {...actions}
            />
          ))}
        {visibleExpanded.has("") &&
          root.type === "array" &&
          root.value.map((item, i) => (
            <Row
              key={i}
              node={item}
              arrayIndex={i}
              path={[i]}
              depth={1}
              expanded={visibleExpanded}
              toggle={toggle}
              matches={matches}
              hasQuery={hasQuery}
              {...actions}
            />
          ))}
      </div>
    </div>
  );
}
