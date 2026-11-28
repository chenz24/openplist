import { ToolPage } from "@/components/site/ToolPage";
import { XcconfigEditor } from "@/components/xcconfig/XcconfigEditor";

export function Page() {
  return (
    <ToolPage
      h1="xcconfig Editor"
      tagline="Open an Xcode .xcconfig file, edit build settings in a structured table or raw text, catch configuration mistakes early, and download with comments, includes and line order untouched."
      bullets={[
        "Validates .xcconfig build settings",
        "Flags risky Xcode build flags",
        "Comments & #include order preserved",
        "Never uploaded",
      ]}
      editor={<XcconfigEditor />}
      sections={[
        {
          heading: "What this xcconfig editor validates",
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                Every .xcconfig line is a KEY = value build setting, a {"//"} comment or an #include
                / #include? directive
              </li>
              <li>
                Conditional build settings use Xcode's sdk, arch and config keys, such as
                [sdk=iphoneos*] or [config=Release]
              </li>
              <li>
                Balanced $(VARIABLE) references and duplicate build settings that silently override
                earlier lines
              </li>
              <li>
                YES/NO build settings, deployment targets and SWIFT_VERSION hold valid values;
                DEVELOPMENT_TEAM is a 10-character Team ID
              </li>
              <li>
                Risky Xcode build settings: code signing or Hardened Runtime turned off, unsandboxed
                build scripts, deprecated Bitcode, testability or DEBUG=1 in Release
              </li>
              <li>
                .xcconfig keys that look like secrets (API keys, passwords, tokens) stored in plain
                text
              </li>
            </ul>
          ),
        },
        {
          heading: "How an .xcconfig file stores Xcode build settings",
          body: (
            <p>
              An Xcode configuration file (.xcconfig) is a plain-text file of build settings shared
              across targets and schemes. Unlike Info.plist or .entitlements it is not a property
              list, so this xcconfig editor keeps a line-by-line model: your comments, blank lines
              and #include order stay intact when you download the updated .xcconfig file.
            </p>
          ),
        },
      ]}
      faq={[
        {
          q: "Does this xcconfig editor support $(inherited) and build setting variables?",
          a: "Yes. Variable references in your .xcconfig build settings are kept as-is and checked for balanced parentheses.",
        },
        {
          q: "Are #include .xcconfig files resolved automatically?",
          a: "No — only the .xcconfig file you open is parsed. #include directives are validated for syntax and shown in the build settings table.",
        },
        {
          q: "Is my .xcconfig file uploaded?",
          a: "No. Everything in this xcconfig editor runs locally in your browser.",
        },
      ]}
      related={[
        { to: "/", label: "Editor" },
        { to: "/entitlements-editor", label: "Entitlements editor" },
        { to: "/mobileprovision-viewer", label: "Provisioning profile viewer" },
        { to: "/mobileconfig-editor", label: "Mobileconfig editor" },
      ]}
    />
  );
}
