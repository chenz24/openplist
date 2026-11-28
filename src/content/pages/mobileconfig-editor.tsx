import { lazy, Suspense } from "react";
import { useLocale, useT } from "@/lib/i18n";

const ProfileAnalyzer = lazy(() =>
  import("@/components/plist/ProfileAnalyzer").then((m) => ({ default: m.ProfileAnalyzer })),
);

import { ToolPage } from "@/components/site/ToolPage";

export function Page() {
  const locale = useLocale();
  const t = useT();
  return (
    <ToolPage
      h1="Mobileconfig Editor"
      tagline="Open any Apple .mobileconfig configuration profile — signed or unsigned — inspect every payload, validate profile keys and download a clean .mobileconfig file in your browser."
      profile
      bullets={[
        "Reads signed .mobileconfig profiles",
        "Configuration profile validation",
        "Edit payloads in a tree",
        "Never uploaded",
      ]}
      sectionWidgets={{
        [locale === "en" ? 0 : 2]: (
          <Suspense fallback={<p role="status">{t.loading_review()}</p>}>
            <ProfileAnalyzer />
          </Suspense>
        ),
      }}
      sections={[
        {
          heading: "AI configuration profile explainer & risk check",
          body: (
            <p className="mb-3">
              Paste a .mobileconfig file or choose one below to get a plain-English explanation of
              every configuration profile payload and potential security risks — trusted root
              certificates, VPN and proxy routing, MDM enrollment rights, non-removable profiles and
              more.
            </p>
          ),
        },
        {
          heading: "What this Mobileconfig editor validates",
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Top-level PayloadType is Configuration, with PayloadContent as an array</li>
              <li>
                Every configuration profile payload has PayloadType, PayloadIdentifier, PayloadUUID
                and PayloadVersion with the right types
              </li>
              <li>No duplicate PayloadUUID or PayloadIdentifier across the .mobileconfig file</li>
              <li>UUID format, PayloadScope values and expiration date in the past</li>
            </ul>
          ),
        },
        {
          heading: "Editing signed .mobileconfig profiles",
          body: (
            <p>
              Configuration profiles exported from Apple Configurator or an MDM are often
              CMS-signed. This Mobileconfig editor unwraps the signature locally to show the profile
              inside and lists signer certificate names. Any edit invalidates the original
              signature, so downloaded .mobileconfig files are unsigned — re-sign them with your own
              certificate before distributing.
            </p>
          ),
        },
      ]}
      faq={[
        {
          q: "Can I create a new .mobileconfig configuration profile?",
          a: "Yes. Click New profile in this Mobileconfig editor for a starter configuration profile with a Wi-Fi payload and fresh UUIDs, then edit or add payloads.",
        },
        {
          q: "Is my .mobileconfig file uploaded anywhere?",
          a: "Viewing, editing and exporting stay in your browser. Only when you explicitly request AI review is redacted profile content sent to the configured AI provider.",
        },
        {
          q: "Does this Mobileconfig editor verify the signature?",
          a: "No — it shows the signer certificate names and the configuration profile content, but does not verify the certificate chain.",
        },
      ]}
      related={[
        { to: "/", label: "Editor" },
        { to: "/mobileprovision-viewer", label: "Provisioning profile viewer" },
        { to: "/what-is-a-plist-file", label: "What is a .plist file?" },
      ]}
    />
  );
}
