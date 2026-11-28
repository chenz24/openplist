import { ToolPage } from "@/components/site/ToolPage";

export function Index() {
  return (
    <ToolPage
      h1="Online Plist Editor"
      tagline="Free online plist editor and viewer for XML, binary (bplist00) and OpenStep .plist files. Edit keys, values and types directly in your browser on Windows, macOS or Linux — no Xcode, no install, no upload."
      bullets={[
        "Edit XML, binary (bplist00) and OpenStep plists",
        "Xcode-style tree synced with XML & JSON source",
        "Key order and plist value types preserved",
        "100% browser-based — nothing is uploaded",
      ]}
      sections={[
        {
          heading: "Why choose this online plist editor",
          body: (
            <>
              <p>
                Apple property lists are stricter than plain JSON or generic XML. Every value has an
                explicit type — <code className="font-mono text-foreground">string</code>,{" "}
                <code className="font-mono text-foreground">integer</code>,{" "}
                <code className="font-mono text-foreground">real</code>,{" "}
                <code className="font-mono text-foreground">boolean</code>,{" "}
                <code className="font-mono text-foreground">date</code>,{" "}
                <code className="font-mono text-foreground">data</code> or{" "}
                <code className="font-mono text-foreground">UID</code>. A basic text editor or
                round-trip JSON converter can easily turn an integer into a float, flatten dates and
                binary blobs into strings, or scramble dictionary keys, breaking Xcode builds and
                macOS settings.
              </p>
              <p>
                This plist editor keeps a strongly typed data model for every entry and preserves
                dictionary key order so your Git diffs stay clean and predictable. Export
                regenerates the output document, so original whitespace and XML comments are not
                retained — review the diff before replacing critical configuration files.
              </p>
            </>
          ),
        },
        {
          heading: "Tree view and live source in one plist editor",
          body: (
            <>
              <p>
                Edit keys, values and types inside an Xcode-style tree on the left to add, rename,
                duplicate, retype or delete rows, or modify raw XML and JSON source directly on the
                right. Both panes stay synchronized as you type, backed by Undo / Redo history and
                live syntax validation that highlights malformed tags before you download.
              </p>
              <p>
                When you only need to inspect a file, the same workspace works as a fast plist
                viewer. Drop any file to expand nested dictionaries and arrays, highlight matching
                keys or values with instant search, copy individual values with one click, switch to
                focus mode for large trees, and export clean XML plist, binary plist or JSON output.
              </p>
            </>
          ),
        },
        {
          heading: "Supported formats: XML, binary (bplist00) and OpenStep",
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong className="text-foreground">XML property lists (xml1)</strong> — standard{" "}
                {'<plist version="1.0">'} UTF-8 files used in Xcode projects, app bundles and Git
                repositories.
              </li>
              <li>
                <strong className="text-foreground">Binary property lists (bplist00)</strong> —
                compact binary files used by macOS preferences, system caches and iOS backups.
                Instead of showing gibberish like Notepad or a generic code editor, this binary
                plist editor decodes object tables automatically and re-encodes valid{" "}
                <code className="font-mono text-foreground">bplist00</code> files on download.
              </li>
              <li>
                <strong className="text-foreground">OpenStep / ASCII plists</strong> — legacy{" "}
                {'{ Key = "Value"; }'} property lists and{" "}
                <code className="font-mono text-foreground">.strings</code> localization files
                parsed cleanly and ready to convert to XML or binary plist.
              </li>
            </ul>
          ),
        },
        {
          heading: "Common Apple files you can edit with this plist editor",
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong className="text-foreground">Xcode Info.plist</strong> — bump{" "}
                <code className="font-mono text-foreground">CFBundleShortVersionString</code> or{" "}
                <code className="font-mono text-foreground">CFBundleVersion</code>, add App Review
                privacy descriptions, or check URL schemes.
              </li>
              <li>
                <strong className="text-foreground">macOS preferences and LaunchAgents</strong> —
                inspect and update binary files from{" "}
                <code className="font-mono text-foreground">~/Library/Preferences</code> or{" "}
                <code className="font-mono text-foreground">LaunchAgents</code> without memorizing{" "}
                <code className="font-mono text-foreground">defaults</code> or{" "}
                <code className="font-mono text-foreground">plutil</code> flags.
              </li>
              <li>
                <strong className="text-foreground">OpenCore config.plist</strong> — adjust
                Hackintosh boot entries on any platform with key order and Base64{" "}
                <code className="font-mono text-foreground">&lt;data&gt;</code> blobs intact.
              </li>
              <li>
                <strong className="text-foreground">Profiles, entitlements and localization</strong>{" "}
                — review <code className="font-mono text-foreground">.entitlements</code>, signed{" "}
                <code className="font-mono text-foreground">.mobileconfig</code> profiles,{" "}
                <code className="font-mono text-foreground">.mobileprovision</code> files and{" "}
                <code className="font-mono text-foreground">.stringsdict</code> plural rules.
              </li>
            </ul>
          ),
        },
        {
          heading: "Cross-platform plist editor for Windows, Linux and macOS",
          body: (
            <p>
              Windows and Linux have no native property list support, and installing Xcode on macOS
              just to tweak one key takes gigabytes of disk space. OpenPlist runs directly in
              Chrome, Safari, Edge or Firefox with zero setup — a practical browser-based
              alternative to Xcode Property List Editor, ProperTree or command-line{" "}
              <code className="font-mono text-foreground">plutil</code> whenever you need to open,
              fix or convert a <code className="font-mono text-foreground">.plist</code> file across
              teams and operating systems.
            </p>
          ),
        },
        {
          heading: "How to edit a .plist file online safely",
          body: (
            <ol className="list-decimal space-y-2 pl-5">
              <li>
                Drop a <code className="font-mono text-foreground">.plist</code> file onto the
                online plist editor above — or click{" "}
                <strong className="text-foreground">New</strong> to start from an empty root
                dictionary — and check the detected format (XML,{" "}
                <code className="font-mono text-foreground">bplist00</code> or OpenStep) in the
                status bar. Keep a backup of the original file.
              </li>
              <li>
                Edit keys, values and types in either the tree or source pane. Use search to locate
                keys in large files and Undo / Redo to revert changes; invalid source edits preserve
                the last valid tree and pause export until fixed.
              </li>
              <li>
                Download XML plist for readable diffs, binary plist (
                <code className="font-mono text-foreground">bplist00</code>) when macOS or a target
                app expects binary, or JSON for scripts, then verify the file in the target app.
              </li>
            </ol>
          ),
        },
        {
          heading: "Local-first privacy and open-source code",
          body: (
            <p>
              Configuration files often contain Team IDs, bundle identifiers, internal endpoints or
              SMBIOS serial numbers. Every parsing, viewing, editing and export step in this plist
              editor runs locally inside your browser — your files are never uploaded to a server.
              The project is open source under the MIT license, so you can audit how your data is
              handled at any time.
            </p>
          ),
        },
      ]}
      faq={[
        {
          q: "Are my plist files uploaded to a server?",
          a: "No. Parsing, viewing, editing and exporting all run locally in your browser. Optional AI profile review sends redacted content only when you explicitly request it.",
        },
        {
          q: "Can this online plist editor open and save binary (bplist00) files?",
          a: "Yes. Binary property lists starting with bplist00 are detected automatically, shown as a readable key / type / value tree, and can be saved back as binary plist, XML plist or JSON.",
        },
        {
          q: "Can I use this plist editor on Windows or Linux without Xcode?",
          a: "Yes. OpenPlist works the same in any modern browser on Windows, Linux and macOS — no Xcode, no plutil and no software installation required.",
        },
        {
          q: "Can I create a new .plist file from scratch or edit raw XML?",
          a: "Yes. Click New to start with an empty root dictionary and add keys in the tree, or edit the XML source directly on the right with live validation.",
        },
        {
          q: "Will this plist editor change my dictionary key order or value types?",
          a: "No. Dictionary key order and explicit types such as integer, real, date, data and UID are preserved in the editor model, though re-exporting regenerates indentation and omits XML comments.",
        },
        {
          q: "Is there a file size limit?",
          a: "There is no server upload limit because files stay on your device. Practical limits depend only on your browser memory and device speed.",
        },
      ]}
      related={[
        { to: "/plist-to-xml", label: "Plist to XML" },
        { to: "/xml-to-plist", label: "XML to plist" },
        { to: "/plist-to-json", label: "Plist to JSON" },
        { to: "/opencore-config-editor", label: "OpenCore config.plist editor" },
        { to: "/how-to-open-plist-on-windows", label: "Open a plist on Windows" },
        { to: "/what-is-a-plist-file", label: "What is a .plist file?" },
      ]}
    />
  );
}
