// Scatters Thea Telford's animal drawings faintly down the page.
// Layout is "random" but seeded by the page name, so each page always looks the same.
(function () {
  var ART = [
    { src: 'images/cactusworm.png', ar: 2.313 },
    { src: 'images/embryo.png',     ar: 1.125 },
    { src: 'images/larva.png',      ar: 0.869 },
    { src: 'images/worm.png',       ar: 1.11  },
    { src: 'images/seaurchin.png',  ar: 1.286 }
  ];

  // small seeded random number generator
  var seed = 0, name = location.pathname.split('/').pop() || 'index.html';
  for (var i = 0; i < name.length; i++) seed = (seed * 31 + name.charCodeAt(i)) >>> 0;
  function rand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
  function between(a, b) { return a + (b - a) * rand(); }

  var layer = document.createElement('div');
  layer.className = 'deco-layer';
  layer.setAttribute('aria-hidden', 'true');

  // decide the drawings once (order, size, angle, side, fraction down the page)
  var plan = [], order = ART.slice();
  for (var j = order.length - 1; j > 0; j--) { var k = Math.floor(rand() * (j + 1)); var t = order[j]; order[j] = order[k]; order[k] = t; }
  for (var n = 0; n < 14; n++) {
    plan.push({
      art: order[n % order.length],
      size: between(0.55, 1),           // relative size
      rot: between(-40, 40),
      flip: rand() < 0.5,
      side: n % 2 === 0 ? rand() * 0.55 : 0.45 + rand() * 0.55, // anywhere, alternating left / right
      jitter: between(-0.35, 0.35)
    });
  }

  function layout() {
    var w = document.documentElement.clientWidth;
    var h = Math.max(document.body.scrollHeight, window.innerHeight);
    var phone = w < 620;
    var spacing = phone ? 560 : 520;
    var count = Math.max(3, Math.min(plan.length, Math.round(h / spacing)));
    var base = phone ? 240 : 480;
    layer.innerHTML = '';
    for (var i = 0; i < count; i++) {
      var p = plan[i], img = document.createElement('img');
      var width = base * p.size * (p.art.ar > 1.8 ? 1.5 : 1);
      img.src = p.art.src; img.alt = '';
      img.style.width = width + 'px';
      img.style.left = (p.side * w - width / 2) + 'px';
      img.style.top = ((i + 0.5 + p.jitter) * (h / count) - width / p.art.ar / 2) + 'px';
      img.style.transform = 'rotate(' + p.rot + 'deg)' + (p.flip ? ' scaleX(-1)' : '');
      layer.appendChild(img);
    }
  }

  function start() {
    document.body.appendChild(layer);
    layout();
    var timer;
    function later() { clearTimeout(timer); timer = setTimeout(layout, 150); }
    window.addEventListener('resize', later);
    if (window.ResizeObserver) new ResizeObserver(later).observe(document.querySelector('main') || document.body);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
