/* 浙西皖南 · 家乡环线：路线 + 交通窗格
 * 这片区域高铁密（沪昆线、杭黄线、合福线），自驾也方便，所以两头都给方案。
 */

window.ROUTES = (window.ROUTES || []).concat([

  {
    id: "zj-village4", name: "浙西古村 4 日（龙游出发）", color: "#2f8f6b", region: "zj",
    days: 4, style: "古村 · 自驾",
    desc: "从龙游往外绕：石窟—泽随—三门源—溪口，北上兰溪诸葛、浦江嵩溪/新光，转建德梅城、大慈岩，最后到桐庐深澳和临安指南。全程自驾，古村多为免费，花钱的只有石窟和诸葛。",
    stops: ["zj-shiku", "zj-zesui", "zj-sanmenyuan", "zj-xikou", "zj-zhuge",
            "zj-songxi", "zj-xinguang", "zj-meicheng", "zj-daciyan",
            "zj-shenao", "zj-zhinan", "zj-qingshan", "zj-xiaogucheng"],
    dayEnds: [3, 6, 8, 11, 12]
  },

  {
    id: "zj-huizhou3", name: "徽婺 3 日（黄山北进）", color: "#7a5bc4", region: "zj",
    days: 3, style: "徽派 · 秋色",
    desc: "黄山北站落地就近开逛：西溪南—呈坎—碧山—南屏—塔川，再往南进婺源篁岭、理坑、虹关，最后从上饶望仙谷收尾。11 月走最漂亮，晒秋和红叶都在这个时候。",
    stops: ["zj-xixinan", "zj-chengkan", "zj-bishan", "zj-nanping", "zj-tachuan",
            "zj-huangling", "zj-likeng", "zj-hongguan", "zj-wangxiangu"],
    dayEnds: [2, 4, 6, 9]
  },

  {
    id: "zj-dongyang2", name: "东阳金华 2 日（木雕古建）", color: "#c0562f", region: "zj",
    days: 2, style: "人文 · 建筑",
    desc: "一条线看完浙中最好的木雕：东阳卢宅—李宅—蔡宅，转到兰溪诸葛八卦村，再去武义郭洞收尾。适合下雨天或不想爬山的时候。",
    stops: ["zj-luzhai", "zj-lizhai", "zj-caizhai", "zj-zhuge", "zj-guodong"],
    dayEnds: [2, 4]
  },

  {
    id: "zj-nature5", name: "山水 5 日 · 浙西环线", color: "#2e6b4f", region: "zj",
    days: 5, style: "山 / 江 / 湖",
    desc: "一条纯看山水的线：金华北山双龙洞 → 武义牛头山 → 浦江仙华山 → 东白山 → 临安天目山/大明山 → 千岛湖 → 富春江 → 七里扬帆。全程自驾，日均车程 1.5 小时。",
    stops: ["zj-shuanglong", "zj-niutoushan", "zj-xianhuashan", "zj-dongbaishan",
            "zj-tianmushan", "zj-damingshan", "zj-qiandaohu", "zj-fuchunjiang", "zj-qiliyangfan"],
    dayEnds: [1, 2, 3, 5, 7, 9]
  },

  {
    id: "zj-nature4e", name: "山水 4 日 · 赣东北", color: "#4c8fd6", region: "zj",
    days: 4, style: "花岗岩 / 丹霞",
    desc: "上饶进、开化出：三清山 → 灵山 → 龟峰 → 婺源卧龙谷 → 钱江源 → 六春湖。花岗岩、丹霞、峡谷、高山湿地各看一遍，是这一片最「立体」的山线。",
    stops: ["zj-sanqingshan", "zj-lingshan", "zj-guifeng", "zj-wolonggu", "zj-qianjiangyuan", "zj-liuchunhu"],
    dayEnds: [1, 2, 3, 4, 6]
  }

]);

/* ---------------- 交通窗格（浙西皖南） ---------------- */
window.TRANSPORTS = window.TRANSPORTS || {};
window.TRANSPORTS.zj = {
  dest: {
    city: "浙西皖南环线（龙游 / 衢州 / 建德 / 临安 / 徽州 / 婺源）",
    airport: "义乌机场 YIW／杭州萧山 HGH／黄山屯溪 TXN",
    station: "龙游站、金华站、衢州站（沪昆线）；黄山北站（合福/杭黄）；婺源站、上饶站",
    note: "这一片高铁站密度很高，几乎每个县都有站；但古村之间班车少，落地自驾是最省时间的玩法"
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
      from: "ly", mode: "rail", title: "龙游站落地 → 租车开环线（最顺）",
      total: "落地即走", price: "高铁票 + 租车 ¥250–500/天", level: "推荐",
      legs: [
        { way: "龙游站 → 龙游石窟/泽随", dur: "20–30 分钟", note: "县城租车点不多，提前订" },
        { way: "龙游 → 兰溪/浦江", dur: "1–1.5 小时", note: "走省道，古村都在沿路" },
        { way: "浦江 → 建德梅城", dur: "1.5 小时", note: "过兰江，风景不错" }
      ],
      tip: "龙游是沪昆线上的小站，长沙、杭州方向都有车；租车建议在龙游或金华取还。"
    },
    {
      from: "hzd", mode: "rail", title: "杭州东 → 临安/桐庐 自驾（周末线）",
      total: "1–1.5 小时到山脚", price: "高铁 ¥30–60 + 租车", level: "推荐",
      legs: [
        { way: "杭州东 → 临安/桐庐", dur: "40–60 分钟", note: "杭黄高铁有桐庐站、建德站" },
        { way: "落地租车 → 指南村/深澳", dur: "30–50 分钟", note: "山路弯多，慢开" }
      ],
      tip: "只想周末两天，杭州进出最省：桐庐深澳+荻浦一天，临安指南+青山村一天。"
    },
    {
      from: "csn", mode: "rail", title: "长沙南 → 龙游/衢州（沪昆线直达）",
      total: "4–5 小时", price: "二等座约 ¥400–550", level: "可行",
      legs: [
        { way: "长沙南 → 龙游", dur: "4–5 小时", note: "沪昆高铁，部分车次需在杭州东换乘" },
        { way: "龙游站 → 县城", dur: "15 分钟", note: "打车 15 元" }
      ],
      tip: "从长沙过来直接在龙游落地最省事，别先到杭州再折回去。"
    },
    {
      from: "juz", mode: "air", title: "衢州机场 → 江山/开化（西线）",
      total: "落地 40 分钟到市区", price: "机票 + 租车", level: "备选",
      legs: [
        { way: "衢州机场 → 市区", dur: "20 分钟", note: "机场很小，取车快" },
        { way: "市区 → 江郎山/廿八都", dur: "1–1.5 小时", note: "往南走 G3 高速" },
        { way: "市区 → 开化长虹", dur: "1.5 小时", note: "往北走山路" }
      ],
      tip: "衢州机场班次少，但落地到江山、开化这条线最顺。"
    },
    {
      from: "hgh", mode: "air", title: "萧山机场 → 黄山/婺源（转高铁）",
      total: "3.5–4.5 小时", price: "机票 + 高铁 ¥150–250", level: "备选",
      legs: [
        { way: "萧山机场 → 杭州东/杭州西", dur: "40–60 分钟", note: "地铁 19 号线" },
        { way: "杭州 → 黄山北", dur: "1.5 小时", note: "杭黄高铁" },
        { way: "黄山北 → 西溪南/呈坎", dur: "10–20 分钟", note: "打车" }
      ],
      tip: "想直奔徽州古村，飞杭州再转高铁比飞黄山更稳（黄山航班少）。"
    }
  ],

  local: [
    { mode: "自驾（推荐）", price: "租车 250–500 元/天 + 油费", note: "古村之间班车少，自驾最省时间；山路多，别赶夜路" },
    { mode: "包车", price: "400–600 元/天", note: "不带车来的人首选，本地司机知道哪条村道能进" },
    { mode: "高铁+打车", price: "县内打车 20–60 元/趟", note: "只玩单点时可行，串村会很贵" },
    { mode: "门票", price: "多数古村免费；收费点在 40–145 元", note: "龙游石窟、诸葛、江郎山、篁岭是主要开销" }
  ]
};
