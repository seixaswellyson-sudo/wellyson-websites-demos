/* English Together - anonymous visit stats (no ads, no personal data). */
(function () {
  var EP = 'https://script.google.com/macros/s/AKfycbyKsX5S2OYl6XH4rpA4my4x7F_NUV2X4Il7Wj0uR0hZZ-ZdCrS1qdVVDeHOwMf-J19mkQ/exec';
  var CK = 'englishtogether.cookies.v1', VK = 'et_vid', SK = 'et_sid';
  /* Uses the site's own cookie banner: "accepted" or a custom choice with
     analytics = full stats with a remembered visitor id. "rejected" or
     essential-only = nothing is sent. No choice yet = anonymous count of
     this page view only, nothing stored in the browser. */
  var ls = null, ss = null;
  try { ls = window.localStorage; ss = window.sessionStorage; } catch (e) {}
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
  function consent() {
    var v = ls ? ls.getItem(CK) : null;
    if (!v) return 'none';
    return (v === 'accepted' || v.indexOf('analytics') >= 0) ? 'yes' : 'no';
  }
  if (consent() === 'no') return;
  function rid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  var isNew = !(ls && ls.getItem(VK));
  var vid = (ls && ls.getItem(VK)) || rid();
  var sid = (ss && ss.getItem(SK)) || rid();
  var stored = false;
  function persist() {
    if (stored || consent() !== 'yes') return;
    try { ls.setItem(VK, vid); ss.setItem(SK, sid); stored = true; } catch (e) {}
  }
  persist();

  var ua = navigator.userAgent || '';
  var device = /iPad|Tablet/i.test(ua) ? 'tablet' : (/Mobi|Android|iPhone/i.test(ua) ? 'mobile' : 'desktop');
  var browser = /Instagram/i.test(ua) ? 'Instagram app' : /musical_ly|BytedanceWebview|TikTok/i.test(ua) ? 'TikTok app' :
    /FBAN|FBAV/i.test(ua) ? 'Facebook app' : /WhatsApp/i.test(ua) ? 'WhatsApp' : /Edg\//.test(ua) ? 'Edge' :
    /SamsungBrowser/.test(ua) ? 'Samsung' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' :
    /Safari\//.test(ua) ? 'Safari' : 'Other';
  var os = /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' :
    /Mac OS/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Other';

  var q = new URLSearchParams(location.search), utm = [];
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { if (q.get(k)) utm.push(k.slice(4) + '=' + q.get(k)); });
  var utmStr = utm.join('&');
  if (!utmStr && ss) { try { utmStr = ss.getItem('et_utm') || ''; } catch (e) {} }
  var ref = document.referrer && document.referrer.indexOf(location.host) < 0 ? document.referrer : '';

  var t0 = Date.now(), maxScroll = 0;
  function send(ev, extra) {
    var c = consent(); if (c === 'no') return;
    persist();
    if (stored && utmStr) { try { ss.setItem('et_utm', utmStr); } catch (e) {} }
    var d = { event: ev, vid: vid, sid: sid, page: location.pathname + (location.hash || ''), ref: ref, utm: utmStr, device: device,
      browser: browser, os: os, screen: screen.width + 'x' + screen.height, lang: navigator.language || '',
      tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || ''), 'new': isNew ? 1 : 0 };
    for (var k in extra) d[k] = extra[k];
    var body = JSON.stringify(d);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(EP, new Blob([body], { type: 'text/plain' }))) return;
    } catch (e) {}
    try { fetch(EP, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: body }); } catch (e) {}
  }

  function label(el) {
    var t = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
    return t.slice(0, 40) || 'sem-texto';
  }
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('a,button,.etc-fab') : null;
    if (!el) return;
    if (el.closest('.etc-fab')) { send('click', { target: 'chat:open' }); return; }
    var href = el.getAttribute('href') || '';
    var inChat = !!el.closest('.etc-panel,[class^="etc-"],[class*=" etc-"]');
    var target;
    if (/kiwify\.com/i.test(href)) { send('checkout', { target: 'checkout:kiwify:' + label(el) }); return; }
    else if (/wa\.me|whatsapp\.com/i.test(href)) target = 'whatsapp:' + (inChat ? 'chat' : 'site');
    else if (inChat) return;
    else if (href.charAt(0) === '#') target = 'nav:' + href.slice(1);
    else target = 'cta:' + label(el);
    send('click', { target: target });
  }, true);

  window.addEventListener('scroll', function () {
    var h = document.documentElement.scrollHeight - innerHeight;
    if (h > 0) maxScroll = Math.max(maxScroll, Math.round(100 * scrollY / h));
  }, { passive: true });
  var left = false;
  function leave() {
    if (left) return; left = true;
    send('scroll', { secs: maxScroll });
    send('leave', { secs: Math.round((Date.now() - t0) / 1000) });
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') leave(); else left = false; });
  window.addEventListener('pagehide', leave);

  send('pageview', {});

})();
