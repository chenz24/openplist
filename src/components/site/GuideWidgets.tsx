import { useLocale } from "@/lib/i18n";

export function XmlVsBinaryTable() {
  const locale = useLocale();
  const say = (en: string, zh: string, ja: string) => ({ en, zh, ja })[locale];

  const rows: [string, string, string][] = [
    [
      say("Header / signature", "文件头标识", "ファイル先頭"),
      '<?xml version="1.0"?> + <plist>',
      "bplist00 (8-byte magic)",
    ],
    [
      say("Human readability", "人工可读性", "可読性"),
      say(
        "Plain UTF-8 text; readable in any editor",
        "纯 UTF-8 文本，任意文本编辑器可读",
        "UTF-8 テキストで任意のエディターで読める",
      ),
      say(
        "Compact binary; looks like gibberish in Notepad",
        "紧凑二进制，记事本打开显示乱码",
        "バイナリ形式のためメモ帳では文字化け",
      ),
    ],
    [
      say("File size & speed", "体积与解析速度", "サイズと速度"),
      say(
        "Larger on disk; slower text parsing",
        "体积较大，需扫描 XML 标签",
        "サイズが大きめ・テキスト解析が必要",
      ),
      say(
        "Smaller on disk; fast indexed object table",
        "体积更小，按对象表快速随机解析",
        "軽量でオブジェクト表により高速読み込み",
      ),
    ],
    [
      say("Git diff friendliness", "Git 差异对比", "Git 差分"),
      say(
        "Clean line-by-line diffs & code review",
        "支持逐行 diff 与代码评审",
        "行単位の差分比較・レビューに最適",
      ),
      say(
        "Treated as an opaque binary blob",
        "被视为二进制文件，无法直接看 diff",
        "バイナリ扱いとなり差分を確認しにくい",
      ),
    ],
    [
      say("Data types", "支持数据类型", "対応する型"),
      say(
        "All 7 core types (UID uses CF$UID dict)",
        "全部 7 种基础类型（UID 用 CF$UID 字典）",
        "基本 7 型すべて（UID は CF$UID 辞書）",
      ),
      say(
        "All 7 core types plus native NSKeyedArchiver UID",
        "全部 7 种基础类型 + 原生 UID 引用",
        "基本 7 型すべて + ネイティブ UID",
      ),
    ],
    [
      say("Typical usage", "常见场景", "主な用途"),
      say(
        "Info.plist in Git, .entitlements, OpenCore config.plist",
        "Git 仓库中的 Info.plist、.entitlements、OpenCore",
        "Git 管理の Info.plist・.entitlements・OpenCore",
      ),
      say(
        "~/Library/Preferences, system caches, iOS backups",
        "~/Library/Preferences、系统缓存、iOS 备份",
        "~/Library/Preferences・キャッシュ・iOS バックアップ",
      ),
    ],
    [
      say("macOS CLI command", "macOS 转换命令", "macOS コマンド"),
      "plutil -convert xml1 file.plist",
      "plutil -convert binary1 file.plist",
    ],
  ];

  return (
    <div className="overflow-x-auto rounded-lg border border-border/80 bg-card">
      <table className="w-full min-w-[36rem] border-collapse text-left text-[13px]">
        <thead>
          <tr className="border-b border-border/80 bg-surface-raised/80 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            <th scope="col" className="px-3.5 py-2.5 font-medium">
              {say("Aspect", "对比维度", "比較項目")}
            </th>
            <th scope="col" className="px-3.5 py-2.5 font-medium text-type-number">
              XML plist (xml1)
            </th>
            <th scope="col" className="px-3.5 py-2.5 font-medium text-type-binary">
              Binary plist (bplist00)
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {rows.map(([aspect, xmlCol, binCol]) => (
            <tr key={aspect} className="transition-colors hover:bg-accent/40">
              <th scope="row" className="px-3.5 py-2.5 align-top font-medium text-foreground">
                {aspect}
              </th>
              <td className="px-3.5 py-2.5 align-top text-muted-foreground">{xmlCol}</td>
              <td className="px-3.5 py-2.5 align-top text-muted-foreground">{binCol}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
