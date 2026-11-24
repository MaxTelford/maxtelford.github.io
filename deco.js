// Scatters Thea Telford's animal drawings faintly down the page, in the open
// space between boxes and photos. Layout is "random" but seeded by the page
// name, so each page always looks the same.
(function () {
  var ART = [
    { src: 'images/priapulid.png',  ar: 0.540 },
    { src: 'images/worm2.png',      ar: 2.313 },
    { src: 'images/embryo.png',     ar: 1.125 },
    { src: 'images/larva.png',      ar: 0.869 },
    { src: 'images/worm.png',       ar: 1.11  },
    { src: 'images/seaurchin.png',  ar: 1.286 }
  ];
  // anything the drawings must not touch
  var AVOID = '.card, .home-box, .article, .contact, .placeholder, .note-small, .posts, .social-btn, .social h2, .social-links, .portrait, .home-portrait, .pub-tools, .site-header, .reviews li, footer .wrap';

  var name = location.pathname.split('/').pop() || 'index.html';
  function makeRand() {
    var seed = 0;
    for (var i = 0; i < name.length; i++) seed = (seed * 31 + name.charCodeAt(i)) >>> 0;
    return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  }

  var layer = document.createElement('div');
  layer.className = 'deco-layer';
  layer.setAttribute('aria-hidden', 'true');

  function overlaps(a, list, pad) {
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      if (a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y) return true;
    }
    return false;
  }

  function layout() {
    var rand = makeRand();
    function between(a, b) { return a + (b - a) * rand(); }
    var w = document.documentElement.clientWidth;
    var h = Math.max(document.body.scrollHeight, window.innerHeight);
    var phone = w < 620;
    var base = phone ? 240 : 480;
    var spacing = phone ? 560 : 480;
    var count = Math.max(3, Math.round(h / spacing));

    var top0 = document.body.getBoundingClientRect().top;
    var boxes = [];
    document.querySelectorAll(AVOID).forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.width && r.height) boxes.push({ x: r.left, y: r.top - top0, w: r.width, h: r.height });
    });

    // the priapulid (first in ART) always appears; the others are shuffled after it
    var order = ART.slice();
    for (var j = order.length - 1; j > 1; j--) { var k = 1 + Math.floor(rand() * j); var t = order[j]; order[j] = order[k]; order[k] = t; }

    layer.innerHTML = '';
    var placed = [];
    for (var i = 0; i < count; i++) {
      var art = order[i % order.length];
      var rot = between(-40, 40), flip = rand() < 0.5;
      var rad = Math.abs(rot) * Math.PI / 180, cos = Math.cos(rad), sin = Math.sin(rad);
      var yTarget = (i + 0.5) * (h / count);
      var size = between(0.7, 1.1);
      var done = false;
      for (var tries = 0; tries < 160 && !done; tries++) {
        if (tries && tries % 40 === 0) size *= 0.8;          // shrink if it won't fit
        var dw = base * size * (art.ar > 1.8 ? 1.5 : art.ar < 0.7 ? 0.6 : 1), dh = dw / art.ar;
        var bw = dw * cos + dh * sin, bh = dw * sin + dh * cos; // footprint after rotating
        var cx = between(-0.1, 1.1) * w;
        var cy = yTarget + between(-0.6, 0.6) * (h / count);
        var foot = { x: cx - bw / 2, y: cy - bh / 2, w: bw, h: bh };
        if (foot.y < 0 || foot.y + foot.h > h) continue;
        // keep at least two thirds of the drawing on screen
        if (foot.x < -bw / 3 || foot.x + foot.w > w + bw / 3) continue;
        if (overlaps(foot, boxes, 12) || overlaps(foot, placed, 20)) continue;
        placed.push(foot);
        var img = document.createElement('img');
        img.src = art.src; img.alt = '';
        img.style.width = dw + 'px';
        img.style.left = (cx - dw / 2) + 'px';
        img.style.top = (cy - dh / 2) + 'px';
        img.style.transform = 'rotate(' + rot + 'deg)' + (flip ? ' scaleX(-1)' : '');
        layer.appendChild(img);
        done = true;
      }
    }
  }

  function start() {
    document.body.appendChild(layer);
    layout();
    var timer;
    function later() { clearTimeout(timer); timer = setTimeout(layout, 150); }
    window.addEventListener('resize', later);
    window.addEventListener('load', later);           // images change the layout once loaded
    if (window.ResizeObserver) new ResizeObserver(later).observe(document.querySelector('main') || document.body);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
