// Dua server: PUBLIK (dimainkan pemain) dan TESTING (untuk developer mencoba update).
// Server testing memakai project Supabase terpisah, jadi progresnya tidak tercampur dengan publik.
// Mode testing aktif otomatis jika alamat web mengandung "-git-testing" atau "test", atau ?env=test.
(function(){
  const PUBLIC = {
    SUPABASE_URL: "https://pmxdzdnovsuywmwqotvi.supabase.co",
    SUPABASE_ANON_KEY: "sb_publishable_m8T_zmPAuOE8uvqlXIKhag_pLcYMdoZ",
  };
  const TEST = {
    SUPABASE_URL: "https://pxwahwrpdakbpwvdhigm.supabase.co",   // project "Kampung Cuan Test"
    SUPABASE_ANON_KEY: "sb_publishable_y4dldI4KN07x_tgweRNlbA_hN7xNYVD",
  };
  const host = location.hostname, q = new URLSearchParams(location.search);
  const isTest = q.get("env")==="test" || /-git-testing|test/i.test(host);
  window.JN_CONFIG = Object.assign({
    ENV: isTest ? "test" : "public",
    // Link halaman Saweria-mu, contoh "https://saweria.co/kampungcuan"
    SAWERIA_URL: "https://saweria.co/kampungcuan",
    // Akun media sosial untuk quest "Follow Kampung Cuan" (💎100 + Rp500.000). Quest muncul otomatis jika minimal 1 url diisi.
    SOCIALS: [
      { id: "ig",     n: "Instagram", e: "📸", url: "https://www.instagram.com/wargakampungcuan" },
      { id: "tiktok", n: "TikTok",    e: "🎵", url: "https://www.tiktok.com/@wargakampungcuan" },
      { id: "yt",     n: "YouTube",   e: "▶️", url: "" }
    ],
    SEASON: { name: "Musim Cuan #1", targetPlayersLv10: 200, targetMoney: 5000000000, capacity: 500 }
  }, isTest ? TEST : PUBLIC);
})();
