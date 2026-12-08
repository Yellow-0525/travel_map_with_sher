/* 长白山交通枢纽（示意）
 * 只标两个真实存在的节点：机场和沈白高铁站。坐标：机场取 OSM，长白山站取二道白河镇上（粗定位）。
 * regions 指定归属，切换区域时不串场。
 */
window.HUBS = (window.HUBS || []).concat([
  { id: "nbs", name: "长白山机场", code: "NBS", type: "air", lng: 127.6042, lat: 42.0682, regions: ["cbs"] },
  { id: "r-cbs", name: "长白山站（高铁）", type: "rail", lng: 128.1050, lat: 42.4350, regions: ["cbs"] }
]);
