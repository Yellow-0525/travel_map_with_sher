/* 长白山：推荐路线 + 交通窗格
 * 路线只写「按顺序经过哪些点」，里程与耗时由 app.js 按坐标实时估算（直线 × 1.25 折算公路）。
 * 冬季核心约束：北坡要提前 7 天在官方小程序抢票、分时段入园、14:30 停止入园；
 * 西坡台阶冬季常关，带娃只走北坡最稳。
 */

window.ROUTES = (window.ROUTES || []).concat([

  {
    id: "cbs-winter4", name: "冬季 4 日 · 北坡看天池", color: "#4c8fd6", region: "cbs",
    days: 4, style: "冬季 · 亲子",
    desc: "二道白河进出。D2 全天给北坡（唯一能坐车上主峰的坡），D3 早上魔界看雾凇、下午温泉或滑雪，D4 返程。天池看不看得到看天气，所以北坡排在第一个完整日，后面留缓冲。",
    stops: ["cbs-town", "cbs-dixia", "cbs-xiaotianchi", "cbs-lvyuan", "cbs-julong",
            "cbs-pubu", "cbs-tianchi", "cbs-town", "cbs-mojie", "cbs-town"],
    dayEnds: [1, 4, 7, 9]
  },

  {
    id: "cbs-winter5", name: "冬季 5 日 · 北坡 + 西坡 + 冰瀑", color: "#7a5bc4", region: "cbs",
    days: 5, style: "一次走完",
    desc: "北坡看天池、魔界看雾凇、万达滑雪泡温泉，再往南到长白县看望天鹅冰瀑。第五天从长白县回程，全程不走回头路。西坡的峡谷、梯子河、王池冬季多数关闭，只在图上作参考。",
    stops: ["cbs-town", "cbs-tianchi", "cbs-pubu", "cbs-julong", "cbs-lvyuan",
            "cbs-mojie", "cbs-wanda", "cbs-xiajiang", "cbs-tizihe", "cbs-wangchi",
            "cbs-changbai", "cbs-wangtiane", "cbs-changbai"],
    dayEnds: [1, 5, 6, 9, 12]
  },

  {
    id: "cbs-quick3", name: "3 日精简（周末）", color: "#2b6ea8", region: "cbs",
    days: 3, style: "时间紧",
    desc: "只做三件事：北坡看天池、早上魔界看雾凇、晚上泡温泉。适合周五晚到、周日晚走的人，也是第一次来最不容易踩空的选择。",
    stops: ["cbs-town", "cbs-tianchi", "cbs-pubu", "cbs-julong", "cbs-lvyuan", "cbs-mojie", "cbs-town"],
    dayEnds: [1, 4, 6]
  }

]);

/* ---------------- 交通窗格（长白山） ----------------
 * 价格是经验区间，不是实时票价；实时价格点下方按钮跳平台查。
 * 北坡与西坡是两个景区、票不通用：住二道白河走北坡，住松江河/万达走西坡。
 */
window.TRANSPORTS = window.TRANSPORTS || {};
window.TRANSPORTS.cbs = {
  dest: {
    city: "长白山（二道白河 / 松江河）",
    airport: "长白山机场 NBS（西坡，松江河）／长春龙嘉 CGO 转高铁",
    station: "长白山站（沈白高铁，就在二道白河镇上）",
    note: "北坡住二道白河，西坡住松江河或万达；两个坡票不通用，别安排一天跑两个坡"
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
      from: "csn", mode: "air", title: "长沙 → 沈阳 → 高铁 → 长白山站（最稳）",
      total: "8–11 小时", price: "机票 ¥700–1400 / 人 + 高铁 ¥150–250", level: "推荐",
      legs: [
        { way: "黄花机场 → 沈阳桃仙", dur: "2.5 小时", note: "班次多，早班机中午能到" },
        { way: "桃仙机场 → 沈阳北站", dur: "40–50 分钟", note: "有城际/地铁，留 2 小时换乘" },
        { way: "沈阳北 → 长白山站", dur: "1 小时 53 分", note: "沈白高铁，2025 年 9 月通车，终点就在镇上" }
      ],
      tip: "这条最省心：全程不用出站吹风，出站就是二道白河的酒店。"
    },
    {
      from: "csn", mode: "air", title: "长沙 → 长白山机场 NBS（看班期）",
      total: "4–7 小时（多为中转）", price: "¥900–1800 / 人", level: "可行",
      legs: [
        { way: "黄花机场 → 长白山机场", dur: "4–5 小时", note: "冬季偶有直飞，班期每年变，先查" },
        { way: "机场 → 万达 / 西坡山门", dur: "20–30 分钟", note: "机场在万达和西坡之间" },
        { way: "机场 → 二道白河（北坡）", dur: "约 2 小时", note: "走北坡这段不划算" }
      ],
      tip: "落地西坡想再走北坡，要多花 2 小时车程；只玩西坡才选这条。"
    },
    {
      from: "hgh", mode: "air", title: "杭州 → 长春龙嘉 → 地下换高铁 → 长白山站",
      total: "7–9 小时", price: "机票 ¥800–1500 / 人 + 高铁 ¥200–300", level: "推荐",
      legs: [
        { way: "萧山机场 → 长春龙嘉", dur: "3 小时", note: "班次密" },
        { way: "龙嘉机场 → 龙嘉站", dur: "10 分钟", note: "机场地下就是高铁站，不用出站" },
        { way: "龙嘉站 → 长白山站", dur: "2.5 小时", note: "长珲城际转敦白/沈白方向，以 12306 为准" }
      ],
      tip: "行李能直挂到长春就好，换乘只走地下通道，冬天这条最舒服。"
    },
    {
      from: "hzd", mode: "rail", title: "杭州东 → 沈阳/长春 高铁 + 沈白高铁",
      total: "11–13 小时（建议拆两天）", price: "¥900–1200 / 人", level: "不赶时间",
      legs: [
        { way: "杭州东 → 沈阳北", dur: "8–9 小时", note: "G 字头，早班车傍晚到" },
        { way: "沈阳北 → 长白山站", dur: "1 小时 53 分", note: "当晚就能到二道白河" }
      ],
      tip: "全程铁路，行李不用反复托运；到镇上直接睡，第二天上北坡。"
    },
    {
      from: "ly", mode: "rail", title: "龙游 → 杭州东 → 萧山机场 → 长春/沈阳",
      total: "10–12 小时", price: "¥900–1600 / 人", level: "可行",
      legs: [
        { way: "龙游 → 杭州东", dur: "1 小时", note: "沪昆高铁，班次密" },
        { way: "杭州东 → 萧山机场", dur: "50 分钟", note: "地铁 19 号线" },
        { way: "萧山机场 → 长春/沈阳", dur: "3 小时", note: "再转高铁到长白山站" }
      ],
      tip: "龙游出发当天到二道白河基本是晚上，北坡放到第二天。"
    },
    {
      from: "juz", mode: "air", title: "衢州 → 沈阳/长春（中转）→ 高铁",
      total: "9–12 小时", price: "¥900–1700 / 人", level: "备选",
      legs: [
        { way: "衢州机场 → 沈阳/长春", dur: "3–4 小时", note: "多为一中转，先看班期" },
        { way: "机场 → 高铁站", dur: "40–60 分钟", note: "沈阳北 / 龙嘉站" },
        { way: "高铁 → 长白山站", dur: "2–2.5 小时", note: "当天到镇上" }
      ],
      tip: "衢州航班少，延误容易连累后段，中转留足 3 小时。"
    }
  ],

  local: [
    { mode: "景区环保车", price: "85 元/人（进山必买）", note: "北坡、西坡都要买，票不通用" },
    { mode: "主峰越野车", price: "80 元/人（北坡）", note: "一天约 800 张，风大结冰就停；西坡靠爬 1442 级台阶" },
    { mode: "镇上到北坡山门", price: "25 元/人（班线车）", note: "约 30 分钟，早班要赶在预约时段前" },
    { mode: "包车", price: "500–800 元/天", note: "玩魔界、露水河、望天鹅这些外围点最方便" },
    { mode: "温泉", price: "山上聚龙约 238 / 万达汉拿山约 179", note: "订房前先问房价含不含温泉票" }
  ]
};

/* 查询入口沿用 data/plan.js 里的 TRANSPORT_LINKS，这里不重复定义 */
