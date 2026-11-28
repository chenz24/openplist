import { GuidePage } from "@/components/site/GuidePage";
import { XmlVsBinaryTable } from "@/components/site/GuideWidgets";

export function Page() {
  return (
    <GuidePage
      h1="XML vs Binary Plist"
      tagline="Apple stores the same property list data either as readable XML (xml1) or compact binary (bplist00). Compare XML vs binary plist side by side — file size, Git diffs, speed and lossless conversion."
      bullets={[
        "Side-by-side XML vs binary table",
        "Same object model, two encodings",
        "Lossless conversion both ways",
        "When to choose xml1 vs binary1",
      ]}
      primaryCta={{
        to: "/plist-to-xml",
        label: {
          en: "Convert binary plist to XML",
          zh: "二进制 plist 转 XML",
          ja: "バイナリ plist → XML 変換",
        },
      }}
      secondaryCta={{
        to: "/xml-to-plist",
        label: {
          en: "Convert XML to binary plist",
          zh: "XML 转二进制 plist",
          ja: "XML → バイナリ plist 変換",
        },
      }}
      sectionWidgets={{ 0: <XmlVsBinaryTable /> }}
      sections={[
        {
          heading: "XML vs binary plist at a glance",
          body: (
            <p>
              In Apple's Foundation frameworks,{" "}
              <code className="font-mono text-foreground">xml1</code> and{" "}
              <code className="font-mono text-foreground">binary1</code> (
              <code className="font-mono text-foreground">bplist00</code>) serialize the exact same
              abstract object graph — dictionaries, arrays, strings, numbers, booleans, dates and
              binary data. The difference between XML vs binary plist is purely how bytes are stored
              on disk:
            </p>
          ),
        },
        {
          heading: "XML plist (xml1): readable and Git-friendly",
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                Starts with <code className="font-mono text-foreground">{"<?xml"}</code> and
                references Apple's{" "}
                <code className="font-mono text-foreground">PropertyList-1.0.dtd</code>.
              </li>
              <li>Readable and editable in any text editor; diffs cleanly in Git pull requests.</li>
              <li>
                Standard choice for developer-maintained files: Xcode{" "}
                <code className="font-mono text-foreground">Info.plist</code>,{" "}
                <code className="font-mono text-foreground">.entitlements</code> and OpenCore{" "}
                <code className="font-mono text-foreground">config.plist</code>.
              </li>
              <li>Larger on disk because every key and value is wrapped in XML tags.</li>
            </ul>
          ),
        },
        {
          heading: "Binary plist (binary1 / bplist00): compact and fast",
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                Starts with the 8-byte header{" "}
                <code className="font-mono text-foreground">bplist00</code>, followed by an indexed
                object table and a 32-byte trailer.
              </li>
              <li>Significantly smaller and faster for macOS and iOS to parse at runtime.</li>
              <li>
                Used by macOS user preferences (
                <code className="font-mono text-foreground">~/Library/Preferences</code>), system
                caches and compiled app bundles.
              </li>
              <li>
                Unreadable in plain text editors — decode or convert it to XML before editing.
              </li>
            </ul>
          ),
        },
        {
          heading: "How to convert between XML and binary plist",
          body: (
            <>
              <p>
                On macOS, run{" "}
                <code className="font-mono text-foreground">plutil -convert xml1 file.plist</code>{" "}
                to turn a binary plist into XML, or{" "}
                <code className="font-mono text-foreground">
                  plutil -convert binary1 file.plist
                </code>{" "}
                to encode XML back to binary. Xcode also converts{" "}
                <code className="font-mono text-foreground">Info.plist</code> files automatically
                during app builds.
              </p>
              <p>
                On Windows, Linux or without Xcode, use the Plist to XML converter or XML to Plist
                converter in OpenPlist: value types (integer vs real, dates, binary data) and
                dictionary key order are preserved across both XML and binary plist formats.
              </p>
            </>
          ),
        },
        {
          heading: "XML vs binary plist: which format should you choose?",
          body: (
            <p>
              Keep XML plist (<code className="font-mono text-foreground">xml1</code>) in source
              control where readability, code review and clean diffs matter. Use binary plist (
              <code className="font-mono text-foreground">bplist00</code>) when a runtime tool,
              macOS preference domain or app bundle expects binary encoding.
            </p>
          ),
        },
      ]}
      faq={[
        {
          q: "In XML vs binary plist, are they different file formats?",
          a: "No — both represent the exact same Apple property list object graph with two different byte serializations. Apple's PropertyListSerialization reads both transparently.",
        },
        {
          q: "Does converting a binary plist to XML lose data types?",
          a: "No, as long as you use a typed plist converter. Strings, integers, reals, booleans, dates, Base64 data and dictionary key order all survive XML vs binary plist conversion.",
        },
        {
          q: "Why does Git show my .plist file as binary?",
          a: "Because it was saved in binary1 (bplist00) format. Convert it to xml1 to get readable text diffs in Git.",
        },
        {
          q: "Is a binary plist encrypted or more secure than XML?",
          a: "No. Binary plist (bplist00) is an unencrypted compact serialization — anyone with a plist parser or converter can read its contents immediately.",
        },
      ]}
      related={[
        { to: "/plist-to-xml", label: "Plist to XML" },
        { to: "/xml-to-plist", label: "XML to plist" },
        { to: "/what-is-a-plist-file", label: "What is a .plist file?" },
        { to: "/", label: "Editor" },
      ]}
    />
  );
}
