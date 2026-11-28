import { ToolPage } from "@/components/site/ToolPage";

export function Page() {
  return (
    <ToolPage
      conversion="plist-to-json"
      h1="Plist to JSON Converter"
      tagline="Convert any Apple property list — XML, binary (bplist00) or OpenStep — to clean, indented JSON in real time. Copy or download straight from your browser with zero uploads."
      bullets={[
        "XML, binary (bplist00) & OpenStep to JSON",
        "Live side-by-side JSON output",
        "One-click copy or download",
        "100% browser-based — no upload",
      ]}
      editorTab="json"
      sections={[
        {
          heading: "How to convert plist to JSON online",
          body: (
            <p>
              Paste XML or OpenStep markup on the left, or drop any{" "}
              <code className="font-mono text-foreground">.plist</code> file — including binary{" "}
              <code className="font-mono text-foreground">bplist00</code> files from macOS or iOS.
              This Plist to JSON converter parses the input locally and formats valid JSON on the
              right immediately so you can copy it into scripts, APIs or tests, or download a{" "}
              <code className="font-mono text-foreground">.json</code> file.
            </p>
          ),
        },
        {
          heading: "How plist to JSON type mapping works",
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>string, integer, real and boolean map directly to their JSON equivalents</li>
              <li>date values serialize as ISO 8601 JSON strings</li>
              <li>data blobs serialize as Base64 strings</li>
              <li>
                dict and array become JSON objects and arrays; duplicate dictionary keys collapse
                and numeric-looking keys may reorder
              </li>
            </ul>
          ),
        },
        {
          heading: "Careful with JSON round-trips",
          body: (
            <p>
              JSON has no separate integer and real types and no native date or data type, so
              converting plist to JSON and back is lossy by nature. Switch the output panel to Tree
              view to inspect original types before downloading, or keep the source file as a
              lossless reference.
            </p>
          ),
        },
      ]}
      faq={[
        {
          q: "Does this Plist to JSON converter handle binary plists?",
          a: "Yes — unlike XML-only tools, binary bplist00 files are decoded locally and converted to formatted JSON with a hex preview on the left.",
        },
        {
          q: "Can I convert JSON back to a plist?",
          a: "Yes, use the JSON to Plist converter to turn JSON objects back into XML or binary plist files and restore date, data or real types in the tree.",
        },
      ]}
      related={[
        { to: "/json-to-plist", label: "JSON to plist" },
        { to: "/plist-to-xml", label: "Plist to XML" },
        { to: "/", label: "Editor" },
      ]}
    />
  );
}
