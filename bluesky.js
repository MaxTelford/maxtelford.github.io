// Shows the most recent Bluesky posts (not reposts or replies) on the home page.
// Uses Bluesky's public API, so it needs no login and stays up to date by itself.
(function () {
  var HANDLE = 'maxjtelford.bsky.social', SHOW = 3;
  var list = document.getElementById('bsky-posts');
  if (!list) return;
  var url = 'https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?actor=' + HANDLE +
            '&limit=30&filter=posts_no_replies';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function fail() {
    list.innerHTML = '';
    var li = el('li', 'post-loading');
    li.appendChild(document.createTextNode('Posts could not be loaded just now. '));
    var a = el('a', null, 'See them on Bluesky');
    a.href = 'https://bsky.app/profile/' + HANDLE;
    li.appendChild(a);
    list.appendChild(li);
  }

  fetch(url).then(function (r) { if (!r.ok) throw r; return r.json(); }).then(function (data) {
    var posts = data.feed.filter(function (f) {
      return !f.reason && f.post.author.handle === HANDLE && (f.post.record.text || '').trim();
    }).slice(0, SHOW);
    if (!posts.length) return fail();
    list.innerHTML = '';
    posts.forEach(function (f) {
      var p = f.post, rkey = p.uri.split('/').pop();
      var link = 'https://bsky.app/profile/' + HANDLE + '/post/' + rkey;
      var li = el('li', 'post');
      var a = el('a', 'post-link'); a.href = link;
      var ext = p.embed && (p.embed.external || (p.embed.media && p.embed.media.external));
      var imgs = p.embed && (p.embed.images || (p.embed.media && p.embed.media.images));
      var thumb = (ext && ext.thumb) || (imgs && imgs[0] && imgs[0].thumb);
      if (thumb) { var im = el('img', 'post-thumb'); im.src = thumb; im.alt = ''; im.loading = 'lazy'; a.appendChild(im); }
      var body = el('span', 'post-body');
      body.appendChild(el('span', 'post-text', p.record.text));
      var d = new Date(p.record.createdAt);
      body.appendChild(el('span', 'post-date', d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })));
      a.appendChild(body);
      li.appendChild(a);
      list.appendChild(li);
    });
  }).catch(fail);
})();
