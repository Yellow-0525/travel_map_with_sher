/* 南昌：推荐路线 + 交通窗格
 * 路线只写「按顺序经过哪些点」，里程与耗时由 app.js 按坐标实时估算。
 * 南昌的高铁太方便（长沙南 1.5h、杭州东 2h），所以交通窗格以「高铁 + 地铁」为主。
 */

window.ROUTES = (window.ROUTES || []).concat([

  {
    id: "nc-couple2", name: "情侣 2 日 · 夜景与小吃", color: "#c0562f", region: "nc",
    days: 2, style: "周末 · 城市",
    desc: "一天给老城（万寿宫—八一广场—中山路—绳金塔），傍晚回滕王阁看日落接灯光秀；第二天给江对岸（秋水广场—摩天轮—省博）。全程地铁，不用租车。",
    stops: ["nc-miaohui", "nc-bayi", "nc-zhongshan", "nc-shengjinta",
            "nc-tengwang", "nc-qianshui", "nc-ferris", "nc-museum"],
    dayEnds: [3, 7]
  },

  {
    id: "nc-couple3", name: "情侣 3 日 · 加海昏侯与梅岭", color: "#7a5bc4", region: "nc",
    days: 3, style: "城 + 山",
    desc: "前两天同上，第三天二选一：往北去海昏侯遗址博物馆看金器，或往西上梅岭住一晚山间民宿。前者涨知识，后者涨气氛，看你们更想要哪个。",
    stops: ["nc-tengwang", "nc-qianshui", "nc-ferris", "nc-haihun",
            "nc-meiling", "nc-699", "nc-aixi", "nc-qingshan", "nc-xianghu"],
    dayEnds: [2, 4, 8]
  },

  {
    id: "nc-night1", name: "一夜限定 · 只看夜景", color: "#2b6ea8", region: "nc",
    days: 1, style: "半日",
    desc: "下午 4 点滕王阁入园 → 日落 → 19:30 灯光秀 → 过江看喷泉 → 摩天轮收尾。四个点全在地铁 1 号线沿线，两万步以内。",
    stops: ["nc-tengwang", "nc-qianshui", "nc-ferris", "nc-zhongshan"],
    dayEnds: [3]
  }

]);

/* ---------------- 交通窗格（南昌） ---------------- */
window.TRANSPORTS = window.TRANSPORTS || {};
window.TRANSPORTS.nc = {
  dest: {
    city: "南昌（滕王阁 / 红谷滩）",
    airport: "南昌昌北机场 KHN（地铁 1 号线北延可达）",
    station: "南昌西站（高铁）／南昌站（普速+部分动车）",
    note: "从长沙、杭州、衢州过来都是高铁最快；南昌西站到市区地铁 2 号线约 30 分钟"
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
      from: "csn", mode: "rail", title: "长沙南 → 南昌西（高铁，最省事）",
      total: "1.5–2 小时", price: "二等座约 ¥180–260", level: "推荐",
      legs: [
        { way: "长沙南 → 南昌西", dur: "1 小时 30 分–2 小时", note: "沪昆高铁，班次密，早班车中午前到" },
        { way: "南昌西 → 市区", dur: "30 分钟", note: "地铁 2 号线直达八一广场/滕王阁方向" }
      ],
      tip: "比飞机快，出站直接地铁，行李少的话当天就能逛。"
    },
    {
      from: "ly", mode: "rail", title: "龙游 → 南昌西（高铁，1 小时级）",
      total: "1.5–2 小时", price: "约 ¥140–220", level: "推荐",
      legs: [
        { way: "龙游 → 南昌西", dur: "1 小时 20 分–1 小时 50 分", note: "沪昆高铁直达，不用换乘" },
        { way: "南昌西 → 八一广场", dur: "30 分钟", note: "地铁 2 号线" }
      ],
      tip: "龙游到南昌是沪昆线上最舒服的一段，全程不到 2 小时。"
    },
    {
      from: "hzd", mode: "rail", title: "杭州东 → 南昌西（高铁）",
      total: "2–2.5 小时", price: "约 ¥220–320", level: "推荐",
      legs: [
        { way: "杭州东 → 南昌西", dur: "2–2.5 小时", note: "沪昆高铁，班次多" },
        { way: "南昌西 → 市区", dur: "30 分钟", note: "地铁 2 号线" }
      ],
      tip: "周五下班走、周日晚上回，两天两晚刚好。"
    },
    {
      from: "hgh", mode: "air", title: "杭州 → 南昌昌北（飞机，不划算）",
      total: "3.5 小时（含往返机场）", price: "¥400–900", level: "不推荐",
      legs: [
        { way: "萧山机场 → 昌北机场", dur: "1 小时 20 分", note: "班次不多" },
        { way: "昌北机场 → 市区", dur: "40–60 分钟", note: "地铁 1 号线北延或机场大巴" }
      ],
      tip: "高铁 2 小时能到的事，飞机加上两头接驳反而更慢。"
    },
    {
      from: "juz", mode: "rail", title: "衢州 → 南昌西（高铁）",
      total: "1.5–2 小时", price: "约 ¥120–180", level: "推荐",
      legs: [
        { way: "衢州 → 南昌西", dur: "1 小时 20 分–1 小时 50 分", note: "沪昆高铁直达" },
        { way: "南昌西 → 市区", dur: "30 分钟", note: "地铁 2 号线" }
      ],
      tip: "衢州机场班次少，直接坐高铁更稳。"
    }
  ],

  local: [
    { mode: "地铁", price: "2–6 元/次", note: "1/2/3/4 号线覆盖滕王阁、八一广场、秋水广场、西站，扫码进站" },
    { mode: "打车/网约车", price: "起步 8–10 元，市区内 20–30 元", note: "夜里从滕王阁到红谷滩约 20 元" },
    { mode: "赣江游轮", price: "参考 100–150 元/人", note: "滕王阁码头夜航，看两岸灯光；班次以码头公告为准" },
    { mode: "共享单车", price: "1–3 元", note: "艾溪湖、象湖、青山湖环湖绿道最合适" }
  ]
};

/* 查询入口沿用 data/plan.js 里的 TRANSPORT_LINKS，这里不重复定义 */
