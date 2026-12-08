/* 乌兰布统：推荐路线 + 交通窗格
 * 路线只写「按顺序经过哪些点」，里程与耗时由 app.js 按坐标实时估算（直线 × 1.25 折算公路），
 * 所以改坐标或增删站点都不用手工改里程。
 */

window.ROUTES = (window.ROUTES || []).concat([

  {
    id: "wlb-winter4", name: "冬季 4 日 · 带娃雪原", color: "#4c8fd6", region: "wlb",
    days: 4, style: "冬季 · 亲子",
    desc: "御道口进、御道口出。每天上午一个主景、下午一段雪原乱逛，日落回将军泡子或马场。全程铺装路+乡道，轿车能走；单日车程控制在 60 km 内，孩子不用长时间坐车。",
    stops: ["wlb-yudaokou", "wlb-camp", "wlb-yingshi", "wlb-yeya", "wlb-jiangjun",
            "wlb-xiaohetou", "wlb-wucai", "wlb-lianying",
            "wlb-gongzhu", "wlb-panlong", "wlb-toufeng", "wlb-hama",
            "wlb-huamu", "wlb-baicao", "wlb-camp"],
    dayEnds: [2, 5, 8, 12, 14]
  },

  {
    id: "wlb-winter5", name: "冬季 5 日 · 赤峰进承德出", color: "#7a5bc4", region: "wlb",
    days: 5, style: "不走回头路",
    desc: "赤峰玉龙机场落地 → 经棚 → 芝瑞进山，玩满三天后从御道口出、回承德南坐高铁。比 4 日版多一天缓冲，遇到大雪封路也不至于赶不上飞机。",
    stops: ["wlb-zhirui", "wlb-camp", "wlb-toufeng", "wlb-panlong",
            "wlb-gongzhu", "wlb-jiangjun", "wlb-yeya", "wlb-yingshi",
            "wlb-xiaohetou", "wlb-wucai", "wlb-lianying", "wlb-hama",
            "wlb-huamu", "wlb-yudaokou"],
    dayEnds: [1, 2, 5, 8, 12, 14]
  },

  {
    id: "wlb-quick3", name: "3 日精简（周末）", color: "#2b6ea8", region: "wlb",
    days: 3, style: "时间紧",
    desc: "只取最出片、最省力的四站：影视基地、小河头、将军泡子、公主湖，再加一趟蛤蟆坝。适合周五下班出发、周日返程的人。",
    stops: ["wlb-yudaokou", "wlb-camp", "wlb-yingshi", "wlb-xiaohetou",
            "wlb-jiangjun", "wlb-gongzhu", "wlb-hama", "wlb-yudaokou"],
    dayEnds: [2, 4, 6]
  }

]);

/* ---------------- 交通窗格（乌兰布统） ----------------
 * 价格是经验区间，不是实时票价；实时价格点下方按钮跳平台查。
 * 冬季核心约束：塞罕坝 6/16–10/14 之外封山，冬天只能走御克线（御道口方向）
 * 或赤峰—经棚—芝瑞方向，别指望从塞罕坝林场穿过去。
 */
window.TRANSPORTS = window.TRANSPORTS || {};
window.TRANSPORTS.wlb = {
  dest: {
    city: "乌兰布统（红山军马场）",
    airport: "无直飞；用北京首都/大兴 或 赤峰玉龙（CIF）",
    station: "承德南站（高铁）／经棚站（普速）",
    note: "冬季最稳的走法是「飞北京 + 高铁到承德南 + 包车 5–6 小时」，赤峰方向多绕但不怕承德段封路"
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
      from: "csn", mode: "air", title: "长沙 → 北京 → 承德南 → 包车（最稳）",
      total: "11–13 小时（可拆成两天）", price: "约 ¥900–1600 / 人 + 包车 ¥900–1300 / 车", level: "推荐",
      legs: [
        { way: "黄花机场 → 北京首都/大兴", dur: "2.5 小时", note: "班次密，早班机多" },
        { way: "机场 → 北京朝阳站", dur: "40–60 分钟", note: "大兴坐京雄城际转，首都坐机场线" },
        { way: "北京朝阳 → 承德南", dur: "1 小时", note: "京哈高铁，班次密；承德南到市区 20 分钟" },
        { way: "承德 → 御道口 → 乌兰布统", dur: "5–6 小时", note: "约 250 km，冬季按 40 km/h 算；中途在围场或御道口吃饭" }
      ],
      tip: "一天走完太赶，建议在北京或承德住一晚。承德南站附近包车好找，提前一天约。"
    },
    {
      from: "csn", mode: "air", title: "长沙 → 赤峰玉龙 → 经棚 → 乌兰布统",
      total: "10–12 小时", price: "约 ¥1000–1800 / 人 + 包车 ¥900–1300 / 车", level: "备选",
      legs: [
        { way: "黄花机场 → 赤峰玉龙（CIF）", dur: "4–6 小时", note: "基本都要中转，常见经呼和浩特、北京" },
        { way: "赤峰 → 经棚", dur: "3 小时", note: "约 200 km 公路；也可坐集通线普速到经棚站" },
        { way: "经棚 → 芝瑞 → 乌兰布统", dur: "2.5–3 小时", note: "约 100–130 km 乡道，最后一段有连续弯道" }
      ],
      tip: "赤峰落地当天别硬赶，在经棚住一晚、第二天上午进山；下午 4 点后走芝瑞段容易遇暗冰。"
    },
    {
      from: "hgh", mode: "air", title: "杭州 → 北京 → 承德南 → 包车",
      total: "10–12 小时", price: "约 ¥800–1500 / 人 + 包车 ¥900–1300 / 车", level: "推荐",
      legs: [
        { way: "萧山机场 → 北京", dur: "2.2 小时", note: "班次最密的一条" },
        { way: "北京朝阳 → 承德南", dur: "1 小时", note: "高铁，末班别错过" },
        { way: "承德 → 乌兰布统", dur: "5–6 小时", note: "围场北下高速后走御道口，不要导航到塞罕坝林场" }
      ],
      tip: "杭州冬天飞北京延误概率高，中转留 3 小时以上。"
    },
    {
      from: "hzd", mode: "rail", title: "杭州东 → 北京南 → 承德南 → 包车（纯高铁）",
      total: "13–15 小时（拆两天）", price: "约 ¥900–1200 / 人 + 包车", level: "不赶时间",
      legs: [
        { way: "杭州东 → 北京南", dur: "4.5–5 小时", note: "G 字头，早班车中午到" },
        { way: "北京南 → 北京朝阳", dur: "40 分钟", note: "地铁 14 号线转 3 号线" },
        { way: "北京朝阳 → 承德南", dur: "1 小时", note: "京哈高铁" },
        { way: "承德 → 乌兰布统", dur: "5–6 小时", note: "次日早上出发更稳" }
      ],
      tip: "全程铁路+包车，行李不用反复托运，适合带孩子的家庭。"
    },
    {
      from: "ly", mode: "rail", title: "龙游 → 杭州东 → 萧山机场 → 北京 → 承德",
      total: "12–14 小时", price: "约 ¥900–1600 / 人", level: "可行",
      legs: [
        { way: "龙游 → 杭州东", dur: "1 小时", note: "沪昆高铁，班次密" },
        { way: "杭州东 → 萧山机场", dur: "50 分钟", note: "地铁 19 号线" },
        { way: "萧山机场 → 北京", dur: "2.2 小时", note: "再接高铁到承德南" }
      ],
      tip: "龙游出发当天到承德就不错了，乌兰布统放到第二天。"
    },
    {
      from: "juz", mode: "air", title: "衢州 → 北京 → 承德（中转）",
      total: "11–14 小时", price: "约 ¥1000–1800 / 人", level: "备选",
      legs: [
        { way: "衢州机场 → 北京", dur: "2.5 小时", note: "班次少，先看班期" },
        { way: "北京朝阳 → 承德南", dur: "1 小时", note: "高铁" },
        { way: "承德 → 乌兰布统", dur: "5–6 小时", note: "包车" }
      ],
      tip: "衢州航班少，延误容易连累后段，中转留足 3 小时。"
    }
  ],

  local: [
    { mode: "包车（雪地胎+当地司机）", price: "900–1300 元/天（含油、司机）", note: "冬季强烈建议。司机知道哪条沟能进、哪段冰面不能上" },
    { mode: "自驾 + 雪地胎", price: "租车 300–600 元/天，雪地胎另计", note: "主干道（御克线、马场周边）轿车够用；进雪原穿越必须四驱" },
    { mode: "马拉爬犁 / 雪圈", price: "50–100 元/人（现场谈价）", note: "马场附近和雪乡都有，先问清时长再上" },
    { mode: "越野车穿越（半天）", price: "600–900 元/车", note: "只在当地报，不要自己开两驱车进无人雪原" }
  ]
};

/* 查询入口沿用 data/plan.js 里的 TRANSPORT_LINKS，这里不重复定义 */
