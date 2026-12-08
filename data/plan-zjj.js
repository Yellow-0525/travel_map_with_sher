/* 张家界：推荐路线 + 交通窗格 */

window.ROUTES = (window.ROUTES || []).concat([

  {
    id: "zjj-classic3", name: "经典 3 日 · 森林公园进", color: "#2f8f6b", region: "zjj",
    days: 3, style: "首刷",
    desc: "D1 市区休整 + 天门山；D2 森林公园门进，金鞭溪走到头，百龙电梯上袁家界；D3 天子山看日出、十里画廊收尾，从武陵源出。三天把最经典的峰林和天门洞都拿下。",
    stops: ["zjj-city", "zjj-tianmenshan", "zjj-wulingyuan", "zjj-jinbianxi",
            "zjj-yuanjiajie", "zjj-tianzishan", "zjj-shilihualang", "zjj-xibujie"],
    dayEnds: [1, 3, 6]
  },

  {
    id: "zjj-full5", name: "全景 5 日 · 峰林 + 玻璃桥", color: "#7a5bc4", region: "zjj",
    days: 5, style: "不赶",
    desc: "在 3 日基础上加杨家界的险、黄龙洞的溶洞、宝峰湖的湖，最后一天去大峡谷玻璃桥。每天一个主题，不用来回折返。",
    stops: ["zjj-city", "zjj-tianmenshan", "zjj-tusicheng", "zjj-wulingyuan", "zjj-jinbianxi",
            "zjj-huangshizhai", "zjj-yuanjiajie", "zjj-yangjiajie", "zjj-tianzishan",
            "zjj-shilihualang", "zjj-baofenghu", "zjj-huanglongdong", "zjj-daxiagu"],
    dayEnds: [1, 2, 5, 8, 12]
  },

  {
    id: "zjj-photo3", name: "摄影 3 日 · 云海与日出", color: "#c0562f", region: "zjj",
    days: 3, style: "摄影",
    desc: "以光为先：D1 天子山看日落住山上；D2 早起拍云海，再走杨家界；D3 袁家界晨雾后下山。天气不好就把顺序倒过来。",
    stops: ["zjj-tianzishan", "zjj-yangjiajie", "zjj-yuanjiajie", "zjj-huangshizhai", "zjj-xibujie"],
    dayEnds: [1, 3, 4]
  }

]);

window.TRANSPORTS = window.TRANSPORTS || {};
window.TRANSPORTS.zjj = {
  dest: {
    city: "张家界（永定 / 武陵源）",
    airport: "张家界荷花机场 DYG",
    station: "张家界西站（高铁，黔张常/张吉怀）／张家界站",
    note: "市区和武陵源是两个落脚点：住市区方便天门山和赶车，住武陵源方便进山，中间 40 分钟车程"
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
      from: "csn", mode: "rail", title: "长沙南 → 张家界西（高铁，最顺）",
      total: "3–4 小时", price: "二等座约 ¥180–260", level: "推荐",
      legs: [
        { way: "长沙南 → 常德 / 张家界西", dur: "3–4 小时", note: "黔张常铁路，部分车次需在常德换乘" },
        { way: "张家界西站 → 市区", dur: "15 分钟", note: "打车约 20 元" },
        { way: "市区 → 武陵源", dur: "40 分钟", note: "班线车或打车" }
      ],
      tip: "从长沙过来这是最省心的走法，出站直接吃饭住下，第二天上天门山。"
    },
    {
      from: "hzd", mode: "rail", title: "杭州东 → 长沙南 → 张家界西（全程高铁）",
      total: "8–9 小时", price: "约 ¥600–800", level: "不赶时间",
      legs: [
        { way: "杭州东 → 长沙南", dur: "4.5 小时", note: "沪昆高铁" },
        { way: "长沙南 → 张家界西", dur: "3–4 小时", note: "同上，注意留 1 小时换乘" }
      ],
      tip: "一天能到，但到张家界已经晚上了，天门山放第二天。"
    },
    {
      from: "hgh", mode: "air", title: "杭州 → 张家界荷花机场（直飞/中转）",
      total: "2–5 小时", price: "¥500–1200", level: "推荐",
      legs: [
        { way: "萧山机场 → 荷花机场", dur: "2 小时直飞 / 4–5 小时中转", note: "直飞班期看季节" },
        { way: "机场 → 市区", dur: "20 分钟", note: "打车约 30 元" }
      ],
      tip: "有直飞就飞，比高铁省一天；没有就老实走长沙中转。"
    },
    {
      from: "juz", mode: "air", title: "衢州 → 长沙/杭州 中转 → 张家界",
      total: "5–7 小时", price: "¥700–1400", level: "可行",
      legs: [
        { way: "衢州机场 → 长沙/杭州", dur: "1–1.5 小时", note: "班次少，先看班期" },
        { way: "→ 张家界（飞或高铁）", dur: "3–4 小时", note: "长沙中转最稳" }
      ],
      tip: "衢州出发更容易延误，中转留足 3 小时。"
    },
    {
      from: "ly", mode: "rail", title: "龙游 → 长沙南 → 张家界西",
      total: "8–9 小时", price: "约 ¥450–650", level: "备选",
      legs: [
        { way: "龙游 → 长沙南", dur: "4–4.5 小时", note: "沪昆高铁" },
        { way: "长沙南 → 张家界西", dur: "3–4 小时", note: "当天能到" }
      ],
      tip: "全程高铁，行李不用折腾，适合不赶时间的人。"
    }
  ],

  local: [
    { mode: "景区环保车", price: "含在 228 元大门票内", note: "武陵源各点之间全靠它，班次密" },
    { mode: "百龙电梯 / 索道", price: "单程 65–72 元", note: "袁家界靠百龙电梯，天子山、黄石寨各有索道" },
    { mode: "市区 ↔ 武陵源", price: "班线车 13–20 元 / 打车 100–130 元", note: "约 40 分钟，住哪决定每天怎么跑" },
    { mode: "包车", price: "400–600 元/天", note: "跑大峡谷、茅岩河这些外围点方便" }
  ]
};
