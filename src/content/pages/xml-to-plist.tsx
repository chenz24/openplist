import { ToolPage } from "@/components/site/ToolPage";

export function Page() {
  return (
    <ToolPage
      conversion="xml-to-plist"
      h1="XML to Plist Converter"
      tagline="Convert and validate XML property list markup side by side, inspect keys and types in Tree view, and export binary plist (bplist00), normalized XML or JSON — entirely in your browser."
      bullets={[
        "Live XML to plist syntax validation",
        "One-click binary (bplist00) export",
        "Key order and value types preserved",
        "Local browser processing — no upload",
      ]}
      sections={[
        {
          heading: "Validate XML to plist syntax before it breaks a build",
          body: (
            <p>
              Apple XML property lists require strict pairing: every{" "}
              <code className="font-mono text-foreground">&lt;key&gt;</code> inside a{" "}
              <code className="font-mono text-foreground">&lt;dict&gt;</code> must be followed by a
              single value element, and tags are case-sensitive. Paste or drop XML into the left
              panel of this XML to Plist converter to catch malformed tags, stray elements or
              invalid Base64 and date strings immediately instead of hitting opaque Xcode or launchd
              errors.
            </p>
          ),
        },
        {
          heading: "Convert XML to binary plist (bplist00) without plutil",
          body: (
            <p>
              Once your XML validates on the left, review the formatted output or switch the right
              panel to <strong className="text-foreground">Tree</strong> view, then click{" "}
              <strong className="text-foreground">Binary plist (.plist)</strong> to export a compact{" "}
              <code className="font-mono text-foreground">bplist00</code> file — the browser
              equivalent of{" "}
              <code className="font-mono text-foreground">plutil -convert binary1</code>. You can
              also copy normalized XML with Apple DTD headers or download JSON from{" "}
              <strong className="text-foreground">Other formats</strong>.
            </p>
          ),
        },
        {
          heading: "What XML structure works in an XML to Plist converter",
          body: (
            <p>
              Not every XML document is a property list. A valid XML plist starts with a{" "}
              <code className="font-mono text-foreground">{'<plist version="1.0">'}</code> root
              element containing standard Apple tags (
              <code className="font-mono text-foreground">dict</code>,{" "}
              <code className="font-mono text-foreground">array</code>,{" "}
              <code className="font-mono text-foreground">string</code>,{" "}
              <code className="font-mono text-foreground">integer</code>,{" "}
              <code className="font-mono text-foreground">real</code>,{" "}
              <code className="font-mono text-foreground">true</code>/
              <code className="font-mono text-foreground">false</code>,{" "}
              <code className="font-mono text-foreground">date</code> and{" "}
              <code className="font-mono text-foreground">data</code>). Arbitrary XML schemas must
              be mapped into plist tags before converting XML to plist.
            </p>
          ),
        },
      ]}
      faq={[
        {
          q: "Why convert XML to binary plist (bplist00)?",
          a: "Binary plists (bplist00) are smaller and faster for macOS and iOS to parse, and some system tools, preferences and runtime caches expect binary format.",
        },
        {
          q: "Can this XML to Plist converter handle any generic XML file?",
          a: "No. Only XML following Apple's PropertyList-1.0 DTD can be parsed directly as a plist. Generic XML with custom element names must first be structured using plist dict, array and typed value tags.",
        },
        {
          q: "Are my XML files uploaded during conversion?",
          a: "No. Validation, tree rendering and binary plist encoding all run locally inside your browser.",
        },
      ]}
      related={[
        { to: "/plist-to-xml", label: "Plist to XML" },
        { to: "/json-to-plist", label: "JSON to plist" },
        { to: "/xml-vs-binary-plist", label: "XML vs binary plist" },
        { to: "/", label: "Editor" },
      ]}
    />
  );
}
