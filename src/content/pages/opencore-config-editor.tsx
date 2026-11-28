import { DataConverter } from "@/components/plist/DataConverter";
import { ToolPage } from "@/components/site/ToolPage";
import { useLocale } from "@/lib/i18n";

export function Page() {
  const locale = useLocale();
  return (
    <ToolPage
      h1="OpenCore config.plist Editor"
      tagline="Drop your EFI/OC/config.plist into this OpenCore config.plist editor to inspect it in a tree, catch Hackintosh boot mistakes, and download with key order and data types intact."
      kind="opencore"
      bullets={[
        "Validates OpenCore config.plist schema",
        "Checks kext order & SMBIOS",
        "Built-in Base64 ⇄ Hex converter",
        "Never uploaded",
      ]}
      sectionWidgets={{ [locale === "en" ? 0 : 1]: <DataConverter /> }}
      sections={[
        {
          heading: "Base64 ⇄ Hex converter for OpenCore config.plist data",
          body: (
            <p>
              OpenCore guides such as Dortania list values like AAPL,ig-platform-id in hex, while
              config.plist stores them as Base64{" "}
              <code className="font-mono text-foreground">&lt;data&gt;</code>. Convert here, or type
              a hex value straight into any data field in this OpenCore config.plist editor as{" "}
              <code className="font-mono text-foreground">0x07009B3E</code> or{" "}
              <code className="font-mono text-foreground">&lt;07009B3E&gt;</code>.
            </p>
          ),
        },
        {
          heading: "What this OpenCore config.plist editor validates",
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                All eight OpenCore config.plist sections exist and are dictionaries: ACPI, Booter,
                DeviceProperties, Kernel, Misc, NVRAM, PlatformInfo, UEFI
              </li>
              <li>
                Entries in ACPI, Booter, Kernel, Misc › Tools and UEFI › Drivers have required
                fields and valid Darwin MinKernel/MaxKernel versions
              </li>
              <li>
                Lilu.kext loads before its plugins (WhateverGreen, VirtualSMC, AppleALC…); flags
                duplicate kexts, SSDTs and drivers
              </li>
              <li>Patch Find/Replace lengths match; Mask/ReplaceMask lengths are valid</li>
              <li>UEFI › Drivers use the dictionary format and include OpenRuntime.efi</li>
              <li>SMBIOS: sample serial, MLB, UUID or ROM left in place; ROM is 6 bytes</li>
              <li>
                Security: Vault, DmgLoading and SecureBootModel values; SIP (csr-active-config) and
                boot-args that weaken security
              </li>
              <li>
                Leftover #WARNING keys from Sample.plist; DeviceProperties keys that are not PCI
                paths
              </li>
            </ul>
          ),
        },
      ]}
      faq={[
        {
          q: "Does this OpenCore config.plist editor replace ocvalidate?",
          a: "No. It catches common OpenCore config.plist mistakes instantly in the browser, but ocvalidate from your exact OpenCore release remains the reference check.",
        },
        {
          q: "Is my OpenCore SMBIOS serial number uploaded?",
          a: "No. Your config.plist is read and edited locally in your browser, so SMBIOS values never leave your computer.",
        },
        {
          q: "Can I edit OpenCore config.plist on Windows?",
          a: "Yes — this OpenCore config.plist editor works in any modern browser on Windows, Linux or macOS without installing ProperTree or Python.",
        },
      ]}
      related={[
        { to: "/", label: "Editor" },
        { to: "/how-to-open-plist-on-windows", label: "Open a plist on Windows" },
        { to: "/xcconfig-editor", label: "xcconfig editor" },
      ]}
    />
  );
}
