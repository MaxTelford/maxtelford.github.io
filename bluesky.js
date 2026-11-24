// Shows the most recent Bluesky posts (not reposts or replies) on the home page,
// using Bluesky's official embed cards. Fetched live from Bluesky's public API.
(function () {
  var HANDLE = 'maxjtelford.bsky.social', SHOW = 3;
  var list = document.getElementById('bsky-posts');
  if (!list) return;
  var profile = 'https://bsky.app/profile/' + HANDLE;
  var api = 'https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?actor=' + HANDLE +
            '&limit=30&filter=posts_no_replies';

  function fail() {
    list.innerHTML = '<p class="post-loading">Posts could not be loaded just now. <a href="' + profile + '">See them on Bluesky</a></p>';
  }

  fetch(api).then(function (r) { if (!r.ok) throw r; return r.json(); }).then(function (data) {
    var posts = data.feed.filter(function (f) {
      return !f.reason && f.post.author.handle === HANDLE;
    }).slice(0, SHOW);
    if (!posts.length) return fail();
    list.innerHTML = '';
    posts.forEach(function (f) {
      var p = f.post, rkey = p.uri.split('/').pop();
      var bq = document.createElement('blockquote');
      bq.className = 'bluesky-embed';
      bq.setAttribute('data-bluesky-uri', p.uri);
      bq.setAttribute('data-bluesky-cid', p.cid);
      var para = document.createElement('p');
      para.textContent = p.record.text || '';
      var a = document.createElement('a');
      a.href = profile + '/post/' + rkey;
      a.textContent = 'View on Bluesky';
      bq.appendChild(para); bq.appendChild(a);
      list.appendChild(bq);
    });
    var s = document.createElement('script');
    s.src = 'https://embed.bsky.app/static/embed.js';
    s.async = true; s.charset = 'utf-8';
    document.body.appendChild(s);
  }).catch(fail);
})();
