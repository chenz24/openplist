import { ProvisioningGuide } from "@/components/site/SigningGuides";
import { ToolPage } from "@/components/site/ToolPage";

export function Page() {
  return (
    <ToolPage
      h1="Mobileprovision Viewer"
      tagline="Drop a .mobileprovision or .provisionprofile into this Mobileprovision viewer to inspect its provisioning profile type, expiry date, team, App ID, devices, certificates and entitlements."
      kind="provision"
      sectionWidgets={{ 0: <ProvisioningGuide /> }}
      bullets={[
        "Reads signed .mobileprovision files",
        "Provisioning profile expiry & device checks",
        "Extract embedded entitlements",
        "Never uploaded",
      ]}
      sections={[
        {
          heading: "What this Mobileprovision viewer checks",
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Provisioning profile expired, or expiring within 30 days</li>
              <li>
                Required keys present with the right types (UUID, TeamIdentifier,
                DeveloperCertificates…)
              </li>
              <li>Provisioning profile type: Development, Ad Hoc, App Store or Enterprise</li>
              <li>Duplicate device UDIDs and empty certificate lists</li>
              <li>Embedded entitlements, including App ID and Team ID mismatches</li>
            </ul>
          ),
        },
        {
          heading: "Inspecting vs editing .mobileprovision files",
          body: (
            <p>
              Every Apple provisioning profile is cryptographically signed. This Mobileprovision
              viewer unwraps the CMS envelope locally so you can inspect, diff or extract embedded
              entitlements, while Xcode and devices always require the original signed
              .mobileprovision file.
            </p>
          ),
        },
      ]}
      faq={[
        {
          q: "Where do I find .mobileprovision provisioning profiles?",
          a: "On macOS they live in ~/Library/MobileDevice/Provisioning Profiles (or ~/Library/Developer/Xcode/UserData/Provisioning Profiles in newer Xcode). Inside an .ipa, look for embedded.mobileprovision.",
        },
        {
          q: "Does this Mobileprovision viewer verify the Apple signature?",
          a: "No — it shows the signer names and provisioning profile contents, but does not verify the certificate chain.",
        },
        {
          q: "Is my provisioning profile uploaded?",
          a: "No. Everything in this Mobileprovision viewer runs locally in your browser.",
        },
      ]}
      related={[
        { to: "/entitlements-editor", label: "Entitlements editor" },
        { to: "/mobileconfig-editor", label: "Mobileconfig editor" },
        { to: "/xcconfig-editor", label: "xcconfig editor" },
        { to: "/", label: "Editor" },
      ]}
    />
  );
}
