# Kampung Cuan (web PWA)

Game simulasi juragan multiplayer di browser. Pemain bisa memasangnya ke layar utama HP seperti aplikasi.

## Isi folder
- `index.html`, `game.js`: game (peta isometrik, toko, pelanggan, leaderboard, season)
- `config.js`: kunci Supabase dan pengaturan season
- `schema.sql`: database dan aturan anti-curang
- `manifest.json`, `sw.js`, `icon-*.png`: supaya bisa dipasang sebagai aplikasi (PWA)

## Langkah online (sekali saja)
1. Buat project gratis di supabase.com.
2. SQL Editor -> New query -> tempel isi `schema.sql` -> Run.
3. Authentication -> Sign In / Providers -> Email: biarkan aktif, lalu **matikan "Confirm email"**. Login pemain memakai username + password (email dibuat otomatis di belakang layar, pemain tidak perlu email asli).
4. Project Settings -> API -> salin **Project URL** dan **anon public key** ke `config.js`.
5. Upload semua file ke repo GitHub -> Settings -> Pages -> Deploy from branch `main` / root.
6. Bagikan link GitHub Pages-nya. Di HP: menu browser -> "Tambahkan ke layar utama".

Tanpa langkah 2-4 game jalan dalam **mode lokal** (main sendiri). Kota hanya berisi toko pemain asli; NPC hanya pembeli yang datang ke tokomu.

## Mengatur season
Ubah `SEASON` di `config.js` (nama, target pemain Lv 10, target uang). Batas 500 pemain per server ada di fungsi `create_shop` di `schema.sql`.

## Bahan konten harian (query di Supabase)
- Pilihan pembeli spesial hari ini: `select * from choice_stats where day = current_date;`
- Progres season: `select * from season_stats;`
- Top 10 terkaya: `select name, lvl, money from players order by money desc limit 10;`

## Versi
- **Publik (branch `main`)**: angka bulat. Sekarang **v3**.
- **Testing (branch `testing`)**: v3.1, v3.2, … tiap ada perubahan baru.
- **Rilis ke publik**: naik ke angka bulat berikutnya (v4), lalu testing lanjut v4.1, …
- `schema.sql` = database lengkap terbaru. `patch-v3.sql` = perubahan database yang dijalankan sekali saat rilis v3 (dihapus/digabung setelah rilis).
- Saat versi naik, ubah `APP_VER` di `game.js`, `C` di `sw.js`, dan `v` di `version.json` (memicu notifikasi "update tersedia" + tombol Mulai ulang di game).
