import { GuidePage } from "@/components/site/GuidePage";

export function Page() {
  return (
    <GuidePage
      h1="How to Open a .plist File on Windows"
      tagline="Windows has no built-in property list viewer, and binary plists look like gibberish in Notepad. Here are three practical ways to open, read and edit a .plist file on Windows — XML or binary (bplist00)."
      bullets={[
        "Works on Windows 10 & Windows 11",
        "Handles binary (bplist00) & XML",
        "No Mac or Xcode needed",
        "100% browser-local option",
      ]}
      primaryCta={{
        to: "/",
        label: {
          en: "Open a .plist file on Windows now",
          zh: "立即在 Windows 浏览器中打开 .plist",
          ja: "今すぐ Windows ブラウザーで .plist を開く",
        },
      }}
      secondaryCta={{
        to: "/plist-to-xml",
        label: {
          en: "Convert binary plist to XML",
          zh: "二进制 plist 转 XML",
          ja: "バイナリ plist を XML に変換",
        },
      }}
      sections={[
        {
          heading: "Option 1 — open a .plist file on Windows in your browser",
          body: (
            <ol className="list-decimal space-y-1.5 pl-5">
              <li>
                Open OpenPlist in Chrome, Edge or Firefox on Windows and drop your{" "}
                <code className="font-mono text-foreground">.plist</code> file onto the page.
              </li>
              <li>
                Read it as a typed key / type / value tree or inspect the indented XML output on the
                right — both XML and binary{" "}
                <code className="font-mono text-foreground">bplist00</code> files decode locally.
              </li>
              <li>Edit any key or value if needed, then download back as XML or binary plist.</li>
            </ol>
          ),
        },
        {
          heading: "First, check which .plist format you have on Windows",
          body: (
            <p>
              Apple property lists come in two common serializations. If the file starts with{" "}
              <code className="font-mono text-foreground">{"<?xml"}</code> and mentions the
              PropertyList-1.0 DTD, it is an XML plist (Apple calls this format{" "}
              <code className="font-mono text-foreground">xml1</code>). If the first bytes are{" "}
              <code className="font-mono text-foreground">bplist00</code> followed by unreadable
              symbols in Windows Notepad, it is a binary plist (
              <code className="font-mono text-foreground">binary1</code>) — a plain text editor on
              Windows cannot decode it directly.
            </p>
          ),
        },
        {
          heading: "Option 2 — Windows text editor (XML plists only)",
          body: (
            <p>
              XML plists open cleanly in Windows Notepad, Notepad++ or VS Code. Be careful editing
              by hand: every <code className="font-mono text-foreground">&lt;key&gt;</code> must be
              followed by exactly one value element, tags are case-sensitive, and{" "}
              <code className="font-mono text-foreground">&lt;integer&gt;1&lt;/integer&gt;</code>{" "}
              and <code className="font-mono text-foreground">&lt;real&gt;1.0&lt;/real&gt;</code>{" "}
              are distinct types in Apple's PropertyListSerialization. A misplaced tag makes the
              entire file unreadable to macOS.
            </p>
          ),
        },
        {
          heading: "Option 3 — Windows command line with Python",
          body: (
            <p>
              On a Mac you would run{" "}
              <code className="font-mono text-foreground">plutil -convert xml1 file.plist</code> to
              turn a binary plist into readable XML — but{" "}
              <code className="font-mono text-foreground">plutil</code> does not exist on Windows.
              With Python installed on Windows, the standard{" "}
              <code className="font-mono text-foreground">plistlib</code> module reads both XML and
              binary files:{" "}
              <code className="font-mono text-foreground">
                python -c "import plistlib,sys;print(plistlib.load(open(sys.argv[1],'rb')))"
                file.plist
              </code>
              . Useful for automation scripts, though slower for interactive inspection than a
              browser tree.
            </p>
          ),
        },
        {
          heading: "Common .plist files people open on Windows",
          body: (
            <p>
              Developers and power users on Windows most often open an Xcode{" "}
              <code className="font-mono text-foreground">Info.plist</code> or{" "}
              <code className="font-mono text-foreground">.entitlements</code> file, an OpenCore{" "}
              <code className="font-mono text-foreground">config.plist</code> for a Hackintosh
              build, a <code className="font-mono text-foreground">.mobileconfig</code>{" "}
              configuration profile, a{" "}
              <code className="font-mono text-foreground">.mobileprovision</code> provisioning
              profile, or macOS preference files from{" "}
              <code className="font-mono text-foreground">~/Library/Preferences</code>.
            </p>
          ),
        },
      ]}
      faq={[
        {
          q: "Do I need to install desktop software to open a .plist file on Windows?",
          a: "No. Modern browsers on Windows 10 and Windows 11 can decode, inspect and re-encode both XML and binary (bplist00) .plist files locally with zero installation.",
        },
        {
          q: "Will my .plist file be uploaded when I open it on Windows?",
          a: "No. Parsing and exporting run entirely inside your browser on Windows — nothing leaves your computer.",
        },
        {
          q: "Can I save a binary plist back in its original format on Windows?",
          a: "Yes — after inspecting or editing in OpenPlist, download it back as either an XML plist (xml1) or a binary plist (bplist00).",
        },
        {
          q: "Why does Windows Notepad show bplist00 and garbage characters?",
          a: "That means the file is a binary plist, Apple's compact binary encoding. Convert it to XML first using the Plist to XML converter or open it directly in OpenPlist.",
        },
      ]}
      related={[
        { to: "/", label: "Editor" },
        { to: "/plist-to-xml", label: "Plist to XML" },
        { to: "/what-is-a-plist-file", label: "What is a .plist file?" },
        { to: "/xml-vs-binary-plist", label: "XML vs binary plist" },
      ]}
    />
  );
}
