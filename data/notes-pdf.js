/* 来自用户提供的行程单 PDF（呼伦贝尔北线 7 天 6 晚 · 根河恩和雪原之旅）
 *
 * 只摘录 PDF 里写明的住宿与项目，价格一律不编造——PDF 没给价，就写"以当期排房为准"。
 * 与 notes-xhs.js（小红书）分开存档，方便按来源撤回。
 */
(function () {
  /* ---- 住宿：按行程单的两档，每个点位合成两张卡 ---- */
  var stays = {
    genhe: [
      { name: "行程单 · 轻奢档", price: "以当期排房为准",
        tags: ["D1 住根河", "同级可选"],
        note: "伴山酒店、喜山酒店、鹿鸣精品酒店 等",
        source: "来自行程单 PDF" },
      { name: "行程单 · 高档档", price: "以当期排房为准",
        tags: ["D1 住根河", "房量有限"],
        note: "西乌乞亚撮罗子营地、冷极峰 58℃ 大酒店、敖鲁古雅右岸度假酒店 等",
        source: "来自行程单 PDF（高档建议提前订）" }
    ],
    enshi: [
      { name: "行程单 · 轻奢档", price: "以当期排房为准",
        tags: ["D2 住恩和"],
        note: "洲海花园",
        source: "来自行程单 PDF" },
      { name: "行程单 · 高档档", price: "以当期排房为准",
        tags: ["D2 住恩和"],
        note: "万庭望远山",
        source: "来自行程单 PDF" }
    ],
    heishantou: [
      { name: "行程单 · 轻奢档", price: "以当期排房为准",
        tags: ["D3 住黑山头"],
        note: "蒙汗家园",
        source: "来自行程单 PDF" },
      { name: "行程单 · 高档档", price: "以当期排房为准",
        tags: ["D3 住黑山头"],
        note: "神飞庄园",
        source: "来自行程单 PDF" }
    ],
    "zhongsu-street": [
      { name: "行程单 · 轻奢档（满洲里）", price: "以当期排房为准",
        tags: ["D4 住满洲里"],
        note: "鑫海假日酒店、华玺睿柏云酒店、宜必恩酒店 等",
        source: "来自行程单 PDF" },
      { name: "行程单 · 高档档（满洲里）", price: "以当期排房为准",
        tags: ["D4 住满洲里"],
        note: "中苏玖号、凯旋大酒店、满洲里大饭店",
        source: "来自行程单 PDF" }
    ],
    "arxan-city": [
      { name: "行程单 · 轻奢档", price: "以当期排房为准",
        tags: ["D5–D6 住阿尔山"],
        note: "喆啡酒店、诺居酒店、海神温泉大酒店 等",
        source: "来自行程单 PDF" },
      { name: "行程单 · 高档档", price: "以当期排房为准",
        tags: ["D5–D6 住阿尔山"],
        note: "成悦大酒店、归野宿集民宿",
        source: "来自行程单 PDF" }
    ]
  };

  /* ---- 补充信息：行程单里写明的冬季项目 ---- */
  var notes = {
    genhe: [
      "📄 行程单写：敖鲁古雅可体验驯鹿拉雪橇（视当期开放）",
      "📄 D1 从海拉尔一路向北进大兴安岭，傍晚到根河入住"
    ],
    enshi: [
      "📄 清晨逛木刻楞村落，可尝列巴与俄式小点",
      "📄 D2 途经白桦林雪海，午后沿额尔古纳方向到恩和"
    ],
    heishantou: [
      "📄 上午雪原骑马，由马倌带领、需穿戴护具",
      "📄 下午到草原高处俯瞰河谷，守冬日日落"
    ],
    budonghe: [
      "📄 清晨来最合适：流水不冻、岸边雾凇",
      "📄 河边有当地网红牛群，可以近距离拍照（听工作人员安排）"
    ],
    "snow-village": [
      "📄 冰雪项目：滑雪圈、马拉爬犁、泼水成冰（视当期开放）",
      "📄 傍晚看雪村暖灯映着厚雪屋顶，是这天的重点"
    ],
    hailar: [
      "📄 D1 海拉尔接机休整、备防寒装备后出发；D7 返程海拉尔送机"
    ],
    "arxan-city": [
      "📄 D5 午后从满洲里长途转场，傍晚到阿尔山入住"
    ]
  };

  window.POI_STAYS = window.POI_STAYS || {};
  for (var k in stays) {
    window.POI_STAYS[k] = (window.POI_STAYS[k] || []).concat(stays[k]);
  }
  window.POI_NOTES = window.POI_NOTES || {};
  for (var k2 in notes) {
    window.POI_NOTES[k2] = (window.POI_NOTES[k2] || []).concat(notes[k2]);
  }
})();
