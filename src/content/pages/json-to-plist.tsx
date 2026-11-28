import { ToolPage } from "@/components/site/ToolPage";

export function Page() {
  return (
    <ToolPage
      conversion="json-to-plist"
      h1="JSON to Plist Converter"
      tagline="Paste or drop JSON on the left and generate a valid Apple property list on the right — export as indented XML or binary (bplist00) after checking every value's type."
      bullets={[
        "Live JSON to plist conversion",
        "Inspect & adjust types in Tree view",
        "Export XML or binary (bplist00)",
        "Runs locally — nothing uploaded",
      ]}
      editorTab="xml"
      sections={[
        {
          heading: "How to convert JSON to plist online",
          body: (
            <ol className="list-decimal space-y-1.5 pl-5">
              <li>
                Paste JSON into the left panel or open a{" "}
                <code className="font-mono text-foreground">.json</code> file — the XML plist
                updates live on the right.
              </li>
              <li>
                Switch the right panel to <strong className="text-foreground">Tree</strong> to
                review inferred types (whole numbers become integers, decimals become reals).
              </li>
              <li>
                Change any string that should be a date or data blob, then copy the XML or download
                XML / binary plist (<code className="font-mono text-foreground">bplist00</code>).
              </li>
            </ol>
          ),
        },
        {
          heading: "Why type checking matters in JSON to plist conversion",
          body: (
            <p>
              JSON cannot distinguish{" "}
              <code className="font-mono text-foreground">{"<integer>1</integer>"}</code> from{" "}
              <code className="font-mono text-foreground">{"<real>1.0</real>"}</code>, and it has no
              native date or binary data type. This JSON to Plist converter refuses silent{" "}
              <code className="font-mono text-foreground">null</code> coercion and lets you set the
              exact plist type per key before exporting.
            </p>
          ),
        },
      ]}
      faq={[
        {
          q: "Will JSON key order be kept when converting to plist?",
          a: "Ordinary unique keys follow JavaScript object order. Numeric-looking keys may reorder, and duplicate JSON keys collapse during parsing.",
        },
        {
          q: "Can this JSON to Plist converter output a binary plist?",
          a: "Yes — click Other formats → Binary plist (.plist) to download a standard bplist00 file.",
        },
      ]}
      related={[
        { to: "/plist-to-json", label: "Plist to JSON" },
        { to: "/xml-to-plist", label: "XML to plist" },
        { to: "/", label: "Editor" },
      ]}
    />
  );
}
