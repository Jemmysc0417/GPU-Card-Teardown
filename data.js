/*
 * GPU TEARDOWN ATLAS — content model
 * All hard specifications are sourced from ASUS / NVIDIA official material.
 * Values marked "媒体拆解" or "工程目标" are supplementary third-party findings
 * and are explicitly labelled in the interface.
 */

export const MODEL = {
  id: 'rog-matrix-rtx5090-30th',
  archiveNo: 'GPU-001',
  vendor: 'NVIDIA × ASUS ROG',
  brand: 'ROG MATRIX',
  name: 'ROG MATRIX RTX 5090',
  cnName: '骇客 · 30 周年纪念版',
  fullName: 'ROG Matrix Platinum GeForce RTX 5090 30th Anniversary Edition',
  modelCode: 'ROG-MATRIX-RTX5090-P32G-30TH',
  series: 'REPUBLIC OF GAMERS / MATRIX',
  year: '2025',
  edition: '30TH ANNIVERSARY',
  limitation: 'GLOBAL 1,000 UNITS',
  tagline: '工程级旗舰 · 四风扇 · 双路 800 W',
  intro:
    '为 ASUS 显卡业务三十周年打造的限制级旗舰。以四风扇贯穿风道、纯铜均热板与液态金属构成风冷散热体系；双路供电与可拆卸 GC-HPWR 金手指，将整卡峰值功耗推至 800 W。',
  heroMetrics: [
    { value: '32', unit: 'GB', label: 'GDDR7 显存', sub: '512-BIT / 28 Gbps' },
    { value: '21,760', unit: '', label: 'CUDA 核心', sub: 'GB202 / BLACKWELL' },
    { value: '800', unit: 'W', label: '双路峰值功耗', sub: 'DUAL POWER INPUT' }
  ],
  quickSpecs: [
    ['架构', 'NVIDIA Blackwell'],
    ['核心', 'GB202'],
    ['显存', '32 GB GDDR7'],
    ['接口', 'PCIe 5.0 x16'],
    ['尺寸', '370.3 × 150.5 × 77.3 mm'],
    ['散热', '四风扇 / 均热板 / 液态金属']
  ],
  specSections: [
    {
      id: 'gpu',
      index: '01',
      title: '核心架构',
      en: 'GPU CORE',
      rows: [
        ['图形处理器', 'NVIDIA GeForce RTX 5090'],
        ['架构', 'NVIDIA Blackwell'],
        ['核心代号', 'GB202'],
        ['制程', 'TSMC 4N · NVIDIA 定制'],
        ['晶体管数量', '92.2 B'],
        ['芯片面积', '750 mm²'],
        ['CUDA 核心', '21,760'],
        ['SM 单元', '170'],
        ['Tensor 核心', '680 · 第 5 代'],
        ['RT 核心', '170 · 第 4 代'],
        ['AI 性能', '3,352 AI TOPS'],
        ['Boost 频率', '2,730 MHz（默认）'],
        ['Boost 频率', '2,760 MHz（OC 模式）'],
        ['API', 'DirectX 12 Ultimate / OpenGL 4.6']
      ]
    },
    {
      id: 'memory',
      index: '02',
      title: '显存子系统',
      en: 'MEMORY',
      rows: [
        ['显存容量', '32 GB GDDR7'],
        ['显存位宽', '512-bit'],
        ['显存速率', '28 Gbps'],
        ['显存带宽', '1,792 GB/s'],
        ['显存配置', '16 × 2 GB · 正反双面'],
        ['显存控制器', '16 × 32-bit']
      ]
    },
    {
      id: 'board',
      index: '03',
      title: '板卡与供电',
      en: 'BOARD & POWER',
      rows: [
        ['产品型号', 'ROG-MATRIX-RTX5090-P32G-30TH'],
        ['总线接口', 'PCIe 5.0 x16'],
        ['峰值功耗', '800 W · 双路供电'],
        ['单路 12V-2x6', '600 W 上限（媒体测试）'],
        ['供电输入', '12V-2x6 + GC-HPWR（BTF）'],
        ['推荐电源', '1,200 W 及以上'],
        ['供电相数', '24 + 7 相（媒体拆解）'],
        ['PCB 铜层', '3 oz · Auto-Extreme'],
        ['BIOS', '双 BIOS · 性能 / 静音'],
        ['物理尺寸', '370.3 × 150.5 × 77.3 mm'],
        ['英制尺寸', '14.58 × 5.92 × 3.04 in'],
        ['插槽厚度', '3.9 Slot'],
        ['整卡重量', '约 3.5 kg 以内（工程目标）']
      ]
    },
    {
      id: 'display',
      index: '04',
      title: '显示输出',
      en: 'DISPLAY I/O',
      rows: [
        ['DisplayPort', '3 × DisplayPort 2.1b'],
        ['HDMI', '2 × HDMI 2.1b'],
        ['最大数字分辨率', '7,680 × 4,320'],
        ['多屏输出', '最多 4 台显示器'],
        ['HDCP', 'HDCP 2.3'],
        ['NVLink / CrossFire', '不支持'],
        ['显示技术', 'G-SYNC / DLSS 4 / Reflex 2']
      ]
    },
    {
      id: 'thermal',
      index: '05',
      title: '散热与特性',
      en: 'THERMAL & FEATURES',
      rows: [
        ['散热方案', '四风扇 · 均热板 · 热管'],
        ['风扇布局', '3 前置进风 + 1 后置排风'],
        ['气流提升', '最高 +20%（气流与风压）'],
        ['散热提升', '整体 +10%（官方）'],
        ['GPU 界面', '液态金属'],
        ['均热板', '镜面纯铜 · 专利均温结构'],
        ['PCB', '3 oz 铜层 / 全自动制程'],
        ['灯效', 'Aura Sync ARGB'],
        ['监控', 'Power Detector+ / Level Sense'],
        ['极限超频', 'Memory Defroster / 双 BIOS'],
        ['限量', '全球 1,000 张 · 30 周年纪念版']
      ]
    },
    {
      id: 'software',
      index: '06',
      title: '软件与随附',
      en: 'SOFTWARE & ACCESSORIES',
      rows: [
        ['调校软件', 'ASUS GPU Tweak III'],
        ['创作软件', 'MuseTree'],
        ['驱动', 'GeForce Game Ready / Studio Driver'],
        ['随机附件', 'ROG 显卡支架 / BTF 转接件 / 1 转 4 转接线'],
        ['收藏附件', 'ROG PCB 尺 / 磁贴 / 30 周年纪念扑克牌'],
        ['质保', '按销售区域 ASUS 官方政策执行']
      ]
    }
  ],
  sources: [
    {
      label: 'ASUS ROG 官方产品页',
      note: '规格、散热与双路供电说明',
      url: 'https://rog.asus.com/tw/graphics-cards/graphics-cards/rog-matrix/rog-matrix-rtx5090-p32g-30th/'
    },
    {
      label: 'ASUS ROG 官方技术规格',
      note: '频率、尺寸、接口与功耗',
      url: 'https://rog.asus.com/tw/graphics-cards/graphics-cards/rog-matrix/rog-matrix-rtx5090-p32g-30th/spec/'
    },
    {
      label: 'NVIDIA GeForce RTX 5090',
      note: 'Blackwell 架构与基础规格',
      url: 'https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5090/'
    },
    {
      label: 'TechPowerUp · 拆解分析',
      note: '24+7 相供电、散热结构与可拆卸 GC-HPWR',
      url: 'https://www.techpowerup.com/340089/asus-rog-matrix-rtx-5090-pcb-pictured-cooler-disassembled'
    },
    {
      label: 'KitGuru · 实机预览',
      note: '四风扇布局、整卡重量工程目标',
      url: 'https://www.kitguru.net/components/graphic-cards/andrzej/hands-on-with-the-asus-rog-matrix-rtx-5090-30th-anniversary-edition/'
    },
    {
      label: 'ComputerBase · 功耗测试',
      note: '12V-2x6 单路 600 W / 双路 800 W 实测',
      url: 'https://www.computerbase.de/artikel/grafikkarten/asus-geforce-rtx-5090-matrix-test.95145/'
    }
  ]
};

export const CATEGORIES = [
  { id: 'structure', index: 'A', name: '外观与结构', en: 'EXTERIOR / STRUCTURE' },
  { id: 'thermal', index: 'B', name: '散热总成', en: 'THERMAL ASSEMBLY' },
  { id: 'electronics', index: 'C', name: '电子核心', en: 'ELECTRONICS' },
  { id: 'interface', index: 'D', name: '供电与接口', en: 'POWER / I-O' }
];

/*
 * Component records. "anchor" is a world-space point on the 3D assembly used
 * for the in-viewport annotation marker. "view" suggests a camera direction.
 */
export const PARTS = [
  {
    id: 'shroud',
    num: '01',
    category: 'structure',
    name: '前罩 / 环形框架',
    en: 'FRONT SHROUD',
    role: '承载 · 导流 · 灯效',
    hero: { value: 'ARGB', unit: '', label: 'AURA SYNC' },
    summary:
      '整卡最上层的承载与导流总成，覆盖三组前置风扇。环形框架集成 Aura Sync 灯效，并为贯穿式风道提供结构支撑。',
    description:
      'ROG Matrix 的标志性红色环形框架。前罩同时承担风扇固定、导流与灯效扩散功能，表面以三十周年红黑配色与激光蚀刻标识收束。拆解时需先断开 ARGB 与风扇排线，再移除外罩固定件。',
    specs: [
      ['构件类型', '一体式前罩框架'],
      ['主要功能', '风扇承载 / 导风 / 灯效'],
      ['灯效系统', 'Aura Sync ARGB'],
      ['风道结构', '三前置 + 一后置贯穿风道'],
      ['表面工艺', '金属质感红色饰面'],
      ['拆装顺序', '外罩 → 风扇 → 散热器'],
      ['关联总成', '前置风扇 A/B/C']
    ],
    note: '3D 拆解为结构示意，非官方维修手册；实际拆装请遵循 ASUS 服务指引。',
    related: ['fan-a', 'fan-b', 'fan-c', 'fan-rear'],
    view: 'top'
  },
  {
    id: 'fan-a',
    num: '02',
    category: 'structure',
    name: '前置风扇 A',
    en: 'FRONT FAN / LEFT',
    role: '进风 · 正压风道',
    hero: { value: '09', unit: 'BLADES', label: '9 叶风扇' },
    summary:
      '三组前置进风扇中的左侧单元，将空气垂直压入鳍片组。四风扇整体设计令气流与风压最高提升 20%。',
    description:
      '前置风扇阵列的左端单元，位于红色环形框架下方。与中、右风扇共同形成垂直气流通道，将冷空气压入高密度鳍片组，并由背板侧的第四风扇完成排风。',
    specs: [
      ['安装位置', '前置 / 左侧'],
      ['数量', '1（整卡共 4 组风扇）'],
      ['叶片数量', '9 叶'],
      ['气流贡献', '四风扇整体气流与风压 +20%（最高）'],
      ['散热贡献', '整体散热性能 +10%（官方）'],
      ['转速控制', 'GPU Tweak III / 双 BIOS 曲线'],
      ['供电接口', 'PCB 4-pin PWM'],
      ['风道角色', '进风 · 正压'],
      ['可维护性', '独立总成，可单独更换']
    ],
    note: '叶片数量与转速曲线来自第三方拆解观察；官方未公布风扇轴承与单扇转速参数。',
    related: ['fan-b', 'fan-c', 'fan-rear', 'shroud'],
    view: 'top'
  },
  {
    id: 'fan-b',
    num: '03',
    category: 'structure',
    name: '前置风扇 B',
    en: 'FRONT FAN / CENTER',
    role: '进风 · 中央气流',
    hero: { value: '09', unit: 'BLADES', label: '9 叶风扇' },
    summary:
      '位于核心上方的中央进风单元，覆盖 GPU 均热板与主要供电区域，是垂直风道的压力中心。',
    description:
      '中央风扇直接对应 GB202 核心与均热板中心，承担最关键的冷空气输入。其位置与散热器底座的热源分布对齐，使核心热量能够被快速带走。',
    specs: [
      ['安装位置', '前置 / 中央'],
      ['数量', '1（整卡共 4 组风扇）'],
      ['叶片数量', '9 叶'],
      ['对应热源', 'GB202 核心 / 均热板中心'],
      ['气流贡献', '四风扇整体气流与风压 +20%（最高）'],
      ['转速控制', 'GPU Tweak III / 双 BIOS 曲线'],
      ['供电接口', 'PCB 4-pin PWM'],
      ['风道角色', '进风 · 中央压力'],
      ['可维护性', '独立总成，可单独更换']
    ],
    note: '叶片数量与转速曲线来自第三方拆解观察；官方未公布风扇轴承与单扇转速参数。',
    related: ['fan-a', 'fan-c', 'fan-rear', 'shroud'],
    view: 'top'
  },
  {
    id: 'fan-c',
    num: '04',
    category: 'structure',
    name: '前置风扇 C',
    en: 'FRONT FAN / RIGHT',
    role: '进风 · 尾部增压',
    hero: { value: '09', unit: 'BLADES', label: '9 叶风扇' },
    summary:
      '右端进气单元，与红色环形框架形成整卡最具辨识度的视觉结构，同时为主供电区与尾部风道增压。',
    description:
      '位于整卡右端、被大型红色环形框架包裹。该区域与 PCB 高功率供电区及可拆卸 GC-HPWR 接口相邻，负责为高热流密度区域补充冷空气。',
    specs: [
      ['安装位置', '前置 / 右侧'],
      ['数量', '1（整卡共 4 组风扇）'],
      ['叶片数量', '9 叶'],
      ['对应热源', '尾部供电区 / 右侧鳍片'],
      ['标志结构', '红色环形饰框'],
      ['气流贡献', '四风扇整体气流与风压 +20%（最高）'],
      ['转速控制', 'GPU Tweak III / 双 BIOS 曲线'],
      ['供电接口', 'PCB 4-pin PWM'],
      ['风道角色', '进风 · 尾部增压']
    ],
    note: '叶片数量与转速曲线来自第三方拆解观察；官方未公布风扇轴承与单扇转速参数。',
    related: ['fan-a', 'fan-b', 'fan-rear', 'shroud'],
    view: 'top'
  },
  {
    id: 'fan-rear',
    num: '05',
    category: 'structure',
    name: '后置增压风扇',
    en: 'REAR EXHAUST FAN',
    role: '排风 · 贯穿冷却',
    hero: { value: '4TH', unit: 'FAN', label: '背板排风' },
    summary:
      '安装于背板右侧的第四风扇，将穿过 PCB 与鳍片组的气流从背面抽出，形成完整的三进一排贯穿风道。',
    description:
      'ROG Matrix 四风扇系统的关键一环。三组前置风扇将空气压入散热器，第四风扇在背板侧抽风，使气流贯穿 PCB 与鳍片组，避免热量在背板与元件之间滞留。',
    specs: [
      ['安装位置', '背面 / 右侧'],
      ['数量', '1（整卡共 4 组风扇）'],
      ['叶片数量', '9 叶'],
      ['风道角色', '排风 · 负压'],
      ['对应区域', '背板贯穿开孔 / PCB 背侧'],
      ['气流贡献', '四风扇整体气流与风压 +20%（最高）'],
      ['散热贡献', '整体散热性能 +10%（官方）'],
      ['转速控制', 'GPU Tweak III / 双 BIOS 曲线'],
      ['可维护性', '背板总成固定，建议由授权服务拆装']
    ],
    note: '后置风扇是四风扇贯穿风道的一部分；拆解时需先移除背板及相关固定结构。',
    related: ['fan-a', 'fan-b', 'fan-c', 'backplate'],
    view: 'bottom'
  },
  {
    id: 'backplate',
    num: '06',
    category: 'structure',
    name: '金属背板',
    en: 'METAL BACKPLATE',
    role: '结构强化 · 背侧冷却',
    hero: { value: '3.9', unit: 'SLOT', label: '整卡厚度' },
    summary:
      '覆盖 PCB 背面的金属强化背板，提供抗弯支撑、背侧元件保护与第四风扇的开孔结构。',
    description:
      '面向 PCB 背面的全高金属背板，兼顾结构刚度与背侧散热。右侧为第四风扇预留贯穿开孔，红色饰线与三十周年标识构成背面的主要视觉语言。',
    specs: [
      ['构件类型', '全高金属背板'],
      ['主要功能', 'PCB 抗弯 / 背侧保护 / 辅助散热'],
      ['风扇开孔', '右侧第四风扇贯穿位'],
      ['表面处理', '深灰金属饰面 + 红色装饰'],
      ['结构特征', '多点固定 / 背侧加强筋'],
      ['整卡厚度', '3.9 Slot（77.3 mm）'],
      ['重量目标', '整卡约 3.5 kg 以内（工程目标）'],
      ['拆装提示', '背板拆除后方可检修背面元件']
    ],
    note: '背板材料配比及涂层工艺未在官方规格中公开。',
    related: ['fan-rear', 'pcb', 'io'],
    view: 'bottom'
  },
  {
    id: 'heatsink',
    num: '07',
    category: 'thermal',
    name: '鳍片与热管模组',
    en: 'FIN & HEAT-PIPE STACK',
    role: '导热 · 热扩散',
    hero: { value: '>5', unit: '%', label: '核心温降' },
    summary:
      '高密度鳍片组与多根纯铜热管构成的主散热体，将均热板收集的热量扩散至整个风道截面。',
    description:
      'ROG Matrix 散热器的核心体积。均热板将 GPU 与显存热量传导至热管，再由高密度鳍片与四风扇气流交换至外界。官方称镜面均热板、热管与鳍片的组合可将 GPU 温度进一步降低超过 5%。',
    specs: [
      ['构件类型', '高密度鳍片 + 热管总成'],
      ['导热路径', 'GPU → 液态金属 → 均热板 → 热管 → 鳍片'],
      ['热管', '多根纯铜热管（官方未公布数量）'],
      ['鳍片', '高密度鳍片组'],
      ['风道配合', '三进一排 · 垂直贯穿'],
      ['温降表现', 'GPU 温度降低 >5%（官方组合数据）'],
      ['结构关系', '与均热板、风扇共同组成散热总成'],
      ['拆装顺序', '前罩 / 风扇 → 散热器 → PCB']
    ],
    note: '鳍片与热管的精确数量、尺寸未在官方规格中披露；3D 模型为结构比例示意。',
    related: ['vapor-chamber', 'fan-a', 'fan-rear'],
    view: 'top'
  },
  {
    id: 'vapor-chamber',
    num: '08',
    category: 'thermal',
    name: '均热板 / 液金界面',
    en: 'VAPOR CHAMBER · LM',
    role: '热源耦合 · 相变传热',
    hero: { value: 'LM', unit: '', label: 'LIQUID METAL' },
    summary:
      '镜面纯铜均热板直接覆盖 GPU 与显存，GPU 界面采用液态金属，官方称该组合可带来超过 5% 的核心温降。',
    description:
      '直接与 GB202 核心和 GDDR7 显存耦合的传热底座。ASUS 使用专利结构将液态金属限制在核心区域，并以镜面纯铜均热板快速展开热流。内置 Memory Defroster 可在约 0°C 时自动介入，服务于液氮极限超频。',
    specs: [
      ['构件类型', '镜面纯铜均热板'],
      ['GPU 界面', '液态金属（Liquid Metal）'],
      ['覆盖区域', 'GB202 核心 / GDDR7 显存'],
      ['表面处理', '镜面抛光纯铜'],
      ['温降表现', 'GPU 温度降低 >5%（官方）'],
      ['极限超频', 'Memory Defroster · 约 0°C 自动触发'],
      ['安全结构', '液态金属限位 / 防溢出设计'],
      ['制造工艺', '专利均温热导板结构']
    ],
    note: '液态金属具有导电性，非授权拆装可能导致短路；本页仅作结构展示。',
    related: ['gpu', 'heatsink', 'memory'],
    view: 'top'
  },
  {
    id: 'pcb',
    num: '09',
    category: 'electronics',
    name: 'PCB 基板',
    en: 'PRINTED CIRCUIT BOARD',
    role: '电气互连 · 结构基础',
    hero: { value: '3', unit: 'OZ', label: 'COPPER LAYERS' },
    summary:
      '基于 ROG Astral BTF 方案强化的高密度 PCB，采用 3 oz 铜层与全自动制程，承载 GPU、显存、31 相供电及全部接口。',
    description:
      '整卡所有电子组件的物理与电气基础。3 oz 铜层降低电压跌落并改善 VRM 散热；Auto-Extreme 全自动制程减少热应力。右侧边缘的可拆卸 GC-HPWR 金手指使其可在 BTF 与传统主板之间切换。',
    specs: [
      ['构件类型', '高密度多层 PCB'],
      ['铜层规格', '3 oz'],
      ['制造工艺', 'Auto-Extreme 全自动制程'],
      ['PCB 平台', 'ROG Astral BTF 方案强化版'],
      ['供电相数', '24 + 7 相（媒体拆解）'],
      ['总线接口', 'PCIe 5.0 x16'],
      ['板载接口', '12V-2x6 / GC-HPWR / 4-pin PWM ×2'],
      ['特色结构', '可拆卸 GC-HPWR 金手指'],
      ['BIOS', '双 BIOS 物理切换'],
      ['整卡尺寸', '370.3 × 150.5 × 77.3 mm']
    ],
    note: 'PCB 层数与铜箔总层数未公开；24+7 相数据来自第三方拆解分析。',
    related: ['gpu', 'memory', 'vrm', 'bios', 'power'],
    view: 'top'
  },
  {
    id: 'gpu',
    num: '10',
    category: 'electronics',
    name: 'GB202 GPU 核心',
    en: 'GB202 GRAPHICS PROCESSOR',
    role: '计算 · 光栅 · 光追 · AI',
    hero: { value: '21,760', unit: '', label: 'CUDA CORES' },
    summary:
      'NVIDIA Blackwell 架构旗舰核心，集成 21760 个 CUDA 核心、680 个第五代 Tensor 核心与 170 个第四代 RT 核心。',
    description:
      '整卡的计算中枢。GB202 采用 NVIDIA 定制的 TSMC 4N 工艺，集成 922 亿晶体管。ASUS 为 ROG Matrix 设置了 2730 MHz 默认 Boost 与 2760 MHz OC Boost，并通过液态金属与纯铜均热板压制高功率密度热流。',
    specs: [
      ['GPU', 'NVIDIA GeForce RTX 5090'],
      ['核心代号', 'GB202'],
      ['架构', 'NVIDIA Blackwell'],
      ['制程', 'TSMC 4N · NVIDIA 定制'],
      ['晶体管', '92.2 B'],
      ['芯片面积', '750 mm²'],
      ['CUDA 核心', '21,760'],
      ['SM 单元', '170'],
      ['Tensor 核心', '680 · 第 5 代'],
      ['RT 核心', '170 · 第 4 代'],
      ['默认 Boost', '2,730 MHz'],
      ['OC Boost', '2,760 MHz'],
      ['AI 性能', '3,352 AI TOPS'],
      ['散热界面', '液态金属 + 纯铜均热板']
    ],
    note: '核心频率与 AI TOPS 来自 ASUS 官方规格；架构参数来自 NVIDIA GeForce RTX 5090 官方资料。',
    related: ['vapor-chamber', 'memory', 'vrm'],
    view: 'top'
  },
  {
    id: 'memory',
    num: '11',
    category: 'electronics',
    name: 'GDDR7 显存',
    en: 'GDDR7 MEMORY × 16',
    role: '帧缓存 · 高带宽互连',
    hero: { value: '32', unit: 'GB', label: 'GDDR7 MEMORY' },
    summary:
      '16 颗 2 GB GDDR7 显存以正反双面布局组成 32 GB、512-bit、28 Gbps 的显存子系统，总带宽达 1792 GB/s。',
    description:
      '环绕 GB202 核心布置的高速帧缓存。512-bit 位宽与 28 Gbps 速率带来 1792 GB/s 带宽，为 4K/8K 光追、DLSS 4 多帧生成和本地 AI 推理提供数据通路。',
    specs: [
      ['显存类型', 'GDDR7'],
      ['总容量', '32 GB'],
      ['颗粒配置', '16 × 2 GB · 正反双面'],
      ['显存位宽', '512-bit'],
      ['显存速率', '28 Gbps'],
      ['显存带宽', '1,792 GB/s'],
      ['显存控制器', '16 × 32-bit'],
      ['安装位置', 'GB202 核心四周 / PCB 正反面'],
      ['散热耦合', '均热板覆盖 + 正面风道']
    ],
    note: '16 颗 2 GB 颗粒的配置由 512-bit 位宽与公开容量推算，并与第三方拆解信息一致。',
    related: ['gpu', 'vapor-chamber', 'pcb'],
    view: 'top'
  },
  {
    id: 'vrm',
    num: '12',
    category: 'electronics',
    name: '供电模组',
    en: 'VRM / POWER DELIVERY',
    role: '稳压 · 大电流供给',
    hero: { value: '24+7', unit: 'PHASE', label: 'VRM CHANNELS' },
    summary:
      '24+7 相供电架构与 3 oz 铜层共同支撑最高 800 W 输入，Power Detector+ 监测供电异常，为极限超频提供余量。',
    description:
      '围绕 GPU 与显存布置的电源转换阵列。第三方拆解显示其采用与 ROG Astral 相同的 24+7 相布局；DrMOS 具体型号未公开。双电源输入同时接入时，整卡可解锁 800 W 峰值功耗。',
    specs: [
      ['供电架构', '24 + 7 相（媒体拆解）'],
      ['DrMOS', '型号未公开 / Astral 同方案为 80 A 级'],
      ['电感', '高耐久全封闭电感'],
      ['电容', '高耐久固态电容'],
      ['最大输入', '800 W · 双路同时供电'],
      ['单路输入', '12V-2x6 · 600 W 上限（媒体测试）'],
      ['PCB 铜层', '3 oz · 低电压跌落'],
      ['监控', 'Power Detector+ 异常检测'],
      ['散热', '前置垂直风道 + PCB 铜层导热']
    ],
    note: '供电相数来自第三方拆解分析，非 ASUS 官方公布值；DrMOS 具体型号未确认。',
    related: ['pcb', 'power', 'vapor-chamber'],
    view: 'top'
  },
  {
    id: 'bios',
    num: '13',
    category: 'electronics',
    name: '双 BIOS 控制模块',
    en: 'DUAL BIOS SWITCH',
    role: '性能 / 静音模式切换',
    hero: { value: '02', unit: 'PROFILES', label: 'DUAL BIOS' },
    summary:
      '物理双 BIOS 设计提供性能与静音两组风扇策略；两者保持相同的功率目标与调校上限，仅改变温控曲线。',
    description:
      '位于 PCB 边缘的物理切换模块，为不同使用场景提供两套独立固件。性能模式提高风扇响应以压低温度；静音模式在相同功率目标下采用更平缓的风扇曲线。',
    specs: [
      ['构件类型', '物理双 BIOS 切换模块'],
      ['模式一', 'Performance 性能模式'],
      ['模式二', 'Quiet 静音模式'],
      ['功率目标', '两模式保持一致'],
      ['风扇策略', '性能 / 静音独立曲线'],
      ['切换方式', '板载物理开关'],
      ['调校软件', 'ASUS GPU Tweak III'],
      ['关联功能', '风扇曲线 / 电压频率调校']
    ],
    note: '切换 BIOS 前请关闭系统电源；具体操作以 ASUS 官方说明为准。',
    related: ['pcb', 'power', 'fan-a'],
    view: 'top'
  },
  {
    id: 'io',
    num: '14',
    category: 'interface',
    name: 'I/O 挡板与显示接口',
    en: 'DISPLAY OUTPUT BRACKET',
    role: '显示输出 · 机箱固定',
    hero: { value: '05', unit: 'PORTS', label: 'DISPLAY OUTPUTS' },
    summary:
      '不锈钢挡板承载 3 路 DisplayPort 2.1b 与 2 路 HDMI 2.1b，支持最多四屏输出、8K 分辨率与 HDCP 2.3。',
    description:
      '面向机箱背部的显示输出与固定总成。五路原生视频接口分列于挡板，最高输出 7680 × 4320；挡板同时提供整卡尾部的机械固定与排风开口。',
    specs: [
      ['构件类型', '金属 I/O 挡板'],
      ['DisplayPort', '3 × DisplayPort 2.1b'],
      ['HDMI', '2 × HDMI 2.1b'],
      ['最大分辨率', '7,680 × 4,320'],
      ['多屏输出', '最多 4 台'],
      ['HDCP', 'HDCP 2.3'],
      ['插槽宽度', '3.9 Slot'],
      ['USB-C', '无'],
      ['固定方式', '标准 PCIe 挡板螺丝位']
    ],
    note: '显示输出规格来自 ASUS 官方；接口带宽受线材、显示器与 DSC 配置影响。',
    related: ['pcb', 'backplate', 'power'],
    view: 'left'
  },
  {
    id: 'power',
    num: '15',
    category: 'interface',
    name: '双电源输入总成',
    en: 'DUAL POWER INPUT',
    role: '12V-2x6 + GC-HPWR',
    hero: { value: '800', unit: 'W', label: 'DUAL INPUT' },
    summary:
      '12V-2x6 与可拆卸 GC-HPWR 金手指组合供电：单路最高 600 W，双路同时接入解锁 800 W 峰值功耗。',
    description:
      'ROG Matrix 的性能核心接口。标准装机使用前置 12V-2x6；搭配支持 BTF 的主板时，可额外接入 GC-HPWR 金手指并启用 800 W 模式。金手指可拆卸，以兼容非 BTF 主板；其上方隐藏端口由金属盖板保护。',
    specs: [
      ['供电输入', '12V-2x6 + GC-HPWR（BTF）'],
      ['12V-2x6 上限', '600 W（单路 · 媒体测试）'],
      ['双路峰值', '800 W'],
      ['推荐电源', '1,200 W 及以上'],
      ['BTF 支持', '是 · GC-HPWR 金手指'],
      ['金手指', '可拆卸设计'],
      ['保护结构', '金属盖板 / Power Detector+'],
      ['监控范围', '12V-2x6 与 BTF 六路供电针脚'],
      ['超频余量', '约 +10%（官方双路数据）']
    ],
    note: '800 W 模式需 BTF 主板与 12V-2x6 同时接入；请使用符合 ATX 3.1 规范的电源与线材。',
    related: ['vrm', 'pcb', 'io'],
    view: 'right'
  }
];

export const UI_COPY = {
  kicker: 'GPU HARDWARE ARCHIVE',
  title: '显卡结构档案',
  subtitle: 'INTERACTIVE TEARDOWN / SPECIFICATION ATLAS',
  instructions: '拖动旋转 · 滚轮缩放 · 点击部件查看规格',
  footerNote:
    '独立交互概念展示，非 ASUS 官方页面。拆解结构为基于公开资料的工程可视化，不代表官方维修指导。',
  status: '3D MODEL READY',
  sourceLabel: '资料档案'
};
