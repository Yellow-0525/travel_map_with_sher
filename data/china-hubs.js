/* ============================================================
 * 全国交通态势：主要枢纽 + 直达关系
 *
 * 说明（重要）：
 * - 这里只收「主要干线机场 / 高铁枢纽」，不含支线机场、季节航班和联程。
 * - 直达关系按公开的干线航线和高铁通道整理，**是关系示意，不是班次时刻表**。
 * - 真实班期、票价请以 12306 / 航司 / 携程为准（页内有跳转链接）。
 *
 * to 数组里的每一项：[对方 id, "air" | "rail"]
 * 关系是双向的，写一次即可（下面会用代码补齐反向）。
 * ============================================================ */
window.CHINA_HUBS = [
  { id: "PEK", name: "北京", city: "北京", lng: 116.41, lat: 39.90, tags: ["都"] },
  { id: "SHA", name: "上海", city: "上海", lng: 121.47, lat: 31.23, tags: ["都"] },
  { id: "CAN", name: "广州", city: "广州", lng: 113.26, lat: 23.13, tags: ["都"] },
  { id: "SZX", name: "深圳", city: "深圳", lng: 114.06, lat: 22.55 },
  { id: "CTU", name: "成都", city: "成都", lng: 104.07, lat: 30.66 },
  { id: "CKG", name: "重庆", city: "重庆", lng: 106.55, lat: 29.56 },
  { id: "XIY", name: "西安", city: "西安", lng: 108.94, lat: 34.34 },
  { id: "WUH", name: "武汉", city: "武汉", lng: 114.31, lat: 30.59 },
  { id: "CSX", name: "长沙", city: "长沙", lng: 113.00, lat: 28.19 },
  { id: "HGH", name: "杭州", city: "杭州", lng: 120.16, lat: 30.27 },
  { id: "NKG", name: "南京", city: "南京", lng: 118.80, lat: 32.06 },
  { id: "CGO", name: "郑州", city: "郑州", lng: 113.63, lat: 34.75 },
  { id: "TSN", name: "天津", city: "天津", lng: 117.20, lat: 39.13 },
  { id: "TAO", name: "青岛", city: "青岛", lng: 120.38, lat: 36.07 },
  { id: "DLC", name: "大连", city: "大连", lng: 121.62, lat: 38.91 },
  { id: "SHE", name: "沈阳", city: "沈阳", lng: 123.43, lat: 41.80 },
  { id: "CGQ", name: "长春", city: "长春", lng: 125.32, lat: 43.88 },
  { id: "HRB", name: "哈尔滨", city: "哈尔滨", lng: 126.53, lat: 45.80 },
  { id: "HET", name: "呼和浩特", city: "呼和浩特", lng: 111.75, lat: 40.84 },
  { id: "TYN", name: "太原", city: "太原", lng: 112.55, lat: 37.87 },
  { id: "SJW", name: "石家庄", city: "石家庄", lng: 114.51, lat: 38.04 },
  { id: "LHW", name: "兰州", city: "兰州", lng: 103.83, lat: 36.06 },
  { id: "XNN", name: "西宁", city: "西宁", lng: 101.78, lat: 36.62 },
  { id: "INC", name: "银川", city: "银川", lng: 106.28, lat: 38.47 },
  { id: "URC", name: "乌鲁木齐", city: "乌鲁木齐", lng: 87.62, lat: 43.83 },
  { id: "LXA", name: "拉萨", city: "拉萨", lng: 91.13, lat: 29.65 },
  { id: "KMG", name: "昆明", city: "昆明", lng: 102.83, lat: 24.88 },
  { id: "KWE", name: "贵阳", city: "贵阳", lng: 106.71, lat: 26.58 },
  { id: "XMN", name: "厦门", city: "厦门", lng: 118.09, lat: 24.48 },
  { id: "FOC", name: "福州", city: "福州", lng: 119.30, lat: 26.08 },
  { id: "KHN", name: "南昌", city: "南昌", lng: 115.89, lat: 28.68 },
  { id: "HFE", name: "合肥", city: "合肥", lng: 117.28, lat: 31.86 },
  { id: "NNG", name: "南宁", city: "南宁", lng: 108.37, lat: 22.82 },
  { id: "SYX", name: "三亚", city: "三亚", lng: 109.51, lat: 18.25 },
  { id: "HLD", name: "海拉尔", city: "呼伦贝尔", lng: 119.82, lat: 49.20, tags: ["目的地"] },
  { id: "NZH", name: "满洲里", city: "呼伦贝尔", lng: 117.30, lat: 49.57, tags: ["目的地"] },
  { id: "YIE", name: "阿尔山", city: "兴安盟", lng: 119.72, lat: 47.31, tags: ["目的地"] },
  { id: "HLH", name: "乌兰浩特", city: "兴安盟", lng: 122.05, lat: 46.15, tags: ["目的地"] },
  { id: "CIF", name: "赤峰", city: "赤峰", lng: 118.90, lat: 42.16, tags: ["目的地"] },
  { id: "XIL", name: "锡林浩特", city: "锡林郭勒", lng: 116.05, lat: 43.93, tags: ["目的地"] }
];

/* 直达关系（写一次，代码补反向） */
window.CHINA_LINKS = [
  /* 北京：全国干线的枢纽 */
  ["PEK", "SHA", "air"], ["PEK", "CAN", "air"], ["PEK", "SZX", "air"],
  ["PEK", "CTU", "air"], ["PEK", "CKG", "air"], ["PEK", "XIY", "air"],
  ["PEK", "WUH", "air"], ["PEK", "CSX", "air"], ["PEK", "HGH", "air"],
  ["PEK", "NKG", "air"], ["PEK", "CGO", "air"], ["PEK", "TSN", "air"],
  ["PEK", "TAO", "air"], ["PEK", "DLC", "air"], ["PEK", "SHE", "air"],
  ["PEK", "CGQ", "air"], ["PEK", "HRB", "air"], ["PEK", "HET", "air"],
  ["PEK", "TYN", "air"], ["PEK", "SJW", "air"], ["PEK", "LHW", "air"],
  ["PEK", "XNN", "air"], ["PEK", "INC", "air"], ["PEK", "URC", "air"],
  ["PEK", "LXA", "air"], ["PEK", "KMG", "air"], ["PEK", "KWE", "air"],
  ["PEK", "XMN", "air"], ["PEK", "FOC", "air"], ["PEK", "KHN", "air"],
  ["PEK", "HFE", "air"], ["PEK", "NNG", "air"], ["PEK", "SYX", "air"],
  ["PEK", "HLD", "air"], ["PEK", "YIE", "air"], ["PEK", "CIF", "air"],
  ["PEK", "XIL", "air"], ["PEK", "TSN", "rail"], ["PEK", "SJW", "rail"],
  ["PEK", "CGO", "rail"], ["PEK", "WUH", "rail"], ["PEK", "CSX", "rail"],
  ["PEK", "SHA", "rail"], ["PEK", "NKG", "rail"], ["PEK", "HGH", "rail"],
  ["PEK", "SHE", "rail"], ["PEK", "HRB", "rail"], ["PEK", "CGQ", "rail"],
  ["PEK", "XIY", "rail"], ["PEK", "CTU", "rail"],

  /* 上海 */
  ["SHA", "CAN", "air"], ["SHA", "SZX", "air"], ["SHA", "CTU", "air"],
  ["SHA", "CKG", "air"], ["SHA", "XIY", "air"], ["SHA", "WUH", "air"],
  ["SHA", "CSX", "air"], ["SHA", "HGH", "air"], ["SHA", "NKG", "air"],
  ["SHA", "CGO", "air"], ["SHA", "TAO", "air"], ["SHA", "DLC", "air"],
  ["SHA", "SHE", "air"], ["SHA", "HRB", "air"], ["SHA", "HET", "air"],
  ["SHA", "LHW", "air"], ["SHA", "KMG", "air"], ["SHA", "KWE", "air"],
  ["SHA", "XMN", "air"], ["SHA", "FOC", "air"], ["SHA", "KHN", "air"],
  ["SHA", "HFE", "air"], ["SHA", "NNG", "air"], ["SHA", "SYX", "air"],
  ["SHA", "URC", "air"], ["SHA", "HLD", "air"], ["SHA", "YIE", "air"],
  ["SHA", "HGH", "rail"], ["SHA", "NKG", "rail"], ["SHA", "KHN", "rail"],
  ["SHA", "CSX", "rail"], ["SHA", "HFE", "rail"], ["SHA", "HGH", "rail"],

  /* 广州 / 深圳 */
  ["CAN", "SZX", "air"], ["CAN", "CTU", "air"], ["CAN", "CKG", "air"],
  ["CAN", "XIY", "air"], ["CAN", "WUH", "air"], ["CAN", "CSX", "air"],
  ["CAN", "HGH", "air"], ["CAN", "NKG", "air"], ["CAN", "CGO", "air"],
  ["CAN", "TAO", "air"], ["CAN", "SHE", "air"], ["CAN", "HRB", "air"],
  ["CAN", "HET", "air"], ["CAN", "KMG", "air"], ["CAN", "KWE", "air"],
  ["CAN", "XMN", "air"], ["CAN", "FOC", "air"], ["CAN", "KHN", "air"],
  ["CAN", "HFE", "air"], ["CAN", "NNG", "air"], ["CAN", "SYX", "air"],
  ["CAN", "URC", "air"], ["CAN", "HLD", "air"],
  ["CAN", "CSX", "rail"], ["CAN", "WUH", "rail"], ["CAN", "NNG", "rail"],
  ["CAN", "SZX", "rail"], ["CAN", "KWE", "rail"], ["CAN", "HGH", "rail"],
  ["SZX", "CTU", "air"], ["SZX", "CKG", "air"], ["SZX", "XIY", "air"],
  ["SZX", "WUH", "air"], ["SZX", "CSX", "air"], ["SZX", "HGH", "air"],
  ["SZX", "NKG", "air"], ["SZX", "KMG", "air"], ["SZX", "XMN", "air"],
  ["SZX", "SYX", "air"], ["SZX", "HFE", "air"], ["SZX", "KHN", "air"],

  /* 成都 / 重庆 / 西安 */
  ["CTU", "CKG", "air"], ["CTU", "XIY", "air"], ["CTU", "WUH", "air"],
  ["CTU", "CSX", "air"], ["CTU", "HGH", "air"], ["CTU", "NKG", "air"],
  ["CTU", "CGO", "air"], ["CTU", "KMG", "air"], ["CTU", "KWE", "air"],
  ["CTU", "XNN", "air"], ["CTU", "LXA", "air"], ["CTU", "URC", "air"],
  ["CTU", "LHW", "air"], ["CTU", "HET", "air"], ["CTU", "SYX", "air"],
  ["CTU", "CKG", "rail"], ["CTU", "XIY", "rail"], ["CTU", "KMG", "rail"],
  ["CTU", "KWE", "rail"], ["CTU", "XNN", "rail"], ["CTU", "LXA", "rail"],
  ["CKG", "XIY", "air"], ["CKG", "WUH", "air"], ["CKG", "CSX", "air"],
  ["CKG", "HGH", "air"], ["CKG", "NKG", "air"], ["CKG", "KMG", "air"],
  ["CKG", "KWE", "air"], ["CKG", "LXA", "air"], ["CKG", "SYX", "air"],
  ["CKG", "WUH", "rail"], ["CKG", "KWE", "rail"], ["CKG", "XIY", "rail"],
  ["XIY", "WUH", "air"], ["XIY", "CSX", "air"], ["XIY", "HGH", "air"],
  ["XIY", "NKG", "air"], ["XIY", "CGO", "air"], ["XIY", "LHW", "air"],
  ["XIY", "XNN", "air"], ["XIY", "INC", "air"], ["XIY", "URC", "air"],
  ["XIY", "LXA", "air"], ["XIY", "KMG", "air"], ["XIY", "KWE", "air"],
  ["XIY", "TYN", "rail"], ["XIY", "LHW", "rail"], ["XIY", "XNN", "rail"],
  ["XIY", "INC", "rail"], ["XIY", "URC", "rail"], ["XIY", "CGO", "rail"],

  /* 武汉 / 长沙 / 郑州 / 杭州 / 南京 */
  ["WUH", "CSX", "air"], ["WUH", "HGH", "air"], ["WUH", "NKG", "air"],
  ["WUH", "CGO", "air"], ["WUH", "TAO", "air"], ["WUH", "KMG", "air"],
  ["WUH", "KWE", "air"], ["WUH", "XMN", "air"], ["WUH", "FOC", "air"],
  ["WUH", "NNG", "air"], ["WUH", "SYX", "air"], ["WUH", "KHN", "rail"],
  ["WUH", "CSX", "rail"], ["WUH", "CGO", "rail"], ["WUH", "HFE", "rail"],
  ["WUH", "NKG", "rail"], ["WUH", "HGH", "rail"],
  ["CSX", "HGH", "air"], ["CSX", "NKG", "air"], ["CSX", "CGO", "air"],
  ["CSX", "KMG", "air"], ["CSX", "KWE", "air"], ["CSX", "XMN", "air"],
  ["CSX", "FOC", "air"], ["CSX", "SYX", "air"], ["CSX", "KHN", "air"],
  ["CSX", "NKG", "rail"], ["CSX", "HGH", "rail"], ["CSX", "KHN", "rail"],
  ["CSX", "KWE", "rail"], ["CSX", "KMG", "rail"], ["CSX", "CGO", "rail"],
  ["CGO", "HGH", "air"], ["CGO", "NKG", "air"], ["CGO", "TAO", "air"],
  ["CGO", "HGH", "rail"], ["CGO", "NKG", "rail"], ["CGO", "TYN", "rail"],
  ["CGO", "SJW", "rail"], ["CGO", "HFE", "rail"],
  ["HGH", "NKG", "air"], ["HGH", "TAO", "air"], ["HGH", "XMN", "air"],
  ["HGH", "FOC", "air"], ["HGH", "KMG", "air"], ["HGH", "NNG", "air"],
  ["HGH", "SYX", "air"], ["HGH", "KHN", "air"], ["HGH", "HFE", "air"],
  ["HGH", "NKG", "rail"], ["HGH", "KHN", "rail"], ["HGH", "HFE", "rail"],
  ["NKG", "XMN", "air"], ["NKG", "KMG", "air"], ["NKG", "HFE", "rail"],
  ["NKG", "TAO", "air"],

  /* 东北 */
  ["SHE", "CGQ", "air"], ["SHE", "HRB", "air"], ["SHE", "DLC", "air"],
  ["SHE", "TAO", "air"], ["SHE", "TSN", "air"], ["SHE", "HET", "air"],
  ["SHE", "HLD", "air"], ["SHE", "CGQ", "rail"], ["SHE", "HRB", "rail"],
  ["SHE", "DLC", "rail"], ["SHE", "TSN", "rail"],
  ["CGQ", "HRB", "air"], ["CGQ", "HRB", "rail"], ["CGQ", "HLD", "air"],
  ["DLC", "TAO", "air"], ["DLC", "HRB", "air"], ["DLC", "HLD", "air"],
  ["HRB", "HLD", "air"], ["HRB", "HLD", "rail"], ["HRB", "NZH", "air"],
  ["HRB", "NZH", "rail"], ["HRB", "HET", "air"], ["HRB", "TAO", "air"],
  ["TAO", "TSN", "rail"], ["TAO", "TSN", "air"], ["TAO", "HFE", "air"],

  /* 内蒙 / 西北 */
  ["HET", "HLD", "air"], ["HET", "NZH", "air"], ["HET", "YIE", "air"],
  ["HET", "HLH", "air"], ["HET", "CIF", "air"], ["HET", "XIL", "air"],
  ["HET", "TYN", "air"], ["HET", "SJW", "air"], ["HET", "LHW", "air"],
  ["HET", "INC", "air"], ["HET", "XNN", "air"], ["HET", "HLH", "rail"],
  ["HET", "TYN", "rail"], ["HET", "SJW", "rail"],
  ["LHW", "XNN", "air"], ["LHW", "INC", "air"], ["LHW", "URC", "air"],
  ["LHW", "XNN", "rail"], ["LHW", "INC", "rail"], ["LHW", "URC", "rail"],
  ["XNN", "LXA", "air"], ["XNN", "URC", "air"], ["XNN", "LXA", "rail"],
  ["INC", "URC", "air"], ["INC", "XNN", "air"],
  ["URC", "LXA", "air"], ["URC", "KMG", "air"], ["URC", "CTU", "air"],

  /* 西南 / 华南 */
  ["KMG", "KWE", "air"], ["KMG", "XMN", "air"], ["KMG", "NNG", "air"],
  ["KMG", "SYX", "air"], ["KMG", "LXA", "air"], ["KMG", "KWE", "rail"],
  ["KMG", "NNG", "rail"], ["KWE", "NNG", "air"], ["KWE", "SYX", "air"],
  ["XMN", "FOC", "air"], ["XMN", "KHN", "air"], ["XMN", "SYX", "air"],
  ["XMN", "HFE", "air"], ["XMN", "NNG", "air"], ["FOC", "KHN", "air"],
  ["KHN", "HFE", "air"], ["KHN", "NNG", "air"], ["NNG", "SYX", "air"],

  /* 目的地之间 */
  ["HLD", "NZH", "rail"], ["HLD", "NZH", "air"], ["HLD", "YIE", "air"],
  ["HLD", "HLH", "rail"], ["HLH", "YIE", "rail"], ["HLD", "CIF", "air"],
  ["HLD", "XIL", "air"]
];
