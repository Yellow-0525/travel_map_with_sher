/* 推荐路线 + 交通窗格数据
 * 路线只写「按顺序经过哪些点」，里程和耗时分段由页面按坐标实时估算，
 * 所以改点位坐标或增删点都不用重算里程。
 */
window.ROUTES = [
  {
    id: "north5", name: "北线 5 日 · 草原到界河", color: "#2f8f6b", region: "hlbe",
    days: 5, style: "经典首刷",
    desc: "海拉尔进出，走莫日格勒河—额尔古纳—恩和—室韦—临江—莫尔道嘎—根河，再从黑山头回到满洲里。草原、湿地、界河、森林一次走完。",
    stops: ["hailar", "morigele", "jinzhanghan", "ergun-wetland", "baihualin", "enshi",
            "shiwei", "linjiang", "laoyingzui", "taiping", "mordaoga", "genhe",
            "heishantou", "caidaihe", "manzhouli-guomen", "taowa", "hulun-lake", "hailar"],
    dayEnds: [1, 3, 5, 7, 9, 11, 14, 17]
  },
  {
    id: "loop7", name: "南北大环线 7 日", color: "#c0562f", region: "hlbe",
    days: 7, style: "一次走完",
    desc: "北线全段 + 南下阿尔山，把草原和火山林区串成一个环。里程长，每天车程 3–5 小时，适合时间充裕、能吃苦的玩法。",
    stops: ["hailar", "morigele", "ergun-wetland", "enshi", "shiwei", "linjiang",
            "mordaoga", "genhe", "heishantou", "manzhouli-guomen", "hulun-lake",
            "arxan-forest", "arxan-tianchi", "tuofengling", "dujuan", "budonghe", "arxan-station"],
    dayEnds: [1, 3, 4, 6, 8, 10, 12, 16]
  },
  {
    id: "arxan4", name: "阿尔山深度 4 日", color: "#7a5bc4", region: "hlbe",
    days: 4, style: "火山森林",
    desc: "以阿尔山为中心，森林公园两天（天池、驼峰岭、杜鹃湖、石塘林），加不冻河、火车站和柴河月亮小镇。冬天来可换成雾凇+温泉版。",
    stops: ["arxan-station", "budonghe", "arxan-forest", "arxan-tianchi", "tuofengling",
            "dujuan", "chaihe", "qixianhu"],
    dayEnds: [1, 2, 5, 7]
  },
  {
    id: "quick3", name: "3 日精华（时间紧）", color: "#2b6ea8", region: "hlbe",
    days: 3, style: "压缩版",
    desc: "只取最出片的几站：莫日格勒河、额尔古纳湿地、恩和、黑山头日落、满洲里。每天车程控制在 3 小时内。",
    stops: ["hailar", "morigele", "ergun-wetland", "enshi", "heishantou", "caidaihe", "manzhouli-guomen", "taowa"],
    dayEnds: [2, 4, 7]
  },
  {
    id: "winter7", name: "冬季 7 日 · 带娃追雪", color: "#4c8fd6", region: "hlbe",
    days: 7, style: "冬季限定",
    desc: "海拉尔进、海拉尔出：北线雪原 + 满洲里 + 阿尔山雪村。蓝冰、雪蘑菇、驯鹿、马拉爬犁都在里面。D5 与 D7 是两天长途，冬季车速按 40 km/h 估，实际只会更慢。",
    stops: ["hailar", "morigele", "ergun-wetland", "genhe", "enshi", "ergun-city",
            "heishantou", "hulun-lake", "taowa", "wedding-palace", "manzhouli-guomen",
            "nomonhan", "budonghe", "wusu-lake", "blue-house", "arxan-ski",
            "snow-village", "arxan-deer", "arxan-station", "hailar"],
    dayEnds: [0, 3, 5, 8, 11, 16, 19]
  },
  {
    id: "drive7", name: "7 天 6 晚 · 经典环线 + 阿尔山（自驾）", color: "#e07a1f", region: "hlbe",
    days: 7, style: "自驾 · 攻略版",
    desc: "海拉尔进、阿尔山出：莫日格勒河南线—白桦林—恩和—卡线乌兰山—黑山头—满洲里—呼伦湖—阿尔山森林公园—回海拉尔。逐日点位按实地攻略排列，每站的门票、预约、机位细节在点位详情里。",
    stops: ["hailar", "morigele", "baihualin", "enshi", "wulanshan", "heishantou",
            "caidaihe", "manzhouli-guomen", "taowa", "zhongsu-street", "hulun-lake",
            "arxan-city", "arxan-forest", "tuofengling", "daxiagu", "shitanglin",
            "santanxia", "arxan-tianchi", "dujuan", "dichi", "budonghe",
            "wusu-lake", "halaha", "luyuan", "hailar", "museum"],
    dayEnds: [0, 3, 5, 9, 11, 20, 25]
  },
  {
    id: "snow7", name: "7 天 6 晚 · 北线雪原（根河·恩和）", color: "#3f7fbf", region: "hlbe",
    days: 7, style: "冬季 · 行程单",
    desc: "海拉尔起止的冬季大环线：莫日格勒河封冻河曲 → 根河敖鲁古雅喂驯鹿 → 白桦林雪海 → 恩和木刻楞 → 黑山头雪原骑马 → 满洲里口岸 → 阿尔山不冻河与雪村。逐日住宿两档（轻奢 / 高档）见各点位的「推荐住宿」。",
    stops: ["hailar", "morigele", "genhe", "baihualin", "enshi", "heishantou",
            "zhongsu-street", "manzhouli-guomen", "taowa", "arxan-city",
            "budonghe", "snow-village", "hailar"],
    dayEnds: [2, 4, 5, 6, 9, 11, 12]
  }
];

/* ---------------- 交通窗格 ----------------
 * 说明：这里给的是「怎么去、大概多久、花多少钱」的经验值，不是实时票价。
 * 实时价格必须点下方的查询按钮跳官方/平台，页面不抓价、不编价。
 */
window.TRANSPORT = {
  dest: {
    city: "海拉尔（呼伦贝尔）",
    airport: "海拉尔东山机场（HLD）",
    station: "海拉尔站",
    note: "旺季（7–8 月、国庆）机票涨幅大，建议提前 3–4 周"
  },

  origins: [
    { id: "csn", name: "长沙南站", city: "长沙", kind: "rail" },
    { id: "ly",  name: "龙游站",   city: "衢州", kind: "rail" },
    { id: "hzd", name: "杭州东站", city: "杭州", kind: "rail" },
    { id: "hgh", name: "杭州萧山机场", city: "杭州", kind: "air", code: "HGH" },
    { id: "juz", name: "衢州机场", city: "衢州", kind: "air", code: "JUZ" }
  ],

  plans: [
    {
      from: "csn", mode: "air", title: "长沙 → 海拉尔（飞机，主流选择）",
      total: "6–9 小时", price: "¥900–1800（单程，旺季上浮）", level: "推荐",
      legs: [
        { way: "长沙南站 → 黄花机场", dur: "40 分钟", note: "磁浮快线或地铁 2 号线转 6 号线" },
        { way: "黄花机场 → 海拉尔", dur: "5–7 小时", note: "基本都要中转，常见经呼和浩特、北京、哈尔滨；旺季偶有包机直飞" },
        { way: "海拉尔机场 → 市区", dur: "20 分钟", note: "打车约 30 元" }
      ],
      tip: "中转时间别少于 2 小时；行李能否直挂要在值机时确认。"
    },
    {
      from: "csn", mode: "rail", title: "长沙 → 海拉尔（高铁 + 普速，省钱但很累）",
      total: "30 小时以上", price: "¥600–900", level: "不推荐",
      legs: [
        { way: "长沙南 → 北京西", dur: "5.5 小时", note: "京广高铁" },
        { way: "北京 → 海拉尔", dur: "27 小时左右", note: "K 字头普速，卧铺为主" }
      ],
      tip: "除非就想体验绿皮车，否则不建议；两天时间都花在路上了。"
    },
    {
      from: "ly", mode: "rail", title: "龙游 → 海拉尔（高铁到杭州转机）",
      total: "8–10 小时", price: "¥1000–1900", level: "推荐",
      legs: [
        { way: "龙游站 → 杭州东", dur: "约 1 小时", note: "沪昆高铁，班次密" },
        { way: "杭州东 → 萧山机场", dur: "约 50 分钟", note: "地铁 19 号线直达" },
        { way: "萧山机场 → 海拉尔", dur: "3.5–6 小时", note: "6–9 月有直飞，其他月份中转" }
      ],
      tip: "龙游到杭州东的车很多，留 3 小时以上换乘比较稳。"
    },
    {
      from: "hzd", mode: "rail", title: "杭州东 → 哈尔滨西 高铁 + 火车 → 海拉尔（纯铁路）",
      total: "2 天", price: "¥900–1400 单程", level: "省钱 / 体验",
      legs: [
        { way: "杭州东 → 哈尔滨西", dur: "11–13 小时", note: "G 字头直达，早班车当天到" },
        { way: "哈尔滨 → 海拉尔", dur: "12–14 小时", note: "K 字头卧铺，晚发朝至" },
        { way: "海拉尔站 → 市区", dur: "15 分钟", note: "打车约 15 元" }
      ],
      tip: "两天在路上，但能看到从华北平原到大兴安岭的地貌变化，适合不赶时间、想省钱的人。"
    },
    {
      from: "hzd", mode: "air", title: "杭州东 → 海拉尔（地铁直达机场）",
      total: "5–7 小时", price: "¥1000–1700", level: "推荐",
      legs: [
        { way: "杭州东站 → 萧山机场", dur: "50 分钟", note: "地铁 19 号线，不用出站换乘" },
        { way: "萧山机场 → 海拉尔", dur: "3.5 小时（直飞）", note: "暑期旺季有直飞，平日多为中转" }
      ],
      tip: "直飞航班集中在 6 月中—9 月中，其他时间按中转算时间。"
    },
    {
      from: "hgh", mode: "air", title: "杭州直飞海拉尔 · 阿尔山出（开口，最省时）",
      total: "3.5 小时直飞 / 返程 6 小时", price: "往返 ¥1800–3200（旺季上浮）", level: "推荐",
      legs: [
        { way: "萧山机场 → 海拉尔东山（HLD）", dur: "3.5 小时", note: "6–9 月有直飞，多在上午；冬季改为中转" },
        { way: "海拉尔 → 额尔古纳 → 满洲里 → 阿尔山", dur: "5–6 天", note: "一路南下，不走回头路" },
        { way: "阿尔山伊尔施（YIE）→ 呼和浩特/北京", dur: "2–3 小时", note: "阿尔山航班少，先看班期" },
        { way: "中转地 → 杭州", dur: "2.5–3 小时", note: "留足 2 小时以上中转" }
      ],
      tip: "开口票比往返贵 10–20%，但省掉阿尔山回海拉尔的 380 km（冬季 6 小时车程），带娃值。"
    },
    {
      from: "hgh", mode: "air", title: "杭州 → 呼和浩特/北京 中转 → 海拉尔（全年可走）",
      total: "6–8 小时", price: "¥1100–1900 单程", level: "稳妥",
      legs: [
        { way: "萧山机场 → 呼和浩特/北京", dur: "2–2.5 小时", note: "班次密，选择多" },
        { way: "中转 → 海拉尔", dur: "2–2.5 小时", note: "常见 MU/CA 联程" }
      ],
      tip: "冬季没有直飞时，这是最稳的走法；联程票行李可直挂。"
    },
    {
      from: "hgh", mode: "air", title: "杭州 → 哈尔滨 飞 + 火车 → 海拉尔（省钱）",
      total: "1 天半", price: "¥1200–1800", level: "省钱",
      legs: [
        { way: "萧山机场 → 哈尔滨", dur: "3 小时", note: "班次多，票价低" },
        { way: "哈尔滨 → 海拉尔", dur: "12–14 小时", note: "K 字头卧铺，晚上发车早上到" }
      ],
      tip: "适合时间宽裕的人；卧铺一夜省一晚房费，但带老人小孩偏累。"
    },
    {
      from: "hgh", mode: "air", title: "萧山机场 → 海拉尔（直飞优先）",
      total: "3.5–6 小时", price: "¥1000–1700", level: "最省事",
      legs: [
        { way: "萧山机场 → 海拉尔", dur: "3.5 小时直飞 / 5–6 小时中转", note: "直飞多在上午" }
      ],
      tip: "海拉尔机场小，落地到取行李通常 20 分钟内。"
    },
    {
      from: "juz", mode: "air", title: "衢州机场 → 海拉尔（需中转）",
      total: "7–10 小时", price: "¥1100–2000", level: "可行",
      legs: [
        { way: "衢州机场 → 中转地", dur: "2 小时", note: "常见中转：北京、深圳、广州" },
        { way: "中转地 → 海拉尔", dur: "2.5–4 小时", note: "以当日航班为准" }
      ],
      tip: "衢州航班少，遇到延误容易连累后段，建议选上午出发、中转留 3 小时。"
    }
  ],

  // 到了当地之后的移动方式
  local: [
    { mode: "包车", price: "600–900 元/天（含油、司机）", note: "最常用。4 人分摊最划算，路线可临时改" },
    { mode: "租车自驾", price: "300–600 元/天 + 油费", note: "草原路况好，但加油站稀疏，别等亮灯再找" },
    { mode: "跟团/拼车", price: "200–400 元/人/天", note: "省心但时间被固定，拍照点停留短" }
  ]
};

/* 查询入口：只跳转，不抓数据 */
window.TRANSPORT_LINKS = [
  { name: "12306 火车票", url: "https://www.12306.cn/index/" },
  { name: "携程机票", url: "https://flights.ctrip.com/online/channel/domestic" },
  { name: "飞猪", url: "https://www.fliggy.com/" },
  { name: "高德地图（自驾导航）", url: "https://ditu.amap.com/" }
];
