import { HTML_LANG, LOCALES, type Locale, OG_LOCALE } from "./locales";
import {
  canonicalUrl,
  GUIDE_PATHS,
  getPageMeta,
  INFORMATION_PATHS,
  type PagePath,
  SITE_NAME,
  SITE_URL,
  SOCIAL_IMAGE,
} from "./site";

/** Prevent script termination if future content includes user-controlled text. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function shortPageName(title: string): string {
  const beforeDash = title.split(" — ")[0] ?? title;
  return (beforeDash.split(" | ")[0] ?? beforeDash).trim();
}

const HOME_FEATURE_LIST: Record<Locale, string[]> = {
  en: [
    "Edit XML, binary (bplist00) and OpenStep .plist files online",
    "Xcode-style tree editor synced with live XML and JSON source views",
    "Preserves plist value types (integer, real, date, data, UID) and dictionary key order",
    "Export to XML plist, binary plist (bplist00) or JSON locally in the browser",
  ],
  zh: [
    "在线编辑和查看 XML、二进制 (bplist00) 与 OpenStep .plist 文件",
    "类 Xcode 树形编辑器与 XML / JSON 源码视图双向同步",
    "保留 plist 值类型（integer、real、date、data、UID）与字典键顺序",
    "在浏览器本地导出为 XML plist、二进制 plist (bplist00) 或 JSON",
  ],
  ja: [
    "XML・バイナリ (bplist00)・OpenStep の .plist ファイルをオンラインで編集・表示",
    "Xcode 風のツリー編集と XML・JSON ソース表示をリアルタイム同期",
    "plist 固有の型（integer・real・date・data・UID）と辞書キー順序を保持",
    "ブラウザー内で XML plist・バイナリ plist (bplist00)・JSON にローカル書き出し",
  ],
};

export function pageHead(path: PagePath, locale: Locale = "en") {
  const { title, description } = getPageMeta(path, locale);
  const shortName = shortPageName(title);
  const url = canonicalUrl(path, locale);
  const home = canonicalUrl("/", locale);
  const isInformation = INFORMATION_PATHS.includes(path);
  const isGuide = GUIDE_PATHS.includes(path);
  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebSite",
      "@id": `${home}#website`,
      name: SITE_NAME,
      alternateName: "OpenPlist",
      url: home,
      inLanguage: HTML_LANG[locale],
    },
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: title,
      description,
      inLanguage: HTML_LANG[locale],
      isPartOf: { "@id": `${home}#website` },
      ...(path === "/" ? {} : { breadcrumb: { "@id": `${url}#breadcrumb` } }),
      ...(isInformation
        ? isGuide
          ? { mainEntity: { "@id": `${url}#article` } }
          : {}
        : { mainEntity: { "@id": `${url}#application` } }),
    },
  ];

  if (!isInformation) {
    graph.push({
      "@type": "SoftwareApplication",
      "@id": `${url}#application`,
      name: shortName,
      url,
      description,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Windows, macOS, Linux",
      browserRequirements: "Requires a modern browser with JavaScript enabled",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      ...(path === "/" ? { featureList: HOME_FEATURE_LIST[locale] } : {}),
    });
  } else if (isGuide) {
    graph.push({
      "@type": "TechArticle",
      "@id": `${url}#article`,
      headline: shortName,
      description,
      url,
      inLanguage: HTML_LANG[locale],
      image: SOCIAL_IMAGE,
      author: { "@type": "Organization", name: "OpenPlist", url: SITE_URL },
      publisher: { "@type": "Organization", name: "OpenPlist", url: SITE_URL },
      mainEntityOfPage: { "@id": `${url}#webpage` },
    });
  }
  if (path !== "/") {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: { en: "Home", zh: "首页", ja: "ホーム" }[locale],
          item: home,
        },
        { "@type": "ListItem", position: 2, name: shortName, item: url },
      ],
    });
  }

  return {
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "index, follow, max-image-preview:large" },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: OG_LOCALE[locale] },
      { property: "og:url", content: url },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:image", content: SOCIAL_IMAGE },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content: title,
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: SOCIAL_IMAGE },
      { name: "twitter:image:alt", content: title },
    ],
    links: [
      { rel: "canonical", href: url },
      ...LOCALES.map((language) => ({
        rel: "alternate",
        hrefLang: HTML_LANG[language],
        href: canonicalUrl(path, language),
      })),
      { rel: "alternate", hrefLang: "x-default", href: canonicalUrl(path) },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: serializeJsonLd({ "@context": "https://schema.org", "@graph": graph }),
      },
    ],
  };
}
