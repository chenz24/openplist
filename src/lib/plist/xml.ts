import { getErrorLocation } from "../source-location";
import {
  base64ToBytes,
  bytesToBase64,
  type PDictEntry,
  type PValue,
  parseIntegerLiteral,
} from "./types";

const HEADER = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">`;

export function parseXmlPlist(text: string): PValue {
  if (typeof DOMParser === "undefined") {
    throw new Error("XML plist parsing is only available in the browser.");
  }
  const doc = new DOMParser().parseFromString(text, "application/xml");
  const err = doc.getElementsByTagName("parsererror")[0];
  if (err) {
    throw Object.assign(new Error("This file is not valid XML."), {
      sourceLocation: getErrorLocation(err.textContent ?? "", text),
    });
  }
  const root = doc.documentElement;
  const top = root.nodeName === "plist" ? firstElement(root) : root.nodeName ? root : null;
  if (!top) throw new Error("The plist is empty — no root value found.");
  return readElement(top, "Root");
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})$/;
const BASE64_RE = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

function firstElement(el: Element): Element | null {
  for (let i = 0; i < el.childNodes.length; i++) {
    const n = el.childNodes[i]!;
    if (n.nodeType === 1) return n as Element;
  }
  return null;
}

function childElements(el: Element): Element[] {
  const out: Element[] = [];
  for (let i = 0; i < el.childNodes.length; i++) {
    const n = el.childNodes[i]!;
    if (n.nodeType === 1) out.push(n as Element);
  }
  return out;
}

function readElement(el: Element, path: string): PValue {
  const tag = el.nodeName.toLowerCase();
  const text = el.textContent ?? "";
  switch (tag) {
    case "string":
      return { type: "string", value: text };
    case "integer": {
      const trimmed = text.trim();
      const parsed = parseIntegerLiteral(trimmed);
      if (parsed === null) {
        throw new Error(`Invalid <integer> at ${path}: "${trimmed}" (expected a whole number).`);
      }
      return { type: "integer", value: parsed };
    }
    case "real": {
      const trimmed = text.trim();
      const lower = trimmed.toLowerCase();
      if (lower === "nan") return { type: "real", value: Number.NaN };
      if (lower === "inf" || lower === "+inf" || lower === "infinity" || lower === "+infinity")
        return { type: "real", value: Number.POSITIVE_INFINITY };
      if (lower === "-inf" || lower === "-infinity")
        return { type: "real", value: Number.NEGATIVE_INFINITY };
      const parsed = Number(trimmed);
      if (!trimmed || Number.isNaN(parsed)) {
        throw new Error(`Invalid <real> at ${path}: "${trimmed}" (expected a number).`);
      }
      return { type: "real", value: parsed };
    }
    case "true":
      return { type: "boolean", value: true };
    case "false":
      return { type: "boolean", value: false };
    case "date": {
      const trimmed = text.trim();
      const d = new Date(trimmed);
      if (!ISO_DATE_RE.test(trimmed) || Number.isNaN(d.getTime())) {
        throw new Error(
          `Invalid <date> at ${path}: "${trimmed}" (expected ISO 8601 date like 2026-01-01T00:00:00Z).`,
        );
      }
      return { type: "date", value: d };
    }
    case "data": {
      const clean = text.replace(/\s+/g, "");
      if (clean && !BASE64_RE.test(clean)) {
        throw new Error(`Invalid <data> at ${path}: expected valid Base64.`);
      }
      try {
        return { type: "data", value: base64ToBytes(clean) };
      } catch {
        throw new Error(`Invalid <data> at ${path}: expected valid Base64.`);
      }
    }
    case "array":
      return {
        type: "array",
        value: childElements(el).map((child, idx) => readElement(child, `${path}[${idx}]`)),
      };
    case "dict": {
      const entries: PDictEntry[] = [];
      const kids = childElements(el);
      for (let i = 0; i < kids.length; i++) {
        const k = kids[i]!;
        if (k.nodeName.toLowerCase() !== "key") {
          throw new Error(`Invalid <dict> at ${path}: expected <key>, found <${k.nodeName}>.`);
        }
        const keyText = k.textContent ?? "";
        const entryPath = `${path} › ${keyText || "(empty key)"}`;
        const v = kids[i + 1];
        if (!v) {
          throw new Error(`Invalid <dict> at ${entryPath}: missing value after <key>.`);
        }
        if (v.nodeName.toLowerCase() === "key") {
          throw new Error(`Invalid <dict> at ${entryPath}: missing value before next <key>.`);
        }
        entries.push({ key: keyText, value: readElement(v, entryPath) });
        i++;
      }
      return { type: "dict", value: entries };
    }
    default:
      throw new Error(`Unsupported plist tag <${el.nodeName}> at ${path}.`);
  }
}

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function isoDate(d: Date) {
  return d.toISOString().replace(/\.\d{3}Z$/, "Z");
}

function realText(n: number) {
  if (!Number.isFinite(n)) return String(n);
  return Number.isInteger(n) ? n.toFixed(1) : String(n);
}

function writeValue(v: PValue, indent: string, lines: string[]) {
  switch (v.type) {
    case "string":
      lines.push(`${indent}<string>${escapeXml(v.value)}</string>`);
      break;
    case "integer":
      lines.push(
        `${indent}<integer>${typeof v.value === "bigint" ? v.value.toString() : Math.trunc(v.value)}</integer>`,
      );
      break;
    case "real":
      lines.push(`${indent}<real>${realText(v.value)}</real>`);
      break;
    case "boolean":
      lines.push(`${indent}${v.value ? "<true/>" : "<false/>"}`);
      break;
    case "date":
      lines.push(`${indent}<date>${isoDate(v.value)}</date>`);
      break;
    case "data": {
      const b64 = bytesToBase64(v.value);
      if (!b64) {
        lines.push(`${indent}<data></data>`);
        break;
      }
      lines.push(`${indent}<data>`);
      for (let i = 0; i < b64.length; i += 60) lines.push(`${indent}${b64.slice(i, i + 60)}`);
      lines.push(`${indent}</data>`);
      break;
    }
    case "uid":
      lines.push(`${indent}<dict>`);
      lines.push(`${indent}\t<key>CF$UID</key>`);
      lines.push(`${indent}\t<integer>${v.value}</integer>`);
      lines.push(`${indent}</dict>`);
      break;
    case "array":
      if (v.value.length === 0) {
        lines.push(`${indent}<array/>`);
        break;
      }
      lines.push(`${indent}<array>`);
      for (const item of v.value) writeValue(item, `${indent}\t`, lines);
      lines.push(`${indent}</array>`);
      break;
    case "dict":
      if (v.value.length === 0) {
        lines.push(`${indent}<dict/>`);
        break;
      }
      lines.push(`${indent}<dict>`);
      for (const e of v.value) {
        lines.push(`${indent}\t<key>${escapeXml(e.key)}</key>`);
        writeValue(e.value, `${indent}\t`, lines);
      }
      lines.push(`${indent}</dict>`);
      break;
  }
}

export function buildXmlPlist(value: PValue): string {
  const lines: string[] = [HEADER];
  writeValue(value, "", lines);
  lines.push("</plist>", "");
  return lines.join("\n");
}
