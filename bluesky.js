// Shows the most recent Bluesky posts (not reposts or replies) on the home page
// as small cards. Fetched live from Bluesky's public API; no login needed.
(function () {
  var HANDLE = 'maxjtelford.bsky.social', SHOW = 3;
  var list = document.getElementById('bsky-posts');
  if (!list) return;
  var profile = 'https://bsky.app/profile/' + HANDLE;
  var api = 'https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?actor=' + HANDLE +
            '&limit=30&filter=posts_no_replies';
  var LOGO = document.querySelector('.bsky-logo');

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function fail() {
    list.innerHTML = '<p class="post-loading">Posts could not be loaded just now. <a href="' + profile + '">See them on Bluesky</a></p>';
  }

  fetch(api).then(function (r) { if (!r.ok) throw r; return r.json(); }).then(function (data) {
    var posts = data.feed.filter(function (f) {
      return !f.reason && f.post.author.handle === HANDLE && (f.post.record.text || '').trim();
    }).slice(0, SHOW);
    if (!posts.length) return fail();
    list.innerHTML = '';
    posts.forEach(function (f) {
      var p = f.post, au = p.author, rkey = p.uri.split('/').pop();
      var a = el('a', 'bpost'); a.href = profile + '/post/' + rkey;

      var head = el('span', 'bpost-head');
      if (au.avatar) { var av = el('img', 'bpost-avatar'); av.src = au.avatar; av.alt = ''; head.appendChild(av); }
      var who = el('span', 'bpost-who');
      who.appendChild(el('span', 'bpost-name', au.displayName || HANDLE));
      who.appendChild(el('span', 'bpost-handle', '@' + HANDLE));
      head.appendChild(who);
      if (LOGO) head.appendChild(LOGO.cloneNode(true));
      a.appendChild(head);

      a.appendChild(el('span', 'bpost-text', p.record.text));

      var e = p.embed || {};
      var ext = e.external || (e.media && e.media.external);
      var imgs = e.images || (e.media && e.media.images);
      var q = e.record && (e.record.record || e.record);
      var thumb = (ext && ext.thumb) || (imgs && imgs[0] && imgs[0].thumb);
      if (thumb) { var im = el('img', 'bpost-img'); im.src = thumb; im.alt = ''; im.loading = 'lazy'; a.appendChild(im); }
      else if (q && q.value && q.value.text) {
        var qb = el('span', 'bpost-quote');
        qb.appendChild(el('span', 'bpost-qname', (q.author && (q.author.displayName || q.author.handle)) || ''));
        qb.appendChild(el('span', 'bpost-qtext', q.value.text));
        a.appendChild(qb);
      }

      var d = new Date(p.record.createdAt);
      a.appendChild(el('span', 'bpost-date', d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })));
      list.appendChild(a);
    });
  }).catch(fail);
})();
