/* 300 Hari Bersama Ibnu Rajab Menyelami Al-Qur'an: web app statis (tanpa server).
   Tampilan "Living Editorial" (18 Des 2026). Data: data.js (window.DATA).
   Progres, simpanan, catatan pribadi, dan preferensi tersimpan di localStorage perangkat ini saja. */
(function () {
  'use strict';

  // ===== KONFIGURASI =====
  var CONFIG = {
    // Teks religius (toast selesai, milestone, pekan selesai) berasal dari dokumen review UX, BUKAN dari Ustadz.
    religius: true,
    // Banner "draf" di atas halaman. Biarkan true selama isi belum final dan izin terjemah Kemenag belum ada.
    bannerDraf: true,
    // Aksen warna per tema pekanan (hanya label dan titik penanda; tombol utama tetap hijau).
    aksenPekan: true
  };
  var KEY = 'ibnurajab300_v1';           // progres (dipakai bersama tampilan v1)
  var KEY_NOTES = KEY + '_notes';        // catatan pribadi (kunci terpisah agar tidak terhapus tampilan v1)
  var KEY_PREFS = KEY + '_prefs';        // tema, kunjungan terakhir, hari terakhir dibuka
  var MIL = [1, 7, 30, 50, 100, 150, 200, 250, 300];
  var GAP_DAYS = 3;                      // jeda kunjungan yang memunculkan sapaan "selamat datang kembali"
  var NOTE_MAX = 2000;
  var D = window.DATA.d, W = window.DATA.w;
  var AYAT = [24, 28, 32, 36], QUOTE = [22, 25, 28, 31], BODY = [16, 17.5, 19, 21];

  // Aksen tema: [terang, gelap]. Hanya pembeda visual, bukan simbol makna.
  var ACCENT = {
    'Tauhid dan Mengenal Allah': 0, 'Takwa, Ihsan, dan Amal': 0, 'Ilmu dan Al-Qur\'an': 0,
    'Cinta kepada Allah': 1, 'Dzikir dan Doa': 1,
    'Takut dan Harap': 2, 'Shalat dan Ibadah Badan': 2,
    'Taubat dan Istighfar': 3, 'Sabar, Ridha, dan Ujian': 3,
    'Hati dan Ikhlas': 4, 'Akhlak dan Sesama': 4,
    'Syukur dan Nikmat': 5, 'Dunia dan Akhirat': 6
  };
  // Urutan: Sage, Plum, Dusty Blue, Terracotta, Soft Olive, Sand, Rose. Teks aksen >= 5:1 di atas tint-nya.
  var ACC_L = ['#405343', '#5A4A6A', '#2B5160', '#8C4A30', '#4B5A2C', '#6A5A24', '#7A3B3B'];
  var ACC_D = ['#A9C2AC', '#C3B3D4', '#9CC3C6', '#E0AA8E', '#B6C78E', '#D2C08A', '#E0A3A3'];
  var TINT_L = ['#E7EDE5', '#E7DDE3', '#DCE5EA', '#EEDCD3', '#DDE1C8', '#F0E8D9', '#EBDADA'];
  var TINT_D = ['#2B342D', '#342B33', '#27323A', '#3A2B25', '#2E3124', '#2E2A22', '#3A2A2A'];

  var S = { undo: 0, done: {}, saved: {}, size: 1, notes: {}, theme: 'light', lastVisit: 0, lastOpen: 0, returning: false, firstVisit: false,
    pelOpen: false, milestone: 0, milestoneDay: 0, openWeek: null, from: 'home', ws: 0, restore: false,
    fx: null, pct: null, view: '' };
  var storeOk = false;

  // ===== Penyimpanan =====
  function readJSON(k) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
  function load() {
    try { localStorage.setItem(KEY + '_t', '1'); localStorage.removeItem(KEY + '_t'); storeOk = true; } catch (e) { storeOk = false; return; }
    var clean = function (m) { var c = {}; if (m && typeof m === 'object') { Object.keys(m).forEach(function (k) { var n = +k; if (n >= 1 && n <= 300 && m[k] === true) c[n] = true; }); } return c; };
    var o = readJSON(KEY);
    if (o) { S.done = clean(o.done); S.saved = clean(o.saved); if (typeof o.size === 'number' && o.size >= 0 && o.size <= 3) S.size = o.size; }
    var n = readJSON(KEY_NOTES);
    if (n && typeof n === 'object') { Object.keys(n).forEach(function (k) { var d = +k; if (d >= 1 && d <= 300 && typeof n[k] === 'string' && n[k].trim()) S.notes[d] = n[k].slice(0, NOTE_MAX); }); }
    var p = readJSON(KEY_PREFS) || {};
    S.theme = p.theme === 'dark' ? 'dark' : 'light';
    S.lastVisit = typeof p.lastVisit === 'number' ? p.lastVisit : 0;
    S.lastOpen = (p.lastOpen >= 1 && p.lastOpen <= 300) ? p.lastOpen : 0;
    var now = Date.now();
    S.firstVisit = !o && !S.lastVisit;
    S.returning = S.lastVisit > 0 && (now - S.lastVisit) > GAP_DAYS * 864e5;
    S.lastVisit = now; savePrefs();
  }
  function save() { if (!storeOk) return; try { localStorage.setItem(KEY, JSON.stringify({ done: S.done, saved: S.saved, size: S.size })); } catch (e) {} }
  function saveNotes() { if (!storeOk) return false; try { localStorage.setItem(KEY_NOTES, JSON.stringify(S.notes)); return true; } catch (e) { return false; } }
  function savePrefs() { if (!storeOk) return; try { localStorage.setItem(KEY_PREFS, JSON.stringify({ theme: S.theme, lastVisit: S.lastVisit, lastOpen: S.lastOpen })); } catch (e) {} }

  // ===== Util =====
  function e(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cap(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
  function count() { return Object.keys(S.done).length; }
  function curDay() { for (var i = 1; i <= 300; i++) { if (!S.done[i]) return i; } return 300; }
  function accIdx(theme) { return CONFIG.aksenPekan ? (ACCENT[theme] || 0) : 0; }
  function accentOf(theme) { var i = accIdx(theme); return S.theme === 'dark' ? ACC_D[i] : ACC_L[i]; }
  function tintOf(theme) { var i = accIdx(theme); return S.theme === 'dark' ? TINT_D[i] : TINT_L[i]; }
  function accStyle(theme) { return ' style="--accent:' + accentOf(theme) + ';--accent-tint:' + tintOf(theme) + ';--accent-lt:' + ACC_D[accIdx(theme)] + '"'; }
  function weekOf(n) { return W[n - 1]; }
  function route() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    if (h.indexOf('baca') === 0) { var n = parseInt(h.split('/')[1], 10); return { screen: 'read', day: (n >= 1 && n <= 300) ? n : curDay() }; }
    if (h === 'pekan') return { screen: 'weeks' };
    if (h === 'simpanan') return { screen: 'saved' };
    return { screen: 'home' };
  }
  function go(h) { if (location.hash === h) { render(); } else { location.hash = h; } }
  function top() { try { window.scrollTo(0, 0); } catch (er) {} }
  var toastTimer;
  function flash(msg, ms) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, ms || 2400);
  }
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', S.theme);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', S.theme === 'dark' ? '#1C1B18' : '#FAF9F6');
  }

  // ===== Ikon (satu keluarga: garis 2px, ujung membulat) =====
  function svg(p, s, extra) { return '<svg width="' + (s || 22) + '" height="' + (s || 22) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + p + '</svg>'; }
  var I = {
    back: svg('<path d="M15 18l-6-6 6-6"/>', 20),
    next: svg('<path d="M9 6l6 6-6 6"/>', 18),
    arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 18),
    chev: svg('<path d="M6 9l6 6 6-6"/>', 20, ' class="chev"'),
    info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', 16, ' style="flex:none;margin-top:3px"'),
    moon: svg('<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>', 20),
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', 20),
    mark: function (on) { return svg('<path d="M6 4h12v16l-6-4-6 4z"' + (on ? ' fill="currentColor"' : '') + '/>', 18); },
    share: svg('<path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>', 18),
    check: function (draw) { return svg('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 9.5"/>', 20, ' class="check' + (draw ? ' draw' : '') + '"'); },
    done: function (s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="var(--st-done)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 9.5"/></svg>'; },
    cur: function (s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5" fill="var(--primary)" stroke="none"/></svg>'; },
    todo: function (s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>'; },
    arch: function (sz) { return svg('<path d="M4 21V11a8 8 0 0 1 16 0v10M8.5 21v-8a3.5 3.5 0 0 1 7 0v8M3 21h18"/>', sz || 26, ' class="orn"'); },
    home: svg('<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>'),
    book: svg('<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>'),
    list: svg('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'),
    botan: '<svg class="botan" aria-hidden="true" viewBox="0 0 100 124" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M50 122 Q56 70 60 6"/><path d="M52 112 q -13 -2 -26 -18 q 16 -1 26 18"/><path d="M52 108 q 13 -2 26 -18 q -16 -1 -26 18"/><path d="M53 99 q -12 -2 -24 -17 q 15 -1 24 17"/><path d="M53 95 q 12 -2 24 -17 q -15 -1 -24 17"/><path d="M54 86 q -11 -2 -22 -16 q 13 -1 22 16"/><path d="M54 82 q 11 -2 22 -16 q -13 -1 -22 16"/><path d="M55 73 q -10 -2 -21 -14 q 12 -1 21 14"/><path d="M55 69 q 10 -2 21 -14 q -12 -1 -21 14"/><path d="M56 60 q -9 -2 -19 -13 q 11 -1 19 13"/><path d="M56 56 q 9 -2 19 -13 q -11 -1 -19 13"/><path d="M56 47 q -8 -2 -17 -12 q 10 -1 17 12"/><path d="M56 43 q 8 -2 17 -12 q -10 -1 -17 12"/><path d="M57 34 q -8 -2 -15 -11 q 9 -1 15 11"/><path d="M57 30 q 8 -2 15 -11 q -9 -1 -15 11"/><path d="M58 21 q -7 -2 -13 -9 q 8 -1 13 9"/><path d="M58 17 q 7 -2 13 -9 q -8 -1 -13 9"/><path d="M60 6 q 3 -5 6 -4"/></svg>',
    motif: '<svg class="motif" aria-hidden="true" width="150" height="150" viewBox="0 0 150 150"><g fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="75" cy="75" r="60"/><rect x="33" y="33" width="84" height="84"/><rect x="33" y="33" width="84" height="84" transform="rotate(45 75 75)"/><circle cx="75" cy="75" r="30"/></g></svg>'
  };
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function themeBtn() { return '<button class="icon-btn" data-act="theme" aria-label="' + (S.theme === 'dark' ? 'Gunakan tampilan terang' : 'Gunakan tampilan malam') + '">' + (S.theme === 'dark' ? I.sun : I.moon) + '</button>'; }
  function progressBar(n, label) {
    var pct = n / 300 * 100, from = S.pct === null ? pct : S.pct;
    return '<div class="progress" role="progressbar" aria-label="' + label + '" aria-valuemin="0" aria-valuemax="300" aria-valuenow="' + n + '"><span data-to="' + pct + '" style="width:' + from + '%"></span></div>';
  }

  // ===== Beranda =====
  function home() {
    var n = count(), c = curDay(), x = D[c - 1], all = n >= 300, wk = weekOf(x.w);
    var greet;
    if (S.firstVisit && n === 0) greet = '<p class="serif" style="font-size:19px">Assalamu\'alaikum.</p><p class="meta" style="margin-top:4px">Mari mulai perjalanan ini dari Hari 1, sedikit demi sedikit.</p>';
    else if (S.returning) greet = '<p class="serif" style="font-size:19px">Selamat datang kembali.</p><p class="meta" style="margin-top:4px">Kita bisa melanjutkan dari bagian terakhir.</p>';
    else greet = '<p class="serif" style="font-size:19px">Assalamu\'alaikum.</p><p class="meta" style="margin-top:4px">Luangkan sejenak waktu untuk menyelami makna firman Allah.</p>';
    var h = '<header class="home-head"><div><h1 class="title-app">300 Hari Bersama Ibnu Rajab</h1><p class="lead" style="font-size:15px;margin-top:2px">Menyelami Al-Qur\'an</p></div>' + themeBtn() + '</header>' +
      '<section class="greet">' + greet + '</section>';
    if (!all) {
      var cont = S.lastOpen === c && n > 0;
      var cta = n === 0 ? 'Mulai Hari 1' : (cont ? 'Lanjutkan Membaca' : 'Baca Renungan');
      h += '<article class="feature"' + accStyle(x.t) + '>' + I.botan +
        '<div class="hero-top"><span class="hero-num" aria-hidden="true">' + (x.d < 10 ? pad2(x.d) : x.d) + '</span><div class="hero-lab"><p class="eyebrow">Renungan Hari Ini</p><p class="meta" style="margin-top:4px">Hari ' + x.d + ' · Pekan ' + x.w + '</p></div></div>' +
        '<p class="hero-theme">' + e(x.t) + '</p>' +
        '<h2 class="display">' + e(cap(x.p)) + '</h2>' +
        (x.pv ? '<p class="lead">' + e(x.pv) + (/[?!]$/.test(x.pv) ? '' : ' …') + '</p>' : '') +
        '<p class="meta" style="margin-top:12px">' + e(x.r) + '</p>' +
        '<button class="btn" data-act="readcur">' + cta + ' ' + I.arrow + '</button></article>';
    } else {
      h += '<article class="feature">' + I.botan + '<p class="eyebrow">Perjalanan Selesai</p><h2 class="display">Seluruh 300 hari telah dilalui.</h2>' +
        '<p class="lead">' + (CONFIG.religius ? 'Alhamdulillah. Satu perjalanan telah selesai; belajar, memahami, dan mengamalkan ilmu terus berlanjut.' : 'Renungan tetap bisa dibaca ulang kapan saja.') + '</p>' +
        '<button class="btn" data-act="reread">Baca Ulang dari Hari 1 ' + I.arrow + '</button></article>';
    }
    h += '<section class="journey"><p class="eyebrow" style="color:var(--text-3)">Perjalanan kita</p><div class="journey-row" style="margin-top:6px"><span><span class="journey-num">' + n + '</span><span class="meta" style="display:inline"> dari 300 hari</span></span></div>' + progressBar(n, 'Hari selesai dari 300') +
      '<p class="meta" style="margin-top:10px">Pekan ' + x.w + ' · ' + e(wk.themes.join(' · ')) + '</p>' +
      (storeOk ? '<p class="caption" style="margin-top:10px">Progres dan catatan tersimpan di perangkat ini saja.</p>' : '<p class="caption" style="margin-top:10px;color:var(--danger)">Penyimpanan browser tidak tersedia: progres dan catatan tidak akan tersimpan.</p>') + '</section>';
    var ns = Object.keys(S.saved).length, nn = Object.keys(S.notes).length;
    h += '<nav class="links" aria-label="Akses lain">' +
      '<button class="link-row" data-act="weeks"><span>Jelajahi 43 pekan</span><span>' + I.next + '</span></button>' +
      '<button class="link-row" data-act="savedlist"><span>Bacaan tersimpan &amp; catatan pribadi</span><span class="count">' + (ns + nn ? ns + ' · ' + nn + ' ' : '') + I.next + '</span></button></nav>';
    return '<main>' + h + '</main>';
  }

  // ===== Baca =====
  function paragraphs(x) {
    // Pisahkan pembuka (pv) sebagai paragraf pertama agar ritme baca lebih lega.
    var ps = x.ps || '', pv = x.pv || '';
    if (pv && ps.indexOf(pv) === 0) {
      var i = pv.length;
      while (i < ps.length && /[.\u2026!?"\u201D]/.test(ps.charAt(i))) i++;
      var p1 = ps.slice(0, i).trim(), p2 = ps.slice(i).trim();
      if (p1 && p2) return [p1, p2];
    }
    return [ps];
  }
  // Halaman tidak valid (negatif/0) berasal dari ekstraksi; disembunyikan di tampilan sampai diverifikasi.
  function cleanSrc(s) { return String(s || '').replace(/,?\s*hlm\.?\s*(-\d+|0)(?!\d)/g, ''); }
  function read(dn) {
    var x = D[dn - 1], z = S.size, isDone = !!S.done[dn], isSaved = !!S.saved[dn], fx = S.fx; S.fx = null;
    var ayLen = (x.a || '').length;
    var ayAdj = Math.round(AYAT[z] * (ayLen > 450 ? 0.84 : (ayLen > 220 ? 0.88 : (ayLen > 150 ? 0.92 : (ayLen <= 45 ? 1.12 : 1)))));
    var body = BODY[z], qs = QUOTE[z];
    var backLbl = S.from === 'weeks' ? 'Pekan' : (S.from === 'saved' ? 'Simpanan' : 'Beranda');
    var h = '<div class="read-bar"><button class="ghost" data-act="back" aria-label="Kembali ke ' + backLbl + '">' + I.back + '<span>' + backLbl + '</span></button>' +
      '<div class="tools" role="group" aria-label="Pengaturan baca"><button class="icon-btn" data-act="smaller" ' + (z === 0 ? 'disabled' : '') + ' aria-label="Perkecil teks" style="font-size:13px">A−</button><button class="icon-btn" data-act="larger" ' + (z === 3 ? 'disabled' : '') + ' aria-label="Perbesar teks" style="font-size:17px">A+</button>' + themeBtn() + '</div></div>';
    h += '<article' + accStyle(x.t) + '>' +
      '<header class="read-head"><p style="margin:0"><span class="chip">Hari ' + x.d + ' · Pekan ' + x.w + '</span></p><h1 class="display">' + e(cap(x.p)) + '</h1><p class="meta">' + e(x.t) + '</p></header>' +
      '<section class="scripture" aria-label="Ayat Al-Qur\'an"><p class="label">' + e(x.r) + '</p>' +
      '<p class="ar' + (ayLen > 150 ? ' long' : ' center') + '" lang="ar" style="font-size:' + ayAdj + 'px;line-height:' + (ayLen > 150 ? '1.95' : '2.2') + '">' + e(x.a) + '</p>' +
      '<div class="tr"><h3>Terjemah ayat (Kemenag)</h3><p class="prose" style="font-size:' + body + 'px;line-height:1.8">' + e(x.tr) + '</p></div></section>' +
      '<section class="quote"><p class="eyebrow">Kutipan Ibnu Rajab</p><blockquote>' +
      '<p class="orig">Nukilan asli</p><p class="ar" lang="ar" style="font-size:' + qs + 'px;line-height:2.1">' + e(x.q) + '</p>' +
      '<div><h3>Terjemah kutipan (draf)</h3><p class="prose" style="font-size:' + body + 'px;line-height:1.8">' + e(x.qt) + '</p></div>' + (x.qn ? '<p class="caption" style="margin-top:12px">' + e(x.qn) + '</p>' : '') + '</blockquote>' +
      (x.k === 'T' ? '<p class="note info" style="margin-top:16px">' + I.info + '<span>Kutipan ini dipasangkan dengan ayat berdasarkan kesamaan tema, bukan tafsir langsung Ibnu Rajab atas ayat ini.</span></p>' : '') +
      '<p class="source"><b>Sumber</b>' + e(cleanSrc(x.s)) + '</p></section>' +
      '<section class="reflection"><p class="eyebrow">Renungan</p><p class="caption">Draf penyusun, bukan ucapan Ibnu Rajab.</p>' +
      (function (pp) { return pp.map(function (p, i) { var hook = pp.length > 1 && i === 0; return '<p class="prose' + (hook ? ' hook' : '') + '" style="font-size:' + (hook ? body + 3 : body + 1) + 'px">' + e(p) + '</p>'; }).join(''); })(paragraphs(x)) + '</section>' +
      '<section class="carry"><hr class="rule-gold"><p class="eyebrow">Bawa Hari Ini</p><p class="serif">' + e(x.rf) + '</p></section>' +
      '<section class="journal"><label for="note" class="eyebrow" style="display:block">Catatan Pribadi</label><p class="caption" style="margin-top:4px">Tersimpan di perangkat ini saja, tidak dikirim ke mana pun.</p>' +
      '<textarea id="note" data-day="' + dn + '" maxlength="' + NOTE_MAX + '" placeholder="Jika ada yang ingin kita simpan dari renungan ini, tuliskan di sini. Tidak harus panjang."' + (storeOk ? '' : ' disabled') + '>' + e(S.notes[dn] || '') + '</textarea>' +
      '<p class="status" id="note-status" aria-live="polite">' + (storeOk ? 'Catatan tersimpan.' : 'Penyimpanan tidak tersedia.') + '</p></section>';
    if (x.xq) {
      h += '<section class="pel" data-open="' + S.pelOpen + '"><button data-act="pel" aria-expanded="' + S.pelOpen + '"><span style="flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px"><span class="eyebrow">Pelengkap dari ' + e(x.xa) + '</span><span class="caption">Bacaan tambahan. Bukan ucapan Ibnu Rajab.</span></span>' + I.chev + '</button>';
      if (S.pelOpen) {
        h += '<div class="pel-body' + (fx === 'pel' ? ' reveal' : '') + '"><p class="ar" lang="ar" style="font-size:' + qs + 'px;line-height:2.1">' + e(x.xq) + '</p>' +
          '<div><h3>Terjemah (draf penyusun)</h3><p class="prose" style="font-size:' + body + 'px;line-height:1.8">' + e(x.xt) + '</p></div>' +
          (x.xc ? '<p class="note">' + e(x.xc) + '</p>' : '') +
          '<p class="source" style="margin-top:0"><b>Sumber</b>' + e(x.xs) + '</p></div>';
      }
      h += '</section>';
    }
    h += '</article><section class="actions">' +
      (isDone && S.undo === dn
        ? '<div class="confirm reveal" role="alertdialog" aria-label="Konfirmasi pembatalan"><p>Batalkan status selesai untuk Hari ' + dn + '? Catatan dan bacaan tersimpan tidak terhapus.</p><div class="row"><button class="btn btn-quiet" data-act="undo-yes">Ya, batalkan</button><button class="btn" data-act="undo-no">Tetap selesai</button></div></div>'
        : isDone
        ? '<button class="btn btn-done btn-block' + (fx === 'done' ? ' pop' : '') + '" data-act="done" aria-pressed="true">' + I.check(fx === 'done') + '<span>Selesai · ketuk untuk membatalkan</span></button>'
        : '<button class="btn btn-block" data-act="done" aria-pressed="false">Tandai selesai</button>') +
      '<div class="row"><button class="btn btn-quiet' + (fx === 'save' ? ' pop' : '') + '" data-act="save" aria-pressed="' + isSaved + '">' + I.mark(isSaved) + '<span>' + (isSaved ? 'Tersimpan' : 'Simpan') + '</span></button>' +
      '<button class="btn btn-quiet" data-act="share">' + I.share + '<span>Bagikan</span></button></div></section>';
    if (S.milestone && S.milestoneDay === dn && isDone) {
      var m = S.milestone;
      var mt = CONFIG.religius
        ? (m === 300 ? 'Alhamdulillah, 300 hari telah dilalui. Satu perjalanan telah selesai; belajar, memahami, dan mengamalkan ilmu adalah perjalanan yang terus berlanjut.' : 'Alhamdulillah, ' + m + ' renungan telah diselesaikan. Semoga setiap pelajaran semakin dekat dengan kehidupan sehari-hari.')
        : (m === 300 ? 'Seluruh 300 hari telah diselesaikan.' : m + ' renungan telah diselesaikan.');
      h += '<section class="milestone reveal" role="status">' + I.arch(28) + '<div><p class="eyebrow">Pencapaian · ' + m + ' hari</p><p class="serif" style="margin:8px 0 0;font-size:17px;line-height:1.6">' + e(mt) + '</p>' + (CONFIG.religius ? '<p class="caption" style="margin-top:6px">Teks draf, menunggu persetujuan Ustadz.</p>' : '') + '</div></section>';
    }
    h += '<nav class="pager" aria-label="Hari sebelum dan sesudah"><div style="flex:1 1 0">' +
      (dn > 1 ? '<button data-act="prev" style="width:100%;text-align:left"><span class="dir">‹ Sebelumnya</span><span class="day">Hari ' + (dn - 1) + '</span></button>' : '') +
      '</div><div style="flex:1 1 0">' +
      (dn < 300 ? '<button data-act="next" style="width:100%;text-align:right"><span class="dir">Berikutnya ›</span><span class="day">Hari ' + (dn + 1) + '</span></button>' : '') +
      '</div></nav>';
    return '<div id="rprog" aria-hidden="true"><span></span></div><main style="padding-top:6px">' + h + '</main>';
  }

  // ===== Pekan =====
  function weeks() {
    var n = count(), c = curDay(), all = n >= 300, last = 0;
    for (var i = 300; i >= 1; i--) { if (S.done[i]) { last = i; break; } }
    var h = '<header style="padding-top:12px"><h1 class="display">Perjalanan 300 Hari</h1><p class="meta" style="margin-top:4px">43 pekan · ' + n + ' dari 300 hari selesai</p></header>' +
      '<section style="margin-top:20px">' + progressBar(n, 'Hari selesai dari 300') +
      '<p class="meta" style="margin-top:10px">' + (all ? 'Seluruh 300 hari telah diselesaikan.' : last ? 'Terakhir diselesaikan: Hari ' + last + '. Berikutnya: Hari ' + c + '.' : 'Belum ada hari yang diselesaikan. Mulai dari Hari 1.') + '</p>' +
      (all ? '' : '<button class="btn btn-quiet" data-act="today" style="margin-top:14px">Ke Hari Ini (Hari ' + c + ')</button>') + '</section>' +
      '<section style="margin-top:28px;border-top:1px solid var(--border)">';
    var weekNote = CONFIG.religius ? 'Pekan ini telah diselesaikan. Semoga pelajaran yang didapat terus menyertai langkah kita.' : 'Pekan ini telah diselesaikan.';
    W.forEach(function (w) {
      var k = 0, total = w.to - w.from + 1;
      for (var d = w.from; d <= w.to; d++) { if (S.done[d]) k++; }
      var isDone = k === total, isCur = !isDone && c >= w.from && c <= w.to, open = S.openWeek === w.n;
      var status = isDone ? 'Selesai' : (isCur ? 'Sedang dibaca · ' + k + '/' + total : (k > 0 ? k + '/' + total + ' selesai' : 'Belum dibaca'));
      h += '<div class="week" id="pekan-' + w.n + '" data-open="' + open + '"' + accStyle(w.themes[0]) + '><button data-act="week" data-n="' + w.n + '" aria-expanded="' + open + '">' +
        '<span class="dot" aria-hidden="true"></span><span style="flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:4px"><span><span class="idx">Pekan ' + pad2(w.n) + '</span><span class="meta" style="display:inline;margin-left:10px">Hari ' + w.from + '–' + w.to + '</span></span>' +
        '<span class="serif" style="font-size:17px;font-weight:500;line-height:1.35">' + e(w.themes.join(' · ')) + '</span>' +
        '<span class="' + (isDone ? 'st-done' : (isCur ? 'st-cur' : 'st-todo')) + '" style="display:flex;align-items:center;gap:6px;font-size:13px">' + (isDone ? I.done(16) : (isCur ? I.cur(16) : I.todo(16))) + '<span>' + status + '</span></span></span>' + I.chev + '</button>';
      if (open) {
        h += '<div class="' + (S.fx === 'week' ? 'reveal' : '') + '">' + (isDone ? '<p class="caption" style="padding:10px 4px 12px 22px">' + weekNote + '</p>' : '');
        for (var d2 = w.from; d2 <= w.to; d2++) {
          var y = D[d2 - 1], dd = !!S.done[d2], dc = d2 === c && !dd;
          h += '<button class="day-row" data-act="day" data-d="' + d2 + '"><span style="flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px"><span class="meta">Hari ' + d2 + ' · ' + e(y.r) + '</span><span class="serif" style="font-size:15.5px;line-height:1.4">' + e(cap(y.p)) + '</span>' +
            (w.themes.length > 1 ? '<span class="caption">Tema: ' + e(y.t) + '</span>' : '') + '</span>' +
            '<span class="state ' + (dd ? 'st-done' : (dc ? 'st-cur' : 'st-todo')) + '">' + (dd ? I.done(18) : (dc ? I.cur(18) : I.todo(18))) + '<span>' + (dd ? 'Selesai' : (dc ? 'Sedang dibaca' : 'Belum dibaca')) + '</span></span></button>';
        }
        h += '</div>';
      }
      h += '</div>';
    });
    S.fx = null;
    return '<main>' + h + '</section></main>';
  }

  // ===== Simpanan & Catatan =====
  function saved() {
    var sv = Object.keys(S.saved).map(Number).sort(function (a, b) { return a - b; });
    var nt = Object.keys(S.notes).map(Number).sort(function (a, b) { return a - b; });
    function row(d, sub) {
      var y = D[d - 1];
      return '<button class="day-row" style="padding-left:4px" data-act="opensaved" data-d="' + d + '"><span style="flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px"><span class="meta">Hari ' + d + ' · ' + e(y.r) + '</span><span class="serif" style="font-size:15.5px;line-height:1.4">' + e(cap(y.p)) + '</span>' + (sub ? '<span class="caption" style="font-style:italic">“' + e(sub) + '”</span>' : '') + '</span>' + I.next + '</button>';
    }
    var h = '<header style="padding-top:12px"><h1 class="display">Simpanan</h1><p class="meta" style="margin-top:4px">Bacaan yang ditandai dan catatan pribadi di perangkat ini.</p></header>' +
      '<section style="margin-top:28px"><p class="eyebrow">Bacaan tersimpan</p>' +
      (sv.length ? '<div style="margin-top:8px;border-bottom:1px solid var(--border)">' + sv.map(function (d) { return row(d); }).join('') + '</div>' : '<div class="empty-art">' + I.arch(40) + '<p>Belum ada bacaan yang disimpan. Ketuk “Simpan” di akhir renungan untuk menandainya.</p></div>') + '</section>' +
      '<section style="margin-top:32px"><p class="eyebrow">Catatan pribadi</p>' +
      (nt.length ? '<div style="margin-top:8px;border-bottom:1px solid var(--border)">' + nt.map(function (d) { var t = S.notes[d].replace(/\s+/g, ' '); return row(d, t.length > 90 ? t.slice(0, 90) + '…' : t); }).join('') + '</div>' : '<div class="empty-art">' + I.arch(40) + '<p>Belum ada catatan. Kolom catatan ada di bagian bawah setiap renungan.</p></div>') + '</section>' +
      '<section class="backup"><p class="eyebrow">Cadangan data</p><p class="caption" style="margin-top:4px">Progres, bacaan tersimpan, dan catatan hanya ada di perangkat ini. Simpan salinannya sesekali, misalnya sebelum berganti HP atau membersihkan data browser.</p>' +
      '<div class="row"><button class="btn btn-quiet" data-act="export">Unduh cadangan</button><button class="btn btn-quiet" data-act="import">Pulihkan dari berkas</button></div>' +
      '<input type="file" id="restore-file" accept="application/json,.json" tabindex="-1" aria-hidden="true"><p class="caption" style="margin-top:8px">Memulihkan hanya menambahkan data yang belum ada; catatan yang sudah ada tidak ditimpa.</p></section>';
    return '<main>' + h + '</main>';
  }

  function nav(screen) {
    function b(act, label, ico, on) { return '<button data-act="' + act + '" ' + (on ? 'aria-current="page"' : '') + '>' + ico + '<span>' + label + '</span></button>'; }
    return '<nav class="tabbar" aria-label="Navigasi utama">' + b('navhome', 'Beranda', I.home, screen === 'home' || screen === 'saved') + b('navread', 'Baca', I.book, screen === 'read') + b('navweeks', 'Pekan', I.list, screen === 'weeks') + '</nav>';
  }

  // ===== Render =====
  function render() {
    var r = route(), h;
    if (S.undo && (r.screen !== 'read' || r.day !== S.undo)) S.undo = 0;
    if (r.screen === 'read') { h = read(r.day); if (S.lastOpen !== r.day) { S.lastOpen = r.day; savePrefs(); } }
    else if (r.screen === 'weeks') h = weeks();
    else if (r.screen === 'saved') h = saved();
    else h = home();
    var view = r.screen + (r.day || '');
    var enter = view !== S.view; S.view = view;
    if (enter) h = h.replace('<main', '<main class="enter"');
    var banner = CONFIG.bannerDraf ? '<div class="banner">Prototipe internal. Isi = draf murajaah v5, belum final, belum untuk disebar.</div>' : '';
    document.getElementById('app').innerHTML = banner + h + nav(r.screen);
    // animasi garis progres dari nilai sebelumnya ke nilai baru
    var bars = document.querySelectorAll('.progress>span[data-to]');
    if (bars.length) {
      requestAnimationFrame(function () { requestAnimationFrame(function () { for (var i = 0; i < bars.length; i++) bars[i].style.width = bars[i].getAttribute('data-to') + '%'; }); });
      S.pct = +bars[0].getAttribute('data-to');
    }
    if (S.undo) { var cb = document.querySelector('.confirm .btn'); if (cb) cb.focus(); }
    readProg();
    if (r.screen === 'weeks' && S.restore) { window.scrollTo(0, S.ws || 0); S.restore = false; }
  }

  // ===== Catatan pribadi: simpan otomatis =====
  var noteTimer, statusTimer;
  function commitNote(ta) {
    var d = +ta.getAttribute('data-day'), v = ta.value.slice(0, NOTE_MAX);
    if (v.trim()) S.notes[d] = v; else delete S.notes[d];
    var ok = saveNotes(), st = document.getElementById('note-status');
    if (!st) return;
    st.textContent = ok ? (v.trim() ? 'Catatan tersimpan.' : 'Catatan dihapus.') : 'Belum berhasil disimpan. Coba lagi.';
    st.style.color = ok ? '' : 'var(--danger)';
    st.classList.add('show'); clearTimeout(statusTimer);
    statusTimer = setTimeout(function () { st.classList.remove('show'); }, 1800);
  }
  document.addEventListener('input', function (ev) {
    if (ev.target.id !== 'note') return;
    var ta = ev.target; clearTimeout(noteTimer);
    noteTimer = setTimeout(function () { commitNote(ta); }, 700);
  });
  document.addEventListener('focusout', function (ev) { if (ev.target.id === 'note') { clearTimeout(noteTimer); commitNote(ev.target); } });

  // ===== Cadangan & pemulihan (hanya atas tindakan pengguna) =====
  function exportData() {
    try {
      var out = { app: 'ibnurajab300', versi: 1, dibuat: new Date().toISOString(), done: S.done, saved: S.saved, notes: S.notes };
      var blob = new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' });
      var a = document.createElement('a'), d = new Date(), pad = function (n) { return (n < 10 ? '0' : '') + n; };
      a.href = URL.createObjectURL(blob);
      a.download = 'cadangan-300-hari-' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '.json';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      flash('Cadangan diunduh');
    } catch (err) { flash('Cadangan belum berhasil dibuat'); }
  }
  function importData(file) {
    var fr = new FileReader();
    fr.onerror = function () { flash('Berkas tidak bisa dibaca'); };
    fr.onload = function () {
      var o; try { o = JSON.parse(fr.result); } catch (err) { flash('Berkas bukan cadangan yang valid'); return; }
      if (!o || o.app !== 'ibnurajab300') { flash('Berkas bukan cadangan aplikasi ini'); return; }
      var dn = 0, sn = 0, nn = 0, k, n;
      function okDay(key) { n = +key; return n >= 1 && n <= 300 && Math.floor(n) === n; }
      for (k in (o.done || {})) { if (okDay(k) && o.done[k] && !S.done[n]) { S.done[n] = true; dn++; } }
      for (k in (o.saved || {})) { if (okDay(k) && o.saved[k] && !S.saved[n]) { S.saved[n] = true; sn++; } }
      for (k in (o.notes || {})) { if (okDay(k) && typeof o.notes[k] === 'string' && o.notes[k].trim() && !S.notes[n]) { S.notes[n] = o.notes[k].slice(0, NOTE_MAX); nn++; } }
      var ok1 = save(), ok2 = saveNotes();
      render();
      flash(ok1 === false || ok2 === false ? 'Sebagian data belum berhasil disimpan' : 'Dipulihkan: ' + dn + ' hari selesai, ' + sn + ' bacaan tersimpan, ' + nn + ' catatan', 3600);
    };
    fr.readAsText(file);
  }
  document.addEventListener('change', function (ev) {
    if (ev.target.id === 'restore-file' && ev.target.files && ev.target.files[0]) { importData(ev.target.files[0]); ev.target.value = ''; }
  });

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-act]');
    if (!t || t.disabled) return;
    var a = t.getAttribute('data-act'), r = route(), c = curDay();
    if (a === 'navhome') { go('#/'); top(); }
    else if (a === 'navread') { S.from = 'home'; go('#/baca/' + (r.screen === 'read' ? r.day : c)); top(); }
    else if (a === 'navweeks' || a === 'weeks') { if (S.openWeek === null) S.openWeek = D[c - 1].w; go('#/pekan'); top(); }
    else if (a === 'savedlist') { go('#/simpanan'); top(); }
    else if (a === 'readcur') { S.from = 'home'; go('#/baca/' + c); top(); }
    else if (a === 'reread') { S.from = 'home'; go('#/baca/1'); top(); }
    else if (a === 'back') { if (S.from === 'weeks') { S.restore = true; go('#/pekan'); } else if (S.from === 'saved') { go('#/simpanan'); top(); } else { go('#/'); top(); } }
    else if (a === 'theme') { S.theme = S.theme === 'dark' ? 'light' : 'dark'; savePrefs(); applyTheme(); render(); }
    else if (a === 'smaller') { S.size = Math.max(0, S.size - 1); save(); render(); }
    else if (a === 'larger') { S.size = Math.min(3, S.size + 1); save(); render(); }
    else if (a === 'pel') { S.pelOpen = !S.pelOpen; S.fx = S.pelOpen ? 'pel' : null; render(); }
    else if (a === 'prev') { go('#/baca/' + (r.day - 1)); top(); }
    else if (a === 'next') { go('#/baca/' + (r.day + 1)); top(); }
    else if (a === 'done') {
      var d = r.day;
      if (S.done[d]) { S.undo = d; render(); }
      else {
        S.done[d] = true; var cnt = count(), hit = MIL.indexOf(cnt) >= 0;
        S.milestone = hit ? cnt : 0; S.milestoneDay = hit ? d : 0; S.fx = 'done'; save(); render();
        flash(CONFIG.religius ? 'Alhamdulillah, satu renungan telah diselesaikan.' : 'Renungan hari ini telah ditandai selesai' + (storeOk ? '' : ' (tidak tersimpan)'), 3200);
      }
    }
    else if (a === 'undo-no') { S.undo = 0; render(); }
    else if (a === 'undo-yes') { var d4 = r.day; delete S.done[d4]; S.milestone = 0; S.milestoneDay = 0; S.undo = 0; save(); render(); flash('Hari ' + d4 + ' ditandai belum selesai'); }
    else if (a === 'export') { exportData(); }
    else if (a === 'import') { var fi = document.getElementById('restore-file'); if (fi) fi.click(); }
    else if (a === 'save') {
      var d3 = r.day;
      if (S.saved[d3]) { delete S.saved[d3]; save(); S.fx = 'save'; render(); flash('Dihapus dari simpanan'); } else { S.saved[d3] = true; save(); S.fx = 'save'; render(); flash(storeOk ? 'Tersimpan' : 'Belum berhasil disimpan. Coba lagi.'); }
    }
    else if (a === 'share') {
      var x = D[r.day - 1], txt = 'Hari ' + x.d + ' · ' + x.r + '\n' + x.ps + '\n(Draf penyusun, bukan ucapan Ibnu Rajab.)';
      if (navigator.share) { navigator.share({ title: '300 Hari Bersama Ibnu Rajab', text: txt, url: location.href }).catch(function () {}); }
      else if (navigator.clipboard) { navigator.clipboard.writeText(txt + '\n' + location.href).then(function () { flash('Teks disalin'); }, function () { flash('Tidak bisa menyalin teks'); }); }
      else { flash('Bagikan tidak didukung di browser ini'); }
    }
    else if (a === 'week') { var nn = +t.getAttribute('data-n'); S.openWeek = S.openWeek === nn ? null : nn; S.fx = S.openWeek ? 'week' : null; render(); }
    else if (a === 'day') { S.ws = window.scrollY || 0; S.from = 'weeks'; go('#/baca/' + t.getAttribute('data-d')); top(); }
    else if (a === 'opensaved') { S.from = 'saved'; go('#/baca/' + t.getAttribute('data-d')); top(); }
    else if (a === 'today') {
      S.openWeek = D[c - 1].w; S.fx = 'week'; render();
      setTimeout(function () { var el = document.getElementById('pekan-' + S.openWeek); if (el) el.scrollIntoView({ block: 'start' }); else top(); }, 50);
    }
  });
  window.addEventListener('hashchange', function () { render(); });
  // Progress bar baca (2px, tepi atas)
  function readProg() {
    var b = document.getElementById('rprog'); if (!b) return;
    var de = document.documentElement, max = de.scrollHeight - de.clientHeight;
    b.firstChild.style.width = (max > 0 ? Math.min(100, Math.max(0, de.scrollTop / max * 100)) : 0) + '%';
  }
  var rpT = 0;
  window.addEventListener('scroll', function () { if (rpT) return; rpT = requestAnimationFrame(function () { rpT = 0; readProg(); }); }, { passive: true });
  window.addEventListener('hashchange', function () { setTimeout(readProg, 50); });

  load();
  applyTheme();
  render();
})();
