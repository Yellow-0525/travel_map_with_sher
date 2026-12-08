(function(){
  var a = document.querySelectorAll("section.note-item a[href*='xsec_token']");
  var out = [];
  Array.prototype.forEach.call(a, function(x){ var h = x.getAttribute("href"); if (h && out.indexOf(h) < 0) out.push(h); });
  return JSON.stringify({ n: out.length, first: out.slice(0, 3) });
})()
