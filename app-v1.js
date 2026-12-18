/* 300 Hari Bersama Ibnu Rajab Menyelami Al-Qur'an: simulasi web app (statis, tanpa server).
   Data: data.js (window.DATA). Progres tersimpan di localStorage perangkat ini saja. */
(function () {
  'use strict';

  // ===== KONFIGURASI =====
  var CONFIG = {
    // Teks religius (toast selesai, milestone, pekan selesai) berasal dari dokumen review UX, BUKAN dari Ustadz.
    // Ubah ke false untuk memakai teks netral sampai Ustadz menyetujui.
    religius: true,
    // Banner "draf" di atas halaman. Biarkan true selama isi belum final dan izin terjemah Kemenag belum ada.
    bannerDraf: true
  };
  var ACC = '#405343';
  var KEY = 'ibnurajab300_v1';
  var MIL = [1, 7, 30, 50, 100, 150, 200, 250, 300];
  var D = window.DATA.d, W = window.DATA.w;
  var AYAT = [24, 28, 32, 36], QUOTE = [22, 25, 28, 31], BODY = [16, 17.5, 19, 21];

  var S = { done: {}, saved: {}, size: 1, pelOpen: false, milestone: 0, milestoneDay: 0, openWeek: null, from: 'home', ws: 0, restore: false };
  var storeOk = false;

  // ===== Penyimpanan =====
  function load() {
    try {
      localStorage.setItem(KEY + '_t', '1'); localStorage.removeItem(KEY + '_t');
      storeOk = true;
      var r = localStorage.getItem(KEY);
      if (r) {
        var o = JSON.parse(r);
        var clean = function (m) { var c = {}; if (m && typeof m === 'object') { Object.keys(m).forEach(function (k) { var n = +k; if (n >= 1 && n <= 300 && m[k] === true) c[n] = true; }); } return c; };
        S.done = clean(o.done); S.saved = clean(o.saved);
        if (typeof o.size === 'number' && o.size >= 0 && o.size <= 3) S.size = o.size;
      }
    } catch (e) { storeOk = false; }
  }
  function save() {
    if (!storeOk) return;
    try { localStorage.setItem(KEY, JSON.stringify({ done: S.done, saved: S.saved, size: S.size })); } catch (e) {}
  }

  // ===== Util =====
  function e(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cap(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
  function count() { return Object.keys(S.done).length; }
  function curDay() { for (var i = 1; i <= 300; i++) { if (!S.done[i]) return i; } return 300; }
  function route() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    if (h.indexOf('baca') === 0) { var n = parseInt(h.split('/')[1], 10); return { screen: 'read', day: (n >= 1 && n <= 300) ? n : curDay() }; }
    if (h === 'pekan') return { screen: 'weeks' };
    return { screen: 'home' };
  }
  function go(h) { if (location.hash === h) { render(); } else { location.hash = h; } }
  var toastTimer;
  function flash(msg, ms) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.style.display = 'none'; }, ms || 2400);
  }

  // ===== Ikon =====
  var I = {
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    chev: function (rot) { return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6B6B6B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;transform:' + rot + '"><path d="M6 9l6 6 6-6"/></svg>'; },
    info: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;margin-top:3px"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    done: function (s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="' + ACC + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 9.5"/></svg>'; },
    cur: function (s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="' + ACC + '" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5" fill="' + ACC + '" stroke="none"/></svg>'; },
    todo: function (s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="#8A8A8A" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>'; },
    home: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></svg>',
    book: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/></svg>',
    list: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>',
    geo: '<svg aria-hidden="true" width="72" height="72" viewBox="0 0 72 72" style="position:absolute;top:0;right:0;opacity:.05;pointer-events:none"><defs><pattern id="geo" width="24" height="24" patternUnits="userSpaceOnUse"><g fill="none" stroke="' + ACC + '" stroke-width="1"><rect x="5" y="5" width="14" height="14"/><rect x="5" y="5" width="14" height="14" transform="rotate(45 12 12)"/></g></pattern></defs><rect width="72" height="72" fill="url(#geo)"/></svg>'
  };

  var H2 = 'margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:' + ACC + ';font-weight:600';
  var BTN = 'min-height:48px;border:0;border-radius:12px;background:' + ACC + ';color:#fff;font-size:16px;font-weight:600';
  var BTN2 = 'min-height:48px;border:1px solid ' + ACC + ';border-radius:12px;background:#fff;color:' + ACC + ';font-size:16px;font-weight:600';

  // ===== Layar =====
  function home() {
    var n = count(), c = curDay(), x = D[c - 1], all = n >= 300;
    var h = '<main style="flex:1 1 auto;padding:14px 20px 24px;display:flex;flex-direction:column;gap:12px">' +
      '<header><div style="display:flex;flex-direction:column;gap:1px"><div style="font-family:Lora,serif;font-weight:600;font-size:18px;line-height:1.3">300 Hari Bersama Ibnu Rajab</div><div style="font-size:13px;color:#6B6B6B">Menyelami Al-Qur\'an</div></div></header>' +
      '<section style="display:flex;flex-direction:column;gap:2px"><h1 style="margin:0;font-family:Lora,serif;font-weight:500;font-size:22px;line-height:1.25">Assalamu\'alaikum</h1><p style="margin:0;font-size:14.5px;line-height:1.55;color:#4A4A4A">Mari luangkan sejenak waktu untuk menyelami makna firman Allah.</p></section>';
    if (!all) {
      h += '<article style="position:relative;overflow:hidden;background:#fff;border:1px solid #E5E2DC;border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:9px">' + I.geo +
        '<div style="position:relative;display:flex;align-items:center;gap:14px"><div style="flex:none;min-width:68px;box-sizing:border-box;padding:9px 10px 10px;border-radius:12px;background:' + ACC + ';color:#FAF9F6;text-align:center;display:flex;flex-direction:column;align-items:center;line-height:1"><span style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:600">Hari</span><span style="font-family:Lora,serif;font-size:34px;font-weight:500;margin-top:5px">' + x.d + '</span></div>' +
        '<div style="display:flex;flex-direction:column;gap:4px;min-width:0;padding-right:40px"><h2 style="' + H2 + '">Renungan Hari Ini</h2><div style="font-size:13.5px;line-height:1.45;color:#4A4A4A">Pekan ' + x.w + ' · ' + e(x.t) + '</div></div></div>' +
        '<div style="position:relative;align-self:flex-start;padding:4px 11px;border:1px solid #D9D5CA;border-radius:999px;background:#FAF9F6;font-size:13px;font-weight:600;color:' + ACC + '">' + e(x.r) + '</div>' +
        '<div style="position:relative;font-family:Lora,serif;font-weight:500;font-size:25px;line-height:1.3">' + e(cap(x.p)) + '</div>' +
        (x.pv ? '<p style="position:relative;margin:0;font-family:Lora,serif;font-style:italic;font-size:15.5px;line-height:1.6;color:#4A4A4A">' + e(x.pv) + (/[?!]$/.test(x.pv) ? '' : ' …') + '</p>' : '') +
        '<button data-act="readcur" style="position:relative;margin-top:3px;' + BTN + '">' + (n === 0 ? 'Mulai Hari 1' : 'Baca Renungan') + '</button></article>' +
        '';
    } else {
      h += '<article style="background:#fff;border:1px solid #E5E2DC;border-radius:18px;padding:18px;display:flex;flex-direction:column;gap:10px"><h2 style="' + H2 + '">Perjalanan Selesai</h2><div style="font-family:Lora,serif;font-weight:500;font-size:24px;line-height:1.3">Seluruh 300 hari telah diselesaikan.</div><p style="margin:0;font-size:14.5px;line-height:1.55;color:#4A4A4A">Renungan tetap bisa dibaca ulang kapan saja.</p><button data-act="reread" style="margin-top:4px;' + BTN + '">Baca Ulang dari Hari 1</button></article>';
    }
    h += '<section style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px"><h2 style="margin:0;font-family:Lora,serif;font-size:17px;font-weight:600;line-height:1.3">Perjalanan 300 Hari</h2><span style="font-size:13.5px;color:#4A4A4A">' + n + ' hari selesai</span></div>' +
      '<div role="progressbar" aria-label="Hari selesai dari 300" aria-valuemin="0" aria-valuemax="300" aria-valuenow="' + n + '" style="height:8px;border-radius:4px;background:#DAD5C8;overflow:hidden"><div style="height:8px;background:' + ACC + ';width:' + (n / 300 * 100) + '%"></div></div>' +
      '<p style="margin:0;font-size:13.5px;line-height:1.5;color:#4A4A4A">' + (all ? 'Seluruh 300 hari telah diselesaikan.' : 'Hari ke-' + c + ' dari 300. ' + (n === 0 ? 'Belum ada hari yang diselesaikan.' : 'Lanjutkan dengan membaca hari ini.')) + '</p>' +
      (storeOk ? '<p style="margin:0;font-size:12.5px;line-height:1.5;color:#6B6B6B">Progres tersimpan di perangkat ini saja. Menghapus data browser akan menghapus progres.</p>' : '<p style="margin:0;font-size:12.5px;line-height:1.5;color:#B00020">Penyimpanan browser tidak tersedia: progres tidak akan tersimpan.</p>') +
      '</section><button data-act="weeks" style="' + BTN2 + '">Jelajahi 43 Pekan</button></main>';
    return h;
  }

  function read(dn) {
    var x = D[dn - 1], z = S.size, isDone = !!S.done[dn], isSaved = !!S.saved[dn];
    var ayLen = (x.a || '').length;
    var ayAdj = Math.round(AYAT[z] * (ayLen > 450 ? 0.88 : (ayLen > 220 ? 0.94 : 1)));
    var body = BODY[z], qs = QUOTE[z];
    var back = S.from === 'weeks' ? 'Pekan' : 'Beranda';
    var h = '<main style="flex:1 1 auto;padding:10px 20px 32px;display:flex;flex-direction:column">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:52px"><button data-act="back" aria-label="Kembali ke ' + (S.from === 'weeks' ? 'daftar pekan' : 'Beranda') + '" style="min-height:44px;padding:0 12px 0 6px;border:0;background:transparent;color:' + ACC + ';font-size:15px;font-weight:600;display:flex;align-items:center;gap:4px">' + I.back + '<span>' + back + '</span></button>' +
      '<div style="display:flex;align-items:center;gap:6px" role="group" aria-label="Ukuran teks"><button data-act="smaller" ' + (z === 0 ? 'disabled' : '') + ' aria-label="Perkecil teks" style="min-width:44px;min-height:44px;border:1px solid #E5E2DC;border-radius:10px;background:#fff;color:#252525;font-size:13px;font-weight:600">A−</button><button data-act="larger" ' + (z === 3 ? 'disabled' : '') + ' aria-label="Perbesar teks" style="min-width:44px;min-height:44px;border:1px solid #E5E2DC;border-radius:10px;background:#fff;color:#252525;font-size:17px;font-weight:600">A+</button></div></div>' +
      '<article style="display:flex;flex-direction:column;gap:0">' +
      '<div style="margin-top:8px;display:flex;align-items:center;gap:12px"><div style="flex:none;min-width:56px;box-sizing:border-box;padding:7px 8px 8px;border-radius:10px;background:' + ACC + ';color:#FAF9F6;text-align:center;display:flex;flex-direction:column;align-items:center;line-height:1"><span style="font-size:10px;letter-spacing:.14em;text-transform:uppercase;font-weight:600">Hari</span><span style="font-family:Lora,serif;font-size:26px;font-weight:500;margin-top:4px">' + x.d + '</span></div><div style="font-size:13.5px;line-height:1.45;color:#4A4A4A;min-width:0">Pekan ' + x.w + ' · ' + e(x.t) + '</div></div>' +
      '<div style="margin-top:14px;align-self:flex-start;padding:4px 11px;border:1px solid #D9D5CA;border-radius:999px;background:#fff;font-size:13px;font-weight:600;color:' + ACC + '">' + e(x.r) + '</div>' +
      '<h1 style="margin:10px 0 0;font-family:Lora,serif;font-weight:600;line-height:1.3;font-size:26px">' + e(cap(x.p)) + '</h1>' +
      '<section style="margin-top:22px;padding:26px 0;border-top:1px solid #E5E2DC;border-bottom:1px solid #E5E2DC"><h2 style="margin:0 0 12px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#6B6B6B;font-weight:600;text-align:center">Ayat Al-Qur\'an</h2><p dir="rtl" lang="ar" style="margin:0;text-align:' + (ayLen > 220 ? 'right' : 'center') + ';font-family:\'Noto Naskh Arabic\',\'Amiri\',serif;line-height:2.2;font-size:' + ayAdj + 'px">' + e(x.a) + '</p></section>' +
      '<section style="margin-top:22px"><h2 style="margin:0 0 8px;font-size:13px;font-weight:600;color:#4A4A4A">Terjemah ayat (Kemenag)</h2><p style="margin:0;font-family:Lora,serif;line-height:1.8;font-size:' + body + 'px">' + e(x.tr) + '</p></section>' +
      '<section style="margin-top:28px;background:#F3F1EB;border-radius:14px;padding:22px 20px;display:flex;flex-direction:column;gap:16px"><h2 style="' + H2 + '">Kutipan Ibnu Rajab</h2><p dir="rtl" lang="ar" style="margin:0;text-align:right;font-family:\'Noto Naskh Arabic\',\'Amiri\',serif;line-height:2.1;font-size:' + qs + 'px">' + e(x.q) + '</p>' +
      '<div><h3 style="margin:0 0 6px;font-size:13px;font-weight:600;color:#4A4A4A">Terjemah kutipan (draf)</h3><p style="margin:0;font-family:Lora,serif;line-height:1.8;font-size:' + body + 'px">' + e(x.qt) + '</p></div>' +
      (x.k === 'T' ? '<p style="margin:0;font-size:13.5px;line-height:1.55;color:#4A4A4A;display:flex;gap:8px;align-items:flex-start">' + I.info + '<span>Kutipan ini dipasangkan dengan ayat berdasarkan kesamaan tema, bukan tafsir langsung Ibnu Rajab atas ayat ini.</span></p>' : '') +
      '<div style="border-top:1px solid #DDD9D0;padding-top:12px"><h3 style="margin:0 0 4px;font-size:13px;font-weight:600;color:#4A4A4A">Sumber</h3><p style="margin:0;font-size:14.5px;line-height:1.55">' + e(x.s) + '</p></div></section>' +
      '<section style="margin-top:30px"><h2 style="' + H2 + '">Renungan</h2><p style="margin:4px 0 10px;font-size:12.5px;line-height:1.5;color:#6B6B6B">Draf penyusun, bukan ucapan Ibnu Rajab.</p><p style="margin:0;font-family:Lora,serif;line-height:1.85;font-size:' + body + 'px;max-width:34em">' + e(x.ps) + '</p></section>' +
      '<section style="margin-top:22px;background:#F3F0E8;border-radius:16px;padding:14px 16px;display:flex;flex-direction:column;gap:6px"><span aria-hidden="true" style="width:32px;height:2px;background:' + ACC + ';margin-bottom:4px"></span><h2 style="' + H2 + '">Bawa Hari Ini</h2><p style="margin:0;font-family:Lora,serif;font-size:17px;line-height:1.5;font-weight:500">' + e(x.rf) + '</p></section>';
    if (x.xq) {
      h += '<section style="margin-top:30px;border:1px solid #DDD9D0;border-radius:14px;overflow:hidden"><button data-act="pel" aria-expanded="' + S.pelOpen + '" style="width:100%;min-height:64px;padding:14px 20px;border:0;background:transparent;color:#252525;text-align:left;display:flex;align-items:center;gap:12px"><span style="flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px"><span style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:' + ACC + ';font-weight:600">Pelengkap dari ' + e(x.xa) + '</span><span style="font-size:12.5px;line-height:1.5;color:#6B6B6B">Bacaan tambahan. Bukan ucapan Ibnu Rajab.</span></span>' + I.chev(S.pelOpen ? 'rotate(180deg)' : 'rotate(0deg)') + '</button>';
      if (S.pelOpen) {
        h += '<div style="border-top:1px solid #DDD9D0;padding:20px;display:flex;flex-direction:column;gap:14px"><p dir="rtl" lang="ar" style="margin:0;text-align:right;font-family:\'Noto Naskh Arabic\',\'Amiri\',serif;line-height:2.1;font-size:' + qs + 'px">' + e(x.xq) + '</p>' +
          '<div><h3 style="margin:0 0 6px;font-size:13px;font-weight:600;color:#4A4A4A">Terjemah (draf penyusun)</h3><p style="margin:0;font-family:Lora,serif;line-height:1.8;font-size:' + body + 'px">' + e(x.xt) + '</p></div>' +
          (x.xc ? '<p style="margin:0;font-size:13.5px;line-height:1.55;color:#4A4A4A">' + e(x.xc) + '</p>' : '') +
          '<div style="border-top:1px solid #DDD9D0;padding-top:12px"><h3 style="margin:0 0 4px;font-size:13px;font-weight:600;color:#4A4A4A">Sumber</h3><p style="margin:0;font-size:14.5px;line-height:1.55">' + e(x.xs) + '</p></div></div>';
      }
      h += '</section>';
    }
    h += '</article>' +
      '<section style="margin-top:34px;padding-top:22px;border-top:1px solid #E5E2DC;display:flex;flex-direction:column;gap:10px">' +
      '<button data-act="done" aria-pressed="' + isDone + '" style="min-height:50px;border-radius:10px;font-size:16px;font-weight:600;border:1px solid ' + ACC + ';background:' + (isDone ? '#E6ECE6' : ACC) + ';color:' + (isDone ? '#252525' : '#FFFFFF') + '">' + (isDone ? 'Selesai ✓ (ketuk untuk batalkan)' : 'Tandai selesai') + '</button>' +
      '<div style="display:flex;gap:10px"><button data-act="save" aria-pressed="' + isSaved + '" style="flex:1 1 0;min-height:46px;border:1px solid #CFCBC1;border-radius:10px;background:#fff;color:#252525;font-size:15px;font-weight:500">' + (isSaved ? 'Tersimpan ✓' : 'Simpan') + '</button><button data-act="share" style="flex:1 1 0;min-height:46px;border:1px solid #CFCBC1;border-radius:10px;background:#fff;color:#252525;font-size:15px;font-weight:500">Bagikan</button></div></section>';
    if (S.milestone && S.milestoneDay === dn && isDone) {
      var m = S.milestone;
      var mt = CONFIG.religius
        ? (m === 300 ? 'Alhamdulillah, 300 Hari Telah Dilalui. Satu perjalanan telah selesai. Namun, belajar, memahami, dan mengamalkan ilmu adalah perjalanan yang terus berlanjut.' : 'Alhamdulillah, ' + m + ' renungan telah kamu selesaikan. Semoga setiap pelajaran semakin dekat dengan kehidupan sehari-hari.')
        : (m === 300 ? 'Seluruh 300 hari telah diselesaikan.' : m + ' renungan telah diselesaikan.');
      h += '<section role="status" style="margin-top:24px;background:#E8EEE8;border-radius:14px;padding:18px 20px;display:flex;flex-direction:column;gap:6px"><h2 style="' + H2 + '">Pencapaian · ' + m + ' hari</h2><p style="margin:0;font-family:Lora,serif;font-size:17px;line-height:1.6">' + e(mt) + '</p>' + (CONFIG.religius ? '<p style="margin:0;font-size:12.5px;line-height:1.5;color:#6B6B6B">Teks draf, menunggu persetujuan Ustadz.</p>' : '') + '</section>';
    }
    h += '<nav aria-label="Hari sebelum dan sesudah" style="margin-top:18px;display:flex;gap:10px"><div style="flex:1 1 0">' +
      (dn > 1 ? '<button data-act="prev" style="width:100%;min-height:56px;padding:8px 12px;border:1px solid #E5E2DC;border-radius:10px;background:#fff;color:#252525;text-align:left;font-size:13.5px;line-height:1.4"><span style="color:#6B6B6B">‹ Sebelumnya</span><br><span style="font-weight:600">Hari ' + (dn - 1) + '</span></button>' : '') +
      '</div><div style="flex:1 1 0">' +
      (dn < 300 ? '<button data-act="next" style="width:100%;min-height:56px;padding:8px 12px;border:1px solid #E5E2DC;border-radius:10px;background:#fff;color:#252525;text-align:right;font-size:13.5px;line-height:1.4"><span style="color:#6B6B6B">Berikutnya ›</span><br><span style="font-weight:600">Hari ' + (dn + 1) + '</span></button>' : '') +
      '</div></nav></main>';
    return h;
  }

  function weeks() {
    var n = count(), c = curDay(), all = n >= 300, last = 0;
    for (var i = 300; i >= 1; i--) { if (S.done[i]) { last = i; break; } }
    var h = '<main style="flex:1 1 auto;padding:22px 20px 32px;display:flex;flex-direction:column;gap:18px">' +
      '<header style="display:flex;flex-direction:column;gap:2px"><h1 style="margin:0;font-family:Lora,serif;font-weight:600;font-size:28px;line-height:1.25">Perjalanan 300 Hari</h1><div style="font-size:14px;color:#6B6B6B">43 Pekan</div></header>' +
      '<section style="background:#fff;border:1px solid #E5E2DC;border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:10px"><div style="font-size:14px;line-height:1.5">' + (all ? 'Seluruh 300 hari telah diselesaikan.' : last ? 'Terakhir diselesaikan: Hari ' + last + '. Berikutnya: Hari ' + c + '.' : 'Belum ada hari yang diselesaikan. Mulai dari Hari 1.') + '</div>' +
      '<div style="font-size:13px;color:#6B6B6B">' + n + ' dari 300 hari selesai</div>' +
      '<div role="progressbar" aria-label="Hari selesai dari 300" aria-valuemin="0" aria-valuemax="300" aria-valuenow="' + n + '" style="height:8px;border-radius:4px;background:#E5E2DC;overflow:hidden"><div style="height:8px;background:' + ACC + ';width:' + (n / 300 * 100) + '%"></div></div></section>' +
      (all ? '' : '<button data-act="today" style="min-height:48px;border:1px solid ' + ACC + ';border-radius:12px;background:#fff;color:' + ACC + ';font-size:15px;font-weight:600">Kembali ke Hari Ini (Hari ' + c + ')</button>') +
      '<section style="display:flex;flex-direction:column;gap:10px"><h2 style="margin:0;font-size:15px;font-weight:600">Daftar pekan</h2>';
    var weekNote = CONFIG.religius ? 'Pekan ini telah diselesaikan. Semoga pelajaran yang didapat terus menyertai langkah kita.' : 'Pekan ini telah diselesaikan.';
    W.forEach(function (w) {
      var k = 0, total = w.to - w.from + 1;
      for (var d = w.from; d <= w.to; d++) { if (S.done[d]) k++; }
      var isDone = k === total, isCur = !isDone && c >= w.from && c <= w.to, open = S.openWeek === w.n;
      var status = isDone ? 'Selesai' : (isCur ? 'Sedang dibaca · ' + k + '/' + total : (k > 0 ? k + '/' + total + ' selesai' : 'Belum dibaca'));
      h += '<div id="pekan-' + w.n + '" style="background:#fff;border:1px solid #E5E2DC;border-radius:14px;overflow:hidden"><button data-act="week" data-n="' + w.n + '" aria-expanded="' + open + '" style="width:100%;min-height:64px;padding:14px 16px;border:0;background:transparent;color:#252525;text-align:left;display:flex;align-items:center;gap:12px"><span style="flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px"><span style="font-size:13px;color:#6B6B6B">Pekan ' + w.n + ' · Hari ' + w.from + '–' + w.to + '</span><span style="font-family:Lora,serif;font-size:17px;font-weight:500;line-height:1.35">' + e(w.themes.join(' · ')) + '</span><span style="display:flex;align-items:center;gap:6px;font-size:13px;color:#4A4A4A">' + (isDone ? I.done(16) : (isCur ? I.cur(16) : I.todo(16))) + '<span>' + status + '</span></span></span>' + I.chev(open ? 'rotate(180deg)' : 'rotate(0deg)') + '</button>';
      if (open) {
        h += '<div style="border-top:1px solid #E5E2DC;display:flex;flex-direction:column">' + (isDone ? '<p style="margin:0;padding:12px 16px;font-size:13.5px;line-height:1.5;color:#4A4A4A;background:#F3F1EB">' + weekNote + '</p>' : '');
        for (var d2 = w.from; d2 <= w.to; d2++) {
          var y = D[d2 - 1], dd = !!S.done[d2], dc = d2 === c && !dd;
          h += '<button data-act="day" data-d="' + d2 + '" style="width:100%;min-height:60px;padding:12px 16px;border:0;border-top:1px solid #F0EEE8;background:#FDFCFA;color:#252525;text-align:left;display:flex;align-items:center;gap:12px"><span style="flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px"><span style="font-size:13px;color:#6B6B6B">Hari ' + d2 + ' · ' + e(y.r) + '</span><span style="font-family:Lora,serif;font-size:15.5px;line-height:1.4">' + e(cap(y.p)) + '</span>' + (w.themes.length > 1 ? '<span style="font-size:12.5px;color:#6B6B6B">Tema: ' + e(y.t) + '</span>' : '') + '</span><span style="flex:none;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:64px;font-size:12px;color:#4A4A4A;text-align:center">' + (dd ? I.done(18) : (dc ? I.cur(18) : I.todo(18))) + '<span>' + (dd ? 'Selesai' : (dc ? 'Sedang dibaca' : 'Belum dibaca')) + '</span></span></button>';
        }
        h += '</div>';
      }
      h += '</div>';
    });
    return h + '</section></main>';
  }

  function nav(screen) {
    function b(act, label, ico, on) {
      return '<button data-act="' + act + '" ' + (on ? 'aria-current="page"' : '') + ' style="flex:1 1 0;min-height:60px;border:0;background:transparent;color:' + (on ? ACC : '#5A5A5A') + ';display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:12.5px;font-weight:' + (on ? 600 : 400) + ';box-shadow:inset 0 ' + (on ? '3px' : '0') + ' 0 ' + ACC + '">' + ico + '<span>' + label + '</span></button>';
    }
    return '<nav aria-label="Navigasi utama" style="position:sticky;bottom:0;background:#fff;border-top:1px solid #E5E2DC;display:flex">' + b('navhome', 'Beranda', I.home, screen === 'home') + b('navread', 'Baca', I.book, screen === 'read') + b('navweeks', 'Pekan', I.list, screen === 'weeks') + '</nav>';
  }

  // ===== Render =====
  var lastScreen = null;
  function render() {
    var r = route(), h;
    if (r.screen === 'read') h = read(r.day); else if (r.screen === 'weeks') h = weeks(); else h = home();
    var banner = CONFIG.bannerDraf ? '<div style="background:#EFEDE6;border-bottom:1px solid #E5E2DC;padding:8px 16px;font-size:12.5px;line-height:1.5;color:#4A4A4A">Prototipe simulasi. Isi = draf murajaah v5, belum final, belum untuk disebar.</div>' : '';
    document.getElementById('app').innerHTML = banner + h + nav(r.screen);
    if (r.screen === 'weeks' && S.restore) { window.scrollTo(0, S.ws || 0); S.restore = false; }
    else if (lastScreen !== null && (lastScreen !== r.screen || r.screen === 'read')) { /* scroll diatur di navigasi */ }
    lastScreen = r.screen;
  }
  function top() { try { window.scrollTo(0, 0); } catch (er) {} }

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-act]');
    if (!t || t.disabled) return;
    var a = t.getAttribute('data-act'), r = route(), c = curDay();
    if (a === 'navhome') { go('#/'); top(); }
    else if (a === 'navread') { S.from = 'home'; go('#/baca/' + (r.screen === 'read' ? r.day : c)); top(); }
    else if (a === 'navweeks' || a === 'weeks') { if (S.openWeek === null) S.openWeek = D[c - 1].w; go('#/pekan'); top(); }
    else if (a === 'readcur') { S.from = 'home'; go('#/baca/' + c); top(); }
    else if (a === 'reread') { S.from = 'home'; go('#/baca/1'); top(); }
    else if (a === 'back') { if (S.from === 'weeks') { S.restore = true; go('#/pekan'); } else { go('#/'); top(); } }
    else if (a === 'smaller') { S.size = Math.max(0, S.size - 1); save(); render(); }
    else if (a === 'larger') { S.size = Math.min(3, S.size + 1); save(); render(); }
    else if (a === 'pel') { S.pelOpen = !S.pelOpen; render(); }
    else if (a === 'prev') { go('#/baca/' + (r.day - 1)); top(); }
    else if (a === 'next') { go('#/baca/' + (r.day + 1)); top(); }
    else if (a === 'done') {
      var d = r.day;
      if (S.done[d]) { delete S.done[d]; S.milestone = 0; S.milestoneDay = 0; save(); render(); flash('Hari ' + d + ' ditandai belum selesai'); }
      else {
        S.done[d] = true; var cnt = count(), hit = MIL.indexOf(cnt) >= 0;
        S.milestone = hit ? cnt : 0; S.milestoneDay = hit ? d : 0; save(); render();
        flash(CONFIG.religius ? 'Alhamdulillah, satu renungan telah diselesaikan. Semoga ilmu ini bermanfaat dan menjadi pengingat dalam langkah kita.' : 'Hari ' + d + ' ditandai selesai' + (storeOk ? '' : ' (tidak tersimpan)'), CONFIG.religius ? 5200 : 2400);
      }
    }
    else if (a === 'save') {
      var d3 = r.day;
      if (S.saved[d3]) { delete S.saved[d3]; save(); render(); flash('Dihapus dari simpanan'); } else { S.saved[d3] = true; save(); render(); flash(storeOk ? 'Disimpan' : 'Disimpan (tidak tersimpan permanen)'); }
    }
    else if (a === 'share') {
      var x = D[r.day - 1], txt = 'Hari ' + x.d + ' · ' + x.r + '\n' + x.ps + '\n(Draf penyusun, bukan ucapan Ibnu Rajab.)';
      if (navigator.share) { navigator.share({ title: '300 Hari Bersama Ibnu Rajab', text: txt, url: location.href }).catch(function () {}); }
      else if (navigator.clipboard) { navigator.clipboard.writeText(txt + '\n' + location.href).then(function () { flash('Teks disalin'); }, function () { flash('Tidak bisa menyalin teks'); }); }
      else { flash('Bagikan tidak didukung di browser ini'); }
    }
    else if (a === 'week') { var nn = +t.getAttribute('data-n'); S.openWeek = S.openWeek === nn ? null : nn; render(); }
    else if (a === 'day') { S.ws = window.scrollY || 0; S.from = 'weeks'; go('#/baca/' + t.getAttribute('data-d')); top(); }
    else if (a === 'today') {
      S.openWeek = D[c - 1].w; render();
      setTimeout(function () { var el = document.getElementById('pekan-' + S.openWeek); if (el) el.scrollIntoView({ block: 'start' }); else top(); }, 50);
    }
  });
  window.addEventListener('hashchange', function () { render(); });

  load();
  render();
})();
