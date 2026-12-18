# 300 Hari Bersama Ibnu Rajab: web app (prototipe internal)

Web app statis (HTML + JavaScript, tanpa server), di-host di GitHub Pages.
**Status: internal. Jangan dibagikan ke luar.** Isi masih draf murajaah v5, terjemah Kemenag menunggu izin.

## Alamat
- Tampilan baru (Living Editorial, 18 Des 2026): `/`
- Tampilan lama untuk pembanding: `/v1.html` (memakai data yang sama dan progres yang sama)

## File
| File | Isi |
|---|---|
| `index.html` | Design tokens (warna, tipografi, spasi, radius, gerak), komponen, tema terang/malam |
| `app.js` | Layar Beranda, Baca, Pekan, Simpanan; progres, catatan pribadi, mode malam |
| `data.js` | 300 hari: ayat, terjemah Kemenag, kutipan, sumber, `pv` pembuka Beranda, `ps` renungan utuh (v2, disetujui Ustadz), `rf` "Bawa Hari Ini", pelengkap |
| `v1.html`, `app-v1.js` | Tampilan sebelum 18 Des 2026 |

## Alur konten
Beranda: pembuka (memancing) → Baca: ayat & kutipan Ibnu Rajab (dalil) → Renungan utuh → Bawa Hari Ini → Catatan Pribadi.

## Penyimpanan (semua di perangkat pengguna, tidak dikirim ke mana pun)
- `ibnurajab300_v1`: hari selesai, simpanan, ukuran teks (dipakai bersama `/v1.html`)
- `ibnurajab300_v1_notes`: catatan pribadi
- `ibnurajab300_v1_prefs`: tema, kunjungan terakhir, hari terakhir dibuka

## Pengaturan (`app.js`, bagian CONFIG)
- `religius`: teks toast/pencapaian bernuansa religius (draf UX, menunggu persetujuan Ustadz)
- `bannerDraf`: banner "prototipe internal"
- `aksenPekan`: warna aksen per tema pekanan (hanya label dan titik penanda)

## Memperbarui
Upload file yang berubah lewat *Add file > Upload files*. Setelah mengubah `data.js` atau `app.js`, naikkan penanda versi `?v=...` di `index.html` agar browser tidak memakai cache lama.

## Panduan uji (5–8 orang, ±15 menit)
Tugas: (1) temukan renungan hari ini; (2) baca sampai "Bawa Hari Ini"; (3) temukan sumber kutipan; (4) simpan bacaan; (5) tulis catatan singkat; (6) tandai selesai; (7) buka daftar pekan lalu kembali ke bacaan; (8) coba mode malam.
Tanyakan: nyaman dibaca? ada bagian yang terasa seperti dashboard? bisa membedakan ayat, kutipan, dan renungan? ingin lanjut membaca?
Catat: di mana pengguna ragu, salah ketuk, atau berhenti membaca.


## Sistem warna (Rich Warm Editorial, 18 Des 2026)

- **Lapisan 1, identitas:** Deep Forest #405343 (tombol utama, navigasi), Ivory #FAF9F6, Charcoal #252923, Gold #C5A56A (garis kutipan).
- **Lapisan 2, editorial:** Sage #E7EDE5 (renungan hari ini), Sand #F0E8D9 (ayat), Parchment #FFFCF5 (kutipan), Soft Olive #DDE1C8 (Bawa Hari Ini). Tambahan untuk aksen pekanan: Dusty Blue, Plum, Terracotta, Rose. Versi malam ada di `[data-theme="dark"]`.
- **Lapisan 3, semantik:** selesai = hijau + ikon centang; sedang dibaca = ikon titik; belum dibaca = abu; info = Dusty Blue; perhatian (banner draf) = Amber. Status selalu disertai teks dan ikon.
- **Aksen pekanan** (`ACCENT` di app.js) hanya untuk chip pekan, titik, garis atas kartu, garis label Renungan, dan latar pekan yang dibuka. Tombol, navigasi, dan status tidak berubah.
- Teks sekunder dipertegas (#585E56 dan #5C625A) agar tetap minimal 4,5:1 di atas Sand, Sage, dan Olive.
- Ornamen hanya dua gaya: motif geometris (kartu Beranda) dan lengkung arch (status kosong, pencapaian). Tidak ada ornamen di belakang teks Arab.
- Fitur tambahan: konfirmasi sebelum membatalkan status selesai; Unduh/Pulihkan cadangan (JSON) di layar Simpanan.
