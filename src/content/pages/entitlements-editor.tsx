import { EntitlementsGuide } from "@/components/site/SigningGuides";
import { ToolPage } from "@/components/site/ToolPage";

export function Page() {
  return (
    <ToolPage
      h1="Entitlements Editor"
      tagline="Open an Xcode .entitlements file, edit app capabilities in a tree, catch code-signing mistakes early, and download a clean .entitlements file with key order preserved."
      kind="entitlements"
      sectionWidgets={{ 0: <EntitlementsGuide /> }}
      bullets={[
        "Checks .entitlements types & values",
        "Flags risky signing exceptions",
        "Key order preserved",
        "Never uploaded",
      ]}
      sections={[
        {
          heading: "What this Entitlements editor checks",
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                Boolean Xcode entitlements (App Sandbox, network, hardened runtime) are real
                booleans, not strings
              </li>
              <li>
                Array entitlements such as keychain-access-groups and application-groups contain
                only strings
              </li>
              <li>
                Associated domains carry a service prefix (applinks:, webcredentials:) and no
                http://
              </li>
              <li>
                aps-environment is development or production; get-task-allow is flagged for release
                builds
              </li>
              <li>
                Hardened-runtime exceptions like disable-library-validation are flagged as security
                risks
              </li>
              <li>Sandbox permission keys without com.apple.security.app-sandbox enabled</li>
            </ul>
          ),
        },
      ]}
      faq={[
        {
          q: "How can I inspect Xcode entitlements on a signed app?",
          a: "On macOS, run codesign --display --entitlements - --xml /path/to/App.app > app.entitlements, then open app.entitlements in this Entitlements editor to inspect the signed claims.",
        },
        {
          q: "Does this Entitlements editor support Xcode variables like $(AppIdentifierPrefix)?",
          a: "Yes. Build-setting variables inside .entitlements files are kept as-is and not reported as errors.",
        },
        {
          q: "Is my .entitlements file uploaded?",
          a: "No. Everything in this Entitlements editor runs locally in your browser.",
        },
      ]}
      related={[
        { to: "/mobileprovision-viewer", label: "Provisioning profile viewer" },
        { to: "/mobileconfig-editor", label: "Mobileconfig editor" },
        { to: "/xcconfig-editor", label: "xcconfig editor" },
        { to: "/", label: "Editor" },
      ]}
    />
  );
}
