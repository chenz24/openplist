import { trustPages } from "../trust";
import type { PageCatalog } from "./types";

const privacy = {
  q: "ファイルはサーバーに送信されますか？",
  a: "表示・編集・書き出しはブラウザー内で処理します。AI プロファイルレビューを自分で実行した場合に限り、機密情報を除去した内容を送信します。",
};
const platforms = {
  q: "Mac や Xcode は必要ですか？",
  a: "不要です。Windows、macOS、Linux のモダンブラウザーで利用できます。",
};

export const ja: PageCatalog = {
  ...trustPages.ja,
  "/": {
    title: "Plist オンラインエディター — XML・バイナリ .plist を開いて編集",
    description:
      "無料のオンライン Plist エディター＆ビューアー。XML、バイナリ (bplist00)、OpenStep の .plist ファイルをブラウザー内で閲覧・編集・変換。Windows・macOS・Linux 対応、アップロード不要。",
    h1: "オンライン Plist エディター",
    tagline:
      "XML・バイナリ (bplist00)・OpenStep に対応した無料のオンライン Plist エディター＆ビューアー。Windows、macOS、Linux のブラウザー上でキー・値・型をそのまま編集でき、Xcode のインストールやアップロードは不要です。",
    bullets: [
      "XML・バイナリ (bplist00)・OpenStep の plist を編集",
      "Xcode 風ツリーと XML・JSON ソースを同期編集",
      "辞書のキー順序と plist 固有の値型を保持",
      "ブラウザー内で完結 — ファイルは外部送信されません",
    ],
    sections: [
      {
        heading: "このオンライン Plist エディターを選ぶ理由",
        body: "Apple のプロパティリストは一般的な JSON や XML より型に厳格で、string、integer、real、boolean、date、data、UID を明確に区別します。汎用のテキストエディターや JSON 変換ツールでは整数が浮動小数点に変わったり、日付やバイナリデータが通常の文字列になったり、辞書のキー順序が崩れたりして Xcode ビルドや macOS 設定が壊れる原因になります。この Plist エディターは各ノードの型と辞書キー順序を保持するため、Git の差分をきれいに保てます。書き出し時は再シリアライズされるため元の空白や XML コメントは保持されません。",
      },
      {
        heading: "ツリー表示とリアルタイムソースを備えた Plist エディター",
        body: "左側の Xcode 風キー・型・値ツリーで項目の追加・リネーム・複製・型変更・削除を行い、右側では XML や JSON のソースを直接編集できます。両ペインはリアルタイムに同期し、元に戻す・やり直す履歴と構文チェックで書き出し前に誤りを検出します。内容確認だけを行いたい場合も高速な Plist ビューアーとして使え、入れ子の辞書・配列を展開して検索ハイライトや値のワンクリックコピー、大きなツリー向けのフォーカスモードを利用でき、XML plist・バイナリ plist・JSON として保存できます。",
      },
      {
        heading: "対応形式：XML・バイナリ (bplist00)・OpenStep",
        body: 'Xcode プロジェクトや Git 管理で標準の XML プロパティリスト (xml1 / <plist version="1.0">)、macOS の環境設定やキャッシュ・iOS バックアップで使われるバイナリプロパティリスト (binary1 / bplist00)、さらに旧形式の OpenStep / ASCII（{ Key = "Value"; }）と .strings ローカライズファイルに対応しています。メモ帳などで文字化けするファイルも、このバイナリ Plist エディターがオブジェクト表を自動デコードし、保存時は正規の bplist00 に再エンコードします。',
      },
      {
        heading: "この Plist エディターで編集できる主な Apple 設定ファイル",
        body: "Xcode の Info.plist（CFBundleShortVersionString や CFBundleVersion の更新、App Review 用プライバシー説明文の追加、URL スキーム確認）、defaults や plutil のオプションを覚えずに編集できる macOS の ~/Library/Preferences や LaunchAgents、キー順序と Base64 <data> を保った OpenCore config.plist の調整、さらに .entitlements・署名済み .mobileconfig・.mobileprovision・.stringsdict の確認と編集に活用できます。",
      },
      {
        heading: "Windows・Linux・macOS 対応のクロスプラットフォーム Plist エディター",
        body: "Windows や Linux には標準のプロパティリスト編集機能がなく、macOS でも 1 つのキーを直すためだけに大容量の Xcode を入れるのは現実的ではありません。OpenPlist は Chrome・Safari・Edge・Firefox でそのまま動く軽量な Plist エディターとして、Xcode Property List Editor や ProperTree、コマンドラインの plutil の手軽な代替になります。",
      },
      {
        heading: "オンラインで安全に .plist を編集する手順",
        body: "1. 上のオンライン Plist エディターに .plist ファイルをドロップする（「新規作成」で空のルート辞書から始めることも可能）と、ステータスバーに XML・bplist00・OpenStep の検出形式が表示されます。元ファイルの控えを残してください。2. ツリーまたはソースでキー・値・型を編集します。検索や元に戻す・やり直すも使え、ソースに構文エラーがある間は Plist エディターが最後の有効なツリーを保ち書き出しを停止します。3. 差分確認には XML plist、対象アプリがバイナリを求める場合は bplist00、スクリプト用には JSON を保存し、対象アプリで動作を確認してください。",
      },
      {
        heading: "ローカル完結のプライバシーとオープンソースの透明性",
        body: "設定ファイルには Team ID、Bundle Identifier、社内エンドポイント、SMBIOS シリアル番号などが含まれることが少なくありません。この Plist エディターでの解析・表示・編集・書き出しはすべてブラウザー内で完結し、ファイルはサーバーへ送信されません。MIT ライセンスのオープンソースとして公開されているため、処理内容をいつでも確認できます。",
      },
    ],
    faq: [
      privacy,
      {
        q: "このオンライン Plist エディターはバイナリ (bplist00) を開いて保存できますか？",
        a: "はい。bplist00 で始まるバイナリ plist を自動判別して読みやすいキー・型・値ツリーで表示し、編集後にバイナリ plist・XML plist・JSON のいずれでも保存できます。",
      },
      {
        q: "Windows や Linux で Xcode なしにこの Plist エディターを使えますか？",
        a: "はい。ブラウザー上で動作する Plist エディターのため、Windows、Linux、macOS のいずれでも Xcode や plutil のインストールなしで同じように利用できます。",
      },
      {
        q: "新しい .plist を一から作成したり XML ソースを直接編集できますか？",
        a: "はい。「新規作成」で空のルート辞書を作ってツリーから項目を追加でき、右側の XML ソースもリアルタイム検証付きで直接編集できます。",
      },
      {
        q: "この Plist エディターで編集するとキー順序や値の型が変わりますか？",
        a: "いいえ。辞書のキー順序や integer・real・date・data・UID といった明示的な型はデータモデル上で保持されます。ただし再書き出し時にインデントは整形され、XML コメントは残りません。",
      },
      {
        q: "ファイルサイズの上限はありますか？",
        a: "ファイルはサーバーへアップロードせずローカルで処理するため、固定のアップロード上限はありません。実用上の上限はお使いのブラウザーのメモリと端末性能に依存します。",
      },
    ],
  },
  "/plist-to-json": {
    title: "Plist → JSON オンライン変換 | OpenPlist",
    description:
      "XML・バイナリ bplist00・OpenStep の plist を整形済み JSON にリアルタイム変換。コピーやダウンロードがブラウザー内で完結します。",
    h1: "Plist → JSON 変換ツール",
    tagline:
      "左側に plist を貼り付けるかドロップすると、右側に整形済み JSON をリアルタイム出力。ワンクリックでコピー・保存できます。",
    bullets: [
      "XML・bplist00・OpenStep に対応",
      "左右分割で JSON を即時出力",
      "ワンクリックでコピー＆保存",
      "ローカル処理・送信なし",
    ],
    sections: [
      {
        heading: "Plist → JSON 変換の手順",
        body: "左側に XML や OpenStep を貼り付けるかバイナリ bplist00 ファイルをドロップすると、右側に整形済みの JSON が即座に表示されます。確認後にワンクリックでコピーするか「JSON をダウンロード」を押してください。",
      },
      {
        heading: "Plist から JSON への型マッピングと制約",
        body: "辞書は JSON オブジェクト、配列は配列になります。JSON は整数と実数を区別せず date・data・UID の型も持たないため、日付は ISO 文字列、data は Base64、UID は数値として出力されます。元の plist の型を保持したい場合は XML またはバイナリ原本を残してください。",
      },
    ],
    faq: [
      privacy,
      {
        q: "バイナリ bplist00 も JSON に変換できますか？",
        a: "はい。バイナリファイルをドロップすると左側に 16 進数プレビュー、右側に整形済み JSON がリアルタイム表示されます。",
      },
      {
        q: "JSON から plist に戻せますか？",
        a: "可能ですが、JSON で失われた型情報は自動復元できません。JSON → Plist 変換ツールを使い、日付・data・数値の型をツリーで再指定してください。",
      },
    ],
  },
  "/json-to-plist": {
    title: "JSON → Plist オンライン変換 | OpenPlist",
    description:
      "JSON を Apple の plist にリアルタイム変換。ツリーで値の型を調整してから XML またはバイナリ bplist00 としてローカル保存できます。",
    h1: "JSON → Plist 変換ツール",
    tagline:
      "左側に JSON を貼り付けると右側に Apple プロパティリストを即時生成。型をツリーで確認してから XML や bplist00 に書き出せます。",
    bullets: [
      "JSON からリアルタイム変換",
      "ツリーで値の型を明示的に調整",
      "XML・バイナリ (bplist00) 出力",
      "ローカル処理・アップロード不要",
    ],
    sections: [
      {
        heading: "JSON → Plist 変換の手順",
        body: "左側の入力欄に JSON を貼り付けるか .json ファイルを開くと、右側に XML plist がリアルタイム生成されます。右側を「ツリー」に切り替えて型を確認し、コピーまたは「XML plist をダウンロード」（バイナリは「他の形式」）から保存します。",
      },
      {
        heading: "JSON から plist への型対応を確認",
        body: "JSON オブジェクトは辞書、配列は配列になります。JSON には日付・data・UID・独立した real 型がないため、必要に応じてツリーで変更してください。plist は null に対応しないため、空値はエラーとして通知します。",
      },
    ],
    faq: [privacy, platforms],
  },
  "/plist-to-xml": {
    title: "Plist → XML オンライン変換 | OpenPlist",
    description:
      "バイナリ bplist00 や OpenStep の plist を読みやすいインデント付き XML にリアルタイム変換。plutil -convert xml1 のブラウザー代替です。",
    h1: "Plist → XML 変換ツール",
    tagline:
      "左側にバイナリ (bplist00) をドロップまたは OpenStep を貼り付けると、右側に整形済みの Apple XML をリアルタイム生成します。",
    bullets: [
      "バイナリ (bplist00)・OpenStep → XML",
      "左右分割で XML を即時出力",
      "値の型とキー順序を保持",
      "ブラウザー内でローカル変換",
    ],
    sections: [
      {
        heading: "Plist → XML 変換の手順",
        body: "左側に OpenStep / XML を貼り付けるかバイナリ .plist ファイルをドロップすると、右側に標準インデントの XML がリアルタイム表示されます（バイナリ時は 16 進数プレビューも表示）。確認後そのままコピーまたは「XML plist をダウンロード」できます。",
      },
      {
        heading: "plutil -convert xml1 のブラウザー代替",
        body: "macOS では plutil -convert xml1 で bplist00 を XML に変換しますが、Windows や Linux には plutil がありません。この Plist → XML 変換ツールなら Xcode や Python を入れずにブラウザーだけで同じ変換を行えます。",
      },
      {
        heading: "出力形式と注意点",
        body: "出力は標準の XML 宣言・Apple PropertyList-1.0 DTD・タブインデント形式になり、値の型と辞書のキー順序を保持します。書式は正規化され、元のコメントや暗号学的署名は保持されないため、原本を残して差分を確認してください。",
      },
    ],
    faq: [
      {
        q: "バイナリ (bplist00) と OpenStep の両方に対応していますか？",
        a: 'はい。bplist00 で始まるバイナリ plist も、旧形式の OpenStep（{ Key = "Value"; }）や .strings ファイルも自動判別して標準 XML plist に変換します。',
      },
      {
        q: "XML からバイナリ plist に戻せますか？",
        a: "はい。ダウンロードメニューの Binary plist (bplist00) を選ぶか、XML → Plist 変換ツールから書き出せます。",
      },
      {
        q: "XML に変換すると値の型は失われますか？",
        a: "string・integer・real・boolean・date・data・array・dict といった通常の型は保持されます。バイナリアーカイブ内の UID は CF$UID 辞書として出力されます。",
      },
    ],
  },
  "/xml-to-plist": {
    title: "XML → Plist オンライン変換 | OpenPlist",
    description:
      "XML プロパティリストの構文を検証し、キーと型をツリーで確認してバイナリ bplist00・整形済み XML・JSON に書き出します。インストール不要。",
    h1: "XML → Plist 変換ツール",
    tagline:
      "左側に XML プロパティリストを貼り付けて即時検証。右側でツリー確認やバイナリ plist (bplist00)・整形 XML・JSON への書き出しが行えます。",
    bullets: [
      "XML → Plist 構文を即時チェック",
      "バイナリ (bplist00) をワンクリック出力",
      "キー順序と値の型を保持",
      "ブラウザー内処理・アップロード不要",
    ],
    sections: [
      {
        heading: "ビルドエラー前に XML plist の構文を検証",
        body: "Apple の XML プロパティリストでは dict 内の各 <key> の直後に 1 つの値要素が必要で、タグの大文字・小文字も厳密です。左側に XML を貼り付けるだけで、タグの不一致や不正な Base64・日付形式を即座に検出できます。",
      },
      {
        heading: "plutil なしでバイナリ plist (bplist00) を生成",
        body: "構文エラーがないことを確認したら、ツールバーの「バイナリ plist (.plist)」から bplist00 ファイルを生成できます（plutil -convert binary1 と同等）。Apple DTD 付きの整形 XML コピーや JSON 出力にも対応します。",
      },
      {
        heading: "plist として有効な XML 構造",
        body: 'すべての XML 文書がそのまま plist になるわけではありません。<plist version="1.0"> をルート要素とし、dict・array・string・integer・real・true/false・date・data などの標準タグを使う必要があります。独自スキーマの XML は事前にこれらのタグへ変換してください。',
      },
    ],
    faq: [
      {
        q: "XML plist をバイナリ plist に変換する理由は？",
        a: "バイナリ plist (bplist00) はサイズが小さく macOS / iOS での読み込みが高速なため、環境設定やシステムキャッシュなど多くの Apple ツールで利用されます。",
      },
      {
        q: "一般的な XML ファイルもそのまま plist に変換できますか？",
        a: "いいえ。Apple の PropertyList-1.0 DTD に沿った XML のみ直接解析できます。独自タグを含む汎用 XML は dict や array など標準の plist 要素へ構造化する必要があります。",
      },
      privacy,
    ],
  },
  "/mobileconfig-editor": {
    title: "Mobileconfig オンラインエディター | OpenPlist",
    description:
      "署名付き・署名なしの .mobileconfig 構成プロファイルをブラウザーで表示・編集・検証。PayloadUUID や必須キー確認と任意の AI リスクレビューに対応。",
    h1: "Mobileconfig エディター",
    tagline:
      "この Mobileconfig エディターで Apple 構成プロファイル (.mobileconfig) のペイロードを検証・編集し、ローカルで書き出せます。",
    bullets: [
      "署名付き .mobileconfig に対応",
      "構成プロファイルの構造検証",
      "ツリーでペイロードを編集",
      "任意の AI 解説・リスク確認",
    ],
    sections: [
      {
        heading: "Mobileconfig エディターの検証対象",
        body: "この Mobileconfig エディターは構成プロファイル内の PayloadType、PayloadIdentifier、PayloadUUID、PayloadVersion、PayloadContent を確認し、値の欠落や重複、有効期限切れを通知します。",
      },
      {
        heading: "署名付き .mobileconfig 構成プロファイルと書き出し",
        body: "署名付き .mobileconfig は構成プロファイルの内容と証明書名を読み取りますが、署名の真正性は検証しません。編集後の .mobileconfig には元の署名が付かないため、配布前に再署名してください。",
      },
      {
        heading: "AI 構成プロファイル解析は任意",
        body: "通常の表示・編集・検証はローカルで行います。AI レビューを実行した場合のみ、構成プロファイル内のパスワードや鍵データをクライアント側で除去してから送信します。",
      },
    ],
    faq: [
      privacy,
      {
        q: "Mobileconfig エディターで有効なら安全にインストールできますか？",
        a: "いいえ。構造の正しさは構成プロファイルの安全性を保証しません。提供元、ペイロード内容、署名、組織ポリシーを確認してください。",
      },
    ],
  },
  "/entitlements-editor": {
    title: "Entitlements オンラインエディター | OpenPlist",
    description:
      "Xcode の .entitlements ファイルをブラウザーで編集・検証。型チェック、関連ドメイン、get-task-allow、Hardened Runtime 例外をローカル確認。",
    h1: "Entitlements エディター",
    tagline:
      "この Entitlements エディターで Xcode のエンタイトルメント (.entitlements) を編集し、署名エラーの原因を事前に検出できます。",
    bullets: [
      ".entitlements の型と値を検証",
      "関連ドメインとエンタイトルメントを確認",
      "デバッグ権限リスクを警告",
      ".entitlements をローカル出力",
    ],
    sections: [
      {
        heading: "Xcode エンタイトルメント (.entitlements) の役割",
        body: "Entitlements（エンタイトルメント）はコード署名に含まれるアプリ権限の宣言で、App Groups、iCloud、プッシュ通知、App Sandbox などに使われます。記述するだけで開発者アカウントに権限が付与されるわけではありません。",
      },
      {
        heading: "この Entitlements エディターで確認できる項目",
        body: "主なエンタイトルメントキーの型、associated-domains の形式、get-task-allow、高リスクな Hardened Runtime 例外を確認します。リリース前にはプロビジョニングプロファイルと最終コード署名も検証してください。",
      },
    ],
    faq: [
      privacy,
      {
        q: "Entitlements エディターで編集すれば機能を使えますか？",
        a: "いいえ。アカウントとプロビジョニングプロファイルに適合する .entitlements エンタイトルメントでアプリを再署名する必要があります。",
      },
    ],
  },
  "/mobileprovision-viewer": {
    title: "Mobileprovision オンラインビューアー | OpenPlist",
    description:
      ".mobileprovision と .provisionprofile をローカル表示。有効期限、チーム、App ID、デバイス、証明書を確認しエンタイトルメントを抽出。",
    h1: "Mobileprovision ビューアー",
    tagline:
      "この Mobileprovision ビューアーで Apple プロビジョニングプロファイル (.mobileprovision) を開き、署名情報を一覧確認できます。",
    bullets: [
      "署名付き .mobileprovision に対応",
      "プロビジョニングプロファイルの期限確認",
      "App ID と許可デバイス一覧",
      "entitlements をワンクリック抽出",
    ],
    sections: [
      {
        heading: "Mobileprovision ビューアーでプロファイル適合性を確認",
        body: ".mobileprovision / .provisionprofile を開くと、この Mobileprovision ビューアーがチーム識別子、App ID、プラットフォーム、許可デバイス、有効期限を表示し、プロビジョニングプロファイルの構造エラーや期限切れを通知します。",
      },
      {
        heading: "抽出は再署名ではありません",
        body: "プロビジョニングプロファイル内部の plist や Entitlements を書き出せますが、出力には元の CMS 署名がありません。Xcode には元の署名済み .mobileprovision ファイルが必要です。",
      },
    ],
    faq: [
      privacy,
      {
        q: "Mobileprovision ビューアーは Apple の署名を検証しますか？",
        a: "いいえ。プロビジョニングプロファイルの内容と証明書名を取り出して表示するだけで、暗号学的な署名検証は行いません。",
      },
    ],
  },
  "/opencore-config-editor": {
    title: "OpenCore config.plist オンラインエディター | OpenPlist",
    description:
      "OpenCore config.plist をブラウザーで編集・検証。kext 順序、パッチ、SMBIOS、SIP、安全設定の確認と Base64 ⇄ 16 進数変換に対応。",
    h1: "OpenCore config.plist エディター",
    tagline:
      "この OpenCore config.plist エディターで EFI/OC/config.plist を検証・編集し、起動エラーの原因となる設定ミスを事前に確認できます。",
    bullets: [
      "OpenCore config.plist を検証",
      "kext 順序とパッチ長をチェック",
      "SMBIOS と安全設定を確認",
      "Base64 ⇄ 16 進数変換ツール内蔵",
    ],
    sections: [
      {
        heading: "OpenCore config.plist のチェック範囲",
        body: "この OpenCore config.plist エディターは 8 つの必須セクション、Lilu kext の読み込み順序、パッチ長、SMBIOS 仮値、SIP、起動セキュリティを確認します。すべての OpenCore バージョンや環境を網羅するものではありません。",
      },
      {
        heading: "OpenCore config.plist の data フィールドを変換",
        body: "Base64・16 進数・リトルエンディアン整数変換ツールで OpenCore config.plist の data 値を確認できます。適用前に起動可能な EFI のバックアップを残し、対応する ocvalidate で最終検証してください。",
      },
    ],
    faq: [
      privacy,
      {
        q: "この OpenCore config.plist エディターは ocvalidate の代わりになりますか？",
        a: "いいえ。よくある OpenCore config.plist のミスを素早く見つける補助ツールであり、最終確認には該当バージョンの ocvalidate を使用してください。",
      },
    ],
  },
  "/strings-editor": {
    title: ".strings オンラインエディター | OpenPlist",
    description:
      "iOS・macOS の Localizable.strings ローカライズファイルをブラウザーで編集・検証。UTF-8 / UTF-16・バイナリ対応、キー順序を保持。",
    h1: ".strings エディター",
    tagline:
      "この .strings エディターで Localizable.strings ローカライズファイルを開き、ツリーで翻訳編集・重複キー検証・.strings 書き出しが行えます。",
    bullets: [
      "UTF-8 / UTF-16・バイナリ .strings 対応",
      "Localizable.strings 重複キー検出",
      "書式プレースホルダーを確認",
      "キー順序を保って .strings 出力",
    ],
    sections: [
      {
        heading: "Localizable.strings ローカライズファイルの形式",
        body: '一般的な .strings ローカライズファイルは "key" = "value"; 形式で記述されますが、Xcode では UTF-16 や XML・バイナリ plist として保存される場合もあります。この .strings エディターはこれらを自動判別し、きれいな Localizable.strings として書き出せます。',
      },
      {
        heading: ".strings 編集時のプレースホルダーと重複キー確認",
        body: "ローカライズ翻訳では %@ や %d などのプレースホルダーを維持してください。この .strings エディターは重複キー・文字列以外の値・空の翻訳を検出します。",
      },
    ],
    faq: [
      privacy,
      {
        q: "UTF-16 の Localizable.strings を開いて .strings に書き戻せますか？",
        a: "はい。UTF-16・UTF-8・バイナリ .strings すべてそのまま読み込め、すべての値が文字列であれば .strings 形式でダウンロードできます。",
      },
    ],
  },
  "/stringsdict-editor": {
    title: ".stringsdict オンラインエディター | OpenPlist",
    description:
      "Apple の .stringsdict 複数形ルールをブラウザーで編集・検証。NSStringLocalizedFormatKey や CLDR 複数形カテゴリを確認し .stringsdict で保存。",
    h1: ".stringsdict エディター",
    tagline:
      "この .stringsdict エディターで iOS・macOS の複数形ルールを検証・編集し、そのまま .stringsdict ファイルとして書き出せます。",
    bullets: [
      ".stringsdict 複数形ルールを検証",
      "NSStringLocalizedFormatKey を確認",
      "CLDR 複数形カテゴリをチェック",
      ".stringsdict を直接ダウンロード",
    ],
    sections: [
      {
        heading: ".stringsdict 複数形ルールの構造",
        body: ".stringsdict ファイルでは NSStringLocalizedFormatKey が %#@変数名@ で複数形ルール辞書を参照し、NSStringFormatSpecTypeKey・NSStringFormatValueTypeKey・one / other などの分岐を定義します。",
      },
      {
        heading: "この .stringsdict エディターで確認できる項目",
        body: "必要な複数形ルールカテゴリは言語ごとに異なります。この .stringsdict エディターは必須の other 欠落、未定義変数、未知のカテゴリや型エラーを検出し、そのまま .stringsdict として保存できます。",
      },
    ],
    faq: [
      privacy,
      {
        q: ".stringsdict エディターは翻訳を自動生成しますか？",
        a: "いいえ。.stringsdict 複数形ルールの編集・検証専用ツールです。実際の翻訳文はシステムのローカライズ API でご確認ください。",
      },
    ],
  },
  "/xcconfig-editor": {
    title: "xcconfig オンラインエディター | OpenPlist",
    description:
      "Xcode の .xcconfig ビルド設定をブラウザーで編集・検証。構文、条件、#include、リスク設定を確認し、コメントと行順序を保持。",
    h1: "xcconfig エディター",
    tagline:
      "この xcconfig エディターで Xcode のビルド設定 (.xcconfig) を表とソースで編集し、コメント・#include・行順序をそのまま保持します。",
    bullets: [
      "表とソースで .xcconfig を同期編集",
      "Xcode ビルド設定の構文・条件を検証",
      "リスクのあるビルド設定を警告",
      "コメントと行順序を保持",
    ],
    sections: [
      {
        heading: "この xcconfig エディターが対応するビルド設定構文",
        body: "各行は KEY = value のビルド設定、// コメント、#include / #include? に対応します。条件付きビルド設定は [sdk=iphoneos*] や [config=Release] のように指定できます。",
      },
      {
        heading: ".xcconfig ビルド設定検証の範囲",
        body: "この xcconfig エディターは真偽値、デプロイ対象、Team ID、注意が必要なビルド設定を確認します。#include 先の読込や Xcode の変数展開は行わないため、最終結果は Xcode で検証してください。",
      },
    ],
    faq: [
      privacy,
      {
        q: "xcconfig エディターでビルド設定の順序やコメントは変わりますか？",
        a: "いいえ。行単位のモデルで .xcconfig ファイルを扱うため、未変更行・コメント・#include をそのまま保持します。",
      },
    ],
  },
  "/how-to-open-plist-on-windows": {
    title: "Windows で .plist を開く方法 — バイナリ plist にも対応",
    description:
      "インストール不要で Windows 上の XML や bplist00 を表示・編集。Windows のメモ帳で文字化けする原因と、読みやすい形式への変換手順を解説します。",
    h1: "Windows で .plist を開く方法",
    tagline:
      "Windows に標準の plist ビューアーはなく、メモ帳でバイナリ plist を開くと文字化けします。このガイドでは Windows で XML・バイナリ .plist を開く 3 つの実用的な方法を解説します。",
    bullets: [
      "Windows 10 / 11 対応",
      "bplist00 と XML に両対応",
      "Mac・Xcode 不要",
      "ローカル処理で安全",
    ],
    sections: [
      {
        heading: "方法 1：Windows のブラウザーで .plist を直接開く",
        body: "Windows の Chrome・Edge・Firefox で OpenPlist を開き、.plist ファイルをドロップまたは選択します。XML とバイナリ (bplist00) はブラウザー内でローカル自動判別され、型付きツリーや整形済み XML として確認・編集し、XML またはバイナリ plist で書き出せます。",
      },
      {
        heading: "まず手元の .plist 形式を確認する",
        body: "Apple プロパティリストには主に 2 つの形式があります。<?xml で始まるものは XML plist (xml1)、bplist00 で始まり Windows のメモ帳で文字化けするものはバイナリ plist (binary1) です。拡張子を .xml に改名してもバイナリの中身は変換されません。",
      },
      {
        heading: "方法 2：Windows のテキストエディターを使う（XML のみ）",
        body: "XML plist であれば Windows のメモ帳・Notepad++・VS Code でそのまま読めます。手動編集では各 <key> の直後に 1 つの値要素を置くこと、<integer> と <real> が別の型であることに注意してください。",
      },
      {
        heading: "方法 3：Windows のコマンドラインで Python plistlib を使う",
        body: "macOS の plutil コマンドは Windows にはありません。Windows に Python が入っていれば、標準ライブラリの plistlib で XML とバイナリ両方の .plist を読み書き・変換でき、スクリプト処理に便利です。",
      },
      {
        heading: "Windows でよく扱われる .plist ファイル",
        body: "Xcode の Info.plist や .entitlements、Hackintosh 向け OpenCore の config.plist、.mobileconfig 構成プロファイル、.mobileprovision、~/Library/Preferences の macOS 環境設定などが代表的です。",
      },
    ],
    faq: [
      privacy,
      {
        q: "Windows で .plist を .xml に改名すれば読めますか？",
        a: "元が XML ならテキストエディターで読めますが、バイナリ (bplist00) の場合は実際の形式変換が必要です。改名だけでは中身は変わりません。",
      },
    ],
  },
  "/what-is-a-plist-file": {
    title: ".plist ファイルとは？Apple プロパティリストの形式と型を解説",
    description:
      ".plist の用途、XML・バイナリ・OpenStep の違い、7 つのデータ型、Windows・macOS・Linux での開き方を解説します。",
    h1: ".plist ファイルとは？",
    tagline:
      "Plist は Apple プロパティリスト (property list) の略で、macOS や iOS の構造化された設定・メタデータに使われる標準形式です。3 つのエンコードとデータ型、開き方をまとめます。",
    bullets: [
      "辞書・配列・7 種類の型付きの値",
      "XML・バイナリ・OpenStep",
      "拡張子だけで形式は決まらない",
      "クロスプラットフォームで安全に表示",
    ],
    sections: [
      {
        heading: ".plist ファイルに何を保存する？",
        body: "Info.plist、macOS の環境設定（~/Library/Preferences）、LaunchAgent、Xcode の entitlements、デバイス構成プロファイルなどに使われます。キーの意味は各アプリが定義するため、同じ .plist 形式でも互換性があるとは限りません。",
      },
      {
        heading: "プロパティリストがサポートする値の型",
        body: "string、integer、real、boolean、date、data、array、dict でデータを表現します。バイナリアーカイブでは UID 参照も使われます。辞書は名前付きキーの順序を保持し、配列は順序付きの項目を格納します。",
      },
      {
        heading: "XML 形式 (xml1)",
        body: "XML plist は <plist> ルート要素と dict、key、string などのタグを使います。直接読めるため Git のバージョン管理やコードレビューに向きますが、タグによりファイル容量は増えます。",
      },
      {
        heading: "バイナリ (bplist00) と OpenStep",
        body: "バイナリ plist は bplist00 で始まり、オブジェクト表と参照でコンパクトに保存します。OpenStep は古いテキスト構文で、波括弧を辞書・丸括弧を配列に使い、.strings ローカライズファイルなどで見られます。",
      },
      {
        heading: ".plist ファイルの開き方と変換",
        body: "macOS では Xcode や plutil を利用できます。Windows や Linux を含むクロスプラットフォーム環境では、OpenPlist を使ってブラウザー内でローカル処理のままツリー確認や XML・バイナリ・JSON への書き出しを行えます。",
      },
    ],
    faq: [
      {
        q: ".plist ファイルは暗号化されていますか？",
        a: "通常は暗号化ではありません。バイナリ形式の文字化けはエンコード方式によるものです。署名付き・暗号化された構成プロファイルのみ別のラッパーが付きます。",
      },
      privacy,
    ],
  },
  "/xml-vs-binary-plist": {
    title: "XML とバイナリ Plist の違い — 形式の比較と変換方法",
    description:
      "読みやすい XML plist (xml1) とコンパクトなバイナリ bplist00 のヘッダー・容量・Git 差分・型保持・相互変換を比較解説します。",
    h1: "XML とバイナリ Plist の違い",
    tagline:
      "XML plist (xml1) とバイナリ plist (bplist00) は同じデータモデルを保存しますが、可読性・容量・適した用途が異なります。比較表と変換手順をまとめました。",
    bullets: [
      "XML とバイナリの比較一覧表",
      "同じデータモデル、2 種類のエンコード",
      "型を保ったまま双方向変換",
      "用途別の使い分け指針",
    ],
    sections: [
      {
        heading: "XML とバイナリ Plist の比較一覧",
        body: "Apple のプロパティリストはデータモデルと保存エンコードを分離しています。xml1 と binary1 (bplist00) は同じ辞書・配列・型付きの値を表現でき、違いはディスク上のシリアライズ方法のみです。",
      },
      {
        heading: "XML plist (xml1) の利点",
        body: "<?xml で始まり通常のテキストエディターで読めるため、Git のコードレビューや行単位の差分比較に適しています。タグで型を確認しやすい一方、ファイルサイズは大きくなります。",
      },
      {
        heading: "バイナリ plist (bplist00) の利点",
        body: "bplist00 で始まり、オブジェクト表・オフセット・インデックスで効率よく保存します。XML より小さく高速に解析できますが、通常のテキストエディターで直接編集すると破損します。",
      },
      {
        heading: "XML とバイナリ Plist を相互変換する方法",
        body: "macOS では plutil -convert xml1 と plutil -convert binary1 が使えます。Windows・Linux や Xcode がない環境では、OpenPlist の Plist → XML / XML → Plist コンバーターを使ってブラウザー内で相互変換できます。",
      },
      {
        heading: "XML とバイナリ Plist はどちらを選ぶべき？",
        body: "Git 管理やレビューが必要な設定（Info.plist、.entitlements、OpenCore config.plist など）は XML を推奨します。システム環境設定やキャッシュ、バイナリ必須のランタイム設定では bplist00 を使います。",
      },
    ],
    faq: [
      {
        q: "バイナリ plist の方が XML より安全ですか？",
        a: "いいえ。bplist00 はコンパクトな保存形式であり、暗号化ではありません。対応するパーサーがあれば誰でも内容を読み取れます。",
      },
      privacy,
    ],
  },
};
