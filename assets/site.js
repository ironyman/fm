// One page for Mac and Windows: html[data-platform] (set in the page's head, before it's drawn) shows one platform's
// parts. The switch changes it in place and remembers the choice. A clip's files load only once its platform shows,
// and it plays only while it's on screen (not at all with reduced motion: its poster stays).
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io = !reduce && 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) e.target.play().catch(function () {});
      else e.target.pause();
    });
  }, { threshold: 0.35 }) : null;

  function shown(el) { return el.offsetParent !== null || el.getClientRects().length > 0; }

  // the clips and stills of the platform showing: their files, given once
  function loadClips() {
    document.querySelectorAll('img[data-src]').forEach(function (i) {
      if (!i.getAttribute('src') && shown(i)) i.src = i.dataset.src;
    });
    document.querySelectorAll('video[data-clip]').forEach(function (v) {
      if (v.dataset.loaded || !shown(v)) return;
      v.dataset.loaded = '1';
      if (v.dataset.poster) v.poster = v.dataset.poster;
      v.querySelectorAll('source[data-src]').forEach(function (s) { s.src = s.dataset.src; });
      v.load();
      if (io) io.observe(v);   // a hidden clip never intersects, so it pauses when its platform is switched away
      else if (!reduce) v.play().catch(function () {});
    });
  }

  var titles = { mac: 'fm for Mac', windows: 'fm for Windows' };
  function setPlatform(p, remember) {
    root.setAttribute('data-platform', p);
    document.title = titles[p];
    document.querySelectorAll('.platform button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.platform === p ? 'true' : 'false');
    });
    if (remember) {
      try { localStorage.setItem('fm-platform', p); } catch (e) {}
      try { history.replaceState(null, '', '?p=' + p + location.hash); } catch (e) {}   // a link to this platform (not from file://)
    }
    loadClips();
  }

  document.querySelectorAll('.platform button').forEach(function (b) {
    b.addEventListener('click', function () { setPlatform(b.dataset.platform, true); });
  });
  setPlatform(root.getAttribute('data-platform') === 'windows' ? 'windows' : 'mac', false);
})();
