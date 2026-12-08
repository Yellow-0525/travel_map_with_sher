/* 南昌交通枢纽（示意）
 * 高铁：南昌西站（沪昆高铁主站）；普速/部分动车：南昌站；机场：昌北 KHN。
 * 三个点都在市区范围内，直接按真实坐标画，不用贴边。
 */
window.HUBS = (window.HUBS || []).concat([
  { id: "khn", name: "南昌昌北机场", code: "KHN", type: "air", lng: 115.9133, lat: 28.8587, regions: ["nc"] },
  { id: "r-nanchangxi", name: "南昌西站（高铁）", type: "rail", lng: 115.7882, lat: 28.6266, regions: ["nc"] },
  { id: "r-nanchang", name: "南昌站", type: "rail", lng: 115.9148, lat: 28.6653, regions: ["nc"] }
]);
