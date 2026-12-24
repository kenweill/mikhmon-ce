/*
 * MikhMon CE - update notification
 * Runs in the admin's browser and compares the installed version with the
 * latest GitHub release. Stays silent if GitHub cannot be reached.
 */
(function () {
  var API = 'https://api.github.com/repos/kenweill/mikhmon-ce/releases/latest';
  var PAGE = 'https://github.com/kenweill/mikhmon-ce/releases/tag/';
  var ONE_DAY = 24 * 60 * 60 * 1000;

  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  // Accepts "v1.3.6", "V1.3.4" or "1.3.6 (Based on MikhMon 3.20)"
  function parse(text) {
    var m = /^\s*[vV]?(\d+)\.(\d+)(?:\.(\d+))?/.exec(text || '');
    return m ? [+m[1], +m[2], +(m[3] || 0)] : null;
  }
  function isNewer(a, b) {
    for (var i = 0; i < 3; i++) {
      if (a[i] !== b[i]) return a[i] > b[i];
    }
    return false;
  }

  function getLatest(fresh, done) {
    var cache = null;
    try { cache = JSON.parse(read('mikhmonce_latest')); } catch (e) {}
    if (!fresh && cache && Date.now() - cache.time < ONE_DAY) return done(cache.tag);
    if (!window.fetch) return done(null);
    fetch(API)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var tag = d && parse(d.tag_name) ? d.tag_name : null;
        if (tag) write('mikhmonce_latest', JSON.stringify({ tag: tag, time: Date.now() }));
        done(tag);
      })
      .catch(function () { done(null); });
  }

  function link(tag) {
    var a = document.createElement('a');
    a.href = PAGE + encodeURIComponent(tag);
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = 'View release';
    a.style.cssText = 'color:inherit;text-decoration:underline;font-weight:bold;margin-left:10px';
    return a;
  }

  var box = document.getElementById('update-notice');
  if (!box) return;
  var onAbout = box.getAttribute('data-mode') === 'about';
  var current = parse(box.getAttribute('data-current'));
  if (!current) return;

  getLatest(onAbout, function (tag) {
    var latest = parse(tag);
    if (!latest) {
      if (onAbout) box.textContent = 'Could not check for updates.';
      return;
    }
    if (!isNewer(latest, current)) {
      if (onAbout) box.textContent = 'You have the latest version.';
      return;
    }
    var name = 'v' + latest.join('.');
    if (!onAbout && read('mikhmonce_dismissed') === name) return;

    box.textContent = '\uD83D\uDD14 MikhMon CE ' + name + ' is available (you have v' + current.join('.') + ').';
    box.appendChild(link(tag));
    box.style.cssText = 'display:block;background:#0066cc;color:#fff;padding:10px 14px;border-radius:4px;margin:0 0 10px';

    if (!onAbout) {
      var x = document.createElement('button');
      x.type = 'button';
      x.textContent = '\u2715';
      x.title = 'Hide until the next version';
      x.style.cssText = 'float:right;background:none;border:0;color:inherit;cursor:pointer;font-size:16px';
      x.onclick = function () {
        write('mikhmonce_dismissed', name);
        box.style.display = 'none';
      };
      box.insertBefore(x, box.firstChild);
    }
  });
})();
