/* 浙西皖南 · 家乡环线：高铁站与机场
 * 这一片的高铁站密度很高，挑 6 个主站，坐标按各站实际位置粗定位（误差 1–3 km）。
 */
window.HUBS = (window.HUBS || []).concat([
  { id: "r-longyou", name: "龙游站", type: "rail", lng: 119.1900, lat: 29.0500, regions: ["zj"] },
  { id: "r-jinhua", name: "金华站", type: "rail", lng: 119.6300, lat: 29.1100, regions: ["zj"] },
  { id: "r-quzhou", name: "衢州站", type: "rail", lng: 118.8800, lat: 28.9600, regions: ["zj"] },
  { id: "r-hangzhouxi", name: "杭州西站", type: "rail", lng: 119.9900, lat: 30.3000, regions: ["zj"] },
  { id: "r-huangshanbei", name: "黄山北站", type: "rail", lng: 118.2900, lat: 29.7400, regions: ["zj"] },
  { id: "r-shangrao", name: "上饶站", type: "rail", lng: 117.9700, lat: 28.4500, regions: ["zj"] },
  { id: "yiw", name: "义乌机场", code: "YIW", type: "air", lng: 120.0300, lat: 29.3400, regions: ["zj"] }
]);
