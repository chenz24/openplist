import { LOCALES } from "./locales";

const NON_DEFAULT_LOCALES = LOCALES.filter((locale) => locale !== "en").join("|");
const LOCALE_PREFIX = `(\\/(?:${NON_DEFAULT_LOCALES}))?`;
const PATH_ALIASES: readonly [RegExp, string][] = [
  [
    new RegExp(
      `^${LOCALE_PREFIX}\\/(?:plist-editor|plist-viewer|binary-plist-editor|binary-plist-viewer)$`,
    ),
    "",
  ],
  [new RegExp(`^${LOCALE_PREFIX}\\/binary-plist-to-xml$`), "/plist-to-xml"],
];

/** Normalize page aliases in one step, always keeping redirects origin-relative. */
export function canonicalPathname(pathname: string): string {
  const path = pathname.replace(/^\/en(?=\/|$)/, "");
  const normalized = `/${path.replace(/^\/+|\/+$/g, "")}`;
  for (const [pattern, target] of PATH_ALIASES) {
    const match = normalized.match(pattern);
    if (match) return `${match[1] ?? ""}${target}` || "/";
  }
  return normalized;
}
