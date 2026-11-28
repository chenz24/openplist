import { ToolPage } from "@/components/site/ToolPage";

export function Page() {
  return (
    <ToolPage
      conversion="plist-to-xml"
      h1="Plist to XML Converter"
      tagline="Convert binary (bplist00), OpenStep or unformatted Apple property lists to clean, tab-indented XML side by side — the browser equivalent of plutil -convert xml1, with zero uploads."
      bullets={[
        "Binary (bplist00) & OpenStep to XML",
        "Live side-by-side XML & hex preview",
        "Types and key order preserved",
        "Local conversion — nothing uploaded",
      ]}
      sections={[
        {
          heading: "How to convert plist to XML online",
          body: (
            <ol className="list-decimal space-y-1.5 pl-5">
              <li>
                Drop a binary <code className="font-mono text-foreground">.plist</code> file onto
                the left panel, or paste OpenStep / XML text directly.
              </li>
              <li>
                This Plist to XML converter formats valid Apple XML on the right in real time
                (showing a hex preview on the left for binary{" "}
                <code className="font-mono text-foreground">bplist00</code> files) and lets you
                switch to <strong className="text-foreground">Tree</strong> view to inspect types.
              </li>
              <li>
                Click <strong className="text-foreground">Copy</strong> or{" "}
                <strong className="text-foreground">Download XML plist</strong> to save a clean{" "}
                <code className="font-mono text-foreground">.plist</code> file.
              </li>
            </ol>
          ),
        },
        {
          heading: "Browser Plist to XML converter vs plutil -convert xml1",
          body: (
            <p>
              On macOS, developers run{" "}
              <code className="font-mono text-foreground">plutil -convert xml1 file.plist</code> to
              convert binary <code className="font-mono text-foreground">bplist00</code> files into
              readable text. Windows and Linux do not ship{" "}
              <code className="font-mono text-foreground">plutil</code>, so this online Plist to XML
              converter performs the same conversion directly in your browser without Xcode or
              Python.
            </p>
          ),
        },
        {
          heading: "XML output format and limitations",
          body: (
            <p>
              The exported document uses the standard XML declaration, Apple{" "}
              <code className="font-mono text-foreground">PropertyList-1.0</code> DTD and tab
              indentation that Xcode expects. Value types and dictionary key order are preserved,
              while formatting is normalized and source comments or cryptographic signatures are not
              retained — keep the original file and review the diff before committing changes.
            </p>
          ),
        },
      ]}
      faq={[
        {
          q: "Does this Plist to XML converter support binary (bplist00) and OpenStep?",
          a: 'Yes. Both binary property lists starting with bplist00 and older OpenStep { Key = "Value"; } or .strings files are detected automatically and converted to standard XML plist.',
        },
        {
          q: "Can I convert XML back to binary plist?",
          a: "Yes — click Other formats → Binary plist (.plist), or switch to the XML to Plist converter.",
        },
        {
          q: "Does converting plist to XML lose value types?",
          a: "Ordinary plist types (string, integer, real, boolean, date, data, array and dict) are preserved within JavaScript's numeric range. Binary archive UID values are exported as CF$UID dictionaries.",
        },
      ]}
      related={[
        { to: "/xml-to-plist", label: "XML to plist" },
        { to: "/plist-to-json", label: "Plist to JSON" },
        { to: "/xml-vs-binary-plist", label: "XML vs binary plist" },
        { to: "/", label: "Editor" },
      ]}
    />
  );
}
