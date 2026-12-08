/* 乌兰布统的门户枢纽（机场 / 高铁站 / 火车站）
 * 这三个点离乌兰布统都在 100 km 以上，放进主取景会把 19 个景点挤成一团，
 * 所以标 gateway: true —— 页面会把它们贴在地图边缘，并标出到区域中心的估算里程。
 * 点一下贴边标签 = 打开「交通 · 怎么去」。
 */
window.HUBS = (window.HUBS || []).concat([
  { id: "cif", name: "赤峰玉龙机场", code: "CIF", type: "air",
    lng: 118.84, lat: 42.17, regions: ["wlb"], gateway: true },
  { id: "r-chengdenan", name: "承德南站（高铁）", type: "rail",
    lng: 117.9583, lat: 40.8828, regions: ["wlb"], gateway: true },
  { id: "r-jingpeng", name: "经棚站（集通线）", type: "rail",
    lng: 117.5300, lat: 43.2709, regions: ["wlb"], gateway: true }
]);
