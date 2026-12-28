(function () {
  'use strict';

  /* ---------- Theme ---------- */
  var root = document.documentElement;
  document.getElementById('themeBtn').addEventListener('click', function () {
    var dark = root.dataset.theme
      ? root.dataset.theme === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
  });

  /* ---------- Pages ----------
     One file, four pages. The address hash picks the page; a hash that names
     something inside a page opens that page and scrolls to it. */
  var views = Array.prototype.slice.call(document.querySelectorAll('.view'));
  document.documentElement.classList.add('js');
  function route() {
    var id = decodeURIComponent(location.hash.slice(1)) || 'about';
    var target = document.getElementById(id);
    var view = target ? target.closest('.view') : null;
    if (!view) view = document.querySelector('.view[data-view="' + id + '"]') || views[0];
    views.forEach(function (v) { v.classList.toggle('is-on', v === view); });
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      a.classList.toggle('is-here', a.dataset.nav === view.dataset.view);
    });
    if (target && target !== view) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();

  /* ---------- Lightbox ---------- */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-full]');
    if (!btn) return;
    lbImg.src = btn.dataset.full;
    lbImg.alt = btn.dataset.cap || '';
    lbCap.textContent = btn.dataset.cap || '';
    lb.showModal();
  });
  document.getElementById('lbClose').addEventListener('click', function () { lb.close(); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });

  var calmScroll = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Side-scrolling gallery ---------- */
  var reel = document.getElementById('reel');
  document.querySelectorAll('[data-reel]').forEach(function (b) {
    b.addEventListener('click', function () {
      reel.scrollBy({ left: +b.dataset.reel * reel.clientWidth * 0.8, behavior: calmScroll ? 'auto' : 'smooth' });
    });
  });

  /* ---------- Project clips: play only while on screen ---------- */
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clips = document.querySelectorAll('video[data-src]');
  if (calm) {
    clips.forEach(function (v) { v.src = v.dataset.src; v.controls = true; });
  } else if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) {
          if (!v.src) v.src = v.dataset.src;
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.35 });
    clips.forEach(function (v) { io.observe(v); });
  }

  /* ---------- Piano visit counter ----------
     Five octaves, C2 to B6. Every visit adds the next note of the main theme
     of Für Elise, both hands, so the count is also a position in the piece.
     Where the page is served with /api/visits the count is shared by everyone
     who opens it; opened as a plain file it is kept in this browser. */
  var NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  var BLACK = { 1: 1, 3: 1, 6: 1, 8: 1, 10: 1 };
  var LOW = 2;            // octave of the first key
  var KEYS = 60;
  var WHITES = 35;
  var STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function keyOf(name) {
    var sharp = name.charAt(1) === '#';
    return (parseInt(name.slice(sharp ? 2 : 1), 10) - LOW) * 12 + STEP[name.charAt(0)] + (sharp ? 1 : 0);
  }
  function label(i) { return NAMES[i % 12] + (LOW + Math.floor(i / 12)); }

  // The score as [key, start, length], counted in sixteenth notes. Notes that
  // sound together are listed melody first, so each still gets its own visit.
  var TUNE = [];
  function at(t, name, len) { TUNE.push([keyOf(name), t, len || 1]); }
  function run(t, names) { names.split(' ').forEach(function (n, i) { if (n !== '-') at(t + i, n); }); }
  function turn(t) { run(t, 'E5 D#5 E5 B4 D5 C5'); }
  function bar(t, top, hold, bass, tail) { at(t, top, hold); run(t, bass); run(t + 3, tail); }
  function theme(t) {
    turn(t);
    bar(t + 6, 'A4', 2, 'A2 E3 A3', 'C4 E4 A4');
    bar(t + 12, 'B4', 2, 'E2 E3 G#3', 'E4 G#4 B4');
    bar(t + 18, 'C5', 2, 'A2 E3 A3', 'E4 E5 D#5');
    turn(t + 24);
    bar(t + 30, 'A4', 2, 'A2 E3 A3', 'C4 E4 A4');
    bar(t + 36, 'B4', 2, 'E2 E3 G#3', 'E4 C5 B4');
  }
  run(0, 'E5 D#5');
  theme(2);
  bar(44, 'A4', 2, 'A2 E3 A3', 'B4 C5 D5');
  bar(50, 'E5', 3, 'C3 G3 C4', 'G4 F5 E5');
  bar(56, 'D5', 3, 'G2 G3 B3', 'F4 E5 D5');
  bar(62, 'C5', 3, 'A2 E3 A3', 'E4 D5 C5');
  bar(68, 'B4', 2, 'E2 E3 E4', 'E4 E5');
  run(75, 'E5 E6 - - D#5');
  run(80, 'E5 - - D#5 E5 D#5');
  theme(86);
  at(128, 'A4', 4); run(128, 'A2 E3'); at(130, 'A3', 3);

  var BEAT = 0.23;
  function freq(i) { return 65.406 * Math.pow(2, i / 12); }

  var audio = null;
  function ctx() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
    } catch (e) { audio = null; }
    return audio;
  }
  function tone(i, when, len) {
    var a = ctx();
    if (!a) return;
    var t = Math.max(when || 0, a.currentTime);
    var hold = Math.max(len || 1.2, 0.5);
    var gain = a.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.2, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + hold + 0.5);
    gain.connect(a.destination);
    [[1, 'triangle', 1], [2, 'sine', 0.3], [3, 'sine', 0.08]].forEach(function (h) {
      var o = a.createOscillator();
      var g = a.createGain();
      o.type = h[1];
      o.frequency.value = freq(i) * h[0];
      g.gain.value = h[2];
      o.connect(g); g.connect(gain);
      o.start(t); o.stop(t + hold + 0.55);
    });
  }

  var host = document.querySelector('[data-piano]');
  host.innerHTML =
    '<div class="keys" role="group" aria-label="Five octave piano. Each key plays a note."></div>' +
    '<div class="piano-foot"><p class="piano-note" data-visit-note>Counting you in…</p>' +
    '<button type="button" class="play-btn" id="playTune" hidden>Play the tune so far</button></div>';
  var keysEl = host.querySelector('.keys');
  keysEl.style.setProperty('--whites', WHITES);
  var keyEls = [];
  var white = 0;
  for (var k = 0; k < KEYS; k++) {
    var b = document.createElement('button');
    b.type = 'button';
    b.dataset.note = String(k);
    b.setAttribute('aria-label', 'Play ' + label(k));
    if (BLACK[k % 12]) {
      b.className = 'key-b';
      b.style.left = (white * 100 / WHITES) + '%';
    } else {
      b.className = 'key-w';
      white += 1;
    }
    keysEl.appendChild(b);
    keyEls.push(b);
  }
  function flash(i, ms) {
    var el = keyEls[i];
    el.classList.add('is-down');
    setTimeout(function () { el.classList.remove('is-down'); }, ms || 170);
  }
  function press(e) {
    var el = e.target.closest('[data-note]');
    if (!el) return;
    tone(+el.dataset.note);
    flash(+el.dataset.note);
  }
  keysEl.addEventListener('pointerdown', press);
  keysEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(e); }
  });

  var yours = null;   // position of this visit in the tune
  var greeted = false;

  // Browsers only allow sound after the visitor has touched the page, so the
  // visit note plays on load where that is permitted and otherwise on the
  // first click, tap or key press.
  function greet() {
    if (greeted || yours === null) return;
    var a = ctx();
    if (!a || a.state !== 'running') return;
    greeted = true;
    tone(TUNE[yours][0], 0, 1.6);
    flash(TUNE[yours][0], 500);
  }
  function firstTouch(e) {
    if (e.target.closest && e.target.closest('[data-piano]')) { greeted = true; }
    ctx();
    setTimeout(greet, 60);
    if (greeted) {
      window.removeEventListener('pointerdown', firstTouch, true);
      window.removeEventListener('keydown', firstTouch, true);
    }
  }
  window.addEventListener('pointerdown', firstTouch, true);
  window.addEventListener('keydown', firstTouch, true);

  var playBtn = document.getElementById('playTune');
  var playing = false;
  playBtn.addEventListener('click', function () {
    var a = ctx();
    if (!a || playing || yours === null) return;
    playing = true;
    greeted = true;
    var t = a.currentTime + 0.08;
    var end = 0;
    for (var n = 0; n <= yours; n++) {
      (function (key, start, beats) {
        tone(key, t + start * BEAT, beats * BEAT);
        setTimeout(function () { flash(key, beats * BEAT * 1000 * 0.8); }, 80 + start * BEAT * 1000);
      })(TUNE[n][0], TUNE[n][1], TUNE[n][2]);
      end = Math.max(end, TUNE[n][1] + TUNE[n][2]);
    }
    var at = 80 + end * BEAT * 1000;
    setTimeout(function () { playing = false; }, at + 200);
  });

  function showCount(count, shared) {
    yours = (count - 1) % TUNE.length;
    var key = TUNE[yours][0];
    var nice = count.toLocaleString('en-IN');
    document.querySelectorAll('[data-visit-count]').forEach(function (el) { el.textContent = nice; });
    document.querySelector('[data-visit-note]').innerHTML =
      'You are visit <b>' + nice + '</b>. Every visit adds one note of Für Elise, and yours is <b>' +
      label(key) + '</b>, note ' + (yours + 1) + ' of ' + TUNE.length + '.' +
      (shared ? '' : ' <span class="local">Counted in this browser.</span>');
    keyEls[key].classList.add('is-yours');
    playBtn.hidden = false;
    greet();
  }

  function localCount() {
    var n = 1;
    try {
      n = parseInt(localStorage.getItem('visits') || '0', 10) || 0;
      if (!sessionStorage.getItem('counted')) {
        n += 1;
        localStorage.setItem('visits', String(n));
        sessionStorage.setItem('counted', '1');
      }
    } catch (e) {}
    showCount(Math.max(n, 1), false);
  }

  if (location.protocol === 'file:') {
    localCount();
  } else {
    // One count per browser tab session, so a refresh does not inflate it.
    var already = false;
    try { already = !!sessionStorage.getItem('counted'); } catch (e) {}
    // A slow or blocked connection must not leave the piano waiting: give the
    // shared count six seconds, then fall back to this browser's own count.
    var opts = { method: already ? 'GET' : 'POST' };
    if (window.AbortController) {
      var stop = new AbortController();
      opts.signal = stop.signal;
      setTimeout(function () { stop.abort(); }, 6000);
    }
    fetch('api/visits', opts)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        try { sessionStorage.setItem('counted', '1'); } catch (e) {}
        showCount(Math.max(d.count, 1), true);
      })
      .catch(localCount);
  }
})();
