import { GuidePage } from "@/components/site/GuidePage";

export function Page() {
  return (
    <GuidePage
      h1="What Is a .plist File?"
      tagline="A property list (.plist) is Apple's standard format for storing structured settings — app metadata, macOS user defaults, entitlements and configuration profiles. Learn the formats, seven data types and how to open one safely."
      bullets={[
        "XML, binary & OpenStep formats",
        "7 strongly typed value primitives",
        "Used across macOS & iOS",
        "Readable on any OS",
      ]}
      primaryCta={{
        to: "/",
        label: {
          en: "Open a .plist file online",
          zh: "在线打开 .plist 文件",
          ja: "オンラインで .plist を開く",
        },
      }}
      secondaryCta={{
        to: "/xml-vs-binary-plist",
        label: {
          en: "Compare XML vs binary plist",
          zh: "对比 XML 与二进制 plist",
          ja: "XML とバイナリ plist を比較",
        },
      }}
      sections={[
        {
          heading: "The short answer: what a .plist file stores",
          body: (
            <p>
              A property list — <code className="font-mono text-foreground">.plist</code> for short
              — is Apple's standard file format for storing structured configuration data as a
              dictionary of named keys and typed values. Every macOS and iOS app ships one as its{" "}
              <code className="font-mono text-foreground">Info.plist</code>, macOS user preferences
              (managed by the <code className="font-mono text-foreground">defaults</code> system)
              live in <code className="font-mono text-foreground">.plist</code> files under{" "}
              <code className="font-mono text-foreground">~/Library/Preferences</code>, and launchd
              agents, Xcode entitlements and MDM configuration profiles are all property lists.
            </p>
          ),
        },
        {
          heading: "The seven property list data types",
          body: (
            <>
              <p>
                Apple's Property List specification defines a closed set of typed primitives. In
                Core Foundation they map to CF types; in Foundation, to NS classes:
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong className="text-foreground">string</strong> (CFString / NSString) — UTF-8
                  text.
                </li>
                <li>
                  <strong className="text-foreground">integer</strong> and{" "}
                  <strong className="text-foreground">real</strong> (CFNumber / NSNumber) — whole
                  numbers and floating-point values, kept as <em>distinct</em> types.
                </li>
                <li>
                  <strong className="text-foreground">boolean</strong> — explicit true or false.
                </li>
                <li>
                  <strong className="text-foreground">date</strong> (CFDate / NSDate) — UTC
                  timestamp.
                </li>
                <li>
                  <strong className="text-foreground">data</strong> (CFData / NSData) — raw binary
                  bytes, encoded as Base64 in XML.
                </li>
                <li>
                  <strong className="text-foreground">array</strong> and{" "}
                  <strong className="text-foreground">dictionary</strong> (CFArray / NSArray,
                  CFDictionary / NSDictionary) — ordered lists and ordered key/value maps that nest
                  to any depth.
                </li>
              </ul>
            </>
          ),
        },
        {
          heading: "Three .plist storage formats: XML, binary and OpenStep",
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong className="text-foreground">XML (xml1)</strong> — human-readable markup
                starting with <code className="font-mono text-foreground">{"<?xml"}</code> and
                declaring Apple's PropertyList-1.0 DTD. Ideal for Git repositories and manual
                review.
              </li>
              <li>
                <strong className="text-foreground">Binary (binary1 / bplist00)</strong> — a compact
                binary encoding starting with the magic bytes{" "}
                <code className="font-mono text-foreground">bplist00</code>; smaller and faster to
                parse, commonly written by macOS for preferences and caches.
              </li>
              <li>
                <strong className="text-foreground">OpenStep / ASCII</strong> — legacy{" "}
                <code className="font-mono text-foreground">{'{ Key = "Value"; }'}</code> text
                syntax still used by <code className="font-mono text-foreground">.strings</code>{" "}
                localization tables.
              </li>
            </ul>
          ),
        },
        {
          heading: "How macOS and cross-platform tools open .plist files",
          body: (
            <p>
              On macOS, Xcode opens property lists in a typed tree, and{" "}
              <code className="font-mono text-foreground">plutil -convert xml1</code> /{" "}
              <code className="font-mono text-foreground">plutil -convert binary1</code> convert
              between formats while <code className="font-mono text-foreground">plutil -lint</code>{" "}
              checks syntax. On Windows, Linux or any Mac without Xcode, you can open any XML,
              binary or OpenStep <code className="font-mono text-foreground">.plist</code> file
              locally in OpenPlist and export XML, binary or JSON.
            </p>
          ),
        },
        {
          heading: "Why .plist value types and key order matter",
          body: (
            <p>
              A <code className="font-mono text-foreground">.plist</code> file distinguishes whether{" "}
              <code className="font-mono text-foreground">1</code> is an integer, a real or a
              string, and keeps dictionary keys in their written order. Round-tripping through plain
              JSON collapses those distinctions and can reorder keys, causing noisy Git diffs or
              broken Xcode builds — preserving explicit types prevents subtle runtime failures.
            </p>
          ),
        },
      ]}
      faq={[
        {
          q: "What programs can open a .plist file?",
          a: "Xcode on macOS, any code editor for XML plists, plutil or Python's plistlib on the command line, or OpenPlist in your browser for XML, binary (bplist00) and OpenStep files on any OS.",
        },
        {
          q: "Can I convert a .plist file to JSON?",
          a: "Yes — use the Plist to JSON converter, though dates, binary data and integer-vs-real distinctions become plain JSON strings and numbers.",
        },
        {
          q: "Is a .mobileconfig file also a .plist?",
          a: "Yes — Apple configuration profiles are property lists with specific payload keys, optionally wrapped inside a CMS signature.",
        },
        {
          q: "How do I validate a .plist file on macOS?",
          a: "Run plutil -lint file.plist in Terminal, or open the file in OpenPlist to highlight syntax errors with line and column positions.",
        },
      ]}
      related={[
        { to: "/", label: "Editor" },
        { to: "/xml-vs-binary-plist", label: "XML vs binary plist" },
        { to: "/how-to-open-plist-on-windows", label: "Open a plist on Windows" },
        { to: "/plist-to-json", label: "Plist to JSON" },
      ]}
    />
  );
}
