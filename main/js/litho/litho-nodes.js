(function() {
    const LITHO_NODES = [
        { id: "源", name: "起源光刻源",   script: "Trad.CN", x: 10, y: 28, cost: 1,     desc: "激活晶体管微缩总线；通量产量 ^1.02，解锁第1星系产出。" },
        { id: "译", name: "简中解码器",   script: "Simp.CN", x: 50, y: 6,  cost: 9,     desc: "已解锁：显示全部30个恩菲尔德节点的完整说明（仅限简体中文）。" },
        { id: "壱", name: "总线超频器",   script: "Kanji",   x: 76, y: 9,  cost: 4,     galaxy: 2,  desc: "解锁第2星系；有效晶体管密度倍增时间速率（Tickspeed）。" },
        { id: "弐", name: "硅片泄漏虹吸", script: "Kanji",   x: 90, y: 34, cost: 6,     galaxy: 3,  desc: "解锁第3星系；有效密度显著放大 OEM 核心全局倍率。" },
        { id: "阿", name: "通量递归回路", script: "Manyo",   x: 48, y: 46, cost: 10,    galaxy: 4,  desc: "解锁第4星系；log10(有效密度) 提升通量指数。" },
        { id: "於", name: "分页光刻掩膜", script: "Manyo",   x: 68, y: 38, cost: 16,    galaxy: 5,  desc: "解锁第5星系；闪存核心（Flash Cores）倍增废硅增益。" },
        { id: "参", name: "相移漏电抑制", script: "Kanji",   x: 38, y: 15, cost: 25,    galaxy: 6,  desc: "解锁第6星系；量子隧穿漏电率降低 35%。" },
        { id: "四", name: "良率泛洪缓冲", script: "Kanji",   x: 61, y: 22, cost: 38,    galaxy: 7,  desc: "解锁第7星系；晶圆良率永久 +15%，废硅倍率翻倍。" },
        { id: "伊", name: "左上跳线时钟", script: "Manyo",   x: 11, y: 9,  cost: 55,    galaxy: 8,  desc: "解锁第8星系；每秒自动回收废硅并增强所有星系产量。" },
        { id: "加", name: "寄存器覆写",   script: "Manyo",   x: 36, y: 32, cost: 80,    galaxy: 9,  desc: "解锁第9星系；复合维度协同倍率生效两次。" },
        { id: "幾", name: "远东中继网关", script: "Manyo",   x: 91, y: 16, cost: 120,   galaxy: 10, desc: "解锁第10星系；每秒被动生成闪存核心。" },
        { id: "宇", name: "右下电容阵列", script: "Manyo",   x: 89, y: 64, cost: 180,   galaxy: 11, desc: "解锁第11星系；第7至第9维度转化器获得晶体管密度加成。" },
        { id: "衣", name: "左中回环总线", script: "Manyo",   x: 20, y: 46, cost: 260,   galaxy: 12, desc: "解锁第12星系；所有内存星系购买成本降低 100 倍。" },
        { id: "壹", name: "恩菲尔德闸门甲",script: "Trad.CN", x: 30, y: 68, cost: 400,   galaxy: 13, desc: "解锁第13星系；漏电再降 25%，通量获得 ^1.04 指数。" },
        { id: "貳", name: "恩菲尔德闸门乙",script: "Trad.CN", x: 66, y: 58, cost: 600,   galaxy: 14, desc: "解锁第14星系；良率再 +20%，OEM 核心增幅 ^1.20。" },
        { id: "久", name: "超频脉冲总线", script: "Manyo",   x: 24, y: 20, cost: 900,   desc: "所有内存星系的产出速度永久提升 5 倍。" },
        { id: "己", name: "深层缓存矩阵", script: "Manyo",   x: 80, y: 48, cost: 1400,  desc: "废硅数量同时直接倍增 PKT 数据包获取。" },
        { id: "計", name: "双通道交叉器", script: "Manyo",   x: 52, y: 68, cost: 2200,  galaxy: 15, desc: "解锁第15星系；每个已购买星系使时间速率额外 ^1.01。" },
        { id: "古", name: "量子纠缠母线", script: "Manyo",   x: 15, y: 60, cost: 3500,  desc: "量子隧穿漏电不再降低效率，反而转化为正向倍率。" },
        { id: "乃", name: "纳米谐振腔",   script: "Manyo",   x: 78, y: 76, cost: 5500,  galaxy: 16, desc: "解锁第16星系；全部9个转化器获得 ^1.03 指数加成。" },
        { id: "参", name: "子核心歧管",   script: "Trad.CN", x: 11, y: 88, cost: 8500,  galaxy: 17, desc: "解锁第17星系；高阶星系对低阶星系的驱动倍率翻倍。" },
        { id: "肆", name: "东部前哨站",   script: "Trad.CN", x: 90, y: 88, cost: 13000, desc: "所有工艺节点的 PKT 基础产出永久提升 10 倍。" },
        { id: "保", name: "零损耗超导桥", script: "Manyo",   x: 42, y: 82, cost: 20000, desc: "大幅削弱高阶星系的价格指数增长。" },
        { id: "世", name: "多维光刻棱镜", script: "Manyo",   x: 62, y: 82, cost: 32000, desc: "每个已解锁的恩菲尔德节点使所有星系产量 ×2。" },
        { id: "太", name: "太初奇点核心", script: "Manyo",   x: 26, y: 89, cost: 50000, desc: "闪存核心与 OEM 核心共同倍增第18星系。" },
        { id: "安", name: "稳态拓扑网格", script: "Manyo",   x: 74, y: 90, cost: 75000, desc: "突破 e777 后的通量软上限大幅推迟。" },
        { id: "以", name: "逆向时间流",   script: "Manyo",   x: 50, y: 31, cost: 110000,desc: "时间速率升级对内存星系同样生效（10% 强度）。" },
        { id: "呂", name: "无尽硅晶矩阵", script: "Manyo",   x: 84, y: 23, cost: 160000,desc: "每秒自动生成相当于当前总量 5% 的废硅。" },
        { id: "波", name: "超光速总线波", script: "Manyo",   x: 18, y: 74, cost: 240000,desc: "PKT 数据包获取公式获得指数级放大。" },
        { id: "伍", name: "七万亿数据中心",script: "Trad.CN", x: 50, y: 91, cost: 500000,galaxy: 18, desc: "解锁第18终极星系（七万亿美元不存在的数据中心），彻底粉碎一切增长上限！" }
    ];

    const LITHO_EDGES = [
        { from: "源", to: "壱", type: "solid" },  { from: "源", to: "弐", type: "solid" },
        { from: "源", to: "阿", type: "solid" },  { from: "源", to: "於", type: "dashed" },
        { from: "源", to: "译", type: "dashed" }, { from: "译", to: "参", type: "dotted" },
        { from: "壱", to: "参", type: "solid" },  { from: "参", to: "久", type: "solid" },
        { from: "久", to: "伊", type: "dashed" }, { from: "弐", to: "四", type: "solid" },
        { from: "四", to: "幾", type: "solid" },  { from: "幾", to: "呂", type: "dashed" },
        { from: "阿", to: "加", type: "solid" },  { from: "加", to: "以", type: "dotted" },
        { from: "於", to: "己", type: "solid" },  { from: "己", to: "宇", type: "solid" },
        { from: "伊", to: "衣", type: "solid" },  { from: "衣", to: "古", type: "solid" },
        { from: "古", to: "壹", type: "dashed" }, { from: "宇", to: "貳", type: "dashed" },
        { from: "壹", to: "計", type: "solid" },  { from: "貳", to: "計", type: "solid" },
        { from: "計", to: "乃", type: "dashed" }, { from: "壹", to: "波", type: "solid" },
        { from: "波", to: "参", type: "solid" },  { from: "乃", to: "肆", type: "solid" },
        { from: "参", to: "太", type: "solid" },  { from: "肆", to: "安", type: "solid" },
        { from: "計", to: "保", type: "solid" },  { from: "計", to: "世", type: "solid" },
        { from: "保", to: "伍", type: "solid" },  { from: "世", to: "伍", type: "solid" },
        { from: "太", to: "伍", type: "dashed" }, { from: "安", to: "伍", type: "dashed" }
    ];

    window.lithoData = { LITHO_NODES, LITHO_EDGES };
})();