(function(){
  var sels = [".note-slider img", ".swiper-slide img", "#noteContainer img", ".media-container img"];
  var urls = [];
  sels.forEach(function(sel){
    Array.prototype.forEach.call(document.querySelectorAll(sel), function(im){
      var s = (im.currentSrc || im.src || "").split("?")[0];
      if (s.indexOf("sns-webpic") >= 0 && urls.indexOf(s) < 0) urls.push(s);
    });
  });
  return JSON.stringify({ title: document.title.slice(0, 60), n: urls.length, urls: urls });
})()
