import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Binary, Cpu, Download, FileJson, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { useLocale } from "@/lib/i18n";
import { localizedPath } from "@/lib/locales";
import { CodeBlock } from "./CodeBlock";

const appleGuide =
  "https://developer.apple.com/library/archive/documentation/Cocoa/Conceptual/PropertyLists/AboutPropertyLists/AboutPropertyLists.html";
const pythonGuide = "https://docs.python.org/3/library/plistlib.html";

function Detail({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow?: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-border/70">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="grid gap-5 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
          <div>
            {eyebrow && (
              <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-primary">
                {eyebrow}
              </p>
            )}
            <h2 className="mt-1 text-[18px] font-semibold leading-snug tracking-tight text-foreground">
              {title}
            </h2>
          </div>
          <div className="min-w-0 space-y-4 text-[14.5px] leading-relaxed text-muted-foreground">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Task-specific, server-rendered examples; the editor above remains the main action. */
export function TaskDetails({ path }: { path: string }) {
  const locale = useLocale();
  const say = (en: string, zh: string, ja: string) => ({ en, zh, ja })[locale];
  const link = (to: string, label: string) => (
    <Link
      to={localizedPath(to, locale)}
      className="font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
    >
      {label}
    </Link>
  );
  const samples = (
    <div className="flex flex-wrap gap-2 pt-1">
      <a
        download
        href="/examples/example-xml.plist"
        className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-surface px-3 py-1.5 font-mono text-[12px] font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
      >
        <Download className="size-3.5 text-primary" aria-hidden="true" />
        example-xml.plist
      </a>
      <a
        download
        href="/examples/example-binary.plist"
        className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-surface px-3 py-1.5 font-mono text-[12px] font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
      >
        <Download className="size-3.5 text-primary" aria-hidden="true" />
        example-binary.plist
      </a>
      <a
        download
        href={path === "/plist-to-json" ? "/examples/plist-output.json" : "/examples/example.json"}
        className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-surface px-3 py-1.5 font-mono text-[12px] font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
      >
        <Download className="size-3.5 text-primary" aria-hidden="true" />
        {path === "/plist-to-json" ? "plist-output.json" : "example.json"}
      </a>
    </div>
  );

  if (path === "/") {
    const cards = [
      {
        to: "/plist-to-xml",
        tag: "bplist00 → xml1",
        Icon: Binary,
        title: say("Convert plist to XML", "Plist 转 XML", "Plist を XML に変換"),
        description: say(
          "Decode bplist00 binary and OpenStep property lists into readable indented XML.",
          "将 bplist00 二进制与 OpenStep 属性列表解码并转换为标准缩进的 XML。",
          "bplist00 バイナリや OpenStep のプロパティリストを整形済み XML に変換。",
        ),
      },
      {
        to: "/plist-to-json",
        tag: ".json",
        Icon: FileJson,
        title: say("Convert plist to JSON", "Plist 转 JSON", "Plist を JSON に変換"),
        description: say(
          "Export XML or binary plists to JSON and review type-mapping rules.",
          "将 XML 或二进制 plist 转换为 JSON，并查看类型映射规则。",
          "XML・バイナリ plist を JSON に変換し、型の対応ルールを確認。",
        ),
      },
      {
        to: "/opencore-config-editor",
        tag: "config.plist",
        Icon: Cpu,
        title: say(
          "OpenCore config.plist editor",
          "OpenCore config.plist 编辑器",
          "OpenCore config.plist エディター",
        ),
        description: say(
          "Edit EFI/OC/config.plist with schema validation and a Base64 ⇄ Hex converter.",
          "编辑 EFI/OC/config.plist，内置结构校验与 Base64 ⇄ Hex 转换器。",
          "EFI/OC/config.plist を構文検証と Base64 ⇄ Hex 変換付きで編集。",
        ),
      },
      {
        to: "/mobileprovision-viewer",
        tag: ".mobileprovision",
        Icon: ShieldCheck,
        title: say("Inspect Apple profiles", "检查 Apple 描述文件", "Apple プロファイルを確認"),
        description: say(
          "Inspect expiry, App ID, devices, certificates and entitlements.",
          "检查有效期、App ID、设备列表、证书和 entitlements。",
          "有効期限、App ID、デバイス、証明書、entitlements を確認。",
        ),
      },
    ];

    return (
      <Detail
        eyebrow={say("Workflows", "专项工具", "専用ツール")}
        title={say("Specialized plist tools", "更多 Plist 专项工具", "用途別の Plist ツール")}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {cards.map(({ to, tag, Icon, title, description }) => (
            <Link
              key={to}
              to={localizedPath(to, locale)}
              className="group flex flex-col rounded-xl border border-border/80 bg-card p-4 transition-all hover:border-primary/60 hover:bg-surface"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex size-8 items-center justify-center rounded-lg border border-border/70 bg-surface-raised text-primary">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="rounded bg-surface-raised px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground">
                    {tag}
                  </span>
                  <ArrowUpRight
                    className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>
              </div>
              <h3 className="mt-3 text-[15px] font-semibold text-foreground">{title}</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                {description}
              </p>
            </Link>
          ))}
        </div>
      </Detail>
    );
  }

  if (path === "/json-to-plist" || path === "/plist-to-json")
    return (
      <>
        <Detail
          eyebrow={say("Example", "示例对照", "サンプル")}
          title={say("Try an input and compare the output", "对照输入与输出", "入力と出力を比較")}
        >
          <p>
            {say(
              "These small synthetic examples contain no personal data. Click Load sample above to see the live conversion and switch to the Tree tab to inspect each field's type.",
              "这些小型示例不包含个人数据。点击上方「加载示例」即可查看实时转换结果，并可切换到树形视图核对各字段类型。",
              "個人情報を含まない小さなサンプルです。上の「サンプルを読み込む」で変換結果を確認し、ツリータブで各フィールドの型も確認できます。",
            )}
          </p>
          {path === "/json-to-plist" ? (
            <div className="grid gap-3">
              <CodeBlock label="JSON">{'{"Name":"Example","Enabled":true,"Count":3}'}</CodeBlock>
              <CodeBlock label="XML plist">
                {
                  "<dict>\n  <key>Name</key><string>Example</string>\n  <key>Enabled</key><true/>\n  <key>Count</key><integer>3</integer>\n</dict>"
                }
              </CodeBlock>
              <p>
                {say(
                  "The XML fragment is wrapped in a complete plist document when downloaded. Strings that look like dates remain strings until you change their type in the tree.",
                  "下载时，XML 片段会放入完整的 plist 文档。看起来像日期的字符串仍是字符串，需要在树中明确修改类型。",
                  "ダウンロード時は XML 断片を完全な plist 文書として出力します。日付のような文字列も、ツリーで型を変更するまでは文字列のままです。",
                )}
              </p>
            </div>
          ) : (
            <div className="grid gap-3">
              <CodeBlock label="XML plist">
                {"<date>2026-01-01T00:00:00Z</date>\n<data>SGk=</data>"}
              </CodeBlock>
              <CodeBlock label="JSON">
                {'{\n  "Created": "2026-01-01T00:00:00.000Z",\n  "Data": "SGk="\n}'}
              </CodeBlock>
              <p>
                {say(
                  "The two XML values are excerpts from the sample's Created and Data fields. JSON cannot tell these strings apart from ordinary text.",
                  "两个 XML 值摘自示例的 Created 和 Data 字段。JSON 无法将这些字符串与普通文本区分。",
                  "XML の値はサンプルの Created と Data フィールドの抜粋です。JSON ではこれらを通常の文字列と区別できません。",
                )}
              </p>
            </div>
          )}
          {samples}
        </Detail>
        <Detail
          eyebrow={say("Type mapping", "类型映射", "型の対応")}
          title={say("Conversion rules and limits", "转换规则与限制", "変換ルールと制限")}
        >
          <div className="overflow-x-auto rounded-lg border border-border/80 bg-card">
            <table className="w-full text-left text-[13.5px]">
              <thead className="border-b border-border/80 bg-surface-raised/80 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-3.5 py-2.5 font-medium">Plist</th>
                  <th className="px-3.5 py-2.5 font-medium">JSON</th>
                  <th className="px-3.5 py-2.5 font-medium">
                    {say("What to check", "需要检查", "確認事項")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {[
                  [
                    "integer / real",
                    "number",
                    say(
                      "1 and 1.0 become the same JSON number; JSON import uses integer for whole numbers.",
                      "1 和 1.0 都是 JSON 数字；导入时整数值映射为 integer。",
                      "1 と 1.0 は同じ JSON 数値です。整数値は integer として取り込みます。",
                    ),
                  ],
                  [
                    "date / data",
                    "string",
                    say(
                      "ISO date / Base64 text. Reverse conversion does not infer their original types.",
                      "ISO 日期 / Base64 文本；反向转换不会推断原类型。",
                      "ISO 日付・Base64 文字列です。逆変換では元の型を推測しません。",
                    ),
                  ],
                  [
                    "UID",
                    "number",
                    say(
                      "The UID tag is lost. XML export uses a CF$UID dictionary; confirm archive compatibility.",
                      "UID 类型标记丢失；XML 导出采用 CF$UID 字典，需确认归档兼容性。",
                      "UID の型は失われます。XML は CF$UID 辞書になるため、アーカイブとの互換性を確認してください。",
                    ),
                  ],
                  [
                    say("No equivalent", "无对应类型", "対応する型なし"),
                    "null",
                    say(
                      "JSON to Plist rejects null instead of silently replacing it.",
                      "JSON 转 Plist 会拒绝 null，不会静默替换。",
                      "JSON → Plist では null を黙って置換せず、エラーにします。",
                    ),
                  ],
                  [
                    "dict",
                    "object",
                    say(
                      "Duplicate keys collapse and numeric-looking keys may reorder in JSON. Use unique keys.",
                      "JSON 中重复键会合并，数字形式的键可能重排。请使用唯一键。",
                      "JSON では重複キーが統合され、数値形式のキーが並び替わる場合があります。キーは一意にしてください。",
                    ),
                  ],
                ].map(([a, b, c]) => (
                  <tr key={a} className="transition-colors hover:bg-accent/40">
                    <td className="px-3.5 py-2.5 font-mono text-[12.5px] text-foreground">{a}</td>
                    <td className="px-3.5 py-2.5 font-mono text-[12.5px] text-type-number">{b}</td>
                    <td className="px-3.5 py-2.5 text-muted-foreground">{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            {say(
              "Numbers use JavaScript precision. JSON imports reject non-finite numbers and integers outside ±9,007,199,254,740,991. Decimal fractions can round; represent exact identifiers or decimals as strings. This tool is not an arbitrary-precision converter.",
              "数字使用 JavaScript 精度。JSON 导入会拒绝非有限数值和超出 ±9,007,199,254,740,991 的整数。小数可能舍入；需要精确保留的标识符或小数请用字符串表示，本工具不是任意精度转换器。",
              "数値は JavaScript の精度を使用します。JSON の非有限値と ±9,007,199,254,740,991 を超える整数は拒否します。小数は丸められる場合があるため、正確な識別子や小数は文字列で表してください。任意精度の変換には対応しません。",
            )}
          </p>
          <p>
            {link(
              "/",
              say(
                "Open the full editor to edit and keep types",
                "前往完整编辑器以保留类型并编辑",
                "フルエディターで型を保って編集",
              ),
            )}{" "}
            ·{" "}
            <a
              href={appleGuide}
              className="font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
            >
              {say(
                "Apple's property-list types",
                "Apple 属性列表类型说明",
                "Apple のプロパティリスト型の説明",
              )}
            </a>
          </p>
        </Detail>
      </>
    );

  if (path === "/plist-to-xml")
    return (
      <Detail
        eyebrow="OpenStep"
        title={say(
          "Convert OpenStep text to XML",
          "将 OpenStep 文本转换为 XML",
          "OpenStep テキストを XML に変換",
        )}
      >
        <CodeBlock label="OpenStep / ASCII">{'{ Name = "Example"; Enabled = YES; }'}</CodeBlock>
        <p>
          {say(
            "OpenStep uses braces, equals signs and semicolons. Legacy scalar tokens such as YES are strings in this parser, not typed booleans. Check types in the tree before exporting XML; comments and original whitespace are not retained.",
            "OpenStep 使用花括号、等号和分号。本解析器把 YES 等旧式标量当作字符串，而不是布尔值。导出 XML 前请检查树中的类型；注释和原始空白不会保留。",
            "OpenStep は波括弧・等号・セミコロンを使います。このパーサーでは YES などのトークンは真偽値ではなく文字列です。XML 出力前に型を確認してください。コメントと元の空白は保持しません。",
          )}
        </p>
        {samples}
        <p>
          {link(
            "/xml-vs-binary-plist",
            say(
              "Compare XML and binary plist formats",
              "对比 XML 与二进制 plist 格式差异",
              "XML とバイナリ plist の違いを比較",
            ),
          )}
        </p>
      </Detail>
    );

  if (path === "/how-to-open-plist-on-windows")
    return (
      <>
        <Detail
          eyebrow="bplist00"
          title={say(
            "Try a real binary file",
            "用真实的二进制文件试一下",
            "バイナリファイルで試す",
          )}
        >
          <p>
            {say(
              "The XML and binary downloads contain the same Name, Enabled, Count, Created and Data fields. The binary version starts with bplist00. Open it in OpenPlist: Name should be Example, Count should be the integer 3, and Data contains the bytes for Hi.",
              "XML 和二进制示例包含相同的 Name、Enabled、Count、Created 和 Data 字段。二进制版本以 bplist00 开头，在 OpenPlist 中打开后，Name 应为 Example，Count 为整数 3，Data 包含 Hi 的字节。",
              "XML とバイナリには同じ Name・Enabled・Count・Created・Data フィールドがあります。バイナリは bplist00 で始まります。OpenPlist で開くと Name は Example、Count は整数 3、Data は Hi のバイト列になります。",
            )}
          </p>
          {samples}
          {path === "/how-to-open-plist-on-windows" && (
            <figure className="space-y-2 pt-2">
              <img
                src={`/guides/open-binary-${locale}.png`}
                width={1280}
                height={720}
                loading="lazy"
                decoding="async"
                className="h-auto w-full rounded-xl border border-border/80 shadow-sm"
                alt={say(
                  "A binary plist opened in OpenPlist, with Name, Count, Created and Data in the tree and XML beside it.",
                  "在 OpenPlist 中打开二进制 plist，左侧显示 Name、Count、Created 和 Data，右侧显示 XML。",
                  "バイナリ plist を開いた OpenPlist。左に Name・Count・Created・Data、右に XML が表示されています。",
                )}
              />
              <figcaption className="text-[13px] text-muted-foreground">
                {say(
                  "After opening the sample: the status bar identifies bplist00, and the tree displays each value's type.",
                  "打开示例后：状态栏识别出 bplist00，属性树显示每个值的类型。",
                  "サンプルを開くと、ステータスバーに bplist00 と表示され、ツリーで各値の型を確認できます。",
                )}
              </figcaption>
            </figure>
          )}
          <p>
            {say(
              "Unreadable characters alone do not mean a file is damaged. A parse error may mean a truncated download, an unsupported format or a file that is not a plist. Renaming the extension does not convert its contents.",
              "乱码本身不代表损坏。解析错误可能来自下载不完整、格式不支持，或文件本来就不是 plist。修改扩展名不会转换文件内容。",
              "文字化けだけでは破損とは判断できません。解析エラーは、不完全なダウンロード、未対応形式、plist ではないファイルなどで起こります。拡張子を変えても内容は変換されません。",
            )}
          </p>
        </Detail>
        <Detail
          eyebrow="CLI / Script"
          title={say("Convert a copy with Python", "用 Python 转换副本", "Python でコピーを変換")}
        >
          <p>
            {say(
              "If Python is installed, its standard plistlib module reads XML and binary plists. This script writes a separate output file; change the paths to match your files.",
              "如果已安装 Python，标准库 plistlib 可读取 XML 和二进制 plist。以下脚本写入单独的输出文件；请按实际文件修改路径。",
              "Python があれば、標準の plistlib で XML とバイナリを読み込めます。このスクリプトは別のファイルに出力します。パスを実際のファイルに変更してください。",
            )}
          </p>
          <CodeBlock label="Python · plistlib">
            {
              'import plistlib\n\nwith open("input.plist", "rb") as source:\n    data = plistlib.load(source)\nwith open("output.plist", "wb") as output:\n    plistlib.dump(data, output, fmt=plistlib.FMT_XML, sort_keys=False)'
            }
          </CodeBlock>
          <p>
            {say(
              "This example covers ordinary property lists. Binary archives containing UID values may not export as standard XML through plistlib. Neither conversion method validates app-specific settings or cryptographic signatures.",
              "此示例适用于普通属性列表。包含 UID 的二进制归档可能无法通过 plistlib 导出标准 XML。格式转换不会验证应用配置或密码学签名。",
              "通常のプロパティリスト向けの例です。UID を含むバイナリアーカイブは plistlib で標準 XML に出力できない場合があります。形式変換ではアプリの設定や暗号学的署名を検証しません。",
            )}
          </p>
          <p>
            <a
              className="font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
              href={pythonGuide}
            >
              Python plistlib
            </a>{" "}
            ·{" "}
            {link(
              "/xml-vs-binary-plist",
              say("Compare XML and binary", "对比 XML 与二进制", "XML とバイナリを比較"),
            )}
          </p>
        </Detail>
      </>
    );
  return null;
}
