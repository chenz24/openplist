import { describe, expect, test } from "vitest";
import {
  buildStringsFile,
  bytesToHex,
  isConfigurationProfile,
  isEntitlements,
  isOpenCoreConfig,
  isProvisioningProfile,
  isStringsdict,
  newProfile,
  parsePlist,
  parseScalar,
  redactProfile,
  sampleEntitlements,
  sampleOpenCore,
  sampleProvision,
  sampleStrings,
  sampleStringsdict,
  serialize,
  summarizePayloads,
  summarizeProvision,
  validateEntitlements,
  validateOpenCore,
  validateProfile,
  validateProvision,
  validateStrings,
  validateStringsdict,
} from "../src/lib/plist";
import { unwrapSignedProfile } from "../src/lib/plist/cms";
import {
  buildXcconfig,
  editSetting,
  parseXcconfig,
  SAMPLE_XCCONFIG,
  validateXcconfig,
} from "../src/lib/xcconfig";

function encodeUtf16(text: string, endian: "le" | "be"): Uint8Array {
  const out = new Uint8Array(2 + text.length * 2);
  out[0] = endian === "le" ? 0xff : 0xfe;
  out[1] = endian === "le" ? 0xfe : 0xff;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (endian === "le") {
      out[2 + i * 2] = code & 0xff;
      out[2 + i * 2 + 1] = code >> 8;
    } else {
      out[2 + i * 2] = code >> 8;
      out[2 + i * 2 + 1] = code & 0xff;
    }
  }
  return out;
}

describe("Apple file tools", () => {
  test("mobileconfig profile creation, validation, redaction, and chunked CMS unwrap", () => {
    const profile = newProfile();
    expect(isConfigurationProfile(profile)).toBe(true);
    expect(validateProfile(profile)).toEqual([]);
    expect(summarizePayloads(profile)).toHaveLength(1);

    const redacted = redactProfile({
      type: "dict",
      value: [
        { key: "Password", value: { type: "string", value: "s3cr3t" } },
        { key: "PayloadCertificateFileName", value: { type: "string", value: "root.cer" } },
      ],
    });
    expect(redacted.type === "dict" && redacted.value[0]?.value).toEqual({
      type: "string",
      value: "[REDACTED]",
    });

    // Chunked BER OCTET STRING with trailing signature OCTET STRING bytes
    const xml =
      '<?xml version="1.0"?><plist version="1.0"><dict><key>A</key><string>B</string></dict></plist>';
    const enc = new TextEncoder();
    const p1 = enc.encode(xml.slice(0, 40));
    const p2 = enc.encode(xml.slice(40));
    const trailingSig = new Uint8Array([0xde, 0xad, 0xbe, 0xef, 0x01, 0x02]);
    const tlv = (tag: number, body: Uint8Array) => new Uint8Array([tag, body.length, ...body]);
    const concat = (...arrs: Uint8Array[]) => {
      const out = new Uint8Array(arrs.reduce((a, b) => a + b.length, 0));
      let offset = 0;
      for (const a of arrs) {
        out.set(a, offset);
        offset += a.length;
      }
      return out;
    };
    const cmsBlob = tlv(0x30, concat(tlv(0x04, p1), tlv(0x04, p2), tlv(0x04, trailingSig)));
    const unwrapped = unwrapSignedProfile(cmsBlob);
    expect(unwrapped).not.toBeNull();
    expect(new TextDecoder().decode(unwrapped?.content)).toBe(xml);
  });

  test("entitlements detection and diagnostics", () => {
    const sample = sampleEntitlements();
    expect(isEntitlements(sample)).toBe(true);
    const issues = validateEntitlements(sample);
    expect(issues.some((i) => i.level === "warning" && i.message.includes("get-task-allow"))).toBe(
      true,
    );

    const broken = validateEntitlements({
      type: "dict",
      value: [
        { key: "com.apple.security.app-sandbox", value: { type: "string", value: "true" } },
        {
          key: "com.apple.developer.associated-domains",
          value: { type: "array", value: [{ type: "string", value: "https://example.com" }] },
        },
      ],
    });
    expect(broken.filter((i) => i.level === "error")).toHaveLength(2);

    // HealthKit boolean vs HealthKit access string-array entitlements must not collide.
    const healthkitValid = validateEntitlements({
      type: "dict",
      value: [
        { key: "com.apple.developer.healthkit", value: { type: "boolean", value: true } },
        {
          key: "com.apple.developer.healthkit.access",
          value: { type: "array", value: [{ type: "string", value: "health-records" }] },
        },
      ],
    });
    expect(healthkitValid).toEqual([]);

    const healthkitInvalid = validateEntitlements({
      type: "dict",
      value: [
        {
          key: "com.apple.developer.healthkit",
          value: { type: "array", value: [{ type: "string", value: "health-records" }] },
        },
        { key: "com.apple.developer.healthkit.access", value: { type: "boolean", value: true } },
      ],
    });
    expect(healthkitInvalid.filter((i) => i.level === "error")).toHaveLength(2);
  });

  test("provisioning profile summary and validation", () => {
    const prov = sampleProvision();
    expect(isProvisioningProfile(prov)).toBe(true);
    const summary = summarizeProvision(prov);
    expect(summary.kind).toBe("Development");
    expect(summary.appId).toBe("ABCDE12345.com.example.app");
    expect(validateProvision(prov).some((i) => i.message.includes("DeveloperCertificates"))).toBe(
      true,
    );
  });

  test("xcconfig round-trip preservation, editing, and validation", () => {
    const lines = parseXcconfig(SAMPLE_XCCONFIG);
    expect(buildXcconfig(lines)).toBe(SAMPLE_XCCONFIG);
    const issues = validateXcconfig(lines);
    expect(issues.some((i) => i.message.includes("Bitcode"))).toBe(true);
    expect(issues.some((i) => i.message.includes("Testability"))).toBe(true);

    const settingIndex = lines.findIndex((l) => l.kind === "setting" && l.key === "SWIFT_VERSION");
    const target = lines[settingIndex];
    expect(target?.kind).toBe("setting");
    if (target?.kind === "setting") {
      const updated = editSetting(target, { value: "6.0" });
      expect(updated.raw).toBe("SWIFT_VERSION = 6.0");
    }
  });

  test("OpenCore validation and hex data scalar parsing", () => {
    const oc = sampleOpenCore();
    expect(isOpenCoreConfig(oc)).toBe(true);
    const issues = validateOpenCore(oc);
    expect(issues.some((i) => i.message.includes("Lilu.kext"))).toBe(true);
    expect(issues.some((i) => i.message.includes("OpenRuntime.efi"))).toBe(true);

    const prev = { type: "data" as const, value: new Uint8Array() };
    const hexVal = parseScalar("data", "0x07009B3E", prev);
    const angleVal = parseScalar("data", "<07009B3E>", prev);
    expect(hexVal.type === "data" && bytesToHex(hexVal.value)).toBe("07009B3E");
    expect(angleVal.type === "data" && bytesToHex(angleVal.value)).toBe("07009B3E");
  });

  test(".strings round-trip including UTF-16LE and UTF-16BE BOM files", () => {
    const table = sampleStrings();
    const text = buildStringsFile(table);
    expect(validateStrings(table)).toEqual([]);

    for (const input of [text, encodeUtf16(text, "le"), encodeUtf16(text, "be")]) {
      const parsed = parsePlist(input);
      expect(parsed.format).toBe("openstep");
      expect(parsed.value).toEqual(table);
    }
  });

  test(".stringsdict detection, validation, and XML serialization", () => {
    const dict = sampleStringsdict();
    expect(isStringsdict(dict)).toBe(true);
    expect(validateStringsdict(dict)).toEqual([]);
    const xmlBytes = serialize(dict, "xml");
    expect(new TextDecoder().decode(xmlBytes)).toContain("NSStringPluralRuleType");
  });
});
