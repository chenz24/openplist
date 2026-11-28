import { trustPages } from "../trust";
import type { PageCatalog } from "./types";

const privacy = {
  q: "文件会上传到服务器吗？",
  a: "查看、编辑和导出都在浏览器本地进行。仅当你主动使用 AI 配置描述文件审查时，才会发送脱敏后的内容。",
};
const platforms = {
  q: "需要 Mac 或 Xcode 吗？",
  a: "不需要。使用 Windows、macOS 或 Linux 上的现代浏览器即可。",
};

export const zh: PageCatalog = {
  ...trustPages.zh,
  "/": {
    title: "Plist 在线编辑器 — 打开与编辑 XML 或二进制 .plist 文件",
    description:
      "免费在线 Plist 编辑器与查看器。在浏览器中打开、编辑和转换 XML、二进制 (bplist00) 与 OpenStep .plist 文件，支持 Windows、macOS 和 Linux，无需 Xcode，本地处理不上传。",
    h1: "在线 Plist 编辑器",
    tagline:
      "免费在线 Plist 编辑器与查看器，支持 XML、二进制 (bplist00) 和 OpenStep .plist 文件。直接在浏览器中编辑键、值和类型，支持 Windows、macOS 与 Linux，无需安装 Xcode，文件不上传。",
    bullets: [
      "编辑 XML、二进制 (bplist00) 与 OpenStep plist",
      "类 Xcode 树形视图与 XML / JSON 源码同步",
      "严格保留字典键顺序和 plist 值类型",
      "100% 浏览器本地处理，文件不上传",
    ],
    sections: [
      {
        heading: "为什么选择这款在线 Plist 编辑器",
        body: "Apple 属性列表比普通 JSON 或通用 XML 更严格，每个值都区分 string、integer、real、boolean、date、data 与 UID 类型。普通文本编辑器或 JSON 转换工具容易把整数变成小数、把日期和二进制数据扁平化为字符串，甚至打乱字典键顺序，导致 Xcode 构建或 macOS 配置异常。这款 Plist 编辑器在数据模型中为每个节点保留显式类型并维持字典键顺序，让 Git 差异对比保持清晰。导出会重新生成文档，因此不会保留原始缩进和 XML 注释，替换关键文件前建议先检查差异。",
      },
      {
        heading: "集树形视图与源码视图于一体的 Plist 编辑器",
        body: "在左侧类 Xcode 键／类型／值树中直接新增、重命名、复制、切换类型或删除条目，或在右侧直接修改 XML 与 JSON 源码。两侧视图实时同步，支持完整撤销／重做以及实时语法校验，导出前就能定位错误标签。若只需要阅读文件，同一个界面也是高效的在线 Plist 查看器：拖入文件即可展开多层嵌套字典和数组，搜索高亮目标键或值、一键复制单个值、切换专注模式查看大型树结构，并导出为 XML plist、二进制 plist 或 JSON。",
      },
      {
        heading: "支持三大 Plist 格式：XML、二进制 (bplist00) 与 OpenStep",
        body: '支持 Xcode 项目和代码仓库常见的 XML 属性列表 (xml1，即 <plist version="1.0">)、macOS 偏好设置与 iOS 备份常用的二进制属性列表 (binary1 / bplist00)，以及旧式 OpenStep / ASCII（{ Key = "Value"; }）和 .strings 本地化文件。用记事本或普通编辑器打开 bplist00 往往看到乱码，而这款二进制 Plist 编辑器会自动解码对象表并在下载时重新编码为标准 bplist00 文件。',
      },
      {
        heading: "适合用这款 Plist 编辑器处理的常见 Apple 配置文件",
        body: "你可以快速更新 Xcode 的 Info.plist（如修改 CFBundleShortVersionString / CFBundleVersion、添加 App Review 隐私权限描述或检查 URL Scheme）；在无需记忆 defaults 或 plutil 参数的情况下编辑 macOS ~/Library/Preferences 与 LaunchAgents 配置；跨平台修改 OpenCore config.plist 并保持键顺序与 Base64 <data> 字节完整；以及检查 .entitlements、已签名 .mobileconfig、.mobileprovision 和 .stringsdict 文件。",
      },
      {
        heading: "面向 Windows、Linux 和 macOS 的跨平台 Plist 编辑器",
        body: "Windows 和 Linux 原生不支持属性列表，而在 macOS 上仅为改一个键去安装几十 GB 的 Xcode 也过于笨重。OpenPlist 在 Chrome、Safari、Edge 和 Firefox 中开箱即用，无需安装任何软件，即可替代 Xcode 属性列表编辑器、ProperTree 或命令行 plutil，随时在线打开、修改或转换 .plist 文件。",
      },
      {
        heading: "在线安全编辑 .plist 文件的步骤",
        body: "第一步：将 .plist 文件拖入上方在线 Plist 编辑器（或点击“新建”从空根字典开始），在状态栏确认识别出的格式（XML、bplist00 或 OpenStep），并保留原文件备份。第二步：在树形视图或源码区修改键、值和类型，大文件可用搜索快速定位，误操作可随时撤销／重做；源码语法无效时，Plist 编辑器会保留最后一次有效的树并暂停导出。第三步：需要代码评审时下载 XML plist，目标应用要求二进制时下载 bplist00，或导出 JSON，并在目标应用中测试确认。",
      },
      {
        heading: "本地优先的隐私保护与开源透明",
        body: "配置文件往往包含 Team ID、Bundle Identifier、内部接口地址或 SMBIOS 序列号。这款 Plist 编辑器的所有解析、查看、编辑和导出都在浏览器本地完成，文件绝不会上传到服务器。项目以 MIT 许可证开源，任何人都可以随时审查数据处理逻辑。",
      },
    ],
    faq: [
      privacy,
      {
        q: "这款在线 Plist 编辑器能打开和保存二进制 (bplist00) 文件吗？",
        a: "可以。以 bplist00 开头的二进制 plist 会被自动识别并显示为可读的键／类型／值树，修改后可直接保存回二进制 plist、XML plist 或 JSON。",
      },
      {
        q: "在 Windows 或 Linux 上没有 Xcode 也能用这款 Plist 编辑器吗？",
        a: "可以。这款基于浏览器的 Plist 编辑器在 Windows、Linux 和 macOS 上体验一致，无需 Xcode、plutil 或安装任何桌面软件。",
      },
      {
        q: "可以从零创建新 .plist 文件或直接编辑原始 XML 吗？",
        a: "可以。点击“新建”即可生成空根字典并逐项添加键值，也可以在右侧源码区直接编辑 XML，编辑器会实时校验语法。",
      },
      {
        q: "使用这款 Plist 编辑器会改变字典键顺序或值类型吗？",
        a: "不会。字典键顺序以及 integer、real、date、data、UID 等显式类型都会在编辑器数据模型中保留；不过重新导出会生成规范缩进且不保留 XML 注释。",
      },
      {
        q: "对文件大小有限制吗？",
        a: "因为文件完全在本地处理，没有服务器上传大小限制。实际可处理大小取决于你的浏览器内存和设备性能。",
      },
    ],
  },
  "/plist-to-json": {
    title: "Plist 转 JSON 在线转换器 | OpenPlist",
    description:
      "免费将 XML、bplist00 二进制或 OpenStep 属性列表实时转换为格式化 JSON。支持一键复制或下载，100% 浏览器本地处理不上传。",
    h1: "Plist 转 JSON 转换器",
    tagline:
      "左侧粘贴或拖入 XML、二进制 (bplist00) 或 OpenStep 属性列表，右侧实时输出格式化 JSON，一键复制或下载。",
    bullets: [
      "支持 XML / bplist00 / OpenStep",
      "左右实时对照输出 JSON",
      "一键复制或下载 .json",
      "100% 本地处理不上传",
    ],
    sections: [
      {
        heading: "在线 Plist 转 JSON 步骤",
        body: "在左侧输入栏直接粘贴 XML / OpenStep，或拖入二进制 bplist00 文件，这款 Plist 转 JSON 转换器会在右侧实时生成缩进 JSON。确认后可直接点击复制用于脚本和接口调试，或点击“下载 JSON”。",
      },
      {
        heading: "Plist 转 JSON 的类型映射与限制",
        body: "嵌套字典映射为 JSON 对象，数组映射为 JSON 数组。JSON 不区分整数与实数，也没有 date、data 或 UID 类型：日期会输出为 ISO 时间字符串，data 输出为 Base64，UID 输出为数字。需要无损保留 plist 类型时，请保留原始 XML 或二进制文件。",
      },
    ],
    faq: [
      privacy,
      {
        q: "这款 Plist 转 JSON 工具支持二进制 bplist00 吗？",
        a: "支持。拖入 bplist00 文件后，左侧会展示文件信息与十六进制预览，右侧实时输出格式化 JSON。",
      },
      {
        q: "能把 JSON 再转回 plist 吗？",
        a: "可以，使用 JSON 转 Plist 转换器并在树形视图中手动恢复日期、data 或 real 类型。",
      },
    ],
  },
  "/json-to-plist": {
    title: "JSON 转 Plist 在线转换器 | OpenPlist",
    description:
      "将 JSON 实时转换为 Apple 属性列表，在树形视图中调整每个值的类型后导出 XML 或二进制 bplist00，免费且本地不上传。",
    h1: "JSON 转 Plist 转换器",
    tagline:
      "左侧粘贴或拖入 JSON，右侧实时生成标准 Apple 属性列表，支持在树形视图中确认值类型并导出 XML 或二进制 bplist00。",
    bullets: [
      "左右实时 JSON 转 Plist",
      "树形视图微调值类型",
      "导出 XML 或二进制 bplist00",
      "浏览器本地处理不上传",
    ],
    sections: [
      {
        heading: "如何在线完成 JSON 转 Plist",
        body: "在左侧直接粘贴 JSON 或打开 .json 文件，右侧会实时生成 XML plist。切换到右侧“树形”视图检查每个值的类型后，点击复制或“下载 XML plist”；需要二进制 bplist00 时选择“其他格式”。",
      },
      {
        heading: "JSON 转 Plist 导出前的类型检查",
        body: "JSON 对象对应字典，数组对应数组。由于 JSON 没有 date、data、UID 和独立的 real 类型，本 JSON 转 Plist 转换器会拒绝静默转换 null，并允许在导出前在树中逐项指定精确的 plist 类型。",
      },
    ],
    faq: [privacy, platforms],
  },
  "/plist-to-xml": {
    title: "Plist 转 XML 在线转换器 | OpenPlist",
    description:
      "在线将二进制 bplist00 或 OpenStep 属性列表实时转换为标准缩进 XML。浏览器内的 plutil -convert xml1 替代方案，保留类型与键顺序。",
    h1: "Plist 转 XML 转换器",
    tagline:
      "左侧拖入二进制 (bplist00) 或粘贴 OpenStep 文本，右侧实时输出带标准缩进的 Apple XML，无需 macOS 或命令行。",
    bullets: [
      "二进制 (bplist00) 与 OpenStep → XML",
      "左右实时对照与十六进制预览",
      "保留键顺序与值类型",
      "浏览器本地转换不上传",
    ],
    sections: [
      {
        heading: "如何在线完成 Plist 转 XML",
        body: "在左侧粘贴 OpenStep / XML 源码或拖入二进制 .plist 文件，这款 Plist 转 XML 转换器会在右侧实时生成标准缩进 XML（二进制文件同时显示十六进制预览）。核对后可一键复制或点击“下载 XML plist”。",
      },
      {
        heading: "plutil -convert xml1 的浏览器替代方案",
        body: "在 macOS 上通常使用 plutil -convert xml1 将紧凑的 bplist00 二进制文件转为文本 XML。Windows 和 Linux 没有内置 plutil，使用本 Plist 转 XML 工具可在浏览器本地直接完成同等转换，无需安装 Xcode 或 Python。",
      },
      {
        heading: "输出格式与注意事项",
        body: "导出的文件包含标准 XML 声明、Apple PropertyList-1.0 DTD 和制表符缩进，保留值类型与字典键顺序。导出会重写排版且不保留原文件注释与密码学签名，替换仓库文件前建议保留原件并核对差异。",
      },
    ],
    faq: [
      {
        q: "同时支持二进制 (bplist00) 和 OpenStep 吗？",
        a: '支持。以 bplist00 开头的二进制 plist 以及旧式 OpenStep（{ Key = "Value"; }）和 .strings 文件都会自动识别并转换为标准 XML plist。',
      },
      {
        q: "转换后还能再转回二进制 plist 吗？",
        a: "可以。在导出菜单选择二进制 plist (bplist00)，或切换到 XML 转 Plist 转换器导出。",
      },
      {
        q: "转换为 XML 会丢失类型吗？",
        a: "string、integer、real、boolean、date、data、array 和 dict 等常规类型都会保留；二进制归档中的 UID 会导出为 CF$UID 字典。",
      },
    ],
  },
  "/xml-to-plist": {
    title: "XML 转 Plist 在线转换器 | OpenPlist",
    description:
      "在线校验 XML 属性列表语法、在树形视图中检查类型，并导出为二进制 bplist00、规范 XML 或 JSON。无需安装或上传文件。",
    h1: "XML 转 Plist 转换器",
    tagline:
      "左侧粘贴或拖入 XML 属性列表实时校验语法，右侧可切换树形视图检查类型并直接导出二进制 bplist00、规范 XML 或 JSON。",
    bullets: [
      "即时 XML 转 Plist 语法校验",
      "一键导出二进制 (bplist00)",
      "保留键顺序与值类型",
      "本地处理，无需上传",
    ],
    sections: [
      {
        heading: "在构建失败前校验 XML 转 Plist 语法",
        body: "Apple XML 属性列表要求 dict 中的每个 <key> 后必须紧跟一个值节点，且标签区分大小写。在左侧粘贴或打开 XML，这款 XML 转 Plist 转换器会即时定位标签错位、格式损坏或非法 Base64 / 日期字符串，避免在 Xcode 构建或 launchd 加载时报错。",
      },
      {
        heading: "无需 plutil 即可导出二进制 plist (bplist00)",
        body: "校验通过后，直接点击“二进制 plist (.plist)”即可生成标准 bplist00 文件，相当于浏览器内的 plutil -convert binary1；也可以一键复制规范缩进的 XML 或导出 JSON。",
      },
      {
        heading: "什么样的 XML 才算合法的 plist",
        body: '并非任意 XML 都能直接转为 plist。合法 XML plist 需要以 <plist version="1.0"> 为根节点，并使用 dict、array、string、integer、real、true/false、date、data 等标准属性列表标签。自定义结构的通用 XML 需先映射为这些标签。',
      },
    ],
    faq: [
      {
        q: "为什么要把 XML plist 转换成二进制 plist？",
        a: "二进制 plist (bplist00) 体积更小、macOS 和 iOS 解析更快，部分系统工具、偏好设置和运行时缓存需要二进制格式。",
      },
      {
        q: "可以把任意普通 XML 文件转成 plist 吗？",
        a: "不行。只有符合 Apple PropertyList-1.0 DTD 结构的 XML 才能直接解析为 plist；含自定义标签的通用 XML 需要先整理为 dict、array 等标准 plist 元素。",
      },
      privacy,
    ],
  },
  "/mobileconfig-editor": {
    title: "Mobileconfig 在线编辑器 | OpenPlist",
    description:
      "查看、编辑和校验 .mobileconfig 配置描述文件，包括已签名文件。检查 PayloadUUID、标识符及必填键，并可主动选择 AI 风险审查。",
    h1: "Mobileconfig 编辑器",
    tagline:
      "在这款 Mobileconfig 编辑器中打开任意已签名或未签名配置描述文件，检查载荷结构并导出干净的 .mobileconfig。",
    bullets: [
      "读取已签名 .mobileconfig",
      "配置描述文件结构校验",
      "树形视图编辑载荷",
      "可选 AI 解释与风险审查",
    ],
    sections: [
      {
        heading: "Mobileconfig 编辑器校验覆盖范围",
        body: "这款 Mobileconfig 编辑器会检查配置描述文件中的 PayloadType、PayloadIdentifier、PayloadUUID、PayloadVersion 和 PayloadContent 等字段，提示缺失值、重复标识符、过期时间或类型错误。检查结果不能替代实际设备上的部署测试。",
      },
      {
        heading: "已签名 .mobileconfig 配置描述文件与导出",
        body: "已签名的 .mobileconfig 文件会解包显示配置描述文件内容及证书名称，但这里不验证签名真实性。编辑后下载的 .mobileconfig 不含原签名，分发前需重新签名。",
      },
      {
        heading: "AI 配置描述文件分析是主动选择",
        body: "普通查看、编辑和校验均在本地进行。点击 AI 审查后，配置描述文件中的密码、密钥和证书数据会先进行客户端脱敏，再发送给配置的 AI 服务商解释配置及潜在风险。",
      },
    ],
    faq: [
      privacy,
      {
        q: "Mobileconfig 编辑器显示有效就能安全安装吗？",
        a: "不能。结构有效不代表配置描述文件可信或安全。安装前应核实来源、载荷作用、签名与组织策略。",
      },
    ],
  },
  "/entitlements-editor": {
    title: "Entitlements 在线编辑器 | OpenPlist",
    description:
      "在浏览器中编辑 Xcode .entitlements 权限文件，检查类型、关联域名、发布构建中的 get-task-allow 与 Hardened Runtime 例外。",
    h1: "Entitlements 编辑器",
    tagline:
      "在这款 Entitlements 编辑器中打开 Xcode .entitlements 权限文件，检查应用权限配置并在导出时保留键顺序。",
    bullets: [
      "按类型编辑 .entitlements",
      "校验关联域名与应用权限",
      "提示调试权限风险",
      "本地导出 .entitlements",
    ],
    sections: [
      {
        heading: "Xcode Entitlements 权限文件的作用",
        body: "Entitlements 是 Xcode 代码签名中的应用权限声明，涉及 App Groups、iCloud、推送通知、钥匙串访问组及 App Sandbox 等。权限文件通常使用 XML plist，但声明并不会自动赋予开发者账号相应权限。",
      },
      {
        heading: "这款 Entitlements 编辑器会检查什么",
        body: "工具会校验 .entitlements 权限文件中常见应用权限键的值类型、associated-domains 格式、发布构建中的 get-task-allow 以及高风险 Hardened Runtime 例外。发布前仍需结合预置描述文件和最终代码签名验证。",
      },
    ],
    faq: [
      privacy,
      {
        q: "用 Entitlements 编辑器修改权限文件后应用就会拥有这些能力吗？",
        a: "不会。应用需要使用符合开发者账号和描述文件要求的 .entitlements 权限文件重新签名。",
      },
    ],
  },
  "/mobileprovision-viewer": {
    title: "Mobileprovision 在线查看器 | OpenPlist",
    description:
      "打开 .mobileprovision 与 .provisionprofile，查看有效期、团队、App ID、设备、证书和 entitlements，并提取权限配置。",
    h1: "Mobileprovision 查看器",
    tagline:
      "在这款 Mobileprovision 查看器中读取 Apple 预置描述文件 (.mobileprovision)，快速核对签名、有效期与设备信息。",
    bullets: [
      "读取已签名 .mobileprovision",
      "检查预置描述文件有效期",
      "查看 App ID 与授权设备",
      "一键提取 entitlements",
    ],
    sections: [
      {
        heading: "使用 Mobileprovision 查看器核对预置描述文件",
        body: "打开 .mobileprovision 或 .provisionprofile 后，这款 Mobileprovision 查看器会列出团队标识、应用标识、平台、授权设备和到期时间，并提示预置描述文件的常见结构问题与过期告警，但不会联系 Apple 验证签发或撤销状态。",
      },
      {
        heading: "提取预置描述文件内容不等于重新签名",
        body: "你可以导出预置描述文件内部的 plist 或一键提取其中的 Entitlements。导出的内容不含原 CMS 签名，不能替代 Xcode 所需的原始已签名 .mobileprovision 文件。",
      },
    ],
    faq: [
      privacy,
      {
        q: "Mobileprovision 查看器会验证 Apple 签名吗？",
        a: "不会。工具只在本地解包并展示预置描述文件内容与证书名称，证书名称不等同于密码学签名验证。",
      },
    ],
  },
  "/opencore-config-editor": {
    title: "OpenCore config.plist 在线编辑器 | OpenPlist",
    description:
      "在浏览器中编辑 OpenCore config.plist，检查 kext 顺序、补丁、SMBIOS、SIP 与安全设置，并使用 Base64、Hex 和整数转换工具。",
    h1: "OpenCore config.plist 编辑器",
    tagline:
      "在这款 OpenCore config.plist 编辑器中查看、编辑与初步校验 EFI/OC/config.plist，提前发现常见引导错误。",
    bullets: [
      "校验 OpenCore config.plist",
      "提示 kext 顺序与补丁错误",
      "检查 SMBIOS 与安全设置",
      "内置 Base64 ⇄ Hex 转换器",
    ],
    sections: [
      {
        heading: "OpenCore config.plist 校验范围",
        body: "这款 OpenCore config.plist 编辑器会检查八大必需区段、数组条目和字段类型，并提示 Lilu kext 加载顺序、补丁长度、SMBIOS 占位符、SIP 与启动安全设置中的问题。规则是辅助检查，不覆盖全部 OpenCore 版本与硬件组合。",
      },
      {
        heading: "处理 OpenCore config.plist 的 data 字段",
        body: "下方 Base64、十六进制和小端整数转换器可帮助你换算 OpenCore config.plist 中的 data 字节值。应用配置前应保留可启动的 EFI 备份，并用配套版本的 ocvalidate 做最终校验。",
      },
    ],
    faq: [
      privacy,
      {
        q: "这款 OpenCore config.plist 编辑器能替代 ocvalidate 吗？",
        a: "不能。它用于在浏览器中快速排查常见的 OpenCore config.plist 错误，最终仍需使用对应版本的 ocvalidate 校验。",
      },
    ],
  },
  "/strings-editor": {
    title: ".strings 在线编辑器 | OpenPlist",
    description:
      "编辑 iOS 和 macOS 的 Localizable.strings 本地化文件，支持 UTF-8 / UTF-16 与二进制格式，检查重复键并保留键顺序导出。",
    h1: ".strings 编辑器",
    tagline:
      "在这款 .strings 编辑器中打开 Localizable.strings 本地化文件，树形编辑多语言文案并检查重复键与占位符。",
    bullets: [
      "支持 UTF-8 / UTF-16 .strings",
      "Localizable.strings 重复键检测",
      "检查格式占位符",
      "保留键顺序导出 .strings",
    ],
    sections: [
      {
        heading: "Localizable.strings 本地化文件格式",
        body: '常见 .strings 本地化文件采用 "key" = "value"; 语法，Xcode 也可能将其保存为 UTF-16、XML 或二进制 plist。这款 .strings 编辑器会自动识别这些格式，方便批量浏览、修改并导出标准的 Localizable.strings 文件。',
      },
      {
        heading: "编辑 .strings 时的占位符与重复键检查",
        body: "编辑本地化文案时应保留 %@、%d 或带位置编号的占位符。这款 .strings 编辑器会自动标记重复键、非字符串值与空翻译；导出时会重新生成干净的 .strings 文件，不保留原注释。",
      },
    ],
    faq: [
      privacy,
      {
        q: "可以打开 UTF-16 的 Localizable.strings 并导出回 .strings 吗？",
        a: "可以。UTF-16、UTF-8 和二进制 .strings 都能直接打开，顶层值全为字符串时即可在下载菜单导出 .strings 文件。",
      },
    ],
  },
  "/stringsdict-editor": {
    title: ".stringsdict 在线编辑器 | OpenPlist",
    description:
      "查看和编辑 Apple .stringsdict 复数规则，检查 NSStringLocalizedFormatKey、CLDR 复数类别及格式声明，直接导出 .stringsdict。",
    h1: ".stringsdict 编辑器",
    tagline:
      "在这款 .stringsdict 编辑器中检查和编辑 iOS / macOS 本地化复数规则，并直接导出干净的 .stringsdict 文件。",
    bullets: [
      "校验 .stringsdict 复数规则",
      "检查 NSStringLocalizedFormatKey",
      "核对 CLDR 复数类别",
      "直接导出 .stringsdict",
    ],
    sections: [
      {
        heading: ".stringsdict 复数规则如何组织",
        body: "在 .stringsdict 文件中，NSStringLocalizedFormatKey 通过 %#@变量名@ 引用复数规则字典，字典内定义 NSStringFormatSpecTypeKey、NSStringFormatValueTypeKey 以及 one、other 等 CLDR 复数分支。",
      },
      {
        heading: "这款 .stringsdict 编辑器会检查什么",
        body: "不同语言需要的复数规则类别不同。这款 .stringsdict 编辑器会自动检查缺失的 other 分支、未定义变量、未知复数类别与类型错误，并支持直接导出标准 .stringsdict 文件。",
      },
    ],
    faq: [
      privacy,
      {
        q: ".stringsdict 编辑器会自动生成翻译吗？",
        a: "不会。它用于编辑与校验 .stringsdict 复数规则，各语言的具体译文和复数形式需结合本地化 API 测试确认。",
      },
    ],
  },
  "/xcconfig-editor": {
    title: "xcconfig 在线编辑器 | OpenPlist",
    description:
      "编辑 .xcconfig Xcode 构建设置，检查语法、条件、include、YES/NO 值、部署版本及团队标识，保留注释与行顺序。",
    h1: "xcconfig 编辑器",
    tagline:
      "在这款 xcconfig 编辑器中用表格或源码编辑 Xcode 构建设置 (.xcconfig)，保留注释、#include 与原有行顺序。",
    bullets: [
      "表格与源码同步编辑 .xcconfig",
      "校验 Xcode 构建设置语法",
      "提示高风险构建设置",
      "保留注释与行顺序",
    ],
    sections: [
      {
        heading: "这款 xcconfig 编辑器支持的构建设置语法",
        body: "每行可以是 KEY = value 构建设置、// 注释或 #include／#include? 指令。条件构建设置可按 sdk、arch、config 限定，例如 [sdk=iphoneos*] 或 [config=Release]。",
      },
      {
        heading: ".xcconfig 构建设置校验的边界",
        body: "这款 xcconfig 编辑器会检查布尔值、部署目标、Team ID 与高风险构建设置，但不会读取 #include 引用的本地文件，也不会执行 Xcode 变量展开。最终构建结果仍需在 Xcode 中验证。",
      },
    ],
    faq: [
      privacy,
      {
        q: "使用 xcconfig 编辑器会重排构建设置或移除注释吗？",
        a: "不会。编辑器以行模型处理 .xcconfig 文件，保留未修改行、注释和 #include 指令，避免产生无关差异。",
      },
    ],
  },
  "/how-to-open-plist-on-windows": {
    title: "如何在 Windows 打开 .plist 文件 — 包括二进制 plist",
    description:
      "无需安装软件，在 Windows 中打开、查看和编辑 XML 或 bplist00 二进制属性列表。了解文本编辑器为何会显示乱码及如何转换。",
    h1: "如何在 Windows 打开 .plist 文件",
    tagline:
      "Windows 没有内置的 plist 查看器，记事本打开二进制文件会显示乱码。本文介绍在 Windows 上读取、编辑和转换 XML 及二进制 .plist 文件的三种实用方法。",
    bullets: [
      "支持 Windows 10 / 11",
      "兼容 bplist00 与 XML",
      "无需 Mac 或 Xcode",
      "浏览器本地处理不上传",
    ],
    sections: [
      {
        heading: "方法 1：在 Windows 浏览器中直接打开 .plist",
        body: "在 Windows 的 Chrome、Edge 或 Firefox 中打开 OpenPlist，拖入或选择 .plist 文件即可。XML 和二进制 bplist00 都会在本地浏览器自动解码，支持按带类型的属性树或格式化 XML 查看与编辑，完成后可直接导出为 XML 或二进制 plist。",
      },
      {
        heading: "先确认手头的 .plist 是哪种格式",
        body: "Apple 属性列表常见两种编码：以 <?xml 开头的是 XML plist (xml1)；以 bplist00 开头且在 Windows 记事本中显示乱码的是二进制 plist (binary1)。仅把 .plist 改名为 .xml 不会转换二进制内容，必须通过属性列表解析器解码。",
      },
      {
        heading: "方法 2：使用 Windows 文本编辑器（仅限 XML plist）",
        body: "如果确认文件是 XML plist，可以直接用 Windows 记事本、Notepad++ 或 VS Code 打开和修改。手工编辑时需注意每个 <key> 后必须紧跟一个值标签，且 <integer> 与 <real> 是不同类型，标签错位会导致 macOS 无法读取。",
      },
      {
        heading: "方法 3：在 Windows 命令行使用 Python plistlib",
        body: "macOS 自带的 plutil 命令在 Windows 上不可用。如果 Windows 已安装 Python，可以使用标准库 plistlib 读取并转换 XML 和二进制 plist（例如用 plistlib.load 读取后以 FMT_XML 写出），适合脚本批处理或自动化场景。",
      },
      {
        heading: "Windows 上常见的 .plist 文件",
        body: "开发者和进阶用户在 Windows 上最常处理 Xcode 的 Info.plist 与 .entitlements、黑苹果 OpenCore 的 config.plist、.mobileconfig 配置描述文件、.mobileprovision 描述文件，以及来自 ~/Library/Preferences 的 macOS 偏好设置。",
      },
    ],
    faq: [
      privacy,
      {
        q: "把 .plist 扩展名改成 .xml 就能在 Windows 打开吗？",
        a: "如果原本就是 XML，文本编辑器可以读取；如果是二进制 bplist00，则必须实际转换数据格式，改名没有作用。",
      },
    ],
  },
  "/what-is-a-plist-file": {
    title: "什么是 .plist 文件？了解 Apple 属性列表的格式与类型",
    description:
      "了解 .plist 文件存储什么，XML、二进制与 OpenStep 有何区别，以及如何在 Windows、macOS 和 Linux 上打开 Apple 属性列表。",
    h1: "什么是 .plist 文件？",
    tagline:
      "Plist 是 property list（属性列表）的缩写，是 Apple 平台保存结构化配置和元数据的标准格式。本文梳理它的三种编码、七种数据类型与跨平台打开方式。",
    bullets: [
      "字典、数组与 7 种带类型的值",
      "XML、二进制和 OpenStep",
      "扩展名不决定实际编码",
      "支持跨平台安全查看",
    ],
    sections: [
      {
        heading: ".plist 文件用来保存什么",
        body: "常见用途包括应用的 Info.plist、macOS 偏好设置（~/Library/Preferences）、LaunchAgent 配置、Xcode entitlements 和设备配置描述文件。不同应用定义各自的键，因此同为 .plist 文件并不代表可以互换。",
      },
      {
        heading: "属性列表支持的七种值类型",
        body: "属性列表使用 string、integer、real、boolean、date、data、array 和 dict 表示数据，二进制归档中还包含 UID 引用。字典保留命名键顺序，数组按顺序保存条目。",
      },
      {
        heading: "XML 格式 (xml1)",
        body: "XML plist 使用 <plist> 根元素和 dict、key、string 等标签。它可以直接阅读、适合 Git 版本控制和代码评审，但标签使文件体积相对更大。",
      },
      {
        heading: "二进制 (bplist00) 与 OpenStep",
        body: "二进制 plist 以 bplist00 开头，使用对象表和引用紧凑存储。OpenStep 是历史较早的文本语法，以大括号表示字典、圆括号表示数组，常见于 .strings 本地化文件。",
      },
      {
        heading: "如何打开与转换 .plist 文件",
        body: "在 macOS 上可用 Xcode 或 plutil；在 Windows、Linux 或无 Xcode 环境下，可直接使用 OpenPlist 在浏览器本地打开 .plist 文件，查看属性树并导出为 XML、二进制或 JSON。",
      },
    ],
    faq: [
      {
        q: ".plist 文件是加密的吗？",
        a: "通常不是。二进制编码会让文本编辑器显示乱码，但不等于加密。签名或加密的配置描述文件才会带有额外封装。",
      },
      privacy,
    ],
  },
  "/xml-vs-binary-plist": {
    title: "XML 与二进制 Plist 有何区别？格式比较与转换方法",
    description:
      "系统对比可读 XML plist (xml1) 与紧凑二进制 bplist00 的文件头、体积、Git 差异、数据类型与无损双向转换方法。",
    h1: "XML 与二进制 Plist 对比",
    tagline:
      "XML plist (xml1) 与二进制 plist (bplist00) 表示相同的数据模型，但可读性、体积与适用场景完全不同。下面从文件结构、Git 差异与转换方式逐项对比。",
    bullets: [
      "XML 与二进制直观对比表",
      "同一数据模型，两种编码",
      "支持无损双向转换",
      "明确选型建议",
    ],
    sections: [
      {
        heading: "XML 与二进制 Plist 核心差异一览",
        body: "Apple 的 Property List 将数据模型与存储编码分离：xml1 与 binary1 (bplist00) 承载相同的字典、数组和带类型的值，差别仅在于磁盘上的字节序列化方式：",
      },
      {
        heading: "XML plist (xml1) 的优势",
        body: "XML 以 <?xml 开头，可用普通文本编辑器直接阅读，非常适合 Git 代码评审与逐行差异比较；显式标签便于核对类型，但文件体积会相对较大。",
      },
      {
        heading: "二进制 plist (bplist00) 的优势",
        body: "二进制 plist 以 bplist00 开头，使用对象表、偏移量和索引保存结构，体积更小、macOS/iOS 解析更快，但不能用普通文本编辑器直接编辑。",
      },
      {
        heading: "如何在 XML 与二进制 Plist 之间转换",
        body: "在 macOS 上可使用 plutil -convert xml1 或 plutil -convert binary1；在 Windows、Linux 或无 Xcode 环境下，可直接使用 OpenPlist 的 Plist 转 XML 与 XML 转 Plist 转换器在浏览器本地无损互转。",
      },
      {
        heading: "XML 与二进制 Plist 该如何选择",
        body: "需要代码评审、协作维护的配置（如 Info.plist、.entitlements、OpenCore config.plist）应保留 XML 格式；系统偏好设置、缓存和明确要求二进制的运行时文件则使用 bplist00。",
      },
    ],
    faq: [
      {
        q: "二进制 plist 比 XML 更安全吗？",
        a: "不是。bplist00 只是更紧凑的二进制编码，不包含加密保护，任何标准属性列表解析器都可以直接读取。",
      },
      privacy,
    ],
  },
};
