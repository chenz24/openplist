import { getLocalizedPage } from "../content/localized";
import { trustPages } from "../content/trust";
import { LOCALES, type Locale, localizedPath } from "./locales";
/** Production identity: never derive canonical URLs from an untrusted request host. */
export const SITE_URL = "https://openplist.com";
export const SITE_NAME = "openplist.com";
export const SOCIAL_IMAGE = `${SITE_URL}/og.png`;

/** The indexable pages; shared by route metadata and the sitemap. */
export const PAGES = {
  "/about": trustPages.en["/about"],
  "/privacy": trustPages.en["/privacy"],
  "/entitlements-editor": {
    title: "Entitlements Editor Online | OpenPlist",
    description:
      "Open, edit and validate Xcode .entitlements files in your browser. Catch wrong types, bad associated domains and risky signing exceptions locally.",
  },
  "/how-to-open-plist-on-windows": {
    title: "How to Open a .plist File on Windows (XML & Binary)",
    description:
      "Open, read and edit XML and binary (bplist00) .plist files on Windows right in your browser — no Xcode, no plutil and nothing uploaded.",
  },
  "/": {
    title: "Plist Editor Online — Open & Edit XML or Binary .plist Files",
    description:
      "Free online plist editor and viewer. Open, edit & convert XML, binary (bplist00) and OpenStep .plist files in your browser — Windows, macOS & Linux, no upload.",
  },
  "/json-to-plist": {
    title: "JSON to Plist Converter Online | OpenPlist",
    description:
      "Turn JSON into a valid Apple property list online. Inspect and fix data types in a tree before exporting XML or binary plist (bplist00) — no upload.",
  },
  "/mobileconfig-editor": {
    title: "Mobileconfig Editor Online | OpenPlist",
    description:
      "Inspect, edit and validate signed or unsigned .mobileconfig configuration profiles in your browser. Check PayloadUUIDs, keys and optional AI risk review.",
  },
  "/mobileprovision-viewer": {
    title: "Mobileprovision Viewer Online | OpenPlist",
    description:
      "Open .mobileprovision and .provisionprofile files locally to check expiry, team, App ID, devices, certificates and extract entitlements — no upload.",
  },
  "/opencore-config-editor": {
    title: "OpenCore config.plist Editor Online | OpenPlist",
    description:
      "Edit and validate OpenCore config.plist in your browser. Checks kext order, patches, SMBIOS, SIP and includes a Base64 ⇄ Hex converter — no upload.",
  },
  "/plist-to-json": {
    title: "Plist to JSON Converter Online | OpenPlist",
    description:
      "Convert XML, binary (bplist00) and OpenStep plist files to clean JSON online. Preview types, copy or download instantly — 100% local in your browser.",
  },
  "/plist-to-xml": {
    title: "Plist to XML Converter Online | OpenPlist",
    description:
      "Convert binary (bplist00) and OpenStep property lists to indented XML online. Free browser alternative to plutil -convert xml1 with zero uploads.",
  },
  "/strings-editor": {
    title: ".strings Editor Online | OpenPlist",
    description:
      "Open, edit and validate iOS/macOS .strings localization files in your browser. Catch duplicate keys and non-string values with key order preserved.",
  },
  "/stringsdict-editor": {
    title: ".stringsdict Editor Online | OpenPlist",
    description:
      "Open, edit and validate .stringsdict plural-rule files online. Checks NSStringLocalizedFormatKey, CLDR plural categories and value types locally.",
  },
  "/what-is-a-plist-file": {
    title: "What Is a .plist File? Format, Data Types & How to Open One",
    description:
      "A plain-English explanation of Apple property list files: what they store, the difference between XML, binary and OpenStep formats, and how to open one.",
  },
  "/xcconfig-editor": {
    title: "xcconfig Editor Online | OpenPlist",
    description:
      "Open, edit and validate Xcode .xcconfig build settings in your browser. Checks syntax, conditions, includes and risky flags while keeping comments intact.",
  },
  "/xml-to-plist": {
    title: "XML to Plist Converter Online | OpenPlist",
    description:
      "Validate XML property list markup, browse keys and value types in a tree, and export binary plist (bplist00) or JSON online — free and browser-only.",
  },
  "/xml-vs-binary-plist": {
    title: "XML vs Binary Plist: Key Differences & How to Convert",
    description:
      "Understand XML (xml1) vs binary (bplist00) Apple property lists: readability, size, type preservation and lossless browser conversion both ways.",
  },
} as const;

export type PagePath = keyof typeof PAGES;
export const PAGE_PATHS = Object.keys(PAGES) as PagePath[];
export const GUIDE_PATHS: readonly PagePath[] = [
  "/how-to-open-plist-on-windows",
  "/what-is-a-plist-file",
  "/xml-vs-binary-plist",
];
export const INFORMATION_PATHS: readonly PagePath[] = [...GUIDE_PATHS, "/about", "/privacy"];

export const INDEXABLE_PAGES = LOCALES.flatMap((locale) =>
  PAGE_PATHS.map((path) => ({ locale, path, pathname: localizedPath(path, locale) })),
);
export const INDEXABLE_PATHS = INDEXABLE_PAGES.map(({ pathname }) => pathname);
export function getPageMeta(path: PagePath, locale: Locale = "en") {
  return getLocalizedPage(path, locale) ?? PAGES[path];
}
export function canonicalUrl(path: PagePath, locale: Locale = "en"): string {
  return `${SITE_URL}${localizedPath(path, locale)}`;
}
