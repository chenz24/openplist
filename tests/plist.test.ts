import { readFile } from "node:fs/promises";
import { afterEach, expect, test } from "vitest";
import { buildXmlPlist, fromJsonPreservingTypes, parseXmlPlist, toJson } from "../src/lib/plist";
import { buildBinaryPlist, parseBinaryPlist } from "../src/lib/plist/binary";
import { CONVERSION_SAMPLE } from "../src/lib/plist/conversion";
import type { PValue } from "../src/lib/plist/types";

/** Minimal XML DOMParser shim for Node Vitest runs of parseXmlPlist. */
function installXmlDomParser() {
  const original = globalThis.DOMParser;

  interface FakeNode {
    nodeType: number;
    nodeName: string;
    childNodes: FakeNode[];
    textContent: string;
  }

  function parseSimpleXml(xml: string): FakeNode {
    const cleaned = xml
      .replace(/<\?[\s\S]*?\?>/g, "")
      .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
      .replace(/<!--[\s\S]*?-->/g, "")
      .trim();
    const stack: FakeNode[] = [
      { nodeType: 9, nodeName: "#document", childNodes: [], textContent: "" },
    ];
    const tokenRe = /<(\/?)([A-Za-z_][\w:.-]*)([^>]*?)(\/?)>|([^<]+)/g;
    let match: RegExpExecArray | null = tokenRe.exec(cleaned);
    while (match) {
      const [, isClose, tagName, , selfClose, text] = match;
      const parent = stack[stack.length - 1];
      if (!parent) break;
      if (text !== undefined) {
        parent.childNodes.push({
          nodeType: 3,
          nodeName: "#text",
          childNodes: [],
          textContent: text,
        });
      } else if (isClose) {
        stack.pop();
      } else if (tagName) {
        const el: FakeNode = { nodeType: 1, nodeName: tagName, childNodes: [], textContent: "" };
        parent.childNodes.push(el);
        if (!selfClose) stack.push(el);
      }
      match = tokenRe.exec(cleaned);
    }
    const computeText = (node: FakeNode): string => {
      if (node.nodeType === 3) return node.textContent;
      node.textContent = node.childNodes.map(computeText).join("");
      return node.textContent;
    };
    const root = stack[0]?.childNodes.find((n) => n.nodeType === 1);
    if (!root) throw new Error("Empty XML root");
    computeText(root);
    return root;
  }

  globalThis.DOMParser = class {
    parseFromString(text: string) {
      const root = parseSimpleXml(text);
      return {
        documentElement: root,
        getElementsByTagName: () => [],
      } as unknown as Document;
    }
  } as unknown as typeof DOMParser;

  return () => {
    globalThis.DOMParser = original;
  };
}

let restoreDomParser: (() => void) | null = null;
afterEach(() => {
  restoreDomParser?.();
  restoreDomParser = null;
});

test("binary round trips preserve key order and distinct plist value types", () => {
  const doc: PValue = {
    type: "dict",
    value: [
      { key: "z-first", value: { type: "integer", value: 1 } },
      { key: "a-second", value: { type: "real", value: 1 } },
      { key: "unicode", value: { type: "string", value: "你好 🍎" } },
      {
        key: "nested",
        value: {
          type: "array",
          value: [
            { type: "boolean", value: false },
            { type: "date", value: new Date("2026-01-01T00:00:00Z") },
            { type: "data", value: new Uint8Array([0, 128, 255]) },
            { type: "uid", value: 42 },
          ],
        },
      },
    ],
  };
  expect(parseBinaryPlist(buildBinaryPlist(doc))).toEqual(doc);
});

test("64-bit and unsigned 64-bit integers survive binary, XML, and JSON serialization without precision loss", () => {
  restoreDomParser = installXmlDomParser();
  const doc: PValue = {
    type: "dict",
    value: [
      { key: "unsafePos", value: { type: "integer", value: 9007199254740993n } },
      { key: "unsafeNeg", value: { type: "integer", value: -9007199254740993n } },
      { key: "maxInt64", value: { type: "integer", value: 9223372036854775807n } },
      { key: "minInt64", value: { type: "integer", value: -9223372036854775808n } },
      { key: "maxUint64", value: { type: "integer", value: 18446744073709551615n } },
    ],
  };

  // Binary round-trip
  const binRoundTrip = parseBinaryPlist(buildBinaryPlist(doc));
  expect(binRoundTrip).toEqual(doc);

  // XML round-trip
  const xml = buildXmlPlist(doc);
  expect(xml).toContain("<integer>9007199254740993</integer>");
  expect(xml).toContain("<integer>18446744073709551615</integer>");
  expect(parseXmlPlist(xml)).toEqual(doc);

  // JSON output preserves exact integer digits
  const json = toJson(doc);
  expect(json).toContain('"unsafePos": 9007199254740993');
  expect(json).not.toContain("9007199254740992");
});

test("JSON source editing preserves untouched date, data, real, uid, and 64-bit integer types", async () => {
  restoreDomParser = installXmlDomParser();
  const exampleXml = await readFile("public/examples/example-xml.plist", "utf8");
  const original = parseXmlPlist(exampleXml);
  expect(original).toEqual(CONVERSION_SAMPLE);

  // Edit only Name in JSON view, mimicking the user editing in JSON tab then switching back to XML.
  const editedJson = toJson(original).replace('"Example"', '"Renamed"');
  const merged = fromJsonPreservingTypes(editedJson, original);
  expect(merged).toEqual({
    type: "dict",
    value: [
      { key: "Name", value: { type: "string", value: "Renamed" } },
      { key: "Enabled", value: { type: "boolean", value: true } },
      { key: "Count", value: { type: "integer", value: 3 } },
      { key: "Created", value: { type: "date", value: new Date("2026-01-01T00:00:00Z") } },
      { key: "Data", value: { type: "data", value: new Uint8Array([72, 105]) } },
    ],
  });

  // Also preserves real, uid, and 64-bit bigint when editing a sibling string key.
  const rich: PValue = {
    type: "dict",
    value: [
      { key: "Label", value: { type: "string", value: "Before" } },
      { key: "Scale", value: { type: "real", value: 1 } },
      { key: "Ref", value: { type: "uid", value: 7 } },
      { key: "BigId", value: { type: "integer", value: 9007199254740993n } },
    ],
  };
  const editedRich = toJson(rich).replace('"Before"', '"After"');
  expect(fromJsonPreservingTypes(editedRich, rich)).toEqual({
    type: "dict",
    value: [
      { key: "Label", value: { type: "string", value: "After" } },
      { key: "Scale", value: { type: "real", value: 1 } },
      { key: "Ref", value: { type: "uid", value: 7 } },
      { key: "BigId", value: { type: "integer", value: 9007199254740993n } },
    ],
  });
});

test("XML parser rejects invalid integer, real, date, data, and malformed dict entries instead of coercing", () => {
  restoreDomParser = installXmlDomParser();
  const wrap = (body: string) =>
    `<?xml version="1.0" encoding="UTF-8"?><plist version="1.0"><dict>${body}</dict></plist>`;

  expect(() => parseXmlPlist(wrap("<key>Count</key><integer>abc</integer>"))).toThrow(
    /Invalid <integer> at Root › Count/,
  );
  expect(() => parseXmlPlist(wrap("<key>Count</key><integer>12.5</integer>"))).toThrow(
    /Invalid <integer> at Root › Count/,
  );
  expect(() => parseXmlPlist(wrap("<key>Created</key><date>oops</date>"))).toThrow(
    /Invalid <date> at Root › Created/,
  );
  expect(() => parseXmlPlist(wrap("<key>Ratio</key><real>nope</real>"))).toThrow(
    /Invalid <real> at Root › Ratio/,
  );
  expect(() => parseXmlPlist(wrap("<key>Payload</key><data>not!!base64</data>"))).toThrow(
    /Invalid <data> at Root › Payload/,
  );
  expect(() => parseXmlPlist(wrap("<key>Orphan</key>"))).toThrow(/Invalid <dict> at Root › Orphan/);
});
