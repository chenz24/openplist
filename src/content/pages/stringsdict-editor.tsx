import { ToolPage } from "@/components/site/ToolPage";

export function Page() {
  return (
    <ToolPage
      h1=".stringsdict Editor"
      tagline="Open a .stringsdict file in this .stringsdict editor, edit iOS and macOS plural rules for every language, validate format specs before runtime, and download a clean .stringsdict file."
      loc="stringsdict"
      bullets={[
        "CLDR plural rules validated",
        "Format-spec structure checked",
        "Key order & types preserved",
        "Direct .stringsdict export",
      ]}
      sections={[
        {
          heading: "What this .stringsdict editor validates",
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                Each .stringsdict entry has an NSStringLocalizedFormatKey and at least one variable
                dictionary
              </li>
              <li>
                Every plural rules variable declares NSStringFormatSpecTypeKey:
                NSStringPluralRuleType and an NSStringFormatValueTypeKey
              </li>
              <li>Plural categories are valid CLDR forms: zero, one, two, few, many, other</li>
              <li>
                Plural forms are strings and every %#@variable@ placeholder matches a declared
                variable
              </li>
            </ul>
          ),
        },
        {
          heading: "How .stringsdict plural rules work",
          body: (
            <p>
              A .stringsdict file defines iOS and macOS plural rules in XML or binary property-list
              format. Each entry pairs an{" "}
              <code className="font-mono text-foreground">NSStringLocalizedFormatKey</code> like{" "}
              <code className="font-mono text-foreground">%#@files@</code> with a variable
              dictionary declaring{" "}
              <code className="font-mono text-foreground">NSStringPluralRuleType</code> and the CLDR
              plural rules your language requires. This .stringsdict editor lets you edit nested
              plural rules safely and download a valid .stringsdict file directly.
            </p>
          ),
        },
      ]}
      faq={[
        {
          q: "Do I still need a .strings file alongside .stringsdict?",
          a: "Yes — .stringsdict only covers plural rules. Ordinary keys stay in Localizable.strings.",
        },
        {
          q: "Which plural rules categories does my language need?",
          a: "Plural categories come from Unicode CLDR rules. English uses one/other while Arabic uses all six. This .stringsdict editor flags unknown categories and missing required other forms.",
        },
        {
          q: "Is my .stringsdict file uploaded anywhere?",
          a: "No. Everything in this .stringsdict editor runs locally in your browser.",
        },
      ]}
      related={[
        { to: "/strings-editor", label: ".strings editor" },
        { to: "/", label: "Editor" },
        { to: "/what-is-a-plist-file", label: "What is a .plist file?" },
      ]}
    />
  );
}
