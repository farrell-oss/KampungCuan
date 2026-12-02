// Versi game: publik = angka bulat (v2, v3, ...), testing = v2.1, v2.2, ... ; saat rilis ke publik naik ke angka bulat berikutnya.
const APP_VER = "3", APP_BUILD = 5;   // build naik tiap rilis ulang dengan nomor versi yang sama
{
// ================= DATA =================
// d = jenis etalase: rak, kulkas, kaca, panci, grill, keranjang, gantung, tabung
// Harga disusun bertingkat: menu level tinggi = harga & untung per porsi makin besar.
const BIZ = [
  { id:"kelontong", n:"Warung Kelontong", e:"🏪", color:"#3a7bd5", prods:[
    {id:"mi", n:"Mi instan", e:"🍜", buy:2800, base:5000, w:1, lv:1, d:"rak"},
    {id:"telur", n:"Telur (1/4 kg)", e:"🥚", buy:6500, base:11000, w:0, lv:1, d:"keranjang"},
    {id:"kopi", n:"Kopi sachet", e:"☕", buy:1200, base:3500, w:1, lv:1, d:"gantung"},
    {id:"minum", n:"Minuman dingin", e:"🥤", buy:3000, base:7000, w:-1, lv:4, d:"kulkas"},
    {id:"beras", n:"Beras 1 kg", e:"🍚", buy:11000, base:17000, w:0, lv:8, d:"keranjang"},
    {id:"minyak", n:"Minyak goreng 1 L", e:"🫗", buy:15000, base:23000, w:0, lv:12, d:"rak"},
    {id:"gas", n:"Gas 3 kg", e:"🛢️", buy:17000, base:27000, w:0, lv:16, d:"tabung"},
    {id:"susu", n:"Susu UHT 1 L", e:"🥛", buy:15000, base:28000, w:-1, lv:20, d:"kulkas"},
    {id:"es", n:"Es krim premium", e:"🍦", buy:14000, base:30000, w:-1, lv:26, d:"kulkas"},
    {id:"sembako", n:"Paket sembako", e:"🧺", buy:80000, base:105000, w:0, lv:32, d:"rak"},
    {id:"toraja", n:"Kopi Toraja premium", e:"🫘", buy:25000, base:55000, w:0, lv:10, d:"kaca", dia:150},
    {id:"hampers", n:"Hampers lebaran", e:"🎁", buy:90000, base:150000, w:0, lv:20, d:"kaca", dia:400},
    {id:"madu", n:"Madu hutan asli", e:"🍯", buy:60000, base:160000, w:0, lv:30, d:"kaca", dia:800}]},
  { id:"makan", n:"Warung Makan", e:"🍛", color:"#c8643b", prods:[
    {id:"nasi", n:"Nasi + lauk", e:"🍛", buy:8000, base:14000, w:1, lv:1, d:"kaca"},
    {id:"soto", n:"Soto ayam", e:"🍲", buy:7000, base:12500, w:1, lv:1, d:"panci"},
    {id:"esteh", n:"Es teh", e:"🧋", buy:1000, base:4000, w:-1, lv:1, d:"kulkas"},
    {id:"geprek", n:"Ayam geprek", e:"🍗", buy:10000, base:19000, w:1, lv:4, d:"kaca"},
    {id:"karedok", n:"Karedok", e:"🥗", buy:7000, base:17000, w:0, lv:8, d:"keranjang"},
    {id:"sate", n:"Sate ayam", e:"🍢", buy:13000, base:26000, w:1, lv:12, d:"grill"},
    {id:"bakso", n:"Bakso urat", e:"🥣", buy:12000, base:27000, w:1, lv:16, d:"panci"},
    {id:"nasbak", n:"Nasi bakar", e:"🍱", buy:14000, base:32000, w:1, lv:20, d:"grill"},
    {id:"liwet", n:"Nasi liwet komplit", e:"🍚", buy:20000, base:42000, w:1, lv:26, d:"kaca"},
    {id:"ikan", n:"Ikan bakar", e:"🐟", buy:28000, base:58000, w:1, lv:32, d:"grill"},
    {id:"tumpeng", n:"Tumpeng mini", e:"🍙", buy:25000, base:60000, w:0, lv:10, d:"kaca", dia:150},
    {id:"iga", n:"Iga bakar madu", e:"🍖", buy:45000, base:110000, w:1, lv:20, d:"grill", dia:400},
    {id:"kebuli", n:"Nasi kebuli kambing", e:"🥘", buy:50000, base:155000, w:1, lv:30, d:"panci", dia:800}]},
  { id:"kakilima", n:"Jajanan Kaki Lima", e:"🍢", color:"#e0a21b", prods:[
    {id:"cilok", n:"Cilok", e:"🍢", buy:2500, base:6000, w:1, lv:1, d:"panci"},
    {id:"batagor", n:"Batagor", e:"🥟", buy:4500, base:10000, w:1, lv:1, d:"kaca"},
    {id:"cendol", n:"Es cendol", e:"🥤", buy:2000, base:6000, w:-1, lv:1, d:"kulkas"},
    {id:"seblak", n:"Seblak", e:"🌶️", buy:6000, base:14000, w:1, lv:4, d:"panci"},
    {id:"cireng", n:"Cireng isi", e:"🫓", buy:4000, base:14000, w:1, lv:8, d:"kaca"},
    {id:"cimol", n:"Cimol keju", e:"🧀", buy:5000, base:17000, w:1, lv:12, d:"panci"},
    {id:"corndog", n:"Corndog mozarela", e:"🌭", buy:7500, base:22000, w:1, lv:16, d:"grill"},
    {id:"kepal", n:"Es kepal milo", e:"🍫", buy:9000, base:26000, w:-1, lv:20, d:"kulkas"},
    {id:"martabak", n:"Martabak manis", e:"🥞", buy:16000, base:38000, w:0, lv:26, d:"grill"},
    {id:"marteltel", n:"Martabak telur", e:"🍳", buy:20000, base:48000, w:1, lv:32, d:"grill"},
    {id:"seblakj", n:"Seblak jumbo level 5", e:"🔥", buy:15000, base:45000, w:1, lv:10, d:"panci", dia:150},
    {id:"thaitea", n:"Es kopi susu literan", e:"🧋", buy:18000, base:80000, w:-1, lv:20, d:"kulkas", dia:400},
    {id:"redvelvet", n:"Martabak red velvet keju", e:"🍰", buy:45000, base:150000, w:0, lv:30, d:"grill", dia:800}]},
];
// ================= MENU Lv 1–50 (dibeli pakai uang saat level cukup) =================
// [id, nama, emoji, tampilan etalase, cuaca(1=laris saat hujan, -1=laris saat panas, 0), minuman?]
const MENU_DEF = {
 kelontong:[["mi","Mi instan","🍜","rak",1],["air","Air mineral 600 ml","💧","kulkas",-1,1],["telur","Telur 1/4 kg","🥚","keranjang",0],["kopi","Kopi sachet","☕","gantung",1,1],["roti","Roti tawar","🍞","rak",0],
  ["tehkotak","Teh kotak","🧃","kulkas",-1,1],["gula","Gula pasir 1 kg","🧂","keranjang",0],["kecap","Kecap manis botol","🫙","rak",0],["minum","Soda dingin","🥤","kulkas",-1,1],["beras","Beras 1 kg","🍚","keranjang",0],
  ["sabun","Sabun mandi","🧼","rak",0],["biskuit","Biskuit kaleng","🍪","rak",0],["minyak","Minyak goreng 1 L","🫗","rak",0],["skm","Susu kental manis","🥫","rak",0],["sarden","Sarden kaleng","🐟","rak",0],
  ["gas","Gas 3 kg","🛢️","tabung",0],["deterjen","Deterjen 1 kg","🧺","rak",0],["susu","Susu UHT 1 L","🥛","kulkas",-1,1],["kornet","Kornet sapi","🥩","rak",0],["odol","Pasta gigi keluarga","🪥","gantung",0],
  ["sampo","Sampo botol","🧴","rak",0],["terigu","Tepung terigu 1 kg","🌾","keranjang",0],["mentega","Mentega 500 g","🧈","kulkas",0],["keju","Keju cheddar","🧀","kulkas",0],["sosis","Sosis siap makan","🌭","kulkas",0],
  ["nugget","Nugget ayam beku","🍗","kulkas",0],["es","Es krim kotak","🍦","kulkas",-1],["yogurt","Yogurt botol","🥛","kulkas",-1,1],["cokelat","Cokelat batang","🍫","gantung",0],["mete","Kacang mete 250 g","🥜","kaca",0],
  ["kopibubuk","Kopi bubuk premium","☕","kaca",1],["tehcelup","Teh celup premium","🍵","rak",1,1],["susububuk","Susu bubuk 800 g","🥛","rak",0],["popok","Popok bayi isi 30","👶","rak",0],["beras5","Beras premium 5 kg","🍚","keranjang",0],
  ["minyak2","Minyak goreng 2 L","🫗","rak",0],["galon","Air galon isi ulang","🫙","tabung",-1,1],["madubtl","Madu botol 500 ml","🍯","kaca",0],["sereal","Sereal keluarga","🥣","rak",0],["kurma","Kurma 1 kg","🌴","kaca",0],
  ["daging","Daging sapi beku 1 kg","🥩","kulkas",0],["ayam","Ayam potong utuh","🐔","kulkas",0],["udang","Udang beku 1 kg","🦐","kulkas",0],["apel","Apel impor 1 kg","🍎","keranjang",-1],["parcel","Parsel buah","🧺","kaca",0],
  ["gas12","Gas 12 kg","🛢️","tabung",0],["sembako","Paket sembako","📦","rak",0],["anggur","Anggur shine muscat","🍇","kaca",-1],["salmon","Salmon fillet 500 g","🐠","kulkas",0],["sembako2","Paket sembako jumbo","📦","rak",0],["hampersp","Hampers premium","🎁","kaca",0]],
 makan:[["nasi","Nasi telur balado","🍛","kaca",1],["esteh","Es teh manis","🧋","kulkas",-1,1],["uduk","Nasi uduk","🍙","kaca",0],["gorengan","Gorengan","🥟","kaca",1],["soto","Soto ayam","🍲","panci",1],
  ["tehpanas","Teh panas","🍵","panci",1,1],["migoreng","Mi goreng","🍝","kaca",1],["esjeruk","Es jeruk","🍊","kulkas",-1,1],["nasgor","Nasi goreng","🍳","grill",1],["pecel","Pecel sayur","🥗","keranjang",0],
  ["gado","Gado-gado","🥗","keranjang",0],["aygoreng","Ayam goreng","🍗","kaca",1],["kopitubruk","Kopi tubruk","☕","panci",1,1],["karedok","Karedok","🥬","keranjang",0],["geprek","Ayam geprek","🍗","kaca",1],
  ["lele","Pecel lele","🐟","kaca",1],["rawon","Rawon","🍲","panci",1],["escampur","Es campur","🍧","kulkas",-1,1],["bakso","Bakso urat","🥣","panci",1],["mieayam","Mie ayam","🍜","panci",1],
  ["sate","Sate ayam","🍢","grill",1],["padang","Nasi padang","🍛","kaca",0],["rendang","Rendang","🥘","kaca",0],["aybakar","Ayam bakar","🍗","grill",1],["gulai","Gulai kambing","🍛","panci",1],
  ["pindang","Pindang ikan","🐟","panci",1],["nasbak","Nasi bakar","🍱","grill",1],["jusalpukat","Jus alpukat","🥑","kulkas",-1,1],["sopbuntut","Sop buntut","🍲","panci",1],["liwet","Nasi liwet komplit","🍚","kaca",0],
  ["satekambing","Sate kambing","🍢","grill",1],["tongseng","Tongseng","🥘","panci",1],["bebek","Bebek goreng","🦆","kaca",1],["ikan","Ikan bakar","🐟","grill",1],["konro","Sop konro","🍲","panci",1],
  ["gurame","Gurame asam manis","🐟","kaca",0],["cumi","Cumi bakar","🦑","grill",1],["kepiting","Kepiting saus padang","🦀","panci",1],["udangbkr","Udang bakar madu","🦐","grill",1],["ayampop","Ayam pop","🍗","kaca",0],
  ["nasbebek","Nasi bebek madura","🦆","kaca",1],["iga2","Iga penyet","🍖","grill",1],["tengkleng","Tengkleng","🍖","panci",1],["buntutbkr","Buntut bakar","🍖","grill",1],["seafood","Paket seafood","🦞","kaca",0],
  ["kambingguling","Kambing guling porsi","🐐","grill",1],["nasibox","Nasi box katering 10","🍱","kaca",0],["tumpengbsr","Tumpeng besar","🍙","kaca",0],["prasmanan","Paket prasmanan","🍽️","kaca",0],["katering","Katering hajatan 20","🍱","kaca",0],["lobster","Lobster saus mentega","🦞","kaca",0]],
 kakilima:[["cilok","Cilok","🍢","panci",1],["cendol","Es cendol","🥤","kulkas",-1,1],["cimol","Cimol","🧆","panci",1],["eskelapa","Es kelapa muda","🥥","kulkas",-1,1],["batagor","Batagor","🥟","kaca",1],
  ["cireng","Cireng isi","🫓","kaca",1],["tehpoci","Teh poci","🍵","kulkas",-1,1],["seblak","Seblak","🌶️","panci",1],["pisgor","Pisang goreng","🍌","kaca",1],["esdoger","Es doger","🍧","kulkas",-1,1],
  ["tahubulat","Tahu bulat","🟡","grill",1],["telgul","Telur gulung","🥚","grill",1],["kuecubit","Kue cubit","🧁","grill",0],["esteler","Es teler","🍨","kulkas",-1,1],["siomay","Siomay","🥟","panci",1],
  ["pempek","Pempek","🐟","kaca",1],["corndog","Corndog mozarela","🌭","grill",1],["rotibakar","Roti bakar","🍞","grill",0],["kepal","Es kepal milo","🍫","kulkas",-1,1],["kebab","Kebab","🌯","grill",1],
  ["takoyaki","Takoyaki","🐙","grill",1],["dimsum","Dimsum","🥟","panci",1],["burger","Burger","🍔","grill",0],["sosbakar","Sosis bakar jumbo","🌭","grill",1],["martabak","Martabak manis","🥞","grill",0],
  ["marteltel","Martabak telur","🍳","grill",1],["thai","Thai tea","🧋","kulkas",-1,1],["boba","Boba brown sugar","🧋","kulkas",-1,1],["croffle","Croffle","🧇","grill",0],["churros","Churros","🥖","kaca",0],
  ["pizza","Pizza mini","🍕","grill",0],["taichan","Sate taichan","🍢","grill",1],["dumpling","Dumpling chili oil","🥟","panci",1],["tteok","Tteokbokki","🌶️","panci",1],["corndogkr","Corndog Korea","🌭","grill",1],
  ["mochi","Mochi es krim","🍡","kulkas",-1],["kopsus","Es kopi susu gula aren","🧋","kulkas",-1,1],["sushi","Sushi roll","🍣","kaca",0],["ramen","Ramen kaki lima","🍜","panci",1],["steak","Steak kaki lima","🥩","grill",1],
  ["mozza","Mozzarella stick","🧀","grill",0],["salad","Salad buah jumbo","🍓","kulkas",-1],["martkeju","Martabak keju susu","🥞","grill",0],["bingsu","Bingsu mangga","🍧","kulkas",-1],["piscok","Pisang cokelat lumer","🍌","grill",0],
  ["tahuwalik","Tahu walik","🟫","grill",1],["dessertbox","Dessert box","🍰","kulkas",-1],["martspesial","Martabak spesial komplit","🥞","grill",1],["cakeultah","Kue ulang tahun","🎂","kaca",0],["bakarseafood","Seafood bakar kaki lima","🦐","grill",1],["martjumbo","Martabak jumbo 8 rasa","🥞","grill",0]]};
// menu diamond: hanya mempercepat (untung ±15% di atas menu uang selevel), tersedia di levelnya
const MENU_DIA = {
 kelontong:[["toraja","Kopi Toraja premium","🫘","kaca",0,0,10,150],["hampers","Hampers lebaran","🎁","kaca",0,0,20,400],["madu","Madu hutan asli","🍯","kaca",0,0,30,800],["wagyu","Daging wagyu slice","🥩","kulkas",0,0,40,1200],["walet","Sarang walet","🪺","kaca",0,0,50,1600]],
 makan:[["tumpeng","Tumpeng mini","🍙","kaca",0,0,10,150],["iga","Iga bakar madu","🍖","grill",1,0,20,400],["kebuli","Nasi kebuli kambing","🥘","panci",1,0,30,800],["rendangw","Rendang wagyu","🥘","kaca",0,0,40,1200],["betutu","Bebek betutu utuh","🦆","kaca",1,0,50,1600]],
 kakilima:[["seblakj","Seblak jumbo level 5","🔥","panci",1,0,10,150],["thaitea","Es kopi susu literan","🧋","kulkas",-1,1,20,400],["redvelvet","Martabak red velvet keju","🍰","grill",0,0,30,800],["martwagyu","Martabak wagyu","🥩","grill",1,0,40,1200],["eskrimemas","Es krim emas 24K","🍨","kulkas",-1,0,50,1600]]};
// 20 menu uang per usaha (2 di Lv1, sisanya tersebar sampai Lv50) + 5 menu diamond
const MENU_PICK = {
 kelontong:"mi:1 air:1 telur:3 kopi:5 roti:7 tehkotak:9 gula:12 minum:14 beras:16 minyak:18 gas:21 susu:24 deterjen:27 kornet:30 kopibubuk:33 popok:36 beras5:40 daging:43 gas12:46 hampersp:50",
 makan:"nasi:1 esteh:1 uduk:3 tehpanas:5 gorengan:7 esjeruk:9 nasgor:12 soto:14 geprek:16 escampur:18 bakso:21 mieayam:24 sate:27 jusalpukat:30 padang:33 gulai:36 satekambing:40 ikan:43 kepiting:46 lobster:50",
 kakilima:"cilok:1 cendol:1 cimol:3 eskelapa:5 batagor:7 tehpoci:9 seblak:12 esdoger:14 siomay:16 kepal:18 kebab:21 thai:24 martabak:27 boba:30 dimsum:33 kopsus:36 tteok:40 ramen:43 steak:46 martjumbo:50"};
const MAX_LV = 50;   // batas level sementara
const hashN = s => { let h=0; for(const c of s) h=(h*31+c.charCodeAt(0))|0; return Math.abs(h); };
const niceRound = v => { const m = v<20000?500 : v<200000?1000 : v<2000000?10000 : 50000; return Math.round(v/m)*m; };
function menuPrice(L, id, drink, bonus){ const k=0.9+(hashN(id)%23)/100, base=niceRound(5000*Math.pow(1.075,L-1)*k*(drink?0.75:1)*(bonus||1));
  const margin=0.38+0.12*Math.min(L,50)/50+(bonus>1?0.04:0), buy=niceRound(base*(1-margin)); return {base, buy}; }
// biaya buka menu: 2x harga lama (sink uang, makin tinggi makin mahal)
const menuUnlockPrice = p => p.lv<=1 ? 0 : niceRound((p.base-p.buy)*(140+p.lv*10));
for(const b of BIZ){
  const def = Object.fromEntries(MENU_DEF[b.id].map(r=>[r[0],r]));
  const list = MENU_PICK[b.id].split(" ").map(x=>{ const [id,l]=x.split(":"), [,n,e,d,w,dr]=def[id], lv=+l; const pr=menuPrice(lv,id,dr); return {id,n,e,d,w,lv,drink:!!dr,...pr}; });
  const dia = MENU_DIA[b.id].map(([id,n,e,d,w,dr,lv,cost])=>{ const pr=menuPrice(lv,id,dr,1.15); return {id,n,e,d,w,lv,drink:!!dr,dia:cost,...pr}; });
  b.prods = [...list, ...dia];
  b.prods.forEach(p=>p.unlock=menuUnlockPrice(p));
}
const UPGRADES = [
  {lv:5, t:"Bisa merekrut karyawan kasir"}, {lv:10, t:"Antrean pembeli lebih sabar"},
  {lv:15, t:"Meja kasir ke-2 terbuka"}, {lv:30, t:"Meja kasir ke-3 terbuka · pembeli datang lebih sering"}];
const WAGE = 200000, HIRE = 1000000;
const STAFF_LV = [
  {spd:2.6, perk:"Melayani pembeli biasa"},
  {spd:2.1, perk:"Melayani lebih cepat"},
  {spd:1.7, perk:"Melayani lebih cepat lagi"},
  {spd:1.4, perk:"Pembeli di antreannya +15% lebih sabar"},
  {spd:1.1, perk:"Tangkap maling 80%"}];
const STAFF_SPEED = lv => STAFF_LV[clamp((lv||1)-1,0,4)].spd;       // detik per pembeli
const STAFF_UP = lv => [600000,1200000,2400000,4800000][clamp((lv||1)-1,0,3)];                                        // biaya naik level kasir
const CAP_STEP = 10, CAP_MAX = 50;                                       // kapasitas etalase
const capUpCost = (p,lv) => Math.max(100000, niceRound(p.base*24*Math.pow(1.5,lv-1)));
const PROMOS = [
  {id:"brosur", n:"Brosur", e:"📄", pct:5, days:3, rp:150000},
  {id:"spanduk", n:"Spanduk", e:"🪧", pct:10, days:5, rp:500000},
  {id:"medsos", n:"Iklan media sosial", e:"📱", pct:25, days:7, rp:1500000},
  {id:"endorse", n:"Endorse seleb", e:"🌟", pct:50, days:3, dia:40},
  {id:"billboard", n:"Billboard digital (permanen)", e:"🖥️", pct:20, perm:true, dia:200}];
const TIERS = [
  {n:"Lapak", rp:0, lv:1, pct:0}, {n:"Warung", rp:1000000, lv:5, pct:5}, {n:"Toko", rp:5000000, lv:12, pct:10},
  {n:"Toko Besar", rp:20000000, lv:20, pct:15}, {n:"Minimarket", rp:75000000, lv:30, pct:25}];
const START_MONEY = 200000, REF_BONUS = 200000;
const STAFF_NAMES = ["Ujang","Euis","Dadang","Rina","Asep","Lilis","Bayu","Sari"];
const INTERIOR = {
  floor:[{id:"kayu",n:"Lantai kayu",rp:0},{id:"keramik",n:"Keramik putih",rp:300000},{id:"catur",n:"Keramik catur",rp:500000},{id:"parket",n:"Parket tulang ikan",rp:1200000},{id:"teraso",n:"Teraso klasik",rp:2000000},{id:"karpet",n:"Karpet merah",dia:40},{id:"marmer",n:"Marmer",dia:60},{id:"emas",n:"Lantai emas mengilap",dia:150}],
  wall:[{id:"polos",n:"Cat polos",rp:0},{id:"garis",n:"Wallpaper garis",rp:400000},{id:"bata",n:"Dinding bata",rp:600000},{id:"jati",n:"Dinding kayu jati",rp:1500000},{id:"panel",n:"Panel kayu",dia:50},{id:"marmerd",n:"Dinding marmer",dia:70},{id:"batik",n:"Wallpaper batik",dia:80}],
  item:[{id:"poster",n:"Poster promo",e:"🖼️",rp:100000},{id:"jam",n:"Jam dinding",e:"🕰️",rp:150000},{id:"tanaman",n:"Tanaman hias",e:"🪴",rp:200000},
        {id:"kipas",n:"Kipas angin (+5% sabar)",e:"🌀",rp:250000},{id:"tv",n:"TV (+10% sabar)",e:"📺",rp:1000000},{id:"ac",n:"AC (+15% sabar)",e:"❄️",dia:60},{id:"lampu",n:"Lampu gantung",e:"💡",dia:30},
        {id:"lukisan",n:"Lukisan pemandangan",e:"🏞️",rp:500000},{id:"wayang",n:"Hiasan wayang",e:"🎭",rp:800000},{id:"cermin",n:"Cermin bingkai emas",e:"🪞",dia:40},
        {id:"ledstrip",n:"Lampu LED strip",e:"🌈",dia:35},{id:"neonopen",n:"Neon \"BUKA\"",e:"🔆",dia:45}]};
const TITLES = ["Rintisan","Pedagang","Juragan Muda","Juragan","Sultan Kampung","Konglomerat","Legenda Pasar"];
const NEWS = [
  {t:"🌧️ Hujan seharian di Jawa Barat. Makanan hangat laris, minuman dingin sepi.", rain:true, m:{"1":1.4,"-1":0.55,"0":0.9}},
  {t:"☀️ Bandung panas terik. Minuman dingin diserbu pembeli!", rain:false, m:{"1":0.85,"-1":1.6,"0":1}},
  {t:"💸 Tanggal muda! Warga baru gajian, pembeli naik 30%.", rain:false, m:{"1":1.3,"-1":1.3,"0":1.3}},
  {t:"🌶️ Harga bahan naik 30% di pasar induk. Kulakan lebih mahal hari ini.", rain:false, m:{"1":1,"-1":1,"0":1}, cost:1.3},
  {t:"🎉 Ada pengajian akbar dan pasar malam di alun-alun. Kota ramai!", rain:false, m:{"1":1.4,"-1":1.3,"0":1.3}},
  {t:"📉 Tanggal tua. Pembeli hemat dan lebih sensitif harga.", rain:false, m:{"1":0.85,"-1":0.85,"0":0.85}, sens:1.35},
  {t:"🛵 Ojol ramai mangkal. Pesanan borongan lebih sering datang!", rain:false, m:{"1":1.1,"-1":1.1,"0":1.1}, bulk:true},
  {t:"🌦️ Gerimis sore hari. Pagi ramai, sore agak sepi.", rain:true, m:{"1":1.15,"-1":0.8,"0":0.95}},
];
const SPECIALS = [
  {k:"tawar", e:"🧕", t:"Ibu penawar", q:"“Kurangin dong, setengah harga aja ya…”", o:[
    {l:"Kasih diskon", f:s=>({money:s.p*0.5, sell:1, fans:2, msg:"Ibu senang, jadi langganan ❤️"})},
    {l:"Tolak halus", f:s=>({rating:-0.05, msg:"Ibu manyun, pergi"})}]},
  {k:"ojol", e:"🏍️", t:"Ojol borongan", q:"“Pesan 15 ya, titipan kantor. Cepet!”", o:[
    {l:"Siap, layani!", f:s=>s.stock>=15?{money:s.p*15, sell:15, rating:0.05, xp:40, msg:"Borongan sukses 💸"}:{rating:-0.2, msg:"Stok kurang! Ojol kecewa ⭐↓"}},
    {l:"Maaf, nggak sanggup", f:s=>({msg:"Ojol cari tempat lain"})}]},
  {k:"utang", e:"🎒", t:"Anak sekolah", q:"“Kak, ngutang dulu ya, besok dibayar…”", o:[
    {l:"Boleh deh", f:s=>Math.random()<0.6?{sell:1, fans:3, msg:"Besoknya dibayar + bawa teman ❤️"}:{sell:1, msg:"Ngilang… utang nggak dibayar 😅"}},
    {l:"Nggak bisa", f:s=>({msg:"Anaknya cemberut"})}]},
  {k:"vlogger", e:"📸", t:"Food vlogger (diam-diam)", q:"Pembeli ini merekam sambil pesan. Layani bagaimana?", o:[
    {l:"Ekstra ramah + bonus", f:s=>({money:s.p, sell:2, viral:30, xp:30, msg:"Videonya FYP! 🔥"})},
    {l:"Biasa aja", f:s=>({money:s.p, sell:1, viral:Math.random()<0.5?5:-10, msg:"Review-nya biasa saja"})}]},
  {k:"komplain", e:"😤", t:"Pembeli komplain", q:"“Kemarin rasanya aneh! Saya kecewa.”", o:[
    {l:"Minta maaf + ganti gratis", f:s=>({sell:1, rating:0.15, msg:"Pembeli luluh, rating pulih ⭐"})},
    {l:"Cuekin", f:s=>({rating:-0.25, viral:-10, msg:"Dia nulis review jelek 😬"})}]},
  {k:"setia", e:"👵", t:"Langganan setia", q:"“Seperti biasa ya, Nak.” Kamu ingat pesanannya?", o:[
    {l:"Ingat dong!", f:s=>({money:s.p*2, sell:2, fans:2, xp:15, msg:"Nenek terharu ❤️"})},
    {l:"Hmm, pesan apa ya?", f:s=>({money:s.p, sell:1, fans:-1, msg:"Nenek sedikit kecewa"})}]},
];

SPECIALS.push(
  {k:"bule", e:"🧳", t:"Turis bule nyasar", q:"“Hello! Do you sell something… enak?” Dia menunjuk-nunjuk etalase.", o:[
    {l:"“Yes! This one, very enak!”", f:s=>({money:s.p*3, sell:2, viral:8, xp:25, msg:"Turisnya senang, kasih tip & foto bareng 📸"})},
    {l:"Pakai bahasa isyarat", f:s=>({money:s.p, sell:1, xp:10, msg:"Berhasil! Walau agak lama 😅"})},
    {l:"Panggil anak SMA sebelah", f:s=>({money:s.p*2, sell:2, fans:2, cost:5000, msg:"Penerjemah dadakan dikasih jajan Rp 5.000"})}]},
  {k:"arisan", e:"🧕", t:"Ibu-ibu arisan", q:"“Pesan 10 buat arisan, tapi diskon dong, kan banyak…”", o:[
    {l:"Harga normal", f:s=>s.stock>=10?(Math.random()<0.6?{money:s.p*10, sell:10, xp:30, msg:"Ibu-ibu setuju, borongan laku 💸"}:{rating:-0.05, msg:"Ibu-ibu pindah ke warung sebelah"}):{rating:-0.1, msg:"Stok kurang 10, gagal borongan"}},
    {l:"Diskon 10%", f:s=>s.stock>=10?{money:s.p*9, sell:10, fans:4, xp:30, msg:"Deal! Mereka jadi langganan ❤️"}:{rating:-0.1, msg:"Stok kurang 10, gagal borongan"}},
    {l:"Diskon 25% + gratis 1", f:s=>s.stock>=11?{money:Math.round(s.p*7.5), sell:11, fans:7, viral:6, xp:30, msg:"Ibu-ibu heboh, diviralkan di grup WA 📱"}:{rating:-0.1, msg:"Stok kurang, gagal borongan"}}]},
  {k:"colokan", e:"🔌", t:"Mas-mas cari colokan", q:"“Numpang ngecas HP ya, bentar aja. Baterai 1%…”", o:[
    {l:"Boleh, sambil jajan?", f:s=>({money:s.p, sell:1, fans:1, msg:"Ngecas sambil jajan, win-win ⚡"})},
    {l:"Silakan, gratis", f:s=>({fans:3, rating:0.05, msg:"Dia promosiin warungmu ke temannya 👍"})},
    {l:"Maaf, colokan rusak", f:s=>({msg:"Mas-mas pergi cari colokan lain"})}]},
  {k:"sumbangan", e:"🇮🇩", t:"Panitia 17-an", q:"“Permisi, sumbangan lomba 17-an, seikhlasnya…”", o:[
    {l:"Sumbang Rp 20.000", f:s=>({cost:20000, fans:6, rating:0.08, msg:"Nama tokomu disebut di panggung lomba 🎤"})},
    {l:"Sumbang produk", f:s=>({sell:3, fans:4, msg:"Hadiah lomba dari tokomu, warga ingat terus"})},
    {l:"Lain kali ya", f:s=>({fans:-1, msg:"Panitia lanjut ke rumah sebelah"})}]},
  {k:"kembalian", e:"💵", t:"Bayar pakai uang besar", q:"“Uangnya seratus ribuan, ada kembalian?” Laci kasirmu hampir kosong.", o:[
    {l:"Lari tukar ke warung sebelah", f:s=>({money:s.p, sell:1, fans:1, msg:"Ngos-ngosan, tapi pembeli puas"})},
    {l:"Bulatkan jadi beli 3", f:s=>({money:s.p*3, sell:3, msg:"Pembeli setuju beli 3 biar pas 😄"})},
    {l:"Suruh bayar QRIS", f:s=>Math.random()<0.7?{money:s.p, sell:1, msg:"QRIS lancar ✔"}:{msg:"Sinyal hilang, pembeli batal 📵"}}]},
  {k:"kado", e:"🎁", t:"Minta dibungkus kado", q:"“Buat hadiah ulang tahun pacar, bungkusin cantik ya!”", o:[
    {l:"Bungkus cantik +Rp 5.000", f:s=>({money:s.p+5000, sell:1, xp:10, msg:"Bungkus kado jadi pemasukan tambahan 🎀"})},
    {l:"Bungkus gratis", f:s=>({money:s.p, sell:1, fans:3, msg:"So sweet, dia janji balik lagi 💌"})},
    {l:"Pakai plastik biasa", f:s=>({money:s.p, sell:1, fans:-1, msg:"Agak kecewa, tapi tetap beli"})}]},
  {k:"saudara", e:"🤝", t:"Ngaku saudara jauh", q:"“Saya sepupunya ipar Pak RT, gratis dong sekali-sekali…”", o:[
    {l:"Ya sudah, gratis 1", f:s=>({sell:1, fans:1, msg:"Besoknya dia bawa 3 ‘saudara’ lagi 😅"})},
    {l:"Harga saudara: diskon 10%", f:s=>({money:Math.round(s.p*0.9), sell:1, msg:"Adil dan tetap ramah 👍"})},
    {l:"Tetap bayar penuh", f:s=>({money:s.p, sell:1, msg:"Saudara jauh cemberut tapi bayar"})}]},
  {k:"titip", e:"🧺", t:"Penjual keripik titip dagangan", q:"“Boleh titip keripik di etalase? Bagi hasil 20% buat Akang.”", o:[
    {l:"Boleh, bagi hasil", f:s=>({money:15000, fans:2, xp:10, msg:"Keripik laku, kamu dapat komisi Rp 15.000"})},
    {l:"Beli putus aja", f:s=>({cost:30000, money:45000, msg:"Dijual lagi, untung Rp 15.000 💸"})},
    {l:"Etalase penuh", f:s=>({msg:"Penjual keripik pamit"})}]},
  {k:"hujan", e:"☔", t:"Numpang berteduh", q:"Hujan deras. Tiga orang berteduh di depan tokomu.", o:[
    {l:"Tawarkan yang hangat-hangat", f:s=>({money:s.p*3, sell:3, fans:2, msg:"Laris manis saat hujan ☕"})},
    {l:"Persilakan duduk", f:s=>({fans:4, rating:0.05, msg:"Mereka berterima kasih & janji mampir"})}]},
  {k:"anakhilang", e:"🧒", t:"Anak kecil menangis", q:"“Mamaaa…” Seorang anak terpisah dari ibunya di depan tokomu.", o:[
    {l:"Tenangkan & umumkan ke warga", f:s=>({fans:8, rating:0.1, xp:20, msg:"Ibunya ketemu, satu kampung memuji tokomu 💚"})},
    {l:"Kasih jajan biar diam", f:s=>({sell:1, fans:3, msg:"Anaknya tenang, ibunya datang & borong"})}]},
  {k:"survei", e:"📋", t:"Mahasiswa KKN survei", q:"“Boleh wawancara sebentar soal usaha warung, Kak?”", o:[
    {l:"Boleh, cerita pengalaman", f:s=>({xp:35, fans:2, msg:"Kamu jadi narasumber skripsi 🎓"})},
    {l:"Sambil promosi menu", f:s=>({money:s.p*2, sell:2, xp:15, msg:"Mahasiswa KKN jadi pelanggan"})},
    {l:"Lagi sibuk", f:s=>({msg:"Mahasiswa lanjut ke toko lain"})}]},
  {k:"retribusi", e:"🧾", t:"Petugas kebersihan", q:"“Iuran sampah bulan ini Rp 10.000 ya, Pak/Bu.”", o:[
    {l:"Bayar + kasih minum", f:s=>({cost:10000, sell:1, fans:2, rating:0.05, msg:"Depan tokomu selalu bersih ✨"})},
    {l:"Bayar saja", f:s=>({cost:10000, msg:"Iuran lunas"})},
    {l:"Nanti dulu", f:s=>({rating:-0.08, msg:"Sampah depan toko menumpuk… ⭐↓"})}]});
const TIPS = {special:"💡 <b>Pembeli spesial!</b> Pilih jawabanmu. Tiap pilihan memengaruhi uang, rating, penggemar, atau viral. Tidak ada jawaban yang selalu benar.",
  thief:"🚨 <b>Ada maling!</b> Ketuk tombol <b>TANGKAP MALING</b> (atau ketuk malingnya) beberapa kali dengan cepat sebelum dia kabur lewat pintu. Kasir level 5 bisa membantu."};
function drawPortrait(c, look){ if(!c) return; const g=c.getContext("2d"); g.fillStyle="#fff1d6"; g.beginPath(); g.arc(60,60,58,0,7); g.fill();
  const kz=cam.z; cam.z=1; try{ withCtx(g,()=>person(60,look.kid?150:162,3.4,look,0,false)); } finally { cam.z=kz; } }
function specialLook(c){ const l=newLook(); const m={bule:{skin:"#ffdbac",hair:"#d4a017",hs:"pendek",cap:null,glasses:true,bag:"#8d6e63"}, arisan:{hijab:"#e84393",skirt:true}, colokan:{hs:"jabrik",bag:"#37474f"}, sumbangan:{peci:true,shirt:"#c62828"},
  kembalian:{shirt:"#455a64",tie:"#263238"}, kado:{hs:"panjang",shirt:"#f06292"}, saudara:{peci:true,stripe:"#fff"}, titip:{hijab:"#8d6e63",bag:"#ffb300"}, hujan:{cap:"#1565c0"}, anakhilang:{kid:true,shirt:"#ffeb3b"},
  survei:{shirt:"#1565c0",glasses:true,bag:"#263238"}, retribusi:{shirt:"#ff6f00",cap:"#ff6f00"}, tawar:{hijab:"#a29bfe",skirt:true}, ojol:{helm:"#2e7d32",shirt:"#2e7d32"}, utang:{kid:true,shirt:"#fff",pants:"#c62828",tie:"#c62828"},
  vlogger:{hs:"kuncir",glasses:true}, komplain:{hs:"botak",shirt:"#795548"}, setia:{old:true,hijab:"#9e9e9e",skirt:true}}[c.k]||{}; const o=Object.assign(l,{hijab:null},m); if(o.hijab){ o.cap=null; o.peci=false; o.helm=null; } return o; }
const tipSeen = k => { try{ return localStorage.getItem("kc_tip_"+k)==="1"; }catch(e){ return true; } };
const markTip = k => { try{ localStorage.setItem("kc_tip_"+k,"1"); }catch(e){} };

// ================= UTIL =================
const $ = id => document.getElementById(id);
const rp = n => "Rp " + Math.round(n).toLocaleString("id-ID");
const rpS = n => n>=1e9 ? "Rp "+(n/1e9).toFixed(2).replace(".",",")+" M" : n>=1e6 ? "Rp "+(n/1e6).toFixed(1).replace(".",",")+" jt" : rp(n);
const esc = s => String(s??"").replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const xpNeed = l => Math.round(100*Math.pow(l,1.5));
const title = l => TITLES[Math.min(TITLES.length-1, Math.floor(l/10))] + (l>=70 ? " ⭐"+Math.floor((l-60)/10) : "");
const todayStr = () => new Date().toLocaleDateString("sv-SE",{timeZone:"Asia/Jakarta"});
const seedOf = s => [...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0, 7);
const NEWS_WX = [
  {t:"🌧️ Hujan seharian.", rain:true, m:{"1":1.35,"-1":0.6,"0":0.9}}, {t:"☀️ Panas terik sejak pagi.", m:{"1":0.85,"-1":1.55,"0":1}},
  {t:"🌦️ Gerimis sore hari.", rain:true, m:{"1":1.15,"-1":0.8,"0":0.95}}, {t:"⛅ Cuaca cerah berawan, enak buat jalan-jalan.", m:{"1":1.05,"-1":1.1,"0":1.1}},
  {t:"🌬️ Angin kencang & dingin.", m:{"1":1.3,"-1":0.75,"0":1}}, {t:"⛈️ Badai petir malam nanti.", rain:true, m:{"1":1.2,"-1":0.7,"0":0.85}},
  {t:"🌤️ Pagi sejuk, siang hangat.", m:{"1":1.1,"-1":1.1,"0":1.05}}];
const NEWS_SITU = [
  {t:"💸 Tanggal muda, warga baru gajian. Pembeli naik!", m:1.3}, {t:"📉 Tanggal tua, pembeli hemat & sensitif harga.", m:0.88, sens:1.3},
  {t:"🌶️ Harga bahan di pasar induk naik 30%.", cost:1.3}, {t:"🥬 Panen raya, harga bahan turun 15%!", cost:0.85},
  {t:"🛵 Ojol ramai mangkal, borongan lebih sering datang.", m:1.1, bulk:true}, {t:"🎉 Ada pasar malam di alun-alun, kota ramai!", m:1.3},
  {t:"🏫 Sekolah libur, anak-anak jajan di mana-mana.", m:1.15}, {t:"🕌 Ada pengajian akbar, warga berkumpul.", m:1.2},
  {t:"⚽ Final tarkam antar-RT nanti sore.", m:1.15}, {t:"🧾 Ada razia pedagang kaki lima di jalan besar. Warung lebih ramai!", m:1.2},
  {t:"🚧 Jalan utama diperbaiki, sebagian warga lewat jalan lain.", m:0.9}, {t:"📦 Promo ongkir gratis di marketplace, warga lebih banyak di rumah.", m:0.92},
  {t:"🎤 Lomba karaoke RW, pendukung butuh camilan!", m:1.2}, {t:"🧹 Kerja bakti pagi, siangnya warga lapar.", m:1.15}];
const NEWS_GOSIP = ["Katanya Bu RT lagi diet, tapi kemarin terlihat beli gorengan 10.", "Kucing oren pasar mulai berani nyolong ikan asin.",
  "Pak Kades janji lampu jalan diganti bulan depan.", "Mang Ujang punya motor baru, katanya hasil jualan cilok.", "Ada yang lihat UFO di atas sawah? Ternyata layangan LED.",
  "Arisan ibu-ibu pindah ke rumah Teh Euis minggu ini.", "Anak Pak Oman lulus jadi PNS, syukuran sebentar lagi!", "Konten kreator kampung lagi cari warung buat direview.",
  "Pos ronda dicat ulang warna hijau stabilo.", "Ayam jago Pak Haji berkokok jam 2 pagi lagi.", "Katanya ada pembeli rahasia dari kota yang suka kasih tip.",
  "WiFi gratis balai desa akhirnya kencang.", "Bocah-bocah main layangan, awas kabel listrik!", "Nenek Iyah ulang tahun ke-80, sehat selalu Nek!"];
function makeNews(){ const sd=seedOf(todayStr()+"|"+me.day+"|"+(me.province||CURRENT_PROV)), w=NEWS_WX[sd%NEWS_WX.length], st=NEWS_SITU[(sd>>>3)%NEWS_SITU.length], g=NEWS_GOSIP[(sd>>>7)%NEWS_GOSIP.length];
  const m={}; for(const k of ["1","-1","0"]) m[k]=(w.m[k]||1)*(st.m||1);
  return {t:`${w.t} ${st.t}`, gosip:g, rain:!!w.rain, m, cost:st.cost, sens:st.sens, bulk:st.bulk}; }
// ---------- event pelanggan harian (jendela waktu tertentu tiap hari game) ----------
const DAY_EVENTS = [
  {e:"🚌", t:"Rombongan study tour mampir", from:600, to:720, mult:2.2, type:"pelajar", burst:4},
  {e:"⚽", t:"Nobar bola di pos ronda", from:1140, to:1290, mult:1.8, type:"bapak", burst:3},
  {e:"🧕", t:"Arisan ibu-ibu selesai", from:900, to:1020, mult:1.9, type:"anak", burst:3},
  {e:"🏃", t:"Senam pagi di alun-alun", from:360, to:480, mult:1.8, type:"pekerja", burst:3},
  {e:"🕌", t:"Jamaah pulang pengajian", from:1170, to:1260, mult:1.9, type:"bapak", burst:4},
  {e:"🛵", t:"Jam sibuk ojol makan siang", from:690, to:810, mult:1.7, type:"ojol", burst:3},
  {e:"🌙", t:"Ronda malam, bapak-bapak cari kopi", from:1320, to:1430, mult:2.0, type:"bapak", burst:2},
  {e:"🗺️", t:"Rombongan wisatawan lewat", from:780, to:900, mult:1.7, type:"turis", burst:3},
  {e:"📸", t:"Komunitas konten kreator kumpul", from:960, to:1080, mult:1.6, type:"konten", burst:2},
  {e:"🎒", t:"Bubaran sekolah", from:780, to:870, mult:2.1, type:"pelajar", burst:4},
  {e:"💼", t:"Karyawan pabrik pulang shift", from:1020, to:1110, mult:1.9, type:"pekerja", burst:4}];
let DAY_EVENT = null;
function rollDayEvent(){ const sd=seedOf(todayStr()+"|ev|"+me.day+"|"+(me.province||CURRENT_PROV)); DAY_EVENT = Object.assign({}, DAY_EVENTS[sd%DAY_EVENTS.length], {started:false}); }
const fmtHM = m => String(Math.floor(m/60)).padStart(2,"0")+"."+String(Math.floor(m%60)).padStart(2,"0");
const inEvent = () => DAY_EVENT && gameMin>=DAY_EVENT.from && gameMin<DAY_EVENT.to;
function dayEventMult(){ return inEvent() ? DAY_EVENT.mult : 1; }
function dayEventType(){ return inEvent() ? DAY_EVENT.type : null; }
function tickDayEvent(){ if(!DAY_EVENT || DAY_EVENT.started || !inEvent()) return; DAY_EVENT.started=true;
  notify(`${DAY_EVENT.e} ${DAY_EVENT.t}! Pembeli ramai sampai ${fmtHM(DAY_EVENT.to)}.`, "level"); sfx("bell");
  if(scene==="shop" && !visiting && totalStock()>0) for(let i=0;i<DAY_EVENT.burst;i++) setTimeout(()=>{ if(walkers.length<16) spawnCustomer(); }, 600*i); }
let NEWS_TODAY = {t:"", gosip:"", m:{"1":1,"-1":1,"0":1}};   // diisi setelah data pemain dimuat
const SPECIAL_TODAY = SPECIALS[seedOf(todayStr()+"s") % SPECIALS.length];
const CFG = window.JN_CONFIG || {};
const PROVINCES = [
 ["Aceh","🕌"],["Sumatera Utara","🏞️"],["Sumatera Barat","🐃"],["Riau","🛶"],["Kepulauan Riau","⚓"],["Jambi","🐯"],["Sumatera Selatan","🌉"],
 ["Kepulauan Bangka Belitung","🏖️"],["Bengkulu","🌺"],["Lampung","🐘"],["DKI Jakarta","🗼"],["Jawa Barat","🎭"],["Banten","🦏"],["Jawa Tengah","🛕"],
 ["DI Yogyakarta","👑"],["Jawa Timur","🌋"],["Bali","🌴"],["Nusa Tenggara Barat","🐎"],["Nusa Tenggara Timur","🦎"],["Kalimantan Barat","🧭"],
 ["Kalimantan Tengah","🦧"],["Kalimantan Selatan","🚣"],["Kalimantan Timur","🏙️"],["Kalimantan Utara","🌳"],["Sulawesi Utara","🐠"],["Gorontalo","🌽"],
 ["Sulawesi Tengah","🗿"],["Sulawesi Barat","🧵"],["Sulawesi Selatan","⛵"],["Sulawesi Tenggara","🦀"],["Maluku","🌶️"],["Maluku Utara","🏝️"],
 ["Papua Barat","🐦"],["Papua Barat Daya","🪸"],["Papua","🛶"],["Papua Selatan","🦘"],["Papua Tengah","🦈"],["Papua Pegunungan","🏔️"]];
const provIcon = p => (PROVINCES.find(x=>x[0]===p)||["","🏛️"])[1];
let CURRENT_PROV = (()=>{ try{ return localStorage.getItem("kc_prov")||"Jawa Barat" }catch(e){ return "Jawa Barat" } })();
function setProv(p){ CURRENT_PROV=p; try{localStorage.setItem("kc_prov",p)}catch(e){} }
async function gotoProv(p){ setProv(p); others=[]; provTop=[]; villageStats=[]; CURRENT_VILLAGE = (me.plot>=0&&me.province===p) ? (me.village||1) : await pickVillage(); await queueGate(); await refreshWorld(); }
const provOptions = sel => PROVINCES.map(([n,i])=>`<option value="${n}" ${n===sel?"selected":""}>${i} ${n}</option>`).join("");
const SEASON = CFG.SEASON || {name:"Musim Cuan #1", targetPlayersLv10:200, targetMoney:5e9, capacity:500};
function toast(m){const t=$("toast");t.textContent=m;t.style.display="flex";clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display="none",2400)}

// ================= DUNIA KOTA (open world) =================
const N = 49, TW = 64, TH = 32;
const isRoad = (x,y) => x%6===3 || y%6===3;
const isPark = (x,y) => x>=22&&x<=26&&y>=22&&y<=26;
const isPlaza = (x,y) => x>=16&&x<=32&&y>=16&&y<=32;            // alun-alun: taman di sekeliling balai kota, tanpa toko pemain
const HALL = [24,24], GROSIR = [28,24];
const isSpecial = (x,y) => isPlaza(x,y) || (x===GROSIR[0]&&y===GROSIR[1]);
const nearRoad = (x,y) => [[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const a=x+dx,b=y+dy; return a>=0&&b>=0&&a<N&&b<N&&isRoad(a,b)});
const PLOTS = [];
// satu warung per petak jalan: tengah sisi depan tiap blok (selatan & timur), supaya bangunan & skin tidak saling menutupi
for (let y=4;y<=44;y++) for (let x=4;x<=44;x++) if(!isSpecial(x,y) && ((x%6===0&&y%6===2)||(x%6===2&&y%6===0))) PLOTS.push(y*N+x);
const PLOTSET = new Set(PLOTS);
const VILLAGE_CAP = 25;                           // pemain per desa (sama dengan village_capacity() di server); sisa kavling diisi NPC
const ONLINE_CAP_VILLAGE = 400;
let CURRENT_VILLAGE = 1, villageStats = [], provTop = [];
function plotFront(id){ const x=id%N, y=Math.floor(id/N); for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]){ if(isRoad(x+dx,y+dy)) return {x:x+0.5+dx*0.75, y:y+0.5+dy*0.75}; } return {x:x+0.5,y:y+1.2}; }
const cv = $("cv"); let ctx = cv.getContext("2d");
let cam = {x:0, y:0, z:1}, DPR = 1, follow = true;
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);cv.width=innerWidth*DPR;cv.height=innerHeight*DPR;}
addEventListener("resize", resize); resize();
const iso = (gx,gy) => ({x:(gx-gy)*TW/2, y:(gx+gy)*TH/2});
const toScreen = (gx,gy) => {const p=iso(gx,gy);return {x:(p.x-cam.x)*cam.z+innerWidth/2, y:(p.y-cam.y)*cam.z+innerHeight/2}};
function toGrid(sx,sy){const wx=(sx-innerWidth/2)/cam.z+cam.x, wy=(sy-innerHeight/2)/cam.z+cam.y;
  return {fx:(wy/(TH/2)+wx/(TW/2))/2, fy:(wy/(TH/2)-wx/(TW/2))/2}}

// ================= STATE =================
const blank = () => ({name:"", plot:-1, biz:"kelontong", owned:["kelontong"], lvl:1, xp:0, money:START_MONEY, rating:0, fans:0, viral:0,
  stock:{}, priceP:100, day:1, likeDay:"", liked:[], uid:"local", diamonds:0, items:["pot"], shop:null, code:"", province:""});
let me = Object.assign(blank(), load());
if(me.plot>=0 && !me.menus && me.lvl>1){ me.menus={[me.biz]: (BIZ.find(b=>b.id===me.biz)||BIZ[0]).prods.filter(p=>!p.dia&&p.lv<=Math.min(me.lvl,12)).map(p=>p.id)}; }
NEWS_TODAY = makeNews(); rollDayEvent();
let others = [], likesCount = {}, sb = null, online = false;
let gameMin = (me.clock!=null && me.clock<1440) ? me.clock : 0, shopOpen = false, paused = false, today = newToday();
let scene = "town", visiting = null;          // visiting = pemain lain yang tokonya sedang dikunjungi
let townPos = {x:24.5, y:27.6}, shopPos = {x:1.3, y:3.2};
let avatar = townPos, target = null, arriveAction = null;
let walkers = [], queue = [];
function newToday(){return {income:0, cost:0, sold:0, lost:0, xp:0, served:0, specialDone:0}}
function load(){try{return JSON.parse(localStorage.getItem("jn_me")||"{}")}catch(e){return {}}}
function saveLocal(){ me.clock=gameMin; try{localStorage.setItem("jn_me", JSON.stringify(Object.assign({}, me, {wasOpen:shopOpen, lastSeen:Date.now()})))}catch(e){} }  // lastSeen di memori tetap = kunjungan sebelumnya (untuk rekap offline)
const curBiz = () => BIZ.find(b=>b.id===me.biz) || BIZ[0];
const plotXY = id => ({x:id%N, y:Math.floor(id/N)});
function centerOn(x,y){ const s=iso(x,y); cam.x=s.x; cam.y=s.y; }

// ================= DUNIA TOKO (interior) =================
const RW = 10, RH = 7;                 // ukuran ruangan
const DOOR = {x:6.5, y:RH+0.3};
const COUNTERS_DEF = [{x:1.25,y:2.4},{x:1.25,y:3.9},{x:1.25,y:5.4}];
const counterPos = c => { const L=(me.layout&&me.layout.counters)||[]; const p=L[c]; return p ? {x:p[0], y:p[1]} : COUNTERS_DEF[c]; };
const KASIR = {get x(){ return counterPos(0).x; }, get y(){ return counterPos(0).y; }}, BEHIND = {get x(){ return counterPos(0).x-0.75; }, get y(){ return counterPos(0).y; }};
const shelfPos = i => { const s=(me.layout&&me.layout.shelves)||[]; return s[i] ? {x:s[i][0], y:s[i][1]} : DEF_SHELF(i); };
function shelfOf(pid){ const i = shelfIndexOf(pid); return shelfPos(Math.max(0,i)); }
const queueSpot = (c,i) => { const k=counterPos(c); return {x:k.x+0.95+i*0.55, y:k.y+0.15+i*0.12}; };

// ================= SERVER (Supabase) =================
let session = null;
async function initServer(){
  if(!CFG.SUPABASE_URL || !CFG.SUPABASE_ANON_KEY || !window.supabase){ others = []; $("hMode").textContent="mode lokal (sendiri)"; return; }
  try{
    sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
    session = (await sb.auth.getSession()).data.session;
    online = true;
    if(!session){ await queueGate(); CURRENT_VILLAGE = await pickVillage(); }
    await refreshWorld(); setInterval(refreshWorld, 30000);
    if(session) await afterLogin(); else { me = Object.assign(blank(), {name:""}); $("hMode").textContent="👀 tamu"; let seen=false; try{ seen=localStorage.getItem("kc_seenmap")==="1"; }catch(e){} if(seen) showAuth("daftar"); }
  }catch(e){ console.warn(e); others=[]; $("hMode").textContent="⚠️ offline (lokal)"; sb=null; online=false; }
  renderHUD();
}
async function afterLogin(){
  me = Object.assign(blank(), {uid:session.user.id});
  const uname = session.user.user_metadata?.username || "";
  $("hMode").textContent = "🟢 @"+uname;
  const {data} = await sb.from("players").select("*").eq("id", me.uid).maybeSingle();
  if(data){ Object.assign(me, fromRow(data)); const pg=data.progress||{}; if(pg.prog) me.prog=pg.prog; if(pg.ledger) me.ledger=pg.ledger; if(pg.lastLedger) me.lastLedger=pg.lastLedger; if(pg.debts) me.debts=pg.debts; if(pg.stock) me.stock=pg.stock; for(const k of ["cap","promos","regulars","cosmetics","streak","cond","hypeUntil","kampungBuff","autoMin","autoOff","menus","display","layout"]) if(pg[k]!=null) me[k]=pg[k]; if(pg.priceP) me.priceP=pg.priceP; if(pg.staff) me.staff=pg.staff; if(pg.interior) me.interior=pg.interior; if(pg.clock!=null){ me.clock=pg.clock; gameMin=pg.clock; } if(pg.lastSeen){ me.lastSeen=pg.lastSeen; me.wasOpen=pg.wasOpen; } updateStreak(); bootReport(); setTimeout(()=>showOffline(offlineSim()),1200); } else { me.plot=-1; me.name=""; me.diamonds=0; me.items=[]; }
  registerDevice(); if(data){ setTimeout(claimWeekPrize, 2500); setTimeout(claimMonthPrize, 6000); } NEWS_TODAY = makeNews(); rollDayEvent(); showNews();
  const away = data?.last_seen ? (Date.now()-new Date(data.last_seen).getTime())/864e5 : 0; sb.rpc("heartbeat").then(()=>{},()=>{});
  const prov = data?.province || session.user.user_metadata?.province || CURRENT_PROV;
  if(prov!==CURRENT_PROV) setProv(prov);
  const wantV = (me.plot>=0) ? me.village : await pickVillage();
  if(wantV!==CURRENT_VILLAGE || prov!==CURRENT_PROV){ CURRENT_VILLAGE=wantV; await refreshWorld(); }
  if(data && me.closed) setTimeout(()=>ask(`<div class="big">😴</div><h3>Tokomu ditutup sementara</h3><p>${away>=30?`Kamu tidak main ${Math.floor(away)} hari, jadi kavlingmu dilepas untuk pemain baru.`:"Kavlingmu ada di area yang sekarang menjadi taman alun-alun."}</p><p><b>Semua progres aman:</b> uang, level, diamond, stok, dan dekorasi.</p><p class="mut">Pilih kavling “Dijual” di desa mana pun di ${esc(me.province)} untuk membuka tokomu lagi.</p>`,[{l:"Pilih kavling baru"}]).then(()=>toast("Klik kavling “Dijual” untuk membuka tokomu lagi")), 900);
  else if(data && away>=25) setTimeout(()=>notify(`⚠️ Kamu tidak main ${Math.floor(away)} hari. Toko yang tidak dibuka 30 hari ditutup sementara dan kavlingnya bisa diambil pemain lain.`,"bad"), 1500);
  if(!data || me.plot<0) await queueGate();
  others = others.filter(o=>o.uid!==me.uid);
  if(me.plot>=0 && !PLOTSET.has(me.plot)){ const g0=plotXY(me.plot); me.plot=[...PLOTS].sort((a,b)=>{ const A=plotXY(a),B=plotXY(b); return Math.hypot(A.x-g0.x,A.y-g0.y)-Math.hypot(B.x-g0.x,B.y-g0.y); })[0]; saveLocal(); }
  if(me.plot>=0){ townPos=plotFront(me.plot); if(scene==="town"){ avatar=townPos; } } else toast("Klik kavling “Dijual” untuk buka tokomu");
  renderHUD(); renderPanels();
}
const toEmail = u => u.toLowerCase()+"@pemain.kampungcuan.id";
function showAuth(mode, then){
  $("mbox").innerHTML = `<div class="big"><img src="assets/ui/logo.webp" alt="Kampung Cuan" style="width:220px;max-width:70%"></div><p class="mut">Warung online, tetanggamu pemain asli</p>
   <div class="tabs" style="justify-content:center"><button id="aD" class="${mode==="daftar"?"":"sec"}">Daftar</button><button id="aM" class="${mode==="masuk"?"":"sec"}">Masuk</button></div>
   <label class="mut">Username</label><input type="text" id="aU" maxlength="20" autocomplete="username" placeholder="contoh: warungrini">
   <label class="mut">Password</label><input type="text" id="aP" maxlength="64" autocomplete="${mode==="daftar"?"new-password":"current-password"}" style="-webkit-text-security:disc" placeholder="minimal 6 karakter">
   ${mode==="daftar"?`<label class="mut">Server provinsi (tempat tokomu berada)</label><select id="aProv" class="sel">${provOptions(CURRENT_PROV)}</select><label class="mut">Kode referal teman (boleh kosong, +Rp 200.000)</label><input type="text" id="aR" maxlength="8" placeholder="KCxxxxxx" style="text-transform:uppercase" value="${esc(new URLSearchParams(location.search).get("ref")||"")}">`:""}
   <p class="mut" id="aErr" style="color:#c8423a"></p>
   <div class="opts"><button id="aGo">${mode==="daftar"?"Daftar dan mulai":"Masuk"}</button><button class="sec" id="aX">Lihat-lihat kota dulu</button></div>`;
  $("modal").className="modal on";
  $("aD").onclick=()=>showAuth("daftar",then); $("aM").onclick=()=>showAuth("masuk",then);
  $("aX").onclick=()=>{ $("modal").className="modal"; };
  $("aGo").onclick=async()=>{
    const u=$("aU").value.trim(), p=$("aP").value, err=t=>$("aErr").textContent=t;
    if(!/^[a-zA-Z0-9_]{3,20}$/.test(u)) return err("Username 3–20 huruf/angka/garis bawah, tanpa spasi");
    if(p.length<6) return err("Password minimal 6 karakter");
    $("aGo").disabled=true; err("");
    try{
      let r;
      if(mode==="daftar"){
        const ref=($("aR")?.value||"").trim();
        r = await sb.auth.signUp({email:toEmail(u), password:p, options:{data:{username:u.toLowerCase(), ref:ref.toUpperCase(), province:$("aProv").value}}});
        if(r.error && /registered|exists/i.test(r.error.message)) return err("Username sudah dipakai"), $("aGo").disabled=false;
        if(r.error && /rate limit|email/i.test(r.error.message)) return err("Pendaftaran ditolak server: verifikasi email masih aktif di Supabase. Admin perlu mematikan 'Confirm email'."), $("aGo").disabled=false;
        if(!r.error && !r.data.session) return err("Akun dibuat, tapi verifikasi email masih aktif di Supabase. Matikan 'Confirm email'."), $("aGo").disabled=false;
      } else {
        r = await sb.auth.signInWithPassword({email:toEmail(u), password:p});
        if(r.error) return err(/confirm/i.test(r.error.message)?"Akun belum aktif: admin perlu mematikan \"Confirm email\" di Supabase.":"Username atau password salah"), $("aGo").disabled=false;
      }
      if(r.error) return err(r.error.message), $("aGo").disabled=false;
      if(mode==="daftar") setProv($("aProv").value); session = r.data.session; $("modal").className="modal"; await afterLogin(); setTimeout(tutStart, 400); toast("Selamat datang, @"+u.toLowerCase()+"!"); if(then) then();
    }catch(e){ err("Gagal terhubung, coba lagi"); $("aGo").disabled=false; }
  };
}
async function logout(){ if(!sb) return; await sb.auth.signOut(); session=null; location.reload(); }
const fromRow = r => ({login:{count:r.login_count||0, last:r.login_last||""}, follow:!!r.follow_claimed, month_income:Number(r.month_income||0), month_key:r.month_key||"", village:r.village||1, closed:!!r.closed, last_seen:r.last_seen||null, week_income:Number(r.week_income||0), week_key:r.week_key||"", created_at:r.created_at||null, referred:!!r.referred_by, username:r.username||"", look:r.look||null, diamonds:r.diamonds??0, items:r.items||[], shop:r.shop||null, code:r.code||"", province:r.province||"", name:r.name, plot:r.closed?-1:r.plot, biz:r.biz, owned:r.owned||[r.biz], lvl:r.lvl, xp:r.xp, money:Number(r.money), rating:Number(r.rating), fans:r.fans, viral:Number(r.viral), day:r.day});
async function refreshWorld(){
  if(!sb) return;
  const [p,l,t] = await Promise.all([
    sb.from("players").select("*").eq("province", CURRENT_PROV).eq("village", CURRENT_VILLAGE).eq("closed", false).limit(VILLAGE_CAP+20),
    sb.from("like_counts").select("*"),
    sb.from("players").select("id,name,village,lvl,money,rating,week_income,week_key,total_xp").eq("province", CURRENT_PROV).eq("week_key", keyWeek()).gt("week_income",0).order("week_income",{ascending:false}).limit(100)]);
  if(p.data) others = p.data.filter(r=>r.id!==me.uid).map(r=>({uid:r.id, ...fromRow(r)}));
  if(t.data) provTop = t.data.map(r=>({uid:r.id, ...fromRow(r)}));
  loadVillages(); loadServerStats();
  if(l.data){likesCount={}; l.data.forEach(r=>likesCount[r.target]=r.likes)}
  await Promise.all([loadProject(), loadKampung()]); renderPanels(); renderTracker();
}
async function loadVillages(){ if(!sb) return; try{ const {data}=await sb.from("village_stats").select("*").eq("province", CURRENT_PROV).order("village"); villageStats=data||[]; }catch(e){} renderVillageBar(); }
function myVillageHere(){ return me.plot>=0 && me.province===CURRENT_PROV ? me.village||1 : null; }
async function pickVillage(){ // desa otomatis untuk pemain baru / tamu: desa pertama yang masih ada kavling & belum terlalu ramai
  if(myVillageHere()) return myVillageHere(); if(!sb) return 1;
  try{ const {data,error}=await sb.rpc("pick_village",{p_province:CURRENT_PROV}); if(!error && data) return data; }catch(e){} return 1; }
async function setVillage(v, quiet){ CURRENT_VILLAGE=Math.max(1, v|0); others=[]; await refreshWorld(); renderVillageBar(); if(!quiet) toast(`🏘️ Masuk Desa Cuan ${CURRENT_VILLAGE}`); }
function renderVillageBar(){ const el=$("villageBar"); if(!el) return; if(scene!=="town"){ el.style.display="none"; return; } el.style.display="";
  const st=villageStats.find(v=>v.village===CURRENT_VILLAGE)||{players:serverList().length, online:0}, mine=myVillageHere();
  el.innerHTML = `🏘️ <b>Desa ${CURRENT_VILLAGE}</b> <span>${st.players||0}/${VILLAGE_CAP} · <i class="on">●</i> ${st.online||0}</span>${mine&&mine!==CURRENT_VILLAGE?` <u>🏠 Desaku</u>`:""} ▾`; }
async function openVillages(){
  if(sb) await loadVillages(); const mine=myVillageHere(); const list = villageStats.length ? villageStats : [{village:1, players:serverList().length, online:0, week_income:0}];
  const maxV = Math.max(...list.map(v=>v.village)), best = [...list].sort((a,b)=>(b.week_income||0)-(a.week_income||0))[0];
  const i = await ask(`<div class="big">🏘️</div><h3>Desa di ${esc(CURRENT_PROV)}</h3><p class="mut">Satu provinsi terdiri dari beberapa desa. Tiap desa berisi maksimal ${VILLAGE_CAP} pemain (sisanya warung NPC). Peringkat, hadiah, event, dan proyek balai kota dihitung satu provinsi.</p>
    <div class="vlist">${list.map(v=>`<button class="vrow ${v.village===CURRENT_VILLAGE?"cur":""}" data-v="${v.village}"><b>Desa Cuan ${v.village}</b>${v.village===mine?` <i class="vtag">Tokomu</i>`:""}<span class="mut">${v.players}/${VILLAGE_CAP} toko · <i class="on">●</i> ${v.online} online${v.players>=VILLAGE_CAP?" · penuh":""}${v.online>=ONLINE_CAP_VILLAGE?" · ramai":""}</span></button>`).join("")}</div>`,
    [{l:"Tutup",sec:true}], el=>{ el.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{ $("modal").className="modal"; setVillage(+b.dataset.v); }); });
}
// ---- antrean saat provinsi sangat ramai (pemilik toko di provinsi ini tidak pernah antre) ----
let qTicket=null;
async function queueGate(){ if(!sb) return; if(me.plot>=0 && me.province===CURRENT_PROV) return;
  for(;;){ let r=null; try{ const {data}=await sb.rpc("queue_check",{p_province:CURRENT_PROV, p_ticket:qTicket}); r=data; }catch(e){ break; }
    if(!r || r.admitted){ $("queue").style.display="none"; qTicket=null; return; }
    qTicket=r.ticket; $("queue").style.display=""; $("queue").innerHTML=`<div class="qbox"><div class="big">🎪</div><h3>Kampung sedang ramai!</h3><p>${esc(CURRENT_PROV)}: <b class="num">${(r.online||0).toLocaleString("id-ID")}</b> warga sedang online.</p><p class="qpos">Kamu di antrean ke-<b class="num">${r.position}</b></p><p class="mut">Dicek ulang otomatis tiap 15 detik. Jangan tutup halaman ini ya.</p><button class="sec" id="qMap">🗺️ Pilih provinsi lain</button></div>`;
    $("qMap").onclick=()=>{ $("queue").style.display="none"; openMap(false); };
    await new Promise(res=>setTimeout(res,15000)); if($("queue").style.display==="none") return; } }
async function serverCall(fn, args){
  if(!sb) return {ok:true};
  const {data, error} = await sb.rpc(fn, args);
  if(error){ toast("Server: "+error.message); return {ok:false, error}; }
  if(data && typeof data==="object" && data.id){ if(fn==="submit_day") Object.assign(me, fromRow(data)); else applyRow(data); }
  return {ok:true, data};
}

// ================= GAMEPLAY =================
function gainXp(n){ me.xp += Math.round(n); today.xp += Math.round(n);
  while(me.lvl < MAX_LV && me.xp >= xpNeed(me.lvl)){ me.xp -= xpNeed(me.lvl); me.lvl++;
    const nb = curBiz().prods.find(p=>p.lv===me.lvl), up = UPGRADES.find(u=>u.lv===me.lvl);
    sfx("level"); toast(`🎉 Naik ke Lv ${me.lvl}!`+(nb?` Menu baru bisa dibeli di Grosir: ${nb.e} ${nb.n} (${rpS(nb.unlock)})`:up?" "+up.t:""));
    if(me.lvl%10===0) toast("🏅 Gelar baru: "+title(me.lvl)); } }
function stockOf(id){return me.stock[me.biz+":"+id]||0}
let silentStock = false;
function setStock(id,v){ const k=me.biz+":"+id, before=me.stock[k]||0; me.stock[k]=Math.max(0,v); if(v<before){ if(autoRestock(id)) return; if(!silentStock) stockAlert(id, me.stock[k]); } }
const autoMin = id => ((me.autoMin||{})[me.biz+":"+id] ?? 3);
const autoOn = id => owns("grosir_online") && ((me.autoOff||{})[me.biz+":"+id]!==true);
let restocking=false, offRun=null;   // offRun: pencatat restok saat simulasi offline
function autoRestock(id){ // restok otomatis: isi penuh etalase saat stok <= batas minimal, saldo langsung terpotong
  if(restocking || !autoOn(id)) return false; const st=stockOf(id); if(st>autoMin(id)) return false;
  const p=prodsNow().find(x=>x.id===id); if(!p) return false; const n=capOf(id)-st, c=buyOf(p)*n; if(n<=0) return false;
  if(me.money<c){ if(offRun) offRun.broke=true; else if(!silentStock) notify(`💸 Restok otomatis ${p.e} ${p.n} gagal: saldo kurang ${rpS(c)}`, "bad", "auto"); return false; }
  restocking=true; me.money-=c; if(offRun){ offRun.cost+=c; offRun.n+=n; } else { today.cost+=c; L("cost",c); dAdd("restock",n); } me.stock[me.biz+":"+id]=st+n; restocking=false;
  if(offRun) return true;
  if(!silentStock && scene==="shop") notify(`🔄 Restok otomatis: +${n} ${p.e} (−${rpS(c)})`, null, "auto"); renderHUD(); return true; }
function autoRestockAll(){ if(owns("grosir_online")) prodsNow().forEach(p=>autoRestock(p.id)); }
function stockAlert(id, n){
  const p=curBiz().prods.find(x=>x.id===id); if(!p) return; me.stockWarn=me.stockWarn||{}; const key=me.day+":"+id;
  if(n===0 && me.stockWarn[key]!=="0"){ me.stockWarn[key]="0"; notify(`⚠️ Stok ${p.e} ${p.n} HABIS! Kulakan di Grosir.`, "alarm", "stok"); }
  else if(n>0 && n<=3 && !me.stockWarn[key]){ me.stockWarn[key]="low"; notify(`📦 Stok ${p.e} ${p.n} tinggal ${n}`, "bell", "stok"); }
  renderStockDot(); }
function menuOwned(p){ return p.dia ? (me.items||[]).includes("menu_"+p.id) : (p.lv<=1 || ((me.menus||{})[me.biz]||[]).includes(p.id)); }
function menusOwned(){ return curBiz().prods.filter(menuOwned); }
const SHELF_MAX = 14, SHELF_PRICE = [0,0,200000,400000,700000,1100000,1600000,2200000,3000000,4000000,5400000,7000000,9000000,12000000];
const DEF_SHELF = i => i<7 ? {x:2.2+i*1.08, y:0.8} : i<13 ? {x:3.3+(i-7)*1.08, y:3.3} : {x:8.7, y:5.0};
function layout(){ me.layout = me.layout || {}; const L=me.layout; if(!Array.isArray(L.shelves)||!L.shelves.length) L.shelves=[0,1].map(i=>{ const d=DEF_SHELF(i); return [d.x,d.y]; }); if(!Array.isArray(L.counters)) L.counters=[]; return L; }
function display(){ me.display = me.display || {}; let d = me.display[me.biz]; const n=layout().shelves.length;
  if(!Array.isArray(d)){ d = menusOwned().slice(0,n).map(p=>p.id); me.display[me.biz]=d; }
  while(d.length<n) d.push(null); if(d.length>n) d.length=n; return d; }
function prodsNow(){ const own=new Set(menusOwned().map(p=>p.id)); return display().map(id=>id&&own.has(id)?curBiz().prods.find(p=>p.id===id):null).filter(Boolean); }
function afterMenuBought(p){ const placed=placeOnShelf(p.id); saveLocal(); saveProgress(); renderPanels(); sfx("claim");
  toast(placed ? `${p.e} ${p.n} dipajang di etalase. Jangan lupa kulakan!` : `${p.e} ${p.n} dibuka. Etalase penuh: tambah etalase atau ganti menu di Toko → Etalase`); }
function renderShelves(){ const el=$("shelfBox"); if(!el) return; const L=layout(), d=display(), own=menusOwned(), n=L.shelves.length, price=SHELF_PRICE[n];
  el.innerHTML = `<b>🗄️ Etalase (${n}/${SHELF_MAX})</b><div class="mut">Pilih menu yang dipajang. Pembeli hanya membeli menu yang ada di etalase.</div><div class="hintbox">💡 Di dalam toko: ketuk etalase untuk ganti menu. Tanda <b>⬆</b> hijau = kapasitas bisa ditingkatkan, tanda <b>+</b> kuning = tambah etalase atau buka menu baru.</div>`
    + d.map((id,i)=>`<div class="shelfrow"><span>#${i+1}</span><select data-shelf="${i}"><option value="">— kosong —</option>${own.map(p=>{ const at=d.indexOf(p.id); return `<option value="${p.id}" ${p.id===id?"selected":""}>${p.e} ${esc(p.n)}${p.dia?" 💎":""}${at>=0&&p.id!==id?` (tukar dgn #${at+1})`:""}</option>`; }).join("")}</select></div>`).join("")
    + `<div class="row" style="gap:6px;margin-top:6px">${n<SHELF_MAX?`<button id="bShelfAdd" ${me.money<price?"disabled":""}>➕ Tambah etalase · ${rpS(price)}</button>`:`<span class="mut">Etalase maksimal</span>`}<button class="sec" id="bShelfMove">🧩 Atur posisi etalase & kasir</button></div>`; }
document.addEventListener("change", e=>{ const t=e.target; if(t.dataset && t.dataset.shelf!=null){ const d=display(), i=+t.dataset.shelf, v=t.value||null, j=v?d.indexOf(v):-1; if(j>=0&&j!==i) d[j]=d[i]; d[i]=v; saveLocal(); saveProgress(); renderPanels(); } });
document.addEventListener("click", async e=>{ const t=e.target.closest("#bShelfAdd,#bShelfMove"); if(!t) return;
  if(t.id==="bShelfMove"){ closePanels(); startLayout(); return; }
  const L=layout(), n=L.shelves.length; if(n>=SHELF_MAX) return; const price=SHELF_PRICE[n];
  await addShelfFlow(); });
async function addShelfFlow(){ const L=layout(), n=L.shelves.length; if(n>=SHELF_MAX){ toast("Etalase sudah maksimal"); return; } const price=SHELF_PRICE[n];
  const spot=nextShelfSpot(); if(!spot){ toast("Lantai penuh. Pindahkan perabot dulu."); return; }
  const nw=newMenus().length, idle=menusOwned().filter(p=>!display().includes(p.id)).length;
  if((await ask(`<div class="big">🗄️➕</div><h3>Tambah etalase ke-${n+1}?</h3><p>Biaya <b>${rpS(price)}</b>. Satu etalase memajang 1 menu, jadi makin banyak etalase = makin banyak pilihan untuk pembeli.</p>${idle?`<p class="mut">Ada ${idle} menu milikmu yang belum dipajang.</p>`:nw?`<p class="mut">✨ Ada ${nw} menu baru yang bisa dibuka untuk etalase ini.</p>`:""}`,[{l:`Beli etalase · ${rpS(price)}`},{l:"Batal",sec:true}]))!==0) return;
  if(!(await payMoney(price, `Etalase ke-${n+1}`))) return; L.shelves.push(spot); display(); const nx=menusOwned().find(p=>!display().includes(p.id)); if(nx) placeOnShelf(nx.id); saveLocal(); saveProgress(); renderPanels(); sfx("claim");
  if(!nx) setTimeout(()=>menuPicker(n), 250); else toast(`${nx.e} ${nx.n} dipajang di etalase baru`); }
function shelfIndexOf(pid){ return display().indexOf(pid); }
function placeOnShelf(pid){ const d=display(); if(d.includes(pid)) return true; const j=d.findIndex(x=>!x||!menusOwned().some(p=>p.id===x)); if(j<0) return false; d[j]=pid; return true; }
function totalStock(){return prodsNow().reduce((s,p)=>s+stockOf(p.id),0)}
const supplyInfl = () => 1 + Math.min(0.45, 0.015*(me.lvl-1));   // pemasok naik 1,5%/level (maks 45%)
const marketInfl = () => 1 + Math.min(0.25, 0.0075*(me.lvl-1));   // harga pasar ikut naik separuhnya
const baseOf = p => Math.round(p.base*marketInfl()/100)*100;
const buyOf = p => Math.round(p.buy*supplyInfl()*(NEWS_TODAY.cost||1)/50)*50;
function price(p){return Math.round(baseOf(p)*me.priceP/100/100)*100}
// ----- waktu nyata WIB untuk misi & laporan -----
function wibNow(){ return new Date(Date.now()+7*3600e3); }
function keyDay(){ return wibNow().toISOString().slice(0,10); }
function keyMonth(){ return wibNow().toISOString().slice(0,7); }
function keyWeek(){ const d=wibNow(), dow=(d.getUTCDay()+6)%7; return new Date(d.getTime()-dow*864e5).toISOString().slice(0,10); }
const SCOPES = {d:keyDay, w:keyWeek, m:keyMonth};
function P(sc){ me.prog = me.prog||{}; const k=SCOPES[sc](); if(!me.prog[sc]||me.prog[sc].key!==k) me.prog[sc]={key:k, c:{}, cl:[], tg:null}; return me.prog[sc]; }
function dAdd(k,n){ for(const sc of ["d","w","m"]){ const p=P(sc); p.c[k]=(p.c[k]||0)+n; } renderMissionBadge(); }
function daily(){ return P("d").c; }
const MONTHS=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const monthName = k => MONTHS[+k.slice(5,7)-1]+" "+k.slice(0,4);
function LG(){ const k=keyMonth(); if(!me.ledger||me.ledger.month!==k){ if(me.ledger && me.ledger.month && me.ledger.income+me.ledger.cost>0) me.lastLedger=me.ledger; me.ledger={month:k, income:0, cost:0, sold:0, served:0, lost:0, debtOut:0, debtPaid:0, debtLost:0, loss:0, bonus:0, days:0, best:null, worst:null}; } return me.ledger; }
function L(k,n){ const l=LG(); l[k]=(l[k]||0)+n; }
function capOf(pid){ return CAP_STEP*((me.cap||{})[me.biz+":"+pid]||1); }
function buyStock(pid, n){
  n = Math.min(n, capOf(pid)-stockOf(pid)); if(n<=0){ toast("Etalase penuh! Tingkatkan kapasitas etalase."); return; }
  const p = curBiz().prods.find(x=>x.id===pid), c = buyOf(p)*n;
  if(me.money < c){toast("Uang kurang untuk kulakan");return}
  me.money -= c; today.cost += c; L("cost",c); setStock(pid, stockOf(pid)+n); dAdd("restock",n); toast(`📦 ${n} ${p.n} masuk ke rak tokomu`); renderPanels(); renderHUD(); saveLocal();
}
function sell(w){ // pembeli w membayar semua barang di daftar pesanannya
  const ratio = me.priceP/100, ty = w.type;
  if(!w.order) w.order=[{id:w.want.id, need:w.qty, got:w.qty}];
  const lines = w.order.map(o=>({p:prodById(o.id), s:Math.min(o.got, stockOf(o.id))})).filter(x=>x.p && x.s>0);
  if(!lines.length){ today.lost++; L("lost",1); return "😞"; }
  const gross = lines.reduce((a,x)=>a+price(x.p)*x.s,0), sTot = lines.reduce((a,x)=>a+x.s,0), p = lines[0].p;
  const take = () => lines.forEach(x=>{ setStock(x.p.id, stockOf(x.p.id)-x.s); today.items=today.items||{}; today.items[x.p.id]=(today.items[x.p.id]||0)+x.s; });
  if(ty.k==="utang"){ take(); today.sold+=sTot; me.debts=[...(me.debts||[]), {name:w.name, amt:gross, day:me.day}]; L("debtOut",gross); toast(`🙏 ${w.name} ngutang ${rpS(gross)}. Dicatat di buku utang.`); return "📒"; }
  if(ty.k==="palsu"){ const loss=price(p); me.money=Math.max(0,me.money-loss); today.cost+=loss; L("loss",loss); toast(`😱 Uang palsu! Rugi ${rpS(loss)}`); return "💸"; }
  if(ty.k==="tumpah"){ const s=Math.min(2,stockOf(p.id)); setStock(p.id,stockOf(p.id)-s); L("loss",s*p.buy); toast(`💥 Anak kecil menjatuhkan ${s} ${p.n}`); }
  { take(); const s = sTot;
    let pr = gross; const bonus = (ty.tip||0) + (w.tier==="vip"?25:0) + (w.trait==="loyal"?10:0) + (w.trait==="buru" && w.patMax && w.patience/w.patMax>0.6 ? 10 : 0);
    if(bonus){ const t=Math.round(pr*bonus/100/100)*100; pr+=t; }
    w.paid=pr;
    today.income+=pr; me.money+=pr; today.sold+=s; today.served++; L("income",pr); L("sold",s); L("served",1);
    dAdd("served",1); dAdd("sold",s); dAdd("income",pr);
    if(ty.viral) me.viral=clamp(me.viral+ty.viral,0,100);
    gainXp((2 + Math.max(0,(price(p)-p.buy))/p.base*2*s) * (TIER[w.tier]?.xp||1)); if(ratio<=1.15 && Math.random()<0.03) rateUp(0.01);
    return ty.tip?"🤑":ty.viral?"📸":"💰"; }
}
function buyChance(w){ const over=Math.max(0,me.priceP-100)/100; return clamp(0.97 - 1.3*over*(NEWS_TODAY.sens||1) + (w.type.loyal||0), 0.05, 0.98); }
function priceDraw(){ return me.priceP<100 ? 1 + (100-me.priceP)/100*1.6 : 1; }   // harga di bawah pasar menarik lebih banyak pembeli
function settleDebts(){ // dipanggil tiap tutup buku
  const keep=[]; let paid=0, lost=0;
  for(const d of (me.debts||[])){ if(Math.random()<0.25){ paid+=d.amt; } else if(me.day-d.day>=3){ lost+=d.amt; } else keep.push(d); }
  me.debts=keep; if(paid){ me.money+=paid; today.income+=paid; L("debtPaid",paid); toast(`💵 Utang dibayar: +${rpS(paid)}`); }
  if(lost){ L("debtLost",lost); toast(`📕 Utang ${rpS(lost)} tidak kembali (hangus)`); }
}
async function special(){
  const c = Math.random()<0.5 ? SPECIAL_TODAY : SPECIALS[Math.floor(Math.random()*SPECIALS.length)];
  const pl = prodsNow(), p = pl.reduce((a,x)=>stockOf(x.id)>stockOf(a.id)?x:a, pl[0]);
  paused = true;
  const firstTip = !tipSeen("special"); markTip("special");
  const k = await ask(`${firstTip?`<div class="tip">${TIPS.special}</div>`:""}<canvas class="portrait" id="spPic" width="120" height="120"></canvas><div class="big" style="margin-top:-6px">${c.e}</div><h3>${esc(c.t)}</h3><p>${esc(c.q)}</p><p class="mut">${p.e} ${esc(p.n)} · stok ${stockOf(p.id)} · ${rp(price(p))}</p>`+(c===SPECIAL_TODAY?`<p class="mut">⭐ Pembeli spesial hari ini, datang ke semua toko</p>`:""), c.o.map((o,i)=>({l:o.l, sec:i>0})), el=>drawPortrait(el.querySelector("#spPic"), specialLook(c)));
  const fx = c.o[k].f({p:price(p), stock:stockOf(p.id)}) || {};
  if(fx.sell){ const s=Math.min(fx.sell, stockOf(p.id)); setStock(p.id, stockOf(p.id)-s); today.sold+=s; }
  if(fx.money){ me.money+=fx.money; today.income+=fx.money; L("income",fx.money); }
  if(fx.cost){ me.money=Math.max(0,me.money-fx.cost); today.cost+=fx.cost; L("invest",fx.cost); }
  { const dr=fx.rating||0; if(dr>0) rateUp(dr); else if(dr<0) rateDown(-dr); } me.fans=Math.max(0,me.fans+(fx.fans||0)); me.viral=clamp(me.viral+(fx.viral||0),0,100);
  if(fx.xp) gainXp(fx.xp); if(fx.msg) toast(fx.msg);
  today.specialDone++; dAdd("special",1); if(c===SPECIAL_TODAY) logChoice(c.k, k);
  paused = false; renderHUD(); renderPanels();
}
async function logChoice(k, idx){ if(sb&&session) try{ await sb.rpc("log_choice",{p_day:todayStr(), p_key:k, p_choice:idx}); }catch(e){} }
let closing = false;
// ---- biaya operasional, pajak, kerusakan ----
const SEWA = [30000, 60000, 120000, 250000, 500000];
function opexToday(){ const it=me.interior?.items||[], tr=shopTier(me);
  const sewa = SEWA[tr], listrik = 15000 + 3000*prodsNow().length + (counterCount()-1)*10000 + (it.includes("ac")?20000:0) + (it.includes("tv")?8000:0) + (it.includes("kipas")?3000:0);
  return {sewa, listrik, gaji: staff().length*WAGE}; }
function iuran(omzet){ // pajak progresif "iuran kampung" per lapis
  const L=[[500000,0],[2000000,0.05],[5000000,0.10],[Infinity,0.15]]; let t=0, prev=0;
  for(const [cap,r] of L){ if(omzet>prev) t += (Math.min(omzet,cap)-prev)*r; prev=cap; } return Math.round(t/100)*100; }
const cond = () => me.cond==null ? 100 : me.cond;
const condSpeed = () => cond()>=60 ? 1 : cond()>=30 ? 0.8 : 0.6;
const condPatience = () => 0.8 + 0.2*cond()/100;
const serviceCost = () => Math.round((100-cond())*(8000+2000*prodsNow().length)/1000)*1000;
var lastCall=0;
function pendingCustomers(){ return walkers.filter(w=>["in","browse","queue"].includes(w.state)).length + (thief?1:0); }
async function closeDay(auto){ lastCall=0;
  if(closing) return; closing = true; const wasOpen = shopOpen; shopOpen = false; paused = true;
  walkers.forEach(w=>{ if(w.state!=="out") leave(w,null); }); queue=[]; renderServe(); $("bCatch").style.display="none";
  settleDebts();
  const ox = opexToday(), tax = iuran(today.income), opex = ox.sewa+ox.listrik+ox.gaji;
  me.money -= opex + tax; today.cost += opex + tax; L("wage",ox.gaji); L("opex",ox.sewa+ox.listrik); L("tax",tax);
  me.cond = Math.max(0, cond() - (me.lvl<5?3:6)); if(cond()<50) notify(`🔧 Kondisi peralatan ${cond()}%. Servis di Kelola supaya pelayanan tidak lambat.`, "bad", "servis");
  me.fans += Math.floor(today.sold/15); me.viral = clamp(me.viral*0.8,0,100);
  if(today.lost > today.served && today.served>0) me.rating = clamp(me.rating-0.05,0,5);
  const profit = today.income - today.cost;
  gainXp(15 + Math.max(0,profit)/2000);
  const l=LG(); l.days++; if(!l.best||profit>l.best.p) l.best={d:me.day,p:profit}; if(!l.worst||profit<l.worst.p) l.worst={d:me.day,p:profit};
  dAdd("days",1); if(profit>0) dAdd("profitDays",1);
  const dayNo = me.day; me.day++;
  if(!sb) localProject(tax);
  const res = await serverCall("submit_day", {p_income:Math.round(today.income), p_cost:Math.round(today.cost), p_sold:today.sold, p_xp:today.xp,
    p_rating:me.rating, p_fans:me.fans, p_viral:me.viral, p_tax:tax});
  saveProgress(); saveLocal(); renderHUD();
  const rank = serverRankOf(me.uid);
  const R = {dayNo, auto, profit, ox, tax, rank, items:today.items||{}, income:today.income, cost:today.cost, sold:today.sold, served:today.served, lost:today.lost, ok:res.ok};
  sfx("bell");
  const i = await ask(receiptHTML(R), [{l:wasOpen?"Lanjut buka hari ke-"+(dayNo+1):"Lanjut"},{l:"📤 Bagikan struk", sec:true}]);
  if(i===1) shareReceipt(R);
  today = newToday(); if(auto) gameMin = 0; NEWS_TODAY = makeNews(); rollDayEvent(); showNews(); paused = false; closing = false;
  rollIncident();
  if(wasOpen && auto && totalStock()>0) shopOpen = true; renderPanels();
}
function receiptLines(R){
  const b=curBiz(), top=Object.entries(R.items).sort((a,c)=>c[1]-a[1]).slice(0,4).map(([id,q])=>{ const p=b.prods.find(x=>x.id===id); return p?[`${q}x ${p.n}`, rp(q*price(p))]:null; }).filter(Boolean);
  const best = top[0] ? top[0][0].replace(/^\d+x /,"") : "-";
  return {top, best};
}
function receiptHTML(R){
  const {top,best}=receiptLines(R), d=wibNow(), tgl=d.toISOString().slice(0,10).split("-").reverse().join("/");
  const row=(a,b,c)=>`<div class="rr ${c||""}"><span>${a}</span><span>${b}</span></div>`;
  return `<div class="struk"><div class="sc">${esc(curBiz().e)} ${esc(me.name||"Tokoku").toUpperCase()}</div><div class="sc small">${esc(me.province||CURRENT_PROV)} · Kampung Cuan</div>
    <div class="sc small">${tgl} · HARI KE-${R.dayNo}${R.auto?" · 00.00":""}</div><div class="dash"></div>
    ${top.map(t=>row(esc(t[0]),t[1])).join("")||row("(belum ada penjualan)","")}<div class="dash"></div>
    ${row("OMZET",rp(R.income),"b")}${row("Modal & kulakan","−"+rp(R.cost-R.ox.sewa-R.ox.listrik-R.ox.gaji-R.tax))}${row("Sewa tempat","−"+rp(R.ox.sewa))}${row("Listrik","−"+rp(R.ox.listrik))}
    ${R.ox.gaji?row("Gaji karyawan","−"+rp(R.ox.gaji)):""}${R.tax?row("Iuran kampung","−"+rp(R.tax)):""}<div class="dash"></div>
    ${row("LABA BERSIH",(R.profit<0?"−":"")+rp(Math.abs(R.profit)),"big")}<div class="dash"></div>
    ${row("Pembeli dilayani",R.served)}${row("Barang terjual",R.sold)}${row("Pembeli batal",R.lost)}${row("Terlaris",esc(best))}${row("Peringkat minggu ini","#"+R.rank)}
    <div class="dash"></div><div class="sc small">*** TERIMA KASIH ***<br>main juga di Kampung Cuan</div></div>${R.ok?"":`<p class="mut">Gagal sinkron, akan dicoba lagi.</p>`}`;
}
// ================= KARTU BAGIKAN (gambar saja, untuk story/WA) =================
// teks ajakan + link referal, ikut terkirim setiap kali membagikan gambar
function refShareText(){ const code=me.code&&me.code!=="—"?me.code:"", link=location.origin+location.pathname+(code?"?ref="+code:"");
  return code ? `Main Kampung Cuan bareng aku! 🏪 Pakai kode referal ${code}, kita sama-sama dapat ${rpS(REF_BONUS)}: ${link}` : `Main Kampung Cuan bareng aku! 🏪 ${link}`; }
async function shareImage(c, fname){ const text=refShareText();
  const blob = await new Promise(r=>c.toBlob(r,"image/png")); if(!blob){ toast("Gagal membuat gambar"); return; }
  const file = new File([blob], fname, {type:"image/png"});
  try{ if(navigator.canShare && navigator.canShare({files:[file], text})){ await navigator.share({files:[file], text}); navigator.clipboard?.writeText(text).catch(()=>{}); return; }
    if(navigator.canShare && navigator.canShare({files:[file]})){ navigator.clipboard?.writeText(text).catch(()=>{}); await navigator.share({files:[file]}); toast("Link referal disalin, tempel di caption ya"); return; } }catch(e){ if(e && e.name==="AbortError") return; }
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=fname; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
  navigator.clipboard?.writeText(text).catch(()=>{}); toast("Gambar tersimpan & link referal disalin. Tempel di caption ya 📸");
}
function shareCard(kind, R){
  const W=1080, H=1350, c=document.createElement("canvas"); c.width=W; c.height=H; const g=c.getContext("2d");
  const rnd=(()=>{ let x=(hashN(me.name||"kc")+(R?R.dayNo:7))%2147483647||7; return ()=>(x=x*16807%2147483647)/2147483647; })();
  const pal = kind==="receipt" ? ["#ff9a3c","#e8483b","#7a1f3d"] : ["#3ec9a7","#1f7a8c","#16324f"];
  // latar: gradasi + sinar matahari
  let gr=g.createRadialGradient(W/2,H*0.5,60,W/2,H*0.5,H*0.85); gr.addColorStop(0,pal[0]); gr.addColorStop(0.55,pal[1]); gr.addColorStop(1,pal[2]); g.fillStyle=gr; g.fillRect(0,0,W,H);
  g.save(); g.translate(W/2,H*0.5); g.globalAlpha=0.13; g.fillStyle="#fff"; for(let i=0;i<24;i++){ g.rotate(Math.PI/12); g.beginPath(); g.moveTo(0,0); g.lineTo(-70,-1100); g.lineTo(70,-1100); g.fill(); } g.restore();
  // pola titik batik halus
  g.globalAlpha=0.08; g.fillStyle="#fff"; for(let y=30;y<H;y+=56) for(let x=(y/56%2)*28+20;x<W;x+=56){ g.beginPath(); g.arc(x,y,5,0,7); g.fill(); } g.globalAlpha=1;
  // sorot panggung di bawah toko
  g.fillStyle="#00000033"; g.beginPath(); g.ellipse(W/2,H*0.635,400,86,0,0,7); g.fill();
  const lg=g.createRadialGradient(W/2,H*0.61,10,W/2,H*0.61,420); lg.addColorStop(0,"#fff6"); lg.addColorStop(1,"#fff0"); g.fillStyle=lg; g.beginPath(); g.ellipse(W/2,H*0.61,430,120,0,0,7); g.fill();
  // tokonya
  const st=shopStyle(me), tall=["ruko","joglo"].includes(effShop(st).model), kz=cam.z;
  try{ cam.z=tall?3.9:4.7; withCtx(g,()=>building(W/2, H*(tall?0.64:0.6), st, me.name||"Tokoku", curBiz().e, true, me.lvl, true)); } finally { cam.z=kz; }
  // koin & konfeti
  const coin=(x,y,r,rot)=>{ g.save(); g.translate(x,y); g.rotate(rot); g.scale(1,0.92); g.fillStyle="#b8860b"; g.beginPath(); g.arc(3,4,r,0,7); g.fill(); g.fillStyle="#ffd34d"; g.beginPath(); g.arc(0,0,r,0,7); g.fill(); g.strokeStyle="#fff3b0"; g.lineWidth=r*0.12; g.beginPath(); g.arc(0,0,r*0.72,0,7); g.stroke();
    g.fillStyle="#b8860b"; g.font=`900 ${Math.round(r*0.8)}px Nunito,sans-serif`; g.textAlign="center"; g.textBaseline="middle"; g.fillText("Rp",0,2); g.restore(); };
  const conf=["#ffd34d","#ffffff","#7be0c3","#ff7aa2","#8ec5ff"];
  for(let i=0;i<70;i++){ const x=rnd()*W, y=rnd()*H; if(y>H*0.3&&y<H*0.92&&x>W*0.12&&x<W*0.88) continue; g.save(); g.translate(x,y); g.rotate(rnd()*6); g.fillStyle=conf[i%5]; g.globalAlpha=0.9; g.fillRect(-9,-4,18,8); g.restore(); }
  [[150,420,46,-0.3],[110,880,36,0.2],[970,860,50,-0.2],[900,600,28,0.1],[200,640,26,0.5]].forEach(a=>coin(...a));
  const star=(x,y,r,col)=>{ g.fillStyle=col; g.beginPath(); for(let i=0;i<10;i++){ const a=i*Math.PI/5-Math.PI/2, rr=i%2?r*0.45:r; g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr); } g.closePath(); g.fill(); };
  [[300,300,16],[780,250,12],[960,640,14],[120,700,12],[700,1000,10],[400,1010,12]].forEach(([x,y,r])=>star(x,y,r,"#fff"));
  // judul
  const outline=(t,x,y,size,fill,stroke,w)=>{ g.font=`900 ${size}px Nunito,sans-serif`; g.textAlign="center"; g.textBaseline="alphabetic"; g.lineJoin="round"; g.strokeStyle=stroke; g.lineWidth=w; g.strokeText(t,x,y); g.fillStyle=fill; g.fillText(t,x,y); };
  g.save(); g.translate(W/2,150); g.rotate(-0.03); outline("KAMPUNG CUAN",0,0,104,"#ffd34d","#3a1d0a",22); g.restore();
  outline(kind==="receipt"?"🔥 Warungku lagi laris! 🔥":"🏪 Main ke warungku yuk!",W/2,230,46,"#ffffff","#00000055",10);
  if(kind==="receipt"){
    // stiker struk miring: satu angka besar saja
    g.save(); g.translate(W*0.76,H*0.285); g.rotate(0.12); g.shadowColor="#0005"; g.shadowBlur=24; g.fillStyle="#fffdf2"; g.beginPath(); g.moveTo(-170,-70); g.lineTo(170,-70);
    for(let i=0;i<=10;i++) g.lineTo(170-i*34, 70+(i%2?-12:0)); g.closePath(); g.fill(); g.shadowBlur=0;
    g.fillStyle="#7a1f3d"; g.font="800 30px Nunito,sans-serif"; g.textAlign="center"; g.fillText(`HARI KE-${R.dayNo}`,0,-26); g.fillStyle="#e8483b"; g.font="900 58px Nunito,sans-serif"; g.fillText(rpS(R.income),0,38); g.restore();
  } else {
    // potret pemilik + lencana bintang
    const pc=document.createElement("canvas"); pc.width=pc.height=120; drawPortrait(pc, myLook()); g.save(); g.shadowColor="#0006"; g.shadowBlur=20; g.fillStyle="#fff"; g.beginPath(); g.arc(W*0.17,H*0.25,104,0,7); g.fill(); g.restore();
    g.save(); g.beginPath(); g.arc(W*0.17,H*0.25,94,0,7); g.clip(); g.drawImage(pc,W*0.17-94,H*0.25-94,188,188); g.restore();
    g.fillStyle="#ffd34d"; g.beginPath(); g.roundRect(W*0.17-80,H*0.25+80,160,52,26); g.fill(); g.fillStyle="#3a1d0a"; g.font="900 32px Nunito,sans-serif"; g.textAlign="center"; g.fillText(`Lv ${me.lvl}`,W*0.17,H*0.25+117);
    const stars=Math.round(me.rating||0); for(let i=0;i<5;i++) star(W*0.66+i*62,H*0.25,26,i<stars?"#ffd34d":"#ffffff55");
  }
  // pita nama
  const by=H*0.745; g.save(); g.shadowColor="#0006"; g.shadowBlur=18; g.fillStyle="#fffdf2"; g.beginPath(); g.roundRect(90,by,W-180,kind==="profile"?210:150,34); g.fill(); g.restore();
  g.fillStyle="#2a2118"; g.textAlign="center"; let fs=66; g.font=`900 ${fs}px Nunito,sans-serif`; const nm=`${curBiz().e} ${me.name||"Tokoku"}`; while(g.measureText(nm).width>W-240 && fs>36){ fs-=4; g.font=`900 ${fs}px Nunito,sans-serif`; } g.fillText(nm,W/2,by+80);
  g.font="800 36px Nunito,sans-serif"; g.fillStyle=pal[1];
  if(kind==="profile"){ g.fillText(`${title(me.lvl)} · ${curBiz().n}`,W/2,by+132); g.fillStyle="#6b5a48"; g.fillText(`${provIcon(me.province||CURRENT_PROV)} ${me.province||CURRENT_PROV}`,W/2,by+180); }
  else g.fillText(`${provIcon(me.province||CURRENT_PROV)} ${me.province||CURRENT_PROV}`,W/2,by+128);
  // ajakan
  const cy=H-62; g.fillStyle="#ffd34d"; g.beginPath(); g.roundRect(W/2-450,cy-46,900,80,40); g.fill(); g.fillStyle="#3a1d0a"; g.font="900 34px Nunito,sans-serif"; g.fillText(me.code&&me.code!=="—"?`Kode ajak: ${me.code} ▶ kampungcuan.vercel.app`:"Buka warungmu juga! ▶ kampungcuan.vercel.app",W/2,cy+6);
  return c;
}
function shareReceipt(R){ shareImage(shareCard("receipt", R), `struk-kampung-cuan-hari-${R.dayNo}.png`); }
function shareProfile(){ shareImage(shareCard("profile"), "warung-kampung-cuan.png"); }
// ---- kejadian acak ringan (maks sekali sehari, 12%) ----
const INCIDENTS = [
  {k:"atap", rain:true, t:"☔ Atap bocor kena hujan! Biaya tambal", cost:()=>50000+me.lvl*8000},
  {k:"listrik", t:"⚡ Mati listrik 2 jam! Pembeli sepi sebentar", f:()=>{ me.blackoutUntil=Math.min(23*60, gameMin+120); }},
  {k:"rusak", t:"🔧 Kompor/kulkas ngadat, kondisi peralatan turun 15%", f:()=>{ me.cond=Math.max(0,cond()-15); }},
  {k:"tikus", t:"🐀 Ada tikus di gudang! Beli perangkap & bersih-bersih", cost:()=>30000+me.lvl*3000},
  {k:"banjir", rain:true, t:"🌊 Banjir kecil di depan toko, pembeli berkurang hari ini", f:()=>{ me.floodDay=me.day; }},
];
function rollIncident(){
  if(me.plot<0 || me.lastIncident===me.day || Math.random()>0.12) return; me.lastIncident=me.day;
  const pool=INCIDENTS.filter(x=>!x.rain||NEWS_TODAY.rain), ev=pick(pool);
  if(ev.cost){ const c=ev.cost(); me.money-=c; today.cost+=c; L("loss",c); notify(`${ev.t} ${rpS(c)}`, "bad"); } else { ev.f(); notify(ev.t, "bad"); }
}
// ---- maling: momen reaksi cepat ----
let thief=null, thiefT=0;
function staffMaxLv(){ return staff().reduce((m,x)=>Math.max(m,x.lv||1),0); }
function stealStart(w){
  const p=w.want, n=Math.min(w.qty, stockOf(p.id)); if(n<=0){ leave(w,"🤷"); return; }
  silentStock=true; setStock(p.id, stockOf(p.id)-n); silentStock=false; w.stolen=n; w.state="flee"; w.bubble="💨"; w.bt=12; w.tx=DOOR.x; w.ty=DOOR.y; w.fast=false;
  if(scene==="shop" && !visiting && !document.hidden){ thief=w; thiefQ=mathQuiz(); thiefT=thiefQ.limit; thiefSig=""; markTip("thief"); renderCatch(); sfx("alarm"); buzz([60,40,60]); }
  else if(staff().length && Math.random() < (staffMaxLv()>=5?0.8:0.5)){ silentStock=true; setStock(p.id, stockOf(p.id)+n); silentStock=false; w.stolen=0; notify(`👮 ${staff()[0].name} menangkap maling di tokomu! Barang aman.`, "claim"); }
  else { L("loss", n*p.buy); notify(`🥷 Maling kabur bawa ${n} ${p.e} dari tokomu!`, "bad"); }
}
// soal satu angka: penjumlahan, pengurangan, perkalian, pembagian
var thiefQ=null, thiefSig="";
function mathQuiz(){ const r=k=>1+Math.floor(Math.random()*k), op=pick(["+","−","×","÷"]); let a,b,ans;
  if(op==="+"){ a=r(9); b=r(9); ans=a+b; } else if(op==="−"){ a=r(9); b=r(a); ans=a-b; } else if(op==="×"){ a=r(9); b=r(9); ans=a*b; }
  else { const P=[[2,1],[2,2],[3,1],[3,3],[4,1],[4,2],[4,4],[5,1],[5,5],[6,1],[6,2],[6,3],[6,6],[7,1],[7,7],[8,1],[8,2],[8,4],[8,8],[9,1],[9,3],[9,9]]; [a,b]=pick(P); ans=a/b; }
  const opts=new Set([ans]); while(opts.size<4){ const d=ans+pick([-3,-2,-1,1,2,3,4,-4,10,-10]); if(d>=0) opts.add(d); }
  return {q:`${a} ${op} ${b}`, ans, opts:[...opts].sort(()=>Math.random()-0.5), limit:10}; }
$("bCatch").onclick=()=>{};
function renderCatch(){ $("bCatch").style.display="none"; const el=$("thCard"); if(!el) return;
  if(!thief || !thiefQ){ if(el.className!=="thcard"){ el.className="thcard"; thiefSig=""; } return; }
  if(thiefSig!==thiefQ.q){ thiefSig=thiefQ.q; el.className="thcard on";
    el.innerHTML=`<div class="tht">🥷 Ada maling!</div><div class="thtime"><span>${Math.ceil(thiefT)}s</span></div><div class="thq"><small>Jawab cepat untuk menangkap ${esc(thief.name)}:</small><b>${thiefQ.q} = ?</b></div><div class="thopts">${thiefQ.opts.map(v=>`<button data-th="${v}">${v}</button>`).join("")}</div><div class="rwbar"><i style="width:100%"></i></div>`; }
  const t=el.querySelector(".thtime span"), b=el.querySelector(".rwbar i"); if(t) t.textContent=Math.ceil(thiefT)+"s"; if(b) b.style.width=(thiefT/thiefQ.limit*100)+"%"; }
$("thCard").addEventListener("pointerdown", e=>{ const b=e.target.closest("[data-th]"); if(!b||!thief) return; e.preventDefault();
  if(+b.dataset.th===thiefQ.ans) catchThief(); else { b.classList.add("no"); thiefEscape(`❌ ${thiefQ.q} = ${thiefQ.ans}. Malingnya kabur!`); } });
function tapThief(){}
function catchThief(){ if(!thief) return; const w=thief, p=w.want; thief=null; thiefQ=null; renderCatch();
  silentStock=true; setStock(p.id, Math.min(capOf(p.id), stockOf(p.id)+(w.stolen||0))); silentStock=false; w.stolen=0; w.bubble="😵"; w.bt=2; w.fast=false; w.state="out"; w.tx=DOOR.x; w.ty=DOOR.y;
  gainXp(20); me.fans++; sfx("claim"); buzz(30); if(scene==="shop"){ const s=toScreen(w.x,w.y); floatText(s.x,s.y-60*cam.z,"Ketangkep!"); }
  notify(pick([`😂 ${w.name} ketangkep! Barang kembali, +1 penggemar.`,`😂 Maling ketangkep, akhirnya minta maaf. Barang kembali!`,`😂 Maling kepleset kulit pisang. Barang kembali!`]), "claim"); }
function thiefEscape(msg){ const w=thief; thief=null; thiefQ=null; renderCatch(); if(w){ w.fast=true; if(w.stolen){ L("loss", w.stolen*w.want.buy); sfx("bad"); notify(msg||`😭 Maling kabur bawa ${w.stolen} ${w.want.e}!`, "bad"); } } }
function tickThief(dt){ if(!thief) return; thiefT-=dt; if(thiefT<=0 || thief.state!=="flee") thiefEscape(); else renderCatch(); }
async function saveProgress(){ if(sb&&session) try{ await sb.rpc("save_progress",{p:{prog:me.prog, ledger:me.ledger, lastLedger:me.lastLedger||null, debts:me.debts||[], staff:me.staff||[], interior:me.interior||null, clock:gameMin, wasOpen:shopOpen, lastSeen:Date.now(), stock:me.stock, priceP:me.priceP, cap:me.cap||{}, promos:me.promos||{}, regulars:(me.regulars||[]).slice(0,12), cosmetics:me.cosmetics||[], streak:me.streak||null, cond:cond(), hypeUntil:me.hypeUntil||0, kampungBuff:me.kampungBuff||0, autoMin:me.autoMin||{}, autoOff:me.autoOff||{}, menus:me.menus||{}, display:me.display||{}, layout:me.layout||null}}); }catch(e){} }

// ================= PEMBELI (NPC 2D di dalam toko) =================
const SKIN=["#f1c27d","#e0ac69","#c68642","#8d5524","#ffdbac"], HAIR=["#2b1d14","#4a2f1d","#1b1b1b","#6b4a2b"], SHIRT=["#e74c3c","#3498db","#27ae60","#f39c12","#9b59b6","#16a085","#e84393","#2d3436","#fdcb6e"], PANTS=["#34495e","#2c3e50","#7f8c8d","#6d4c41","#1e3799"];
const pick=a=>a[Math.floor(Math.random()*a.length)];
const newLook=()=>{ const fem=Math.random()<0.5, r=Math.random;
  const l={skin:pick(SKIN), hair:pick(HAIR), shirt:pick(SHIRT), pants:pick(PANTS), kid:r()<0.15, old:r()<0.12, shoes:pick(["#222","#5d4037","#fafafa","#c62828","#1565c0"]),
    hs: fem ? pick(["panjang","panjang","kuncir","pendek"]) : pick(["pendek","pendek","jabrik","botak"]),
    hijab: fem && r()<0.5 ? pick(["#e84393","#74b9ff","#a29bfe","#55efc4","#fab1a0","#2d3436","#8d6e63","#fff59d"]) : null,
    skirt: fem && r()<0.45, glasses: r()<0.14, stripe: r()<0.18 ? pick(["#ffffff","#2d3436","#ffcf3f"]) : null, bag: r()<0.2 ? pick(["#37474f","#8d6e63","#c62828","#1565c0"]) : null};
  if(!fem && l.old && r()<0.5) l.peci=true; else if(!fem && r()<0.18) l.cap=pick(["#c8643b","#1565c0","#2d3436","#27ae60","#f1c40f"]);
  return l; };
const TYPE_LOOK = {pelajar:()=>({shirt:"#ffffff", pants:pick(["#c62828","#1e3799","#757575"]), tie:pick(["#c62828","#1e3799","#757575"]), bag:pick(["#1565c0","#c62828","#37474f"]), kid:Math.random()<0.5}),
  pekerja:()=>({shirt:pick(["#90caf9","#ffffff","#b0bec5"]), pants:"#263238", tie:pick(["#263238","#7b1fa2","#c62828"]), glasses:Math.random()<0.3}),
  ojol:()=>({helm:"#2e7d32", shirt:"#2e7d32", pants:"#263238", stripe:null}), bapak:()=>({peci:Math.random()<0.5, shirt:"#8d4b1e", stripe:"#f4c96b", old:Math.random()<0.4}),
  turis:()=>({skin:"#ffdbac", hair:pick(["#d4a017","#b5651d","#e0c068"]), cap:"#ffffff", glasses:true, bag:"#8d6e63", hijab:null}), konten:()=>({glasses:Math.random()<0.5, shirt:pick(["#e84393","#000000","#ffeb3b"])}),
  maling:()=>({shirt:"#212121", pants:"#212121", cap:"#212121", glasses:"hitam", hijab:null, skirt:false}), anak:()=>({hijab:pick(["#e84393","#a29bfe","#2d3436"]), skirt:true})};
const patienceMax = () => me.lvl>=10 ? 14 : 10;
const CTYPES = [
  {k:"pelajar", n:"Pelajar", act:"🎒", w:20, qty:[1,1], kid:true, pat:1.2, loyal:0.05},
  {k:"ibu", n:"Ibu belanja", act:"🛒", w:17, qty:[2,3], hijab:0.6, browse:2.2},
  {k:"pekerja", n:"Karyawan", act:"💼", w:15, qty:[1,2], pat:0.8},
  {k:"bapak", n:"Bapak santai", act:"📰", w:10, qty:[1,2], browse:2.6, old:0.4},
  {k:"nelpon", n:"Sambil nelpon", act:"📱", w:8, qty:[1,1], browse:3},
  {k:"ojol", n:"Abang ojol", act:"🛵", w:7, qty:[3,5], pat:0.7, cap:"#27ae60"},
  {k:"turis", n:"Turis", act:"🗺️", w:4, qty:[1,3], tip:20},
  {k:"konten", n:"Konten kreator", act:"📸", w:4, qty:[1,1], viral:6, browse:2.4},
  {k:"anak", n:"Ibu + anak", act:"🧸", w:6, qty:[1,2], withKid:true},
  {k:"utang", n:"Tetangga mau ngutang", act:"🙏", w:0, qty:[1,3]},
  {k:"maling", n:"Maling", act:"🥷", w:1.6, qty:[1,3], pat:2},
  {k:"palsu", n:"Pembeli mencurigakan", act:"🕶️", w:0, qty:[1,1]},
  {k:"tumpah", n:"Anak aktif", act:"💥", w:0, qty:[1,1], kid:true},
];
const NAMES=["Pak Asep","Bu Imas","Kang Dadang","Teh Euis","Mang Ujang","Bi Iyah","Neng Rina","Aa Dede","Ceu Popon","Pak Oman","Dek Fajar","Mas Bayu"];
function boostMult(){ let p=0; if((me.hypeUntil||0)>=me.day) p+=60; if((me.kampungBuff||0)===me.day) p+=15; p += 5*projectsDone(); if((me.floodDay||0)===me.day) p-=40; if(gameMin<(me.blackoutUntil||-1)) return 0.05; for(const pr of PROMOS){ if(pr.perm ? owns("promo_"+pr.id) : (me.promos||{})[pr.id]>=me.day) p+=pr.pct; } p += TIERS[shopTier(me)].pct; return 1+p/100; }
function shopTier(p){ return clamp((p.shop&&p.shop.tier)||0,0,TIERS.length-1); }
const BAD = new Set(["utang","palsu","tumpah","maling"]);
function pickType(){ today.spawn=(today.spawn||0)+1;
  const nT=today.thief||0, firstThief = !tipSeen("thief") && today.spawn>=6 && nT===0, dailyThief = nT<3 && today.spawn >= 10 + nT*14 && Math.random()<0.12 && !rewelGame && !thief && queue.length<4;
  if((firstThief||dailyThief) && scene==="shop" && !visiting && me.plot>=0 && tutStep<0){ today.thief=(today.thief||0)+1; today.bad=(today.bad||0)+1; return CTYPES.find(c=>c.k==="maling"); }
  const evT = dayEventType(); if(evT && Math.random()<0.55){ const t=CTYPES.find(c=>c.k===evT); if(t) return t; }
  let t=pickType0(); if(BAD.has(t.k)){ if((today.bad||0)+1 > Math.floor(today.spawn*0.05)) { let g; do g=pickType0(); while(BAD.has(g.k)); t=g; } else today.bad=(today.bad||0)+1; } return t; }
function pickType0(){ const tot=CTYPES.reduce((s,t)=>s+t.w,0); let r=Math.random()*tot; for(const t of CTYPES){ r-=t.w; if(r<=0) return t; } return CTYPES[0]; }
function spawnCustomer(){
  const pl = prodsNow(); if(!pl.length) return; const want = pl[Math.floor(Math.random()*pl.length)], s = shelfOf(want.id);
  const ty = pickType();
  const look = Object.assign(newLook(), TYPE_LOOK[ty.k]?TYPE_LOOK[ty.k]():{}); if(ty.kid) look.kid=true; if(ty.hijab && Math.random()<ty.hijab) look.hijab=pick(["#e84393","#74b9ff","#a29bfe","#2d3436"]); if(ty.old && Math.random()<ty.old) look.old=true; if(ty.cap) look.cap=ty.cap;
  const qty = ty.qty[0]+Math.floor(Math.random()*(ty.qty[1]-ty.qty[0]+1));
  const fem=!!(look.hijab||look.skirt||look.fem||Math.random()<0.45);
  walkers.push({x:DOOR.x, y:DOOR.y, tx:s.x, ty:s.y+0.7, look, fem, face:chibiFace(look,fem), state:"in", want, qty, type:ty, name:randName(fem), ph:Math.random()*6, bubble:null, bt:0, t:0});
  if(ty.withKid){ const kl=newLook(); kl.kid=true; walkers.push({x:DOOR.x+0.3, y:DOOR.y+0.2, tx:s.x+0.4, ty:s.y+0.9, look:kl, state:"tag", follow:walkers[walkers.length-1], ph:0, bubble:null, bt:0, t:0}); }
}
function UI(n){ return `assets/ui/${n}.webp`; }
function uimg(n,c){ return `<img src="${UI(n)}" alt="" draggable="false"${c?` class="${c}"`:""}>`; }
function chibiFace(look, fem){ const L=look||{};
  const set = L.hijab ? ["h_p4","face_hijab"] : L.old ? (fem?["h_c5"]:["h_c6","face_kakek"]) : L.kid ? (fem?["h_c4"]:["h_c3","h_s4"]) : fem ? ["h_c2","h_c4","face_girl","h_p2"] : ["h_c1","face_boy","budi","h_p1","h_p3","h_s3"];
  return pick(set); }
function leave(w, bubble){ w.state="out"; w.bubble=bubble; w.bt=1.6; w.tx=DOOR.x; w.ty=DOOR.y; }
// Kasir 1 selalu dilayani pemain (interaktif). Kasir 2 & 3 = karyawan NPC (otomatis), maksimal 2.
const NPC_KASIR_MAX = 2, NPC_KASIR_LV = [10, 25];
function staff(){ return (me.staff||[]).slice(0, NPC_KASIR_MAX); }
function counterCount(){ return 1 + staff().length; }
function openCounters(){ return [0, ...staff().map((_,i)=>i+1)]; }
// pembeli melihat antrean: VIP lebih suka kasir pemain; pembeli biasa memilih antrean terpendek (seri -> kasir pemain)
function playerAway(){ return scene!=="shop" || !!visiting || document.hidden; }
function chooseCounter(w){ const oc=openCounters(), qn=c=>queue.filter(q=>(q.counter||0)===c).length;
  if(playerAway() && oc.length>1){ let best=1, bn=1e9; for(const c of oc.slice(1)){ const k=qn(c); if(k<bn){bn=k;best=c;} } return best; }
  if(w && w.tier==="vip" && qn(0) < 4) return 0;
  let best=0, bn=qn(0); for(const c of oc){ const k=qn(c); if(k<bn){bn=k;best=c;} } return best; }
function comfort(){ const it=me.interior?.items||[], pl=me.interior?.placed||{}; return 1 + skinPat() + (it.includes("kipas")?0.05:0) + (it.includes("tv")?0.10:0) + (it.includes("ac")?0.15:0) + (pl.sofa?0.05:0) + (pl.kursipijat?0.05:0); }
function layoutQueue(){ const idx=[0,0,0]; queue.forEach(w=>{ const c=w.counter||0, q=queueSpot(c, idx[c]++); w.tx=q.x; w.ty=q.y; }); }
function serveOne(c){
  let i = queue.findIndex(w=>(w.counter||0)===(c||0) && !w.lock);
  if(i<0 && playerAway()) i = queue.findIndex(w=>(w.counter||0)===0);   // pemain sedang pergi: karyawan ambil alih antrean kasir 1
  if(i<0) return false; const w=queue[i]; w.lock=false;
  for(const o of (w.order||[])){ o.got = Math.max(o.got, Math.min(o.need, stockOf(o.id)-reservedOf(o.id,w))); }   // karyawan mengambilkan semua barang yang ada
  if(ordGot(w)===0){ queue.splice(i,1); today.lost++; L("lost",1); leave(w,"😞"); layoutQueue(); renderServe(); return true; }
  for(const o of (w.order||[])) o.need=o.got;
  finishOrder(w, true); return true; }   // kasir NPC: stabil, tanpa bonus pelayanan
function afterSale(w,res){
  const ok = res==="💰"||res==="🤑"||res==="📸", f = w.patMax ? w.patience/w.patMax : 0.5;
  if(ok && scene==="shop" && !visiting){ const s=toScreen(w.x,w.y); floatText(s.x, s.y-60*cam.z, "+"+rpS(w.paid||0)); coinFly(s.x, s.y-40*cam.z, 3); sfx("coin"); buzz(12); }
  if(!ok) return;
}
// ================= SISTEM PESANAN v23: pesanan multi-item · panel Kasir · pelanggan rewel =================
// Pelanggan minta 1–4 barang. Pemain mengisi pesanan pelanggan terdepan di Kasir 1 dengan mengetuk menunya.
// Kasir (karyawan) otomatis melayani antrean lain. 25% pelanggan jadi rewel sekali (mini game 3–5 detik).
const NAMA_L = ["Ujang","Asep","Dadang","Budi","Joko","Agus","Bayu","Rizky","Fajar","Dimas","Hendra","Yusuf","Slamet","Wayan","Made","Komang","Andi","Rahmat","Iwan","Teguh","Bambang","Herman","Rudi","Eko","Dedi","Arif","Gilang","Ilham","Faisal","Rendi","Taufik","Wahyu","Yoga","Hasan","Imam","Putu","Daeng","Ucok","Togar","Robert"];
const NAMA_P = ["Siti","Euis","Rina","Lilis","Sari","Dewi","Ani","Wati","Yuli","Nur","Putri","Ayu","Intan","Rani","Dian","Fitri","Lestari","Maya","Novi","Ratna","Tini","Imas","Popon","Iyah","Neneng","Ketut","Nyoman","Wulan","Indah","Mega","Citra","Rosa","Butet","Uni","Nining","Desi","Yanti","Eka","Sinta","Ningsih"];
const SAPA_L = ["Pak","Mas","Kang","Bang","Aa","Om","Dek","Bli","Uda","Cak"], SAPA_P = ["Bu","Mbak","Teh","Neng","Kak","Ceu","Dek","Uni","Mbok","Tante"];
function randName(fem){ let n; for(let i=0;i<6;i++){ n = fem ? `${pick(SAPA_P)} ${pick(NAMA_P)}` : `${pick(SAPA_L)} ${pick(NAMA_L)}`; if(!walkers.some(w=>w.name===n) && !(txHist[0]&&txHist[0].name===n)) break; } return n; }
function randStaffName(){ const used=(me.staff||[]).map(s=>s.name); let n, k=0; do n=Math.random()<0.5?pick(NAMA_L):pick(NAMA_P); while(used.includes(n) && ++k<30); return n; }
const TIER = {biasa:{n:"Pelanggan biasa", e:"🙂"}, borongan:{n:"Borongan", e:"📦"}, vip:{n:"VIP", e:"👑", pay:1.25, xp:2}};
// base = detik sabar menunggu di antrean, mini = detik untuk memilih saat rewel
const TRAIT = {sabar:{n:"Sabar", c:"#3b82c4", pat:1.35, base:45, mini:25}, buru:{n:"Buru-buru", c:"#e67e22", pat:0.7, base:30, mini:20}, cerewet:{n:"Cerewet", c:"#c0392b", pat:1, base:38, mini:20, rewel:0.1}, loyal:{n:"Pelanggan loyal", c:"#8e44ad", pat:1.4, base:50, mini:25}};
const KASIR_ROLE = ["Kamu · bonus pelayanan","Karyawan · otomatis","Karyawan · otomatis"];
// hiasan & perabot membuat pembeli lebih tenang: tiap item mengurangi peluang rewel (maks. −30%)
const CALM = {tanaman:2, jam:1, poster:1, kipas:4, tv:6, ac:8, lampu:2, lukisan:2, wayang:2, cermin:2, ledstrip:2, neonopen:2,
  meja:3, potbesar:2, dispenser:4, rakhias:1, kucingemas:2, sofa:5, akuarium:4, banner:1, gerobakkopi:4, kursipijat:6, arcade:4, jukebox:4};
function calmPct(owner){ const o=owner||me, it=(o===me?me.interior?.items:o.interior?.items)||[], pl=(o===me?me.interior?.placed:o.interior?.placed)||{};
  let p=0; for(const id of it) p+=CALM[id]||0; for(const id of Object.keys(pl)) if(pl[id]) p+=CALM[id]||0; return Math.min(30,p); }
// rating: naik makin pelan saat mendekati 5 (sulit mentok), turun stabil saat pelanggan kecewa
function rateUp(x){ const r=+me.rating||0, k=clamp((5-r)/2,0.08,1), d=x*k; me.rating=clamp(r+d,0,5); return d; }
function rateDown(x){ me.rating=clamp((+me.rating||0)-x,0,5); return x; }
function rewelChance(w){ return clamp(0.5 - calmPct()/100 + (TRAIT[w.trait]?.rewel||0) + (me.rating<2?0.1:0), 0.15, 0.7); }   // dihitung sekali per pelanggan
function makeOrder(w){ const pl=prodsNow().filter(p=>stockOf(p.id)>0); const all=pl.length?pl:prodsNow(); if(!all.length) return [];
  const ty=w.type, bor = ty.qty[1]>=3 || Math.random()<0.08, vip = !bor && Math.random() < 0.04 + me.rating*0.012;
  w.tier = vip ? "vip" : bor ? "borongan" : "biasa";
  w.trait = ty.pat && ty.pat<0.9 ? "buru" : ty.pat && ty.pat>1.1 ? "sabar" : pick(["sabar","sabar","buru","cerewet","loyal"]);
  const distinct = w.tier==="biasa" ? (Math.random()<0.55?1:2) : Math.min(all.length, 2+(Math.random()<0.4?1:0));
  const pickFrom=[...all].sort(()=>Math.random()-0.5).slice(0,Math.max(1,distinct)); if(w.want && !pickFrom.includes(w.want) && all.includes(w.want)) pickFrom[0]=w.want;
  let total=0; const order=pickFrom.map(p=>{ const n = w.tier==="borongan" ? 2+Math.floor(Math.random()*3) : (Math.random()<0.25?2:1); total+=n; return {id:p.id, need:n, got:0}; });
  while(w.tier==="biasa" && total>3){ const o=order.find(x=>x.need>1); if(!o) break; o.need--; total--; }
  while(total>(w.tier==="borongan"?10:4)){ const o=order.reduce((a,b)=>b.need>a.need?b:a); o.need--; total--; }
  w.want = curBiz().prods.find(p=>p.id===order[0].id); w.qty = order.reduce((s,o)=>s+o.need,0); return order; }
const ordNeed = w => (w.order||[]).reduce((s,o)=>s+o.need,0), ordGot = w => (w.order||[]).reduce((s,o)=>s+o.got,0);
const ordDone = w => (w.order||[]).every(o=>o.got>=o.need);
const prodById = id => curBiz().prods.find(p=>p.id===id);
// pelanggan yang sedang dilayani pemain di Kasir 1
function kasirCust(){ if(scene!=="shop"||visiting) return null; const k=queue.find(w=>w.lock); if(k) return k; return queue.find(w=>(w.counter||0)===0 && !w.staffBusy) || null; }
var kasirMin=false, kasirSig="", rewelGame=null, txT=0, kasirTab="aktif", txHist=[];
function clockStr(){ return  `${String(Math.floor(gameMin/60)%24).padStart(2,"0")}.${String(Math.floor(gameMin%60)).padStart(2,"0")}`; }
function fillItem(id){ const w=kasirCust(); if(!w || rewelGame) return; w.lock=true; const p=prodById(id);
  const line=(w.order||[]).find(o=>o.id===id && o.got<o.need);
  if(!line){ w.patience=Math.max(0.5,w.patience-0.5); sfx("bad"); buzz(25); kasirFloat("Bukan itu! 🙅"); renderKasir(true); return; }
  if(stockOf(id) - reservedOf(id, w) <= 0){ toast(`📦 Stok ${p.n} habis! Kulakan dulu atau tekan "Habis" di pesanan.`); sfx("bad"); return; }
  line.got++; sfx("click"); buzz(10); target={x:BEHIND.x, y:BEHIND.y};
  if(ordDone(w)) return finishOrder(w);
  if(w.rewel && !w.miniDone && tutStep<0 && !document.querySelector(".panel.on, .modal.on") && !layoutMode) startRewel(w);
  renderKasir(true); }
function reservedOf(id, except){ return queue.reduce((s,q)=>s+(q!==except&&q.lock?((q.order||[]).find(o=>o.id===id)?.got||0):0),0); }
function dropLine(id){ const w=kasirCust(); if(!w) return; const line=w.order.find(o=>o.id===id); if(!line) return; line.need=line.got; w.lock=true;
  rateDown(0.008); kasirFloat("Yah, habis ya… 😕");
  if(ordNeed(w)===0){ queue.splice(queue.indexOf(w),1); today.lost++; L("lost",1); leave(w,"😞"); layoutQueue(); renderServe(); renderKasir(true); return; }
  if(ordDone(w)) return finishOrder(w); renderKasir(true); }
function finishOrder(w, byStaff){ const i=queue.indexOf(w); if(i>=0) queue.splice(i,1); w.lock=false;
  const f = w.patMax ? w.patience/w.patMax : 0.5, r0=me.rating; const res=sell(w);
  if(!byStaff && (res==="💰"||res==="🤑"||res==="📸") && f>0.6 && Math.random()<0.25) rateUp(0.006);   // pelayanan cepat oleh pemain
  w.tipP=0; if(!byStaff && w.paid){ const pct = 0.05 + (f>0.6?0.07:0) + (w.tier==="vip"?0.08:0), tip=Math.round(w.paid*pct/100)*100;   // tip hanya dari kasir pemain
    if(tip>0){ me.money+=tip; today.income+=tip; L("income",tip); w.paid+=tip; w.tipP=tip; }
    if(f>0.6 && Math.random()<(w.trait==="loyal"?0.6:0.25)) me.fans++; }
  afterSale(w,res); leave(w, f>0.6?"😍":res); layoutQueue(); renderServe(); renderHUD(); renderPanels();
  if(w.paid){ txHist.unshift({name:w.name, face:w.face||"face_boy", n:ordGot(w), paid:w.paid, by:byStaff?"Karyawan":"Kamu", t:clockStr()}); txHist.length=Math.min(txHist.length,12); }
  if(!byStaff && w.paid){ txCard(w, me.rating-r0); me.kasirSeen=(me.kasirSeen||0)+1; } renderKasir(true); return true; }
function kasirFloat(t){ const el=$("kasir"); if(!el) return; const r=el.getBoundingClientRect(); floatText(r.left+r.width/2, r.top+40, t); }
function txCard(w, dr){ const el=$("txCard"); if(!el) return; txT=3.2;
  el.innerHTML=`${uimg(w.fem?"happy_girl":"x_happy","txf")}<b>Transaksi Berhasil!</b><div class="row2"><span>${esc(w.name)}</span><span>${ordGot(w)} item</span></div><div class="row2"><span>Total Pendapatan</span><b class="num">+${rpS(w.paid||0)}</b></div>${w.tipP?`<div class="row2"><span>Tip pelayanan</span><b class="num">+${rpS(w.tipP)}</b></div>`:""}${Math.abs(dr)>=0.005?`<div class="row2"><span>Rating Warung</span><b>${dr>0?"+":""}${dr.toFixed(2)} ⭐</b></div>`:""}<button class="go txok" data-txok="1">Oke</button>`;
  el.className="txcard on"; }
$("txCard").addEventListener("pointerdown", e=>{ e.preventDefault(); txT=0; $("txCard").className="txcard"; });   // ketuk kartu atau tombol Oke = tutup
// ---- mini game pelanggan rewel ----
function startRewel(w){ w.miniDone=true; const pl=prodsNow(); const open=w.order.filter(o=>o.got<o.need);
  const complain = open.length && Math.random()<0.5; let good;
  if(complain) good=prodById(pick(open).id); else { const c=pl.filter(p=>stockOf(p.id)-reservedOf(p.id,w)>((w.order.find(o=>o.id===p.id)||{}).need||0)); good = c.length?pick(c):prodById(pick(w.order).id); }
  const others=[...pl.filter(p=>p.id!==good.id)].sort(()=>Math.random()-0.5);
  const fake=curBiz().prods.filter(p=>p.id!==good.id && !others.includes(p)).sort(()=>Math.random()-0.5);
  const opts=[good, ...[...others, ...fake].slice(0,2)].sort(()=>Math.random()-0.5);
  const lines = complain ? [`Lho, ${good.n.toLowerCase()}nya mana? Cepetan dong!`, `Kok ${good.n.toLowerCase()} belum ada sih? Saya buru-buru!`, `Mas, ${good.n.toLowerCase()} jangan lupa ya! Cepetan!`]
                         : [`Eh, tambah ${good.n.toLowerCase()} satu ya! Cepetan!`, `Sekalian ${good.n.toLowerCase()} deh, cepet ya!`, `Aduh lupa, ${good.n.toLowerCase()} satu lagi dong!`];
  const limit=TRAIT[w.trait]?.mini||20; rewelGame={w, good, opts, complain, limit, left:limit, say:pick(lines)}; kasirTab="aktif"; sfx("bell"); buzz([40,30,40]); renderKasir(true); }
function rewelPick(id){ const g=rewelGame; if(!g) return; rewelGame=null; const w=g.w, el=g.limit-g.left;
  if(id===g.good.id){ if(g.complain){ const l=w.order.find(o=>o.id===id&&o.got<o.need); if(l && stockOf(id)-reservedOf(id,w)>0) l.got++; }
      else { const l=w.order.find(o=>o.id===id); if(l) l.need++; else w.order.push({id, need:1, got:0}); }
    if(el <= g.limit*0.5){ const d=rateUp(0.015); w.bubble="🥰"; w.bt=1.5; rewelResult(true, "Pelanggan puas! Cepat banget ❤️", `+${d.toFixed(3)} ⭐ Rating Warung`, w); }
    else rewelResult(true, "Oke deh, makasih ya 🙂", "Pesanan benar · rating tetap", w); }
  else { rateDown(0.02); w.patience*=0.9; w.bubble="😤"; w.bt=1.5; rewelResult(false, id?"Hmm… kurang pas deh.":"Kelamaan! Pelanggan kesal.", "−0.020 ⭐ Rating Warung", w); }
  renderHUD(); if(ordDone(w)) finishOrder(w); else renderKasir(true); }
let rewelMsg=null;
var rwRes=null;
function rewelResult(ok, t, s, w){ rewelMsg={ok,t,s,left:1.6}; rwRes={ok,t,s,fem:!!(w&&w.fem),left:2.4}; rwSig=""; sfx(ok?"claim":"bad"); buzz(ok?[20,40,20]:[80]); }
// ---- tampilan panel Kasir ----
function renderKasir(force){ const el=$("kasir"); if(!el) return;
  const w=kasirCust(), inShop = scene==="shop" && !visiting && !layoutMode && !document.querySelector(".panel.on"), show = inShop && (w || rewelMsg || (kasirTab==="riwayat" && shopOpen));
  renderRewel(inShop); renderStats(inShop);
  if(!show){ if(el.className!=="kasir"){ el.className="kasir"; kasirSig=""; } $("bServe").classList.remove("hid"); return; }
  $("bServe").classList.add("hid");
  const sig=[kasirMin, kasirTab, txHist.length, txHist[0]&&txHist[0].paid, w&&w.name, w&&JSON.stringify(w.order), rewelMsg&&rewelMsg.t, queue.filter(q=>(q.counter||0)===0).length, prodsNow().map(p=>stockOf(p.id)).join()].join("|");
  if(!force && kasirPress && Date.now()-kasirPress<900) return;
  if(!force && sig===kasirSig){ if(w){ const tm=el.querySelector(".ktime"); if(tm){ const sec=Math.max(0,Math.ceil(w.patience)), f=w.patMax?w.patience/w.patMax:1; const t=String(sec)+"s"; if(tm.lastChild.textContent!==t) tm.lastChild.textContent=t; tm.classList.toggle("low",f<0.3); } } return; } kasirSig=sig; el.className="kasir on"+(kasirMin?" min":"");
  const nQ=queue.filter(q=>(q.counter||0)===0).length;
  let h=`<div class="kh"><small>Antre ${nQ}${queue.length>nQ?` · lain ${queue.length-nQ}`:""}</small><span>Kasir</span><button class="kx" data-kmin="1" aria-label="${kasirMin?"Buka":"Kecilkan"} panel kasir">${kasirMin?"▲":"▼"}</button></div>`;
  if(!kasirMin) h+=`<div class="ktabs"><button class="sec ${kasirTab==="aktif"?"on":""}" data-ktab="aktif">Pesanan Aktif (${nQ})</button><button class="sec ${kasirTab==="riwayat"?"on":""}" data-ktab="riwayat">Riwayat</button></div>`;
  if(rewelMsg){ h+=`<div class="kres ${rewelMsg.ok?"ok":"bad"}">${uimg(rewelMsg.ok?"e_smile":"e_drop")}<div><b>${esc(rewelMsg.t)}</b><small>${esc(rewelMsg.s)}</small></div></div>`; }
  if(kasirTab==="riwayat" && !kasirMin){
    h+= txHist.length ? `<div class="khist">${txHist.map(t=>`<div class="hrow">${uimg(t.face)}<div class="g">${esc(t.name)}<small>${t.t} · ${t.n} item · ${t.by}</small></div><b class="num">+${rpS(t.paid)}</b></div>`).join("")}</div>` : `<div class="kempty">Belum ada transaksi hari ini.</div>`;
  } else if(w){ const ty=TIER[w.tier]||TIER.biasa, tr=TRAIT[w.trait]||TRAIT.sabar, sec=Math.max(0,Math.ceil(w.patience)), f=w.patMax?w.patience/w.patMax:1;
    if(!w.face) w.face=chibiFace(w.look, w.fem);
    h+=`<div class="kc">${uimg(w.face,"face")}<div class="g"><b>${esc(w.name)}</b><div><span class="tbadge" style="background:${tr.c}">★ ${tr.n}</span> <span class="tbadge t2">${ty.e} ${ty.n}</span></div></div><div class="ktime ${f<0.3?"low":""}">${uimg("timer")}<span>${sec}s</span></div></div>`;
    h+=`<div class="klist">${w.order.map(o=>{ const p=prodById(o.id), st=stockOf(o.id)-reservedOf(o.id,w), done=o.got>=o.need, out=!done && st<=0;
      return `<div class="kl ${done?"done":""}"><span class="e">${p.e}</span><span class="n">${esc(p.n)}</span><span class="q">${o.got}/${o.need}</span>${done?`<span class="ck">✔</span>`:out?`<button class="kdrop" data-kd="${o.id}">Habis</button>`:`<span class="ck no"></span>`}</div>`; }).join("")}</div>
      <div class="kprog"><span>${ordGot(w)} / ${ordNeed(w)} Item</span><div class="pbar"><i style="width:${ordGot(w)/Math.max(1,ordNeed(w))*100}%"></i></div></div>
      <div class="kmenu">${prodsNow().map(p=>{ const st=stockOf(p.id)-reservedOf(p.id,w); return `<button class="km ${st<=0?"empty":""}" data-km="${p.id}"><i class="ks">${st<=0?"habis":st}</i><span class="e">${p.e}</span><span class="kn">${esc(p.n)}</span></button>`; }).join("")}</div>
      ${(me.kasirSeen||0)<5?`<div class="khint">${uimg("bulb")}<span>Pilih menu yang diminta untuk melengkapi pesanan! Salah ketuk = pelanggan makin tidak sabar.</span></div>`:""}`; }
  else if(!kasirMin) h+=`<div class="kempty">Belum ada pembeli di Kasir 1.</div>`;
  el.innerHTML=h; }
// kartu Pelanggan Rewel (terpisah dari panel kasir, seperti konsep Warung Berkah)
var rwSig="";
function renderRewel(inShop){ const el=$("rwCard"); if(!el) return; const g=rewelGame;
  if(!g && rwRes && inShop){ if(innerWidth<=760 && txT>0){ txT=0; $("txCard").className="txcard"; } if(rwSig!=="res"){ rwSig="res"; el.className="rwcard on res "+(rwRes.ok?"ok":"bad");
      el.innerHTML=`<div class="rwt">${rwRes.ok?"Pelanggan Puas!":"Pelanggan Kurang Puas"}</div>${uimg(rwRes.ok?(rwRes.fem?"happy_girl":"x_happy"):(rwRes.fem?"angry_girl":"x_sad"),"rwface")}<div class="rwsay big">${esc(rwRes.t)}<small>${esc(rwRes.s)}</small></div>`; } return; }
  if(!g || !inShop){ if(el.className!=="rwcard"){ el.className="rwcard"; rwSig=""; } return; }
  if(txT>0){ txT=0; $("txCard").className="txcard"; }
  const sig=g.w.name+"|"+g.say; if(sig!==rwSig){ rwSig=sig; el.className="rwcard on";
    el.innerHTML=`<div class="rwt">Pelanggan Rewel!</div><div class="rwtime">${uimg("timer")}<span>${Math.ceil(g.left)}s</span></div>${uimg(g.w.fem?"angry_girl":"x_angry","rwface")}
    <div class="rwsay">${esc(g.say)}<small>Pilih dengan cepat!</small></div>
    <div class="rwopts">${g.opts.map(p=>`<button data-rw="${p.id}"><span class="e">${p.e}</span>${esc(p.n)}</button>`).join("")}</div><div class="rwbar"><i style="width:100%"></i></div>`; }
  const t=el.querySelector(".rwtime span"), b=el.querySelector(".rwbar i"), tx=Math.ceil(g.left)+"s"; if(t && t.textContent!==tx) t.textContent=tx; if(b) b.style.width=(g.left/g.limit*100)+"%"; }
$("rwCard").addEventListener("pointerdown", e=>{ if(rwRes && !rewelGame){ rwRes=null; rwSig=""; renderKasir(true); return; } const b=e.target.closest("[data-rw]"); if(b) rewelPick(b.dataset.rw); });
// statistik hari ini + ekosistem warung (layar lebar)
var stSig="";
function renderStats(inShop){ const el=$("kStats"); if(!el) return; if(!inShop || innerWidth<=1100){ if(el.className!=="kstats"){ el.className="kstats"; stSig=""; } return; }
  const r=Math.max(0,+me.rating||0), eco = r>=4 ? ["a_up","+1","Pelanggan lebih ramai!"] : r>=2.5 ? ["n_star","=","Pelanggan normal"] : ["a_down","−1","Pelanggan berkurang"];
  const sig=[today.income, today.served, r.toFixed(2)].join("|"); if(sig===stSig && el.className==="kstats on") return; stSig=sig; el.className="kstats on";
  el.innerHTML=`<div class="sc"><h4>${uimg("ic_chart")}Statistik Hari Ini</h4><div class="sr"><span>${uimg("coin")}Pendapatan</span><b class="num">${rp(today.income||0)}</b></div><div class="sr"><span>${uimg("face_boy")}Pelanggan</span><b>${today.served||0}</b></div><div class="sr"><span>${uimg("star")}Rating</span><b>${r.toFixed(1)} ⭐</b></div></div>
    <div class="sc eco"><h4 style="justify-content:center">Ekosistem Warung</h4>${uimg(eco[0])}<b>${eco[1]}</b><span>${eco[2]}</span></div>`; }
var kasirPress=0; $("kasir").addEventListener("pointerdown", ()=>{ kasirPress=Date.now(); }); for(const ev of ["pointerup","pointercancel"]) $("kasir").addEventListener(ev, ()=>{ setTimeout(()=>{ kasirPress=0; }, 60); });
$("kasir").addEventListener("click", e=>{ const b=e.target.closest("button"); if(!b) return;
  if(b.dataset.kmin){ kasirMin=!kasirMin; renderKasir(true); return; }
  if(b.dataset.ktab){ kasirTab=b.dataset.ktab; renderKasir(true); return; }
  if(b.dataset.kd) return dropLine(b.dataset.kd);
  if(b.dataset.km){ if(kasirMin){ kasirMin=false; } fillItem(b.dataset.km); } });
function tickKasir(dt){ if(rewelGame){ rewelGame.left-=dt; if(rewelGame.left<=0) rewelPick(null); }
  if(rewelMsg){ rewelMsg.left-=dt; if(rewelMsg.left<=0) rewelMsg=null; }
  if(rwRes){ rwRes.left-=dt; if(rwRes.left<=0){ rwRes=null; rwSig=""; } }
  if(txT>0){ txT-=dt; if(txT<=0) $("txCard").className="txcard"; }
  renderKasir(); }

let staffAcc=[0,0,0];
function tickStaff(dt){ staff().forEach((st,i)=>{ const c=i+1, iv=STAFF_SPEED(st.lv)/condSpeed(); staffAcc[c]+=dt; if(staffAcc[c]>=iv){ if(serveOne(c)) staffAcc[c]=0; else staffAcc[c]=iv; } }); }
function moveWalkers(dt){
  for(const w of walkers){
    w.t += dt; if(w.bt>0){ w.bt-=dt; if(w.bt<=0) w.bubble=null; }
    const dx=w.tx-w.x, dy=w.ty-w.y, d=Math.hypot(dx,dy);
    if(d>0.05){ const sp=(w===thief?0.45:w.fast?4.2:w.state==="out"?2.6:1.8)*dt; w.x+=dx/d*Math.min(sp,d); w.y+=dy/d*Math.min(sp,d); w.ph+=dt*9; w.moving=true; continue; }
    w.moving=false;
    if(w.state==="flee"){ w.state="out"; continue; }
    if(w.state==="tag"){ const f=w.follow; if(!f||f.state==="out"&&Math.hypot(f.tx-f.x,f.ty-f.y)<0.2){ w.state="out"; w.tx=DOOR.x; w.ty=DOOR.y; } else { w.tx=f.x+0.35; w.ty=f.y+0.25; } continue; }
    if(w.state==="in"){ w.state="browse"; w.t=0; w.bubble=w.type.act; w.bt=(w.type.browse||1.2)-0.2; }
    else if(w.state==="browse" && w.t>1.2 && !w.bubble2){ w.bubble2=1; w.bubble=w.want.e; w.bt=1; }
    else if(w.state==="browse" && w.t>(w.type.browse||1.1)+0.9){
      if(stockOf(w.want.id)<=0){ today.lost++; L("lost",1); rateDown(0.008); leave(w,"😞"); }
      else if(w.type.k==="maling"){ stealStart(w); }
      else if(!BAD.has(w.type.k) && Math.random() > buyChance(w)){ today.lost++; L("lost",1); if(me.priceP>135) rateDown(0.006); leave(w,"💸");
        if(scene==="shop"&&!visiting){ const s=toScreen(w.x,w.y); floatText(s.x, s.y-55*cam.z, me.priceP>100?"Kemahalan!":"Nggak jadi"); } }
      else { w.order=makeOrder(w); if(!w.order.length){ today.lost++; leave(w,"😞"); continue; }
        w.rewel = Math.random() < rewelChance(w); w.miniDone=false;
        w.state="queue"; w.counter=chooseCounter(w); const tp=(TRAIT[w.trait]?.pat||1);
        w.patience=((TRAIT[w.trait]?.base||40)*(me.lvl>=10?1.1:1)+2*w.order.length+0.5*ordNeed(w))*comfort()*condPatience()*(((staff()[(w.counter||0)-1]||{}).lv||0)>=4?1.15:1); w.patMax=w.patience; queue.push(w); layoutQueue(); renderServe(); }
    }
  }
  walkers = walkers.filter(w=>!(w.state==="out" && Math.hypot(w.tx-w.x,w.ty-w.y)<0.1));
  for(const w of walkers) if(w.state==="tag" && w.moving===undefined) w.moving=false;
}
function tickQueue(dt){
  for(const w of [...queue]){ w.patience-=dt; if(w.patience<=0){ if(rewelGame&&rewelGame.w===w) rewelGame=null; queue.splice(queue.indexOf(w),1); today.lost++; L("lost",1); rateDown(0.012); leave(w,"😤"); layoutQueue(); renderServe(); renderHUD(); } }
}
function serve(){
  if(scene!=="shop" || visiting){ toast("Masuk ke tokomu dulu untuk melayani pembeli"); return; }
  kasirMin=false; target={x:BEHIND.x, y:BEHIND.y}; renderKasir(true);
}
function renderServe(){ const b=$("bServe"); const n=queue.length; b.style.display=n?"":"none";
  b.textContent = scene==="shop"&&!visiting ? `🛎️ Layani pembeli (${n})` : `🔔 ${n} pembeli antre di tokomu! Masuk toko`; }

// ================= LOOP =================
let last = performance.now(), spawnAcc = 0, specialAcc = 0;
function tick(now){
  const dt = Math.min(0.1,(now-last)/1000); last = now;
  if(!paused && $("modal").className!=="modal on"){
    if(shopOpen) gameMin += dt*4.8; // jam hanya berjalan saat toko buka · 5 menit nyata = 1 hari game
    if(gameMin >= 24*60){ gameMin = 24*60-0.01;
      // jam tutup: tunggu pembeli yang masih di dalam sampai dilayani atau kesabarannya habis
      const left = pendingCustomers();
      if(left>0 && scene==="shop" && !visiting && (lastCall||0) < 120){ if(!lastCall){ lastCall=0.001; notify(`🌙 Jam tutup! Layani ${left} pembeli yang tersisa dulu, hari berikutnya mulai setelah mereka selesai.`, "bell"); } lastCall+=dt; }
      else if(left>0 && scene!=="shop" && staff().length && (lastCall||0) < 120){ lastCall=(lastCall||0.001)+dt; }
      else { lastCall=0; closeDay(true); } }
    checkMonthRollover();
    if(shopOpen && !lastCall){
      const h = Math.floor(gameMin/60), curve = h<5?0.45: h<6?0.6: h<9?1.0: h<11?0.75: h<14?1.6: h<17?0.85: h<21?1.5: 0.7;
      const mult = NEWS_TODAY.m[String(weightOf())]||1, ev = dayEventMult();
      // dasar sengaja pelan supaya promosi, rating & penggemar terasa pengaruhnya
      const rate = 0.55 * (0.05 + me.rating*0.022 + me.fans*0.003 + me.viral*0.002 + prodsNow().length*0.004) * curve * mult * ev * (me.lvl>=30?1.15:1) * boostMult() * priceDraw();
      spawnAcc += rate*dt; while(spawnAcc>=1){ spawnAcc--; if(walkers.length<16) spawnCustomer(); }
      specialAcc += dt; const gap = (NEWS_TODAY.bulk ? 20 : 28) * (today.specialDone===0 ? 0.45 : 1);
      if(specialAcc > gap && today.specialDone < 7 && scene==="shop" && !visiting && h>=5 && h<23 && !thief && !queue.length && !rewelGame && !document.querySelector(".panel.on")){ specialAcc = 0; }
      tickDayEvent();
    }
    moveWalkers(dt); tickQueue(dt); tickStaff(dt); tickThief(dt); tickKasir(dt);
  }
  moveAvatar(dt);
  if(scene==="town" && follow) { const s=iso(avatar.x,avatar.y); cam.x+= (s.x-cam.x)*Math.min(1,dt*5); cam.y+=(s.y-cam.y)*Math.min(1,dt*5); }
  draw(); renderClock(); if(window.tutTick) tutTick();
  requestAnimationFrame(tick);
}
function weightOf(){ const s=prodsNow().reduce((a,p)=>a+p.w,0); return s>0?1:s<0?-1:0 }
const keys = new Set();
addEventListener("keydown", e=>{ if(e.target.tagName==="INPUT") return; const k=e.key.toLowerCase(); keys.add(k);
  if(e.code==="Space" && queue.length && scene==="shop"){ e.preventDefault(); serve(); }
  if(k==="e"||k==="enter") interactNear(); });
addEventListener("keyup", e=>keys.delete(e.key.toLowerCase()));
function moveAvatar(dt){
  let kx=0, ky=0; // WASD di layar -> arah isometrik
  if(keys.has("w")||keys.has("arrowup")){kx-=1;ky-=1} if(keys.has("s")||keys.has("arrowdown")){kx+=1;ky+=1}
  if(keys.has("a")||keys.has("arrowleft")){kx-=1;ky+=1} if(keys.has("d")||keys.has("arrowright")){kx+=1;ky-=1}
  const sp = (scene==="town"?3.2:2.4)*dt;
  if(kx||ky){ target=null; arriveAction=null; follow=true; const d=Math.hypot(kx,ky); tryMove(avatar.x+kx/d*sp, avatar.y+ky/d*sp); avatar.moving=true; avatar.ph=(avatar.ph||0)+dt*10; return; }
  if(!target){ avatar.moving=false; return; }
  const dx=target.x-avatar.x, dy=target.y-avatar.y, d=Math.hypot(dx,dy);
  if(d<0.06){ target=null; avatar.moving=false; const a=arriveAction; arriveAction=null; if(a) a(); return; }
  avatar.x+=dx/d*Math.min(sp,d); avatar.y+=dy/d*Math.min(sp,d); avatar.moving=true; avatar.ph=(avatar.ph||0)+dt*10;
}
function tryMove(x,y){
  if(scene==="town"){ avatar.x=clamp(x,0.2,N-0.2); avatar.y=clamp(y,0.2,N-0.2); }
  else { avatar.x=clamp(x,0.3,RW-0.3); avatar.y=clamp(y,1.2,RH-0.1); }
}
function interactNear(){
  if(scene==="shop"){ if(Math.hypot(avatar.x-DOOR.x,avatar.y-(DOOR.y-0.4))<1) exitShop(); else if(queue.length) serve(); return; }
  const gx=Math.floor(avatar.x), gy=Math.floor(avatar.y-0.6);
  for(const [dx,dy] of [[0,0],[0,-1],[1,0],[-1,0],[0,1]]) { const x=gx+dx, y=gy+dy; if(useTile(x,y)) return; }
}

// ================= PINDAH DUNIA =================
function enterShop(owner){
  scene="shop"; visiting = owner || null; $("news").style.display="none"; townPos = {x:avatar.x, y:avatar.y};
  avatar = {x:DOOR.x, y:DOOR.y-0.4}; target = visiting ? null : {x:BEHIND.x, y:BEHIND.y}; arriveAction=null;
  fitShop(); follow=false;
  $("bExit").style.display=""; document.querySelectorAll(".panel").forEach(p=>p.classList.remove("on"));
  $("shopBar").style.display = visiting ? "none" : "";
  toast(visiting ? `Kamu mampir ke ${visiting.name}` : "Kamu di dalam tokomu. Atur rak & layani pembeli!");
  renderServe(); renderPanels(); renderTracker(); renderVillageBar();
}
function exitShop(){
  scene="town"; const o = visiting; visiting=null; const pl = o ? o.plot : me.plot; if(pl!=null && pl>=0) townPos = plotFront(pl); avatar = {...townPos}; target=null; cam.z=1; follow=true;   // muncul di depan warung yang baru ditinggalkan
  $("bExit").style.display="none"; $("shopBar").style.display="none";
  if(o) {} renderServe(); renderTracker(); renderVillageBar();
}

// ================= GAMBAR =================
function diamond(sx,sy,fill,stroke,w0,h0){ const w=(w0||TW/2)*cam.z, h=(h0||TH/2)*cam.z; ctx.beginPath(); ctx.moveTo(sx,sy-h); ctx.lineTo(sx+w,sy); ctx.lineTo(sx,sy+h); ctx.lineTo(sx-w,sy); ctx.closePath(); ctx.fillStyle=fill; ctx.fill(); if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()} }
function shade(hex,f){ const n=parseInt(hex.slice(1),16); let r=(n>>16)&255,g=(n>>8)&255,b=n&255; return `rgb(${clamp(Math.round(r*f),0,255)},${clamp(Math.round(g*f),0,255)},${clamp(Math.round(b*f),0,255)})`; }
function box(sx,sy,w,h,H,cTop,cL,cR){ w*=cam.z; h*=cam.z; H*=cam.z;
  ctx.beginPath(); ctx.moveTo(sx-w,sy); ctx.lineTo(sx,sy+h); ctx.lineTo(sx,sy+h-H); ctx.lineTo(sx-w,sy-H); ctx.closePath(); ctx.fillStyle=cL; ctx.fill();
  ctx.beginPath(); ctx.moveTo(sx+w,sy); ctx.lineTo(sx,sy+h); ctx.lineTo(sx,sy+h-H); ctx.lineTo(sx+w,sy-H); ctx.closePath(); ctx.fillStyle=cR; ctx.fill();
  ctx.beginPath(); ctx.moveTo(sx,sy-h-H); ctx.lineTo(sx+w,sy-H); ctx.lineTo(sx,sy+h-H); ctx.lineTo(sx-w,sy-H); ctx.closePath(); ctx.fillStyle=cTop; ctx.fill(); }
function label(text, sx, sy, bg, fg){ ctx.font=`800 ${Math.round(10*cam.z)}px Nunito,sans-serif`; ctx.textAlign="center"; const t=text.length>20?text.slice(0,19)+"…":text;
  const tw=ctx.measureText(t).width+10; ctx.fillStyle=bg; ctx.beginPath(); ctx.roundRect(sx-tw/2, sy-11*cam.z, tw, 15*cam.z, 4*cam.z); ctx.fill(); ctx.fillStyle=fg; ctx.fillText(t, sx, sy); }
const DEF_SHOP = {wall:"#f6ead2", awning:"#c8643b", sign:"#1f5f4a", roof:"#8b5a2b", decos:["pot"]};
const DECOS = [
  {id:"pot", n:"Pot bunga", e:"🪴", price:0}, {id:"flower", n:"Taman bunga", e:"🌷", rp:150000}, {id:"bench", n:"Bangku kayu", e:"🪑", rp:250000},
  {id:"fence", n:"Pagar halaman", e:"🧱", rp:200000}, {id:"lamp", n:"Lampu taman", e:"🏮", rp:300000},
  {id:"lampion", n:"Lampion (hadiah login)", e:"🏮", cos:true},
  {id:"lampuhias", n:"Lampu hias atap", e:"💡", rp:5000000}, {id:"mural", n:"Mural dinding toko", e:"🖌️", rp:20000000},
  {id:"airmancur", n:"Air mancur mini", e:"⛲", rp:50000000}, {id:"patungemas", n:"Patung emas juragan", e:"🗿", rp:100000000},
  {id:"flag", n:"Umbul-umbul", e:"🚩", price:25}, {id:"cat", n:"Kucing toko", e:"🐈", price:50},
  {id:"umbrella", n:"Meja payung", e:"⛱️", price:60}, {id:"cart", n:"Gerobak", e:"🛒", price:70}, {id:"neon", n:"Papan neon", e:"✨", price:80},
  {id:"cemara", n:"Pohon cemara pot", e:"🌲", rp:400000}, {id:"gentong", n:"Gentong keramik", e:"🏺", rp:600000}, {id:"lentera", n:"Lentera gantung", e:"🪔", rp:900000},
  {id:"sepeda", n:"Sepeda ontel antik", e:"🚲", rp:1500000}, {id:"gapura", n:"Gapura hias", e:"⛩️", rp:8000000},
  {id:"balon", n:"Balon warna-warni", e:"🎈", price:30}, {id:"papanled", n:"Papan LED teks berjalan", e:"📟", price:120}, {id:"kolamikan", n:"Kolam ikan koi", e:"🎏", price:150}];
const COLORS = { wall:["#f6ead2","#ffffff","#ffe0b2","#c8e6c9","#bbdefb","#f8bbd0","#d7ccc8","#fff59d"],
  awning:["#c8643b","#e74c3c","#3498db","#27ae60","#f39c12","#9b59b6","#e84393","#2d3436"],
  sign:["#1f5f4a","#2d3436","#c0392b","#1e3799","#8e44ad","#d35400","#b8860b"],
  roof:["#8b5a2b","#6d4c41","#455a64","#37474f","#a1887f","#5d4037"] };
const shopStyle = p => Object.assign({}, DEF_SHOP, p.shop||{});
function face(pts, fill){ ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]); for(const p of pts.slice(1)) ctx.lineTo(p[0],p[1]); ctx.closePath(); ctx.fillStyle=fill; ctx.fill();
  if(!noOutline && typeof fill==="string" && (fill.length===7 || fill.startsWith("rgb("))){ ctx.strokeStyle="rgba(59,36,20,.55)"; ctx.lineWidth=Math.max(0.6,cam.z*0.9); ctx.lineJoin="round"; ctx.stroke(); } }
var noOutline=false;
// ---------- model toko (diamond) & skin edisi terbatas (berganti tiap bulan) ----------
const SHOP_MODELS = [
  {id:"warung", n:"Warung klasik", e:"🏪", dia:0, d:"Tenda bergaris & etalase kaca"},
  {id:"ruko", n:"Ruko 2 lantai", e:"🏢", dia:150, d:"Lebih tinggi, ada balkon di lantai 2"},
  {id:"kontainer", n:"Kedai kontainer", e:"📦", dia:250, d:"Kafe kekinian dari peti kemas"},
  {id:"joglo", n:"Rumah joglo", e:"🛖", dia:350, d:"Atap limas khas Jawa, dinding kayu"},
  {id:"kaca", n:"Toko kaca modern", e:"🏬", dia:500, d:"Fasad kaca penuh & lampu LED"}];
const SKIN_THEMES = [ // 0 = Januari
  {n:"Imlek", e:"🧧", pal:{wall:"#c62828",roof:"#ffb300",awning:"#ffd54f",sign:"#7f0000"}, orn:"lampion", m:["joglo","ruko"]},
  {n:"Kasih Sayang", e:"💝", pal:{wall:"#f8bbd0",roof:"#ad1457",awning:"#ec407a",sign:"#880e4f"}, orn:"hati", m:["kaca","warung"]},
  {n:"Musim Hujan", e:"☔", pal:{wall:"#b3e5fc",roof:"#0277bd",awning:"#4fc3f7",sign:"#01579b"}, orn:"payung", m:["kontainer","ruko"]},
  {n:"Batik Kartini", e:"🌺", pal:{wall:"#fff3e0",roof:"#6d4c41",awning:"#8d6e63",sign:"#4e342e"}, orn:"batik", m:["joglo","kaca"]},
  {n:"Taman Bunga", e:"🌷", pal:{wall:"#f1f8e9",roof:"#558b2f",awning:"#aed581",sign:"#33691e"}, orn:"bunga", m:["warung","kaca"]},
  {n:"Liburan Pantai", e:"🏖️", pal:{wall:"#fff9c4",roof:"#00838f",awning:"#26c6da",sign:"#006064"}, orn:"pantai", m:["kontainer","joglo"]},
  {n:"Kopi Nusantara", e:"☕", pal:{wall:"#d7ccc8",roof:"#3e2723",awning:"#795548",sign:"#3e2723"}, orn:"kopi", m:["kontainer","ruko"]},
  {n:"Merdeka", e:"🇮🇩", pal:{wall:"#ffffff",roof:"#c62828",awning:"#e53935",sign:"#b71c1c"}, orn:"merdeka", m:["ruko","joglo"]},
  {n:"Panen Raya", e:"🌾", pal:{wall:"#fff8e1",roof:"#f9a825",awning:"#fbc02d",sign:"#5d4037"}, orn:"padi", m:["joglo","warung"]},
  {n:"Malam Seram", e:"🎃", pal:{wall:"#4a148c",roof:"#212121",awning:"#ff6f00",sign:"#311b92"}, orn:"labu", m:["kaca","kontainer"]},
  {n:"Pahlawan", e:"🎖️", pal:{wall:"#dcedc8",roof:"#33691e",awning:"#689f38",sign:"#1b5e20"}, orn:"bambu", m:["ruko","warung"]},
  {n:"Natal", e:"🎄", pal:{wall:"#b71c1c",roof:"#1b5e20",awning:"#ffffff",sign:"#1b5e20"}, orn:"natal", m:["ruko","warung"]}];
// skin juara nasional (hadiah peringkat bulanan #1-10, tidak dijual)
const CHAMP = { gold:{n:"Istana Emas", e:"👑", model:"joglo", acc:"#ffd700", pal:{wall:"#fff8e1",roof:"#ffb300",awning:"#ffd54f",sign:"#7a5c00"}},
  silver:{n:"Gedung Perak", e:"🥈", model:"kaca", acc:"#e8eef2", pal:{wall:"#eceff1",roof:"#90a4ae",awning:"#cfd8dc",sign:"#37474f"}},
  bronze:{n:"Ruko Perunggu", e:"🥉", model:"ruko", acc:"#d08a4a", pal:{wall:"#efebe9",roof:"#8d5a2b",awning:"#cd7f32",sign:"#4e342e"}} ,
  star:{n:"Kios Bintang", e:"🎖️", model:"warung", acc:"#7ec8e3", lite:1, pal:{wall:"#eef7fb",roof:"#3b7ea1",awning:"#7ec8e3",sign:"#1f4e66"}}};
const SKIN_PRICE = 1000, SKIN_PATIENCE = 0.25;
const BULAN = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
function skinById(id){ const c=/^champ_(gold|silver|bronze|star)_(\d{4})(\d{2})$/.exec(id||"");
  if(c){ const C=CHAMP[c[1]], mi=+c[3]-1; return {id, champ:c[1], month:-1, theme:{n:C.n, e:C.e}, model:C.model, pal:C.pal, orn:C.lite?null:"champ", lux:C.lite?1:2, acc:C.acc, pat:C.lite?0.15:SKIN_PATIENCE, n:`${C.e} ${C.n} · Juara ${BULAN[mi]||""} ${c[2]}`, sub:`Juara nasional ${BULAN[mi]||""} ${c[2]}`}; }
  const m=/^skin_(\d\d)([ab])$/.exec(id||""); if(!m) return null; const mi=+m[1]-1, T=SKIN_THEMES[mi]; if(!T) return null; const k=m[2]==="a"?0:1, model=T.m[k];
  const pal = k===0 ? T.pal : {wall:T.pal.awning, roof:T.pal.sign, awning:T.pal.wall, sign:T.pal.roof};
  return {id, month:mi, theme:T, model, pal, orn:T.orn, lux:1, acc:"#ffd54f", n:`${T.e} ${T.n} · ${SHOP_MODELS.find(x=>x.id===model).n}`}; }
const wibMonth = () => +new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Jakarta"}).slice(5,7);  // 1..12
const seasonSkins = () => { const mm=String(wibMonth()).padStart(2,"0"); return [skinById(`skin_${mm}a`), skinById(`skin_${mm}b`)]; };
function seasonLeft(){ const d=new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Jakarta"})); const end=new Date(d.getFullYear(), d.getMonth()+1, 1); return Math.max(0, Math.ceil((end-d)/864e5)); }
const skinOn = () => !!skinById(me.shop?.skin) && owns(me.shop.skin);
const skinPat = () => skinOn() ? (skinById(me.shop.skin).pat ?? SKIN_PATIENCE) : 0;
function effShop(st){ const sk=skinById(st.skin); return sk ? Object.assign({}, st, sk.pal, {model:sk.model, orn:sk.orn, lux:sk.lux, acc:sk.acc, champ:sk.champ}) : Object.assign({}, st, {model:st.model||"warung"}); }

function building(sx,sy,st0,name,emoji,mine,lvl,open,big){
  const st=effShop(st0), M=st.model||"warung";
  const tr=clamp(st.tier||0,0,4), z=cam.z, w=(27+tr*2.5)*z, h=(13.5+tr*1.25)*z, H=(big?46:30+tr*9)*z;
  const up = M==="ruko" ? H*0.62 : 0, Ht = H+up;           // tinggi total (ruko punya lantai 2)
  face([[sx,sy-h-3*z],[sx+w+6*z,sy],[sx,sy+h+3*z],[sx-w-6*z,sy]], "#d9cfb8");
  const L=(t,v)=>[sx-w+t*w, sy+t*h - v*z], R=(t,v)=>[sx+w-t*w, sy+t*h - v*z], Hz=H/z, Htz=Ht/z;
  // dinding
  if(M==="kaca"){ face([[sx-w,sy],[sx,sy+h],[sx,sy+h-Ht],[sx-w,sy-Ht]], open?"#fff3c4":"#a9d4ea"); face([[sx+w,sy],[sx,sy+h],[sx,sy+h-Ht],[sx+w,sy-Ht]], open?"#f3e2a8":"#8fbfd8");
    ctx.strokeStyle=shade(st.sign,1.1); ctx.lineWidth=1.6*z; for(let k=0;k<=4;k++){ const t=k/4; ctx.beginPath(); ctx.moveTo(...L(t,0)); ctx.lineTo(...L(t,Htz)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(...R(t,0)); ctx.lineTo(...R(t,Htz)); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(...L(0,Htz*0.5)); ctx.lineTo(...L(1,Htz*0.5)); ctx.moveTo(...R(0,Htz*0.5)); ctx.lineTo(...R(1,Htz*0.5)); ctx.stroke();
    ctx.strokeStyle="#ffffffaa"; ctx.lineWidth=1.2*z; ctx.beginPath(); ctx.moveTo(...L(0.12,Htz*0.85)); ctx.lineTo(...L(0.3,Htz*0.55)); ctx.stroke(); }
  else { face([[sx-w,sy],[sx,sy+h],[sx,sy+h-Ht],[sx-w,sy-Ht]], st.wall); face([[sx+w,sy],[sx,sy+h],[sx,sy+h-Ht],[sx+w,sy-Ht]], shade(st.wall,0.82));
    if(M==="warung"){ ctx.strokeStyle=shade(st.wall,0.8); ctx.lineWidth=Math.max(0.5,0.7*z); for(let v=5; v<Htz; v+=5){ ctx.beginPath(); ctx.moveTo(...L(0,v)); ctx.lineTo(...L(1,v)); ctx.moveTo(...R(0,v)); ctx.lineTo(...R(1,v)); ctx.stroke(); }
      face([L(0,0),L(1,0),L(1,4),L(0,4)], shade(st.wall,0.7)); face([R(0,0),R(1,0),R(1,4),R(0,4)], shade(st.wall,0.6)); } }
  if(M==="kontainer"){ ctx.strokeStyle=shade(st.wall,0.7); ctx.lineWidth=1*z; for(let k=1;k<14;k++){ const t=k/14; ctx.beginPath(); ctx.moveTo(...L(t,1)); ctx.lineTo(...L(t,Htz-1)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(...R(t,1)); ctx.lineTo(...R(t,Htz-1)); ctx.stroke(); }
    ctx.strokeStyle=shade(st.wall,0.55); ctx.lineWidth=2*z; ctx.beginPath(); ctx.moveTo(...L(0,Htz)); ctx.lineTo(...L(1,Htz)); ctx.lineTo(...R(0,Htz)); ctx.stroke(); }
  if(M==="joglo"){ ctx.strokeStyle=shade(st.wall,0.72); ctx.lineWidth=0.8*z; for(let k=1;k<8;k++){ const v=Htz*k/8; ctx.beginPath(); ctx.moveTo(...L(0,v)); ctx.lineTo(...L(1,v)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(...R(0,v)); ctx.lineTo(...R(1,v)); ctx.stroke(); }
    ctx.fillStyle="#5d4037"; for(const t of [0.02,0.98]){ const [x,y]=L(t,0); ctx.fillRect(x-1.5*z,y-Ht,3*z,Ht); } }
  // atap
  let topY;
  if(M==="joglo"){ const T=(a,b)=>[sx+a*w, sy-Ht+b*h], peak=-Ht-24*z;
    face([T(-1.18,0),T(0,1.18),T(1.18,0),T(0,-1.18)], shade(st.roof,0.7));
    face([T(-1.18,0),T(0,1.18),[sx,sy+peak+h*0.35],[sx-w*0.38,sy+peak+h*0.05]], st.roof); face([T(1.18,0),T(0,1.18),[sx,sy+peak+h*0.35],[sx+w*0.38,sy+peak+h*0.05]], shade(st.roof,0.78));
    face([[sx-w*0.38,sy+peak+h*0.05],[sx,sy+peak+h*0.35],[sx+w*0.38,sy+peak+h*0.05],[sx,sy+peak-h*0.25]], shade(st.roof,1.15)); topY=sy+peak-h*0.25; }
  else if(M==="warung"){ const o=1.16, base=sy-Ht+2*z, rh=(15+tr*2)*z, CL=[sx-w*o,base], CB=[sx,base+h*o], CR=[sx+w*o,base], CT=[sx,base-h*o], P1=[sx-w*0.28,base-h*0.28-rh], P2=[sx+w*0.28,base+h*0.28-rh];
    face([CR,CT,P1,P2], shade(st.roof,0.7)); face([CT,CL,P1], shade(st.roof,0.62));
    face([CL,CB,P2,P1], st.roof); face([CB,CR,P2], shade(st.roof,0.8));
    // genteng: baris & sambungan
    ctx.strokeStyle=shade(st.roof,0.68); ctx.lineWidth=Math.max(0.6,0.8*z); const lp=(a,b,t)=>[a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];
    for(let r=1;r<5;r++){ const t=r/5, a=lp(CL,P1,t), b=lp(CB,P2,t); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); }
    for(let c=1;c<9;c++){ const t=c/9, a=lp(CL,CB,t), b=lp(P1,P2,Math.min(1,Math.max(0,(t-0.2)/0.6))); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...lp(a,b,0.97)); ctx.stroke(); }
    for(let r=1;r<4;r++){ const t=r/4, a=lp(CB,P2,t), b=lp(CR,P2,t); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); }
    ctx.strokeStyle=shade(st.roof,0.5); ctx.lineWidth=Math.max(1,2*z); ctx.beginPath(); ctx.moveTo(...P1); ctx.lineTo(...P2); ctx.stroke();
    ctx.fillStyle="#ffffff30"; ctx.beginPath(); ctx.moveTo(...lp(CL,P1,0.15)); ctx.lineTo(...lp(CL,P1,0.35)); ctx.lineTo(...lp(CB,P2,0.35)); ctx.lineTo(...lp(CB,P2,0.15)); ctx.closePath(); ctx.fill();
    topY=P1[1]; }
  else { const lip = M==="kaca"?2:M==="kontainer"?2.5:4;
    face([[sx,sy-h-Ht],[sx+w,sy-Ht],[sx,sy+h-Ht],[sx-w,sy-Ht]], M==="kaca"?"#eceff1":st.roof);
    face([[sx-w,sy-Ht],[sx,sy+h-Ht],[sx,sy+h-Ht+lip*z],[sx-w,sy-Ht+lip*z]], shade(M==="kaca"?st.sign:st.roof,0.75)); face([[sx+w,sy-Ht],[sx,sy+h-Ht],[sx,sy+h-Ht+lip*z],[sx+w,sy-Ht+lip*z]], shade(M==="kaca"?st.sign:st.roof,0.6));
    if(M==="ruko"){ face([[sx-w,sy-Ht],[sx,sy+h-Ht],[sx,sy+h-Ht-5*z],[sx-w,sy-Ht-5*z]], shade(st.wall,0.95)); face([[sx+w,sy-Ht],[sx,sy+h-Ht],[sx,sy+h-Ht-5*z],[sx+w,sy-Ht-5*z]], shade(st.wall,0.75)); }
    topY=sy-h-Ht; }
  // lantai 2 ruko: jendela + balkon
  if(M==="ruko"){ for(let k=0;k<3;k++){ const t0=0.1+k*0.3; face([L(t0,Hz+up/z*0.3),L(t0+0.2,Hz+up/z*0.3),L(t0+0.2,Hz+up/z*0.85),L(t0,Hz+up/z*0.85)], open?"#fff3c4":"#a7cfe2"); }
    ctx.strokeStyle="#455a64"; ctx.lineWidth=1.2*z; ctx.beginPath(); ctx.moveTo(...L(0,Hz+up/z*0.32)); ctx.lineTo(...L(1,Hz+up/z*0.32)); ctx.stroke(); for(let k=0;k<=10;k++){ ctx.beginPath(); ctx.moveTo(...L(k/10,Hz+up/z*0.32)); ctx.lineTo(...L(k/10,Hz+2)); ctx.stroke(); }
    face([R(0.3,Hz+up/z*0.3),R(0.65,Hz+up/z*0.3),R(0.65,Hz+up/z*0.8),R(0.3,Hz+up/z*0.8)], "#b7d6e6"); }
  // etalase & pintu (lantai dasar)
  if(M!=="kaca"){ face([L(0.08,4),L(0.52,4),L(0.52,Hz*0.58),L(0.08,Hz*0.58)], open?"#ffe9a8":"#9fc9de");
    ctx.strokeStyle="#ffffffaa"; ctx.lineWidth=1.2*z; ctx.beginPath(); ctx.moveTo(...L(0.18,Hz*0.5)); ctx.lineTo(...L(0.3,Hz*0.2)); ctx.stroke(); }
  face([L(0.62,0),L(0.88,0),L(0.88,Hz*0.62),L(0.62,Hz*0.62)], M==="kaca"?shade(st.sign,1.1):"#6b4a2b");
  face([L(0.66,2),L(0.84,2),L(0.84,Hz*0.55),L(0.66,Hz*0.55)], open?"#ffd36b":M==="kaca"?"#cfe8f3":"#8a6440");
  // tenda / kanopi
  const aw=Hz*0.64;
  if(M==="warung"||M==="ruko"||M==="joglo"){ for(let i=0;i<8;i++){ const t0=i/8, t1=(i+1)/8; face([L(t0,aw),L(t1,aw),[L(t1,aw)[0]-7*z,L(t1,aw)[1]+9*z],[L(t0,aw)[0]-7*z,L(t0,aw)[1]+9*z]], M==="joglo"?(i%2?shade(st.awning,0.85):st.awning):(i%2?"#ffffff":st.awning)); } }
  else if(M==="kontainer"){ face([L(0.04,aw+2),L(0.56,aw+2),[L(0.56,aw+2)[0]-10*z,L(0.56,aw+2)[1]-4*z],[L(0.04,aw+2)[0]-10*z,L(0.04,aw+2)[1]-4*z]], st.awning); ctx.strokeStyle="#37474f"; ctx.lineWidth=1*z; ctx.beginPath(); ctx.moveTo(...L(0.06,aw)); ctx.lineTo(L(0.06,aw)[0]-9*z,L(0.06,aw)[1]-3*z); ctx.moveTo(...L(0.54,aw)); ctx.lineTo(L(0.54,aw)[0]-9*z,L(0.54,aw)[1]-3*z); ctx.stroke(); }
  else { ctx.save(); if(open||isNight()){ ctx.shadowColor=st.awning; ctx.shadowBlur=10*z; } ctx.strokeStyle=st.awning; ctx.lineWidth=2.2*z; ctx.beginPath(); ctx.moveTo(...L(0,Htz-3)); ctx.lineTo(...L(1,Htz-3)); ctx.lineTo(...R(0,Htz-3)); ctx.stroke(); ctx.restore(); }
  if(M==="warung"){ face([R(0.25,Hz*0.35),R(0.6,Hz*0.35),R(0.6,Hz*0.7),R(0.25,Hz*0.7)], "#b7d6e6"); }
  if(tr>=3 && (M==="warung"||M==="kontainer")){ for(let k=0;k<4;k++){ const t0=0.1+k*0.22; face([L(t0,Hz*0.74),L(t0+0.14,Hz*0.74),L(t0+0.14,Hz*0.92),L(t0,Hz*0.92)], open?"#fff3c4":"#a7cfe2"); } }
  if(tr>=4 && M!=="joglo"){ face([[sx-w,sy-Ht],[sx,sy+h-Ht],[sx,sy+h-Ht-7*z],[sx-w,sy-Ht-7*z]], st.sign); }
  if(st.lux) luxe(st, sx,sy,w,h,H,Ht,topY,L,R);
  if(st.orn) skinOrnament(st.orn, sx,sy,w,h,H,Ht,topY,L,R, st);
  // papan nama
  const by = topY-6*z; ctx.fillStyle="#3a3a3a"; ctx.fillRect(sx-10*z,by+2*z,2*z,10*z); ctx.fillRect(sx+8*z,by+2*z,2*z,10*z);
  if(cam.z>0.45 && name){ ctx.font=`800 ${Math.round(10*z)}px Nunito,sans-serif`; ctx.textAlign="center"; const t=name.length>18?name.slice(0,17)+"…":name, tw=ctx.measureText(t).width+12*z;
    ctx.fillStyle=st.sign; ctx.beginPath(); ctx.roundRect(sx-tw/2, by-12*z, tw, 16*z, 3*z); ctx.fill(); if(st.lux){ ctx.save(); ctx.shadowColor=st.acc; ctx.shadowBlur=(8+4*Math.sin(performance.now()/400))*z; ctx.strokeStyle=st.acc; ctx.lineWidth=2.6*z; ctx.stroke(); ctx.restore(); } else { ctx.strokeStyle=mine?"#ffcf3f":"#ffffff66"; ctx.lineWidth=2*z; ctx.stroke(); }
    ctx.fillStyle="#fff"; ctx.fillText(t, sx, by); if(tr>0||st.skin){ ctx.font=`700 ${Math.round(7.5*z)}px Nunito`; ctx.fillStyle="#ffcf3f"; ctx.fillText((tr>0?"★".repeat(tr+1)+" "+TIERS[tr].n:"")+(st.skin?` ${skinById(st.skin).theme.e}`:""), sx, by-15*z); }
    if((st.decos||[]).includes("neon")){ ctx.shadowColor="#ff5ec4"; ctx.shadowBlur=12*z; ctx.strokeStyle="#ff5ec4"; ctx.lineWidth=1.5*z; ctx.strokeRect(sx-tw/2-2*z, by-14*z, tw+4*z, 20*z); ctx.shadowBlur=0; }
    if(lvl){ ctx.font=`800 ${Math.round(8.5*z)}px Nunito`; ctx.fillStyle="#2a2118"; ctx.fillText(`${emoji} Lv ${lvl}${open?" · buka":""}`, sx-w*0.45, sy+h*0.9+12*z); } }
  decos(sx,sy,w,h,Ht,st.decos||[]);
}
// ---------- hiasan mewah untuk semua skin: list emas, pilar, karpet merah, pot emas, kilau ----------
function luxe(st, sx,sy,w,h,H,Ht,topY,L,R){
  const z=cam.z, Htz=Ht/z, Hz=H/z, A=st.acc||"#ffd54f", t=performance.now(), champ=st.lux>=2;
  const out=(p,k)=>[p[0]-k*z, p[1]+k*0.5*z];
  // karpet merah dari pintu
  const d0=L(0.64,0), d1=L(0.86,0), n=champ?30:22;
  face([d0,d1,out(d1,n),out(d0,n)], "#b71c1c"); ctx.strokeStyle=A; ctx.lineWidth=1.2*z; ctx.beginPath(); ctx.moveTo(...d0); ctx.lineTo(...out(d0,n)); ctx.moveTo(...d1); ctx.lineTo(...out(d1,n)); ctx.stroke();
  // pilar di kiri-kanan pintu
  for(const tt of [0.6,0.9]){ const [x,y]=L(tt,0), ph=Hz*0.7*z; ctx.fillStyle=shade(A,0.8); ctx.fillRect(x-2.2*z,y-ph,4.4*z,ph); ctx.fillStyle=shade(A,1.15); ctx.fillRect(x-2.2*z,y-ph,1.4*z,ph);
    ctx.fillStyle=A; ctx.fillRect(x-3.4*z,y-ph-2*z,6.8*z,2.6*z); ctx.fillRect(x-3.4*z,y-2*z,6.8*z,2.2*z); }
  { const a=L(0.58,Hz*0.72), b=L(0.92,Hz*0.72), m=L(0.75,Hz*0.86); face([a,b,m], A); face([[a[0]+2*z,a[1]-0.5*z],[b[0]-2*z,b[1]-0.5*z],[m[0],m[1]+2.5*z]], shade(A,0.75)); }
  // list emas di tepi atap dan sudut dinding
  ctx.save(); ctx.shadowColor=A; ctx.shadowBlur=4*z; ctx.strokeStyle=A; ctx.lineWidth=1.8*z;
  ctx.beginPath(); ctx.moveTo(...L(0,Htz)); ctx.lineTo(...L(1,Htz)); ctx.lineTo(...R(0,Htz)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(...L(0,0)); ctx.lineTo(...L(0,Htz)); ctx.moveTo(...L(1,0)); ctx.lineTo(...L(1,Htz)); ctx.moveTo(...R(0,0)); ctx.lineTo(...R(0,Htz)); ctx.stroke();
  ctx.lineWidth=1*z; ctx.beginPath(); ctx.moveTo(...L(0,2)); ctx.lineTo(...L(1,2)); ctx.lineTo(...R(0,2)); ctx.stroke(); ctx.restore();
  // pot emas dengan tanaman bulat
  for(const [tt,k] of [[0.56,7],[0.95,7]]){ const [x,y]=out(L(tt,0),k); ctx.fillStyle=A; ctx.beginPath(); ctx.moveTo(x-4*z,y-7*z); ctx.lineTo(x+4*z,y-7*z); ctx.lineTo(x+3*z,y); ctx.lineTo(x-3*z,y); ctx.fill();
    ctx.fillStyle="#2e7d32"; ctx.beginPath(); ctx.arc(x,y-12*z,5.5*z,0,7); ctx.fill(); ctx.fillStyle="#43a047"; ctx.beginPath(); ctx.arc(x-1.5*z,y-13.5*z,2.6*z,0,7); ctx.fill(); }
  // lentera kecil di sisi kanan
  for(const tt of [0.25,0.7]){ const [x,y]=R(tt,Hz*0.62); ctx.fillStyle="#3a3a3a"; ctx.fillRect(x-0.5*z,y-3*z,1*z,3*z); ctx.save(); ctx.shadowColor="#ffd36b"; ctx.shadowBlur=(isNight()?12:5)*z; ctx.fillStyle="#ffe08a"; ctx.beginPath(); ctx.roundRect(x-2.2*z,y,4.4*z,5.5*z,1.2*z); ctx.fill(); ctx.restore(); ctx.fillStyle=A; ctx.fillRect(x-2.8*z,y-0.6*z,5.6*z,1.2*z); }
  // kilau berkelip
  const sp=champ?10:6; for(let k=0;k<sp;k++){ const ph=((t/1100)+k*0.37)%1; if(ph>0.6) continue; const a=Math.sin(ph/0.6*Math.PI), hx=((k*53)%100)/100, hy=((k*29)%100)/100;
    const x=sx-w*1.1+hx*w*2.2, y=topY-6*z+hy*(sy+h-topY); ctx.fillStyle=k%2?"#ffffff":A; ctx.globalAlpha=a; const r=(1.5+a*2.5)*z;
    ctx.beginPath(); ctx.moveTo(x,y-r); ctx.lineTo(x+r*0.3,y-r*0.3); ctx.lineTo(x+r,y); ctx.lineTo(x+r*0.3,y+r*0.3); ctx.lineTo(x,y+r); ctx.lineTo(x-r*0.3,y+r*0.3); ctx.lineTo(x-r,y); ctx.lineTo(x-r*0.3,y-r*0.3); ctx.fill(); }
  ctx.globalAlpha=1;
}
function skinOrnament(o, sx,sy,w,h,H,Ht,topY,L,R,st){
  const z=cam.z, Htz=Ht/z, Hz=H/z, t=performance.now();
  const yard=(tt,off)=>[sx-w+tt*w-off*z, sy+tt*h+off*0.5*z];
  const heart=(x,y,r,c)=>{ ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(x,y+r*0.9); ctx.bezierCurveTo(x-r*1.4,y-r*0.2,x-r*0.6,y-r*1.3,x,y-r*0.4); ctx.bezierCurveTo(x+r*0.6,y-r*1.3,x+r*1.4,y-r*0.2,x,y+r*0.9); ctx.fill(); };
  if(o==="lampion") decos(sx,sy,w,h,Ht,["lampion"]);
  if(o==="hati") for(let k=0;k<5;k++){ const [x,y]=L(0.1+k*0.2, Htz+4+Math.sin(t/400+k)*2); heart(x,y,3.5*z,["#e91e63","#f06292","#ff80ab"][k%3]); }
  if(o==="payung") for(const [tt,off,c] of [[0.25,18,"#0288d1"],[0.75,16,"#ffca28"]]){ const [x,y]=yard(tt,off); ctx.fillStyle="#5d4037"; ctx.fillRect(x-0.6*z,y-16*z,1.2*z,16*z); ctx.fillStyle=c; ctx.beginPath(); ctx.ellipse(x,y-16*z,10*z,6*z,0,Math.PI,0); ctx.fill(); }
  if(o==="batik"){ for(let k=0;k<12;k++){ const [x,y]=L(0.04+k*0.08, Htz*0.86); ctx.fillStyle=k%2?"#6d4c41":"#ffb300"; ctx.beginPath(); ctx.moveTo(x,y-3*z); ctx.lineTo(x+2.5*z,y); ctx.lineTo(x,y+3*z); ctx.lineTo(x-2.5*z,y); ctx.fill(); } }
  if(o==="bunga"){ for(let k=0;k<3;k++){ const [x,y]=yard(0.15+k*0.32,8); flowers(x,y,6); } const [x,y]=L(0.3,Htz*0.6); ctx.fillStyle="#8d6e63"; ctx.fillRect(x-12*z,y,24*z,3*z); flowers(x,y,5); }
  if(o==="pantai"){ const [x,y]=yard(0.85,20); ctx.strokeStyle="#8d6e63"; ctx.lineWidth=2.4*z; ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+4*z,y-14*z,x+2*z,y-28*z); ctx.stroke(); ctx.fillStyle="#43a047"; for(let k=0;k<5;k++){ const a=-2.8+k*0.6; ctx.beginPath(); ctx.ellipse(x+2*z+Math.cos(a)*8*z,y-28*z+Math.sin(a)*4*z,9*z,2.5*z,a,0,7); ctx.fill(); }
    const [a2,b2]=yard(0.2,14); ctx.fillStyle="#ff7043"; ctx.beginPath(); ctx.ellipse(a2,b2-9*z,2.5*z,9*z,0.2,0,7); ctx.fill(); }
  if(o==="kopi"){ const x=sx, y=topY-24*z; ctx.fillStyle="#fff"; ctx.beginPath(); ctx.roundRect(x-8*z,y-10*z,16*z,13*z,3*z); ctx.fill(); ctx.strokeStyle="#fff"; ctx.lineWidth=2*z; ctx.beginPath(); ctx.arc(x+9*z,y-4*z,4*z,-1.4,1.4); ctx.stroke(); ctx.fillStyle="#6d4c41"; ctx.fillRect(x-7*z,y-9*z,14*z,3*z);
    ctx.strokeStyle="#ffffffaa"; ctx.lineWidth=1.4*z; for(let k=0;k<3;k++){ const ph=(t/600+k)%1; ctx.beginPath(); ctx.moveTo(x-4*z+k*4*z,y-12*z-ph*10*z); ctx.quadraticCurveTo(x-1*z+k*4*z,y-16*z-ph*10*z,x-4*z+k*4*z,y-20*z-ph*10*z); ctx.stroke(); } }
  if(o==="merdeka"){ for(let k=0;k<10;k++){ const [x0,y0]=L(k/10,Htz+1), [x1,y1]=L((k+1)/10,Htz+1); ctx.fillStyle=k%2?"#fff":"#e53935"; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.lineTo((x0+x1)/2,(y0+y1)/2+6*z); ctx.fill(); }
    const [x,y]=yard(0.9,18); ctx.fillStyle="#9e9e9e"; ctx.fillRect(x-0.8*z,y-34*z,1.6*z,34*z); const wv=Math.sin(t/300)*1.5*z; ctx.fillStyle="#e53935"; ctx.fillRect(x+0.8*z,y-34*z+wv,12*z,4*z); ctx.fillStyle="#fff"; ctx.fillRect(x+0.8*z,y-30*z+wv,12*z,4*z); }
  if(o==="padi") for(let k=0;k<3;k++){ const [x,y]=yard(0.2+k*0.3,12); ctx.fillStyle="#f9a825"; ctx.beginPath(); ctx.moveTo(x-5*z,y); ctx.lineTo(x,y-16*z); ctx.lineTo(x+5*z,y); ctx.fill(); ctx.fillStyle="#8d6e63"; ctx.fillRect(x-4*z,y-6*z,8*z,2*z); }
  if(o==="labu"){ for(let k=0;k<3;k++){ const [x,y]=yard(0.2+k*0.3,10); ctx.fillStyle="#ff6f00"; ctx.beginPath(); ctx.ellipse(x,y-4*z,6*z,4.5*z,0,0,7); ctx.fill(); ctx.fillStyle="#ffeb3b"; ctx.fillRect(x-3*z,y-5*z,1.5*z,1.5*z); ctx.fillRect(x+1.5*z,y-5*z,1.5*z,1.5*z); ctx.fillStyle="#33691e"; ctx.fillRect(x-0.6*z,y-10*z,1.2*z,3*z); }
    ctx.fillStyle="#212121"; for(let k=0;k<2;k++){ const x=sx+(k?18:-14)*z+Math.sin(t/500+k)*6*z, y=topY-18*z+Math.cos(t/400+k)*4*z, f=Math.abs(Math.sin(t/120+k)); ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-7*z,y-3*z*f); ctx.lineTo(x-3*z,y+1*z); ctx.lineTo(x,y+2*z); ctx.lineTo(x+3*z,y+1*z); ctx.lineTo(x+7*z,y-3*z*f); ctx.fill(); } }
  if(o==="bambu") for(const tt of [0.05,0.95]){ const [x,y]=yard(tt,6); ctx.strokeStyle="#9e9d24"; ctx.lineWidth=2.4*z; ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+6*z,y-22*z,x+12*z,y-40*z); ctx.stroke(); ctx.fillStyle="#e53935"; ctx.fillRect(x+10*z,y-40*z,8*z,3*z); ctx.fillStyle="#fff"; ctx.fillRect(x+10*z,y-37*z,8*z,3*z); }
  if(o==="kembangapi"){ const k=Math.floor(t/900)%3, ph=(t%900)/900, cx=sx+[-22,6,24][k]*z, cy=topY-30*z-[0,10,4][k]*z, cols=["#ffd740","#ff4081","#69f0ae"];
    if(ph<0.8){ ctx.fillStyle=cols[k]; for(let i=0;i<12;i++){ const a=i/12*6.28, r=ph*16*z; ctx.globalAlpha=1-ph; ctx.beginPath(); ctx.arc(cx+Math.cos(a)*r, cy+Math.sin(a)*r, 1.5*z,0,7); ctx.fill(); } ctx.globalAlpha=1; }
    for(let i=0;i<=12;i++){ const [x,y]=L(i/12,Htz+2); ctx.fillStyle=["#ffd740","#ff4081","#40c4ff"][(i+Math.floor(t/300))%3]; ctx.beginPath(); ctx.arc(x,y,1.6*z,0,7); ctx.fill(); } }
  if(o==="natal"){ const M=st?.model;
    // salju di atap
    if(M!=="joglo"){ ctx.fillStyle="#ffffffee"; ctx.beginPath(); ctx.moveTo(sx,sy-h-Ht-1.5*z); ctx.lineTo(sx+w+1*z,sy-Ht-0.5*z); ctx.lineTo(sx,sy+h-Ht+0.5*z); ctx.lineTo(sx-w-1*z,sy-Ht-0.5*z); ctx.closePath(); ctx.fill(); }
    else { ctx.fillStyle="#ffffffee"; ctx.beginPath(); ctx.ellipse(sx,topY+5*z,w*0.4,h*0.35,0,0,7); ctx.fill(); }
    ctx.fillStyle="#ffffff"; for(let k=0;k<=14;k++){ const tt=k/14, [x,y]=L(tt,Htz), r=(1.6+(k%3)*0.7)*z; ctx.beginPath(); ctx.arc(x,y+r*0.6,r,0,Math.PI); ctx.fill(); const [x2,y2]=R(tt,Htz); ctx.beginPath(); ctx.arc(x2,y2+r*0.6,r,0,Math.PI); ctx.fill(); }
    // lampu kelap-kelip
    for(let i=0;i<=16;i++){ const tt=i/16, [x,y]=L(tt,Htz-3-Math.sin(tt*Math.PI*4)*1.2); ctx.save(); ctx.shadowColor="#fff"; ctx.shadowBlur=4*z; ctx.fillStyle=["#ff1744","#ffd600","#00e676","#2979ff"][(i+Math.floor(t/350))%4]; ctx.beginPath(); ctx.arc(x,y,1.5*z,0,7); ctx.fill(); ctx.restore(); }
    // karangan di pintu
    { const [x,y]=L(0.75,Hz*0.46); ctx.strokeStyle="#2e7d32"; ctx.lineWidth=2.6*z; ctx.beginPath(); ctx.arc(x,y,4.2*z,0,7); ctx.stroke(); ctx.fillStyle="#e53935"; for(let k=0;k<5;k++){ const a=k*1.25; ctx.beginPath(); ctx.arc(x+Math.cos(a)*4.2*z,y+Math.sin(a)*4.2*z,0.9*z,0,7); ctx.fill(); } ctx.fillRect(x-2*z,y+3*z,4*z,2*z); }
    // pohon natal
    { const [x,y]=yard(0.16,20); ctx.fillStyle="#5d4037"; ctx.fillRect(x-1.5*z,y-5*z,3*z,5*z);
      for(let k=0;k<3;k++){ const yy=y-5*z-k*9*z, ww=(13-k*3.5)*z; ctx.fillStyle=k%2?"#2e7d32":"#1b5e20"; ctx.beginPath(); ctx.moveTo(x-ww,yy); ctx.lineTo(x+ww,yy); ctx.lineTo(x,yy-14*z); ctx.fill(); ctx.fillStyle="#ffffffcc"; ctx.fillRect(x-ww*0.7,yy-1.2*z,ww*1.4,1.2*z); }
      for(let k=0;k<7;k++){ const yy=y-8*z-k*3.6*z, xx=x+((k%3)-1)*(9-k)*0.9*z; ctx.fillStyle=["#ff1744","#ffd600","#2979ff","#e040fb"][(k+Math.floor(t/500))%4]; ctx.beginPath(); ctx.arc(xx,yy,1.3*z,0,7); ctx.fill(); }
      ctx.save(); ctx.shadowColor="#ffd600"; ctx.shadowBlur=8*z; ctx.fillStyle="#ffd600"; ctx.font=`${Math.round(9*z)}px serif`; ctx.textAlign="center"; ctx.fillText("★",x,y-36*z); ctx.restore(); }
    // tumpukan kado
    for(const [tt,k,c,s2] of [[0.34,9,"#e53935",5],[0.4,13,"#1e88e5",4],[0.3,14,"#fdd835",3.5]]){ const [x,y]=yard(tt,k); ctx.fillStyle=c; ctx.fillRect(x-s2*z,y-s2*2*z,s2*2*z,s2*2*z); ctx.fillStyle="#fff"; ctx.fillRect(x-0.7*z,y-s2*2*z,1.4*z,s2*2*z); ctx.fillRect(x-s2*z,y-s2*1.1*z,s2*2*z,1.2*z); }
    // salju turun
    ctx.fillStyle="#ffffff"; for(let k=0;k<14;k++){ const ph=((t/4000)+k*0.071)%1, x=sx-w*1.2+((k*37)%100)/100*w*2.4+Math.sin(t/700+k)*3*z, y=topY-20*z+ph*(sy+h-topY+26*z); ctx.globalAlpha=0.85-ph*0.5; ctx.beginPath(); ctx.arc(x,y,(1+(k%3)*0.4)*z,0,7); ctx.fill(); } ctx.globalAlpha=1; }
  if(o==="champ"){ const A=st?.acc||"#ffd700";
    // mahkota di puncak atap
    { const x=sx, y=topY-4*z; ctx.save(); ctx.shadowColor=A; ctx.shadowBlur=12*z; ctx.fillStyle=A; ctx.beginPath(); ctx.moveTo(x-9*z,y); ctx.lineTo(x-10*z,y-9*z); ctx.lineTo(x-4.5*z,y-4.5*z); ctx.lineTo(x,y-12*z); ctx.lineTo(x+4.5*z,y-4.5*z); ctx.lineTo(x+10*z,y-9*z); ctx.lineTo(x+9*z,y); ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.fillStyle="#e53935"; ctx.beginPath(); ctx.arc(x,y-4*z,1.6*z,0,7); ctx.fill(); ctx.fillStyle="#1e88e5"; ctx.beginPath(); ctx.arc(x-5.5*z,y-2.5*z,1.2*z,0,7); ctx.arc(x+5.5*z,y-2.5*z,1.2*z,0,7); ctx.fill(); }
    // umbul-umbul juara
    for(const tt of [0.02,0.98]){ const [x,y]=yard(tt,10), wv=Math.sin(t/300+tt*5)*2*z; ctx.fillStyle="#9e9e9e"; ctx.fillRect(x-0.8*z,y-40*z,1.6*z,40*z); ctx.fillStyle=A; ctx.beginPath(); ctx.moveTo(x+0.8*z,y-40*z); ctx.lineTo(x+12*z,y-37*z+wv); ctx.lineTo(x+0.8*z,y-30*z); ctx.fill(); ctx.fillStyle="#b71c1c"; ctx.beginPath(); ctx.moveTo(x+0.8*z,y-30*z); ctx.lineTo(x+9*z,y-28*z+wv); ctx.lineTo(x+0.8*z,y-24*z); ctx.fill(); }
    // piala di halaman
    { const [x,y]=yard(0.32,24); ctx.fillStyle="#5d4037"; ctx.fillRect(x-5*z,y-5*z,10*z,5*z); ctx.save(); ctx.shadowColor=A; ctx.shadowBlur=10*z; ctx.fillStyle=A; ctx.fillRect(x-1.2*z,y-11*z,2.4*z,6*z); ctx.beginPath(); ctx.moveTo(x-6*z,y-20*z); ctx.lineTo(x+6*z,y-20*z); ctx.quadraticCurveTo(x+5*z,y-11*z,x,y-11*z); ctx.quadraticCurveTo(x-5*z,y-11*z,x-6*z,y-20*z); ctx.fill(); ctx.restore();
      ctx.strokeStyle=A; ctx.lineWidth=1.2*z; ctx.beginPath(); ctx.arc(x-6.5*z,y-17*z,2.4*z,1.2,4.6); ctx.stroke(); ctx.beginPath(); ctx.arc(x+6.5*z,y-17*z,2.4*z,-1.4,1.9); ctx.stroke(); }
    // lampu sorot
    if(isNight()){ ctx.save(); ctx.globalAlpha=0.16; ctx.fillStyle=A; for(const k of [-1,1]){ ctx.beginPath(); ctx.moveTo(sx+k*w*0.6,sy+h*0.6); ctx.lineTo(sx+k*w*0.2-12*z,topY-60*z); ctx.lineTo(sx+k*w*0.2+12*z,topY-60*z); ctx.fill(); } ctx.restore(); } }
}
function decos(sx,sy,w,h,H,list){
  const z=cam.z, has=k=>list.includes(k);
  const at=(t,off)=>[sx-w+t*w-off*z, sy+t*h+off*0.5*z];
  if(has("fence")){ ctx.strokeStyle="#8b5a2b"; ctx.lineWidth=1.6*z; for(let i=0;i<=8;i++){ const t=i/8, x=sx-w-6*z+t*(w+6*z), y=sy+t*(h+3*z)+3*z; ctx.beginPath(); ctx.moveTo(x-4*z,y+2*z); ctx.lineTo(x-4*z,y-6*z); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(sx-w-10*z,sy-1*z); ctx.lineTo(sx-4*z,sy+h+1*z); ctx.stroke(); }
  if(has("lampion")){ for(let k=0;k<4;k++){ const [x,y]=at(0.12+k*0.22, 0); const yy=y-H*0.98-(k%2)*3*z; ctx.fillStyle="#e53935"; ctx.beginPath(); ctx.ellipse(x,yy,3.5*z,4.5*z,0,0,7); ctx.fill(); ctx.fillStyle="#ffd54f"; ctx.fillRect(x-1.5*z,yy-5.5*z,3*z,1.5*z); } }
  if(has("lampuhias")){ const t=performance.now()/250; for(let k=0;k<=12;k++){ const tt=k/12, x=sx-w+tt*w, y=sy+tt*h-H-2*z; ctx.fillStyle=["#ff5252","#ffd740","#69f0ae","#40c4ff"][(k+Math.floor(t))%4]; ctx.beginPath(); ctx.arc(x,y,1.8*z,0,7); ctx.fill(); } }
  if(has("mural")){ const R2=(t,v)=>[sx+w-t*w, sy+t*h - v*z]; const cols=["#e53935","#fbc02d","#43a047","#1e88e5","#8e24aa"]; for(let k=0;k<5;k++){ const [x,y]=R2(0.15+k*0.16, H/z*0.25); ctx.fillStyle=cols[k]; ctx.beginPath(); ctx.arc(x,y-k%2*4*z,4.5*z,0,7); ctx.fill(); } }
  if(has("airmancur")){ const [x,y]=at(0.3,30); ctx.fillStyle="#90a4ae"; ctx.beginPath(); ctx.ellipse(x,y,12*z,6*z,0,0,7); ctx.fill(); ctx.fillStyle="#4fc3f7"; ctx.beginPath(); ctx.ellipse(x,y-1*z,9*z,4*z,0,0,7); ctx.fill(); const t=performance.now()/180; ctx.fillStyle="#b3e5fc"; for(let k=0;k<5;k++){ ctx.beginPath(); ctx.arc(x+Math.sin(t+k)*3*z,y-8*z-Math.abs(Math.cos(t+k))*7*z,1.5*z,0,7); ctx.fill(); } }
  if(has("patungemas")){ const [x,y]=at(0.85,26); ctx.fillStyle="#8d6e63"; ctx.fillRect(x-6*z,y-8*z,12*z,8*z); ctx.fillStyle="#ffc107"; ctx.beginPath(); ctx.arc(x,y-22*z,4*z,0,7); ctx.fill(); ctx.fillRect(x-4*z,y-18*z,8*z,10*z); ctx.fillStyle="#fff59d"; ctx.fillRect(x-1*z,y-20*z,1.5*z,8*z); }
  if(has("pot")){ const [x,y]=at(0.58,7); ctx.fillStyle="#a0522d"; ctx.fillRect(x-3*z,y-6*z,6*z,6*z); ctx.fillStyle="#2e8b57"; ctx.beginPath(); ctx.arc(x,y-9*z,5*z,0,7); ctx.fill(); }
  if(has("flower")){ for(let i=0;i<4;i++){ const [x,y]=at(0.1+i*0.1,9); ctx.fillStyle="#2e8b57"; ctx.fillRect(x-0.5*z,y-5*z,1*z,5*z); ctx.fillStyle=["#e84393","#fdcb6e","#ff7675","#a29bfe"][i]; ctx.beginPath(); ctx.arc(x,y-6*z,2.4*z,0,7); ctx.fill(); } }
  if(has("bench")){ const [x,y]=at(0.3,16); ctx.fillStyle="#8b5a2b"; ctx.fillRect(x-9*z,y-6*z,18*z,3*z); ctx.fillRect(x-8*z,y-3*z,2*z,4*z); ctx.fillRect(x+6*z,y-3*z,2*z,4*z); }
  if(has("flag")){ const x=sx+w*0.8, y=sy-H*0.9; ctx.fillStyle="#555"; ctx.fillRect(x,y-22*z,1.5*z,24*z); ctx.fillStyle="#e74c3c"; ctx.fillRect(x+1.5*z,y-22*z,10*z,4*z); ctx.fillStyle="#fff"; ctx.fillRect(x+1.5*z,y-18*z,10*z,4*z); }
  if(has("lamp")){ const [x,y]=at(0.95,10); ctx.fillStyle="#333"; ctx.fillRect(x-1*z,y-26*z,2*z,26*z); ctx.fillStyle="#ffcf3f"; ctx.beginPath(); ctx.arc(x,y-27*z,3.5*z,0,7); ctx.fill(); }
  if(has("cat")){ const [x,y]=at(0.74,10); ctx.fillStyle="#f39c12"; ctx.beginPath(); ctx.ellipse(x,y-3*z,5*z,3*z,0,0,7); ctx.fill(); ctx.beginPath(); ctx.arc(x-5*z,y-6*z,3*z,0,7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x-7*z,y-8*z); ctx.lineTo(x-6.5*z,y-11*z); ctx.lineTo(x-5*z,y-8.5*z); ctx.fill(); }
  if(has("umbrella")){ const [x,y]=at(0.15,22); ctx.fillStyle="#8b5a2b"; ctx.fillRect(x-0.8*z,y-20*z,1.6*z,20*z); ctx.fillStyle="#e74c3c"; ctx.beginPath(); ctx.moveTo(x-14*z,y-18*z); ctx.quadraticCurveTo(x,y-32*z,x+14*z,y-18*z); ctx.fill(); ctx.fillStyle="#ddd"; ctx.fillRect(x-6*z,y-7*z,12*z,2*z); }
  if(has("cemara")){ const [x,y]=at(0.0,9); ctx.fillStyle="#6d4c41"; ctx.fillRect(x-3.5*z,y-5*z,7*z,5*z); for(let k=0;k<3;k++){ ctx.fillStyle=k%2?"#2e7d32":"#1b5e20"; const yy=y-5*z-k*6*z, ww=(8-k*2)*z; ctx.beginPath(); ctx.moveTo(x-ww,yy); ctx.lineTo(x+ww,yy); ctx.lineTo(x,yy-10*z); ctx.fill(); } }
  if(has("gentong")){ const R2=(t,v)=>[sx+w-t*w, sy+t*h-v*z]; for(const tt of [0.12,0.3]){ const [x0,y0]=R2(tt,0), x=x0+7*z, y=y0+4*z; ctx.fillStyle="#8d4b2a"; ctx.beginPath(); ctx.ellipse(x,y-6*z,5*z,6.5*z,0,0,7); ctx.fill(); ctx.fillStyle="#a8643b"; ctx.beginPath(); ctx.ellipse(x-1.5*z,y-7*z,1.8*z,4*z,0,0,7); ctx.fill(); ctx.fillStyle="#5d2e17"; ctx.beginPath(); ctx.ellipse(x,y-12*z,3*z,1.3*z,0,0,7); ctx.fill(); ctx.strokeStyle="#ffd54f"; ctx.lineWidth=0.8*z; ctx.beginPath(); ctx.ellipse(x,y-6*z,4.6*z,1.6*z,0,0,Math.PI); ctx.stroke(); } }
  if(has("lentera")){ for(let k=0;k<5;k++){ const tt=0.08+k*0.21, x=sx-w+tt*w-6*z, y=sy+tt*h-H*0.6+8*z+Math.sin(performance.now()/700+k)*0.8*z; ctx.strokeStyle="#5d4037"; ctx.lineWidth=0.7*z; ctx.beginPath(); ctx.moveTo(x,y-5*z); ctx.lineTo(x,y); ctx.stroke(); ctx.save(); ctx.shadowColor="#ffb300"; ctx.shadowBlur=(isNight()?14:6)*z; ctx.fillStyle=k%2?"#ff7043":"#ffca28"; ctx.beginPath(); ctx.ellipse(x,y+3.5*z,2.6*z,3.6*z,0,0,7); ctx.fill(); ctx.restore(); ctx.fillStyle="#5d4037"; ctx.fillRect(x-1.6*z,y-0.2*z,3.2*z,1*z); ctx.fillRect(x-1.6*z,y+6.6*z,3.2*z,1*z); } }
  if(has("sepeda")){ const [x,y]=at(1.0,20); ctx.strokeStyle="#263238"; ctx.lineWidth=1.1*z; for(const dx of [-6,6]){ ctx.beginPath(); ctx.arc(x+dx*z,y-4*z,4*z,0,7); ctx.stroke(); }
    ctx.strokeStyle="#1b5e20"; ctx.lineWidth=1.4*z; ctx.beginPath(); ctx.moveTo(x-6*z,y-4*z); ctx.lineTo(x-1*z,y-10*z); ctx.lineTo(x+5*z,y-10*z); ctx.lineTo(x+6*z,y-4*z); ctx.moveTo(x-1*z,y-10*z); ctx.lineTo(x,y-4*z); ctx.lineTo(x+5*z,y-10*z); ctx.stroke(); ctx.fillStyle="#5d4037"; ctx.fillRect(x-3*z,y-12*z,4*z,1.4*z); ctx.fillStyle="#8d6e63"; ctx.fillRect(x+3*z,y-14*z,5*z,3*z); }
  if(has("gapura")){ const a=at(0.62,40), b=at(0.9,40); for(const [x,y] of [a,b]){ box(x,y,3,1.5,30,"#c62828","#b71c1c","#8e0000"); ctx.fillStyle="#ffd54f"; ctx.fillRect(x-3*z,y-31*z,6*z,2*z); }
    ctx.fillStyle="#b71c1c"; ctx.beginPath(); ctx.moveTo(a[0]-6*z,a[1]-34*z); ctx.lineTo(b[0]+6*z,b[1]-34*z); ctx.lineTo(b[0]+6*z,b[1]-38*z); ctx.lineTo(a[0]-6*z,a[1]-38*z); ctx.fill(); ctx.fillStyle="#ffd54f"; ctx.fillRect((a[0]+b[0])/2-7*z,(a[1]+b[1])/2-37*z,14*z,3*z);
    for(let k=0;k<6;k++){ const tt=(k+0.5)/6, x=a[0]+(b[0]-a[0])*tt, y=a[1]+(b[1]-a[1])*tt-33*z; ctx.fillStyle=k%2?"#fff":"#e53935"; ctx.beginPath(); ctx.moveTo(x-2*z,y); ctx.lineTo(x+2*z,y); ctx.lineTo(x,y+4*z); ctx.fill(); } }
  if(has("balon")){ const [x,y]=at(0.97,4), t=performance.now()/600; ["#e53935","#fdd835","#1e88e5","#43a047","#e040fb"].forEach((c,k)=>{ const bx=x+(k-2)*3.5*z+Math.sin(t+k)*1.2*z, by=y-30*z-Math.abs(k-2)*-3*z-(k%2)*5*z; ctx.strokeStyle="#ffffffaa"; ctx.lineWidth=0.6*z; ctx.beginPath(); ctx.moveTo(x,y-6*z); ctx.lineTo(bx,by+4*z); ctx.stroke(); ctx.fillStyle=c; ctx.beginPath(); ctx.ellipse(bx,by,3.2*z,4*z,0,0,7); ctx.fill(); ctx.fillStyle="#ffffff88"; ctx.beginPath(); ctx.arc(bx-1*z,by-1.5*z,0.9*z,0,7); ctx.fill(); }); ctx.fillStyle="#795548"; ctx.fillRect(x-1.5*z,y-6*z,3*z,6*z); }
  if(has("papanled")){ const R2=(t,v)=>[sx+w-t*w, sy+t*h-v*z], Hz=H/z, a=R2(0.18,Hz*0.86), b=R2(0.82,Hz*0.86), c2=R2(0.82,Hz*0.72), d=R2(0.18,Hz*0.72); face([a,b,c2,d],"#111"); const tt=performance.now()/90;
    for(let k=0;k<18;k++){ const f=k/18, x=a[0]+(b[0]-a[0])*f, y=a[1]+(b[1]-a[1])*f+(d[1]-a[1])*0.5; const on=((k+Math.floor(tt))%9)<5; ctx.fillStyle=on?["#ff5252","#ffd740","#69f0ae"][Math.floor(tt/9)%3]:"#333"; ctx.beginPath(); ctx.arc(x,y,1*z,0,7); ctx.fill(); } }
  if(has("kolamikan")){ const [x,y]=at(0.12,36), t=performance.now()/900; ctx.fillStyle="#8d8d8d"; ctx.beginPath(); ctx.ellipse(x,y,15*z,7.5*z,0,0,7); ctx.fill(); ctx.fillStyle="#1e88e5"; ctx.beginPath(); ctx.ellipse(x,y,12.5*z,6*z,0,0,7); ctx.fill(); ctx.fillStyle="#4fc3f7"; ctx.beginPath(); ctx.ellipse(x-3*z,y-1.5*z,5*z,1.6*z,0,0,7); ctx.fill();
    for(let k=0;k<3;k++){ const a=t*(k%2?1:-1)+k*2.1, fx=x+Math.cos(a)*7*z, fy=y+Math.sin(a)*3*z; ctx.fillStyle=k===1?"#fff":"#ff7043"; ctx.beginPath(); ctx.ellipse(fx,fy,2.4*z,1.1*z,a+1.57,0,7); ctx.fill(); }
    ctx.fillStyle="#43a047"; ctx.beginPath(); ctx.ellipse(x+7*z,y+2*z,2.6*z,1.3*z,0,0,7); ctx.fill(); ctx.fillStyle="#f48fb1"; ctx.beginPath(); ctx.arc(x+7*z,y+1.4*z,1*z,0,7); ctx.fill(); }
  if(has("cart")){ const [x,y]=at(0.45,24); ctx.fillStyle="#2980b9"; ctx.fillRect(x-10*z,y-12*z,20*z,9*z); ctx.fillStyle="#333"; ctx.beginPath(); ctx.arc(x-6*z,y-2*z,2.5*z,0,7); ctx.arc(x+6*z,y-2*z,2.5*z,0,7); ctx.fill(); ctx.fillStyle="#fff"; ctx.fillRect(x-10*z,y-15*z,20*z,3*z); }
}
// ---------- karakter gaya chibi (kepala besar, mata besar, garis tepi cokelat) ----------
const OUTL="#3b2414";
function pfill(col, lw){ ctx.fillStyle=col; ctx.fill(); if(lw){ ctx.strokeStyle=OUTL; ctx.lineWidth=lw; ctx.lineJoin="round"; ctx.stroke(); } }
function rrect(x,y,w,h,r){ ctx.beginPath(); ctx.roundRect(x,y,w,h,r); }
function person(sx,sy,z,lk,ph,moving,lbl){
  const k = lk.kid?0.8:1, u = z*k, sw = moving?Math.sin(ph)*2.4*u:0, bob = moving?Math.abs(Math.sin(ph))*1.2*u:0, hs = lk.hs||"pendek", hair = lk.old?"#d5d5d5":(lk.hair||"#2b1d14");
  const lw = Math.max(0.6, 0.9*u), R = 9.6*u, hx = sx, hy = sy-25.5*u-bob, top = hy-R, skin = lk.skin||"#e0ac69";
  ctx.fillStyle="#0003"; ctx.beginPath(); ctx.ellipse(sx,sy+1,8*u,3.2*u,0,0,7); ctx.fill();
  // rambut panjang (di belakang)
  if(hs==="panjang"&&!lk.hijab){ rrect(hx-R-1*u, hy-3*u, 2*R+2*u, 14*u, 5*u); pfill(hair, lw); }
  if(lk.bag){ rrect(sx+3.5*u,sy-17*u-bob,6.5*u,9*u,2.5*u); pfill(lk.bag, lw); }
  // kaki
  if(lk.skirt){ ctx.beginPath(); ctx.moveTo(sx-5*u,sy-12*u-bob); ctx.lineTo(sx+5*u,sy-12*u-bob); ctx.lineTo(sx+7*u,sy-3.5*u); ctx.lineTo(sx-7*u,sy-3.5*u); ctx.closePath(); pfill(lk.pants||"#2c3e50", lw);
    rrect(sx-3.6*u+sw*0.3,sy-4*u,2.6*u,4*u,1*u); pfill(skin,lw); rrect(sx+1*u-sw*0.3,sy-4*u,2.6*u,4*u,1*u); pfill(skin,lw); }
  else { rrect(sx-4.2*u+sw*0.4,sy-9*u-bob*0.5,3.6*u,8.5*u,1.6*u); pfill(lk.pants||"#2c3e50", lw); rrect(sx+0.6*u-sw*0.4,sy-9*u-bob*0.5,3.6*u,8.5*u,1.6*u); pfill(lk.pants||"#2c3e50", lw); }
  rrect(sx-5*u+sw*0.4,sy-2*u,4.6*u,2.6*u,1.3*u); pfill(lk.shoes||"#3a2a20", lw); rrect(sx+0.4*u-sw*0.4,sy-2*u,4.6*u,2.6*u,1.3*u); pfill(lk.shoes||"#3a2a20", lw);
  // lengan
  rrect(sx-8.6*u,sy-17*u-bob-sw*0.2,3*u,8*u,1.5*u); pfill(lk.shirt||"#1f5f4a", lw); rrect(sx+5.6*u,sy-17*u-bob+sw*0.2,3*u,8*u,1.5*u); pfill(lk.shirt||"#1f5f4a", lw);
  ctx.beginPath(); ctx.arc(sx-7.1*u,sy-9*u-bob-sw*0.2,1.7*u,0,7); pfill(skin,lw); ctx.beginPath(); ctx.arc(sx+7.1*u,sy-9*u-bob+sw*0.2,1.7*u,0,7); pfill(skin,lw);
  // badan
  rrect(sx-6.2*u,sy-18*u-bob,12.4*u,10.5*u,4*u); pfill(lk.shirt||"#1f5f4a", lw);
  ctx.save(); rrect(sx-6.2*u,sy-18*u-bob,12.4*u,10.5*u,4*u); ctx.clip();
  if(lk.stripe){ ctx.fillStyle=lk.stripe; for(let i=0;i<3;i++) ctx.fillRect(sx-6.2*u,sy-16*u-bob+i*3.2*u,12.4*u,1.1*u); }
  if(lk.apron==="batik"){ ctx.fillStyle="#8d4b1e"; ctx.fillRect(sx-4*u,sy-15.5*u-bob,8*u,8*u); ctx.fillStyle="#f4c96b"; for(let i=0;i<4;i++){ ctx.beginPath(); ctx.arc(sx-2*u+(i%2)*4*u,sy-13*u-bob+Math.floor(i/2)*3.5*u,0.9*u,0,7); ctx.fill(); } }
  else if(lk.apron){ ctx.fillStyle=lk.apron; ctx.beginPath(); ctx.roundRect(sx-4*u,sy-15.5*u-bob,8*u,8.5*u,1.5*u); ctx.fill(); ctx.fillStyle="#ffffff55"; ctx.fillRect(sx-2*u,sy-12.5*u-bob,4*u,1.6*u); }
  ctx.fillStyle="#ffffff30"; ctx.fillRect(sx-6.2*u,sy-18*u-bob,12.4*u,2.2*u); ctx.restore();
  if(lk.tie){ ctx.beginPath(); ctx.moveTo(sx-1*u,sy-18*u-bob); ctx.lineTo(sx+1*u,sy-18*u-bob); ctx.lineTo(sx+1.4*u,sy-11*u-bob); ctx.lineTo(sx,sy-9.8*u-bob); ctx.lineTo(sx-1.4*u,sy-11*u-bob); ctx.closePath(); pfill(lk.tie, lw*0.7); }
  if(lk.bag){ ctx.strokeStyle=shade(lk.bag,0.6); ctx.lineWidth=1.3*u; ctx.beginPath(); ctx.moveTo(sx-3.5*u,sy-18*u-bob); ctx.lineTo(sx+4.5*u,sy-11*u-bob); ctx.stroke(); }
  // kepala
  if(lk.hijab){ ctx.beginPath(); ctx.arc(hx,hy,R+1.6*u,0,7); pfill(lk.hijab, lw); ctx.beginPath(); ctx.moveTo(hx-R-1.4*u,hy+2*u); ctx.quadraticCurveTo(hx,hy+R+7*u,hx+R+1.4*u,hy+2*u); ctx.lineTo(hx+R*0.7,sy-11*u-bob); ctx.lineTo(hx-R*0.7,sy-11*u-bob); ctx.closePath(); pfill(lk.hijab, lw);
    ctx.beginPath(); ctx.ellipse(hx,hy+1.4*u,R-1.8*u,R-1.2*u,0,0,7); pfill(skin, lw*0.8); ctx.fillStyle="#ffffff2a"; ctx.beginPath(); ctx.arc(hx-R*0.45,hy-R*0.55,2.2*u,0,7); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(hx,hy,R,0,7); pfill(skin, lw);
    ctx.fillStyle=hair; ctx.strokeStyle=OUTL; ctx.lineWidth=lw;
    if(hs==="pendek"||hs==="panjang"||hs==="kuncir"){ ctx.beginPath(); ctx.arc(hx,hy-0.8*u,R+0.9*u,Math.PI*0.93,Math.PI*2.07); ctx.quadraticCurveTo(hx+R*0.6,hy-R*0.15,hx+R*0.25,hy-R*0.4); ctx.quadraticCurveTo(hx,hy-R*0.05,hx-R*0.3,hy-R*0.42); ctx.quadraticCurveTo(hx-R*0.7,hy-R*0.1,hx-R-0.9*u,hy-0.8*u+Math.sin(Math.PI*0.93)*(R+0.9*u)); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle="#ffffff38"; ctx.beginPath(); ctx.ellipse(hx-R*0.35,hy-R*0.72,R*0.32,R*0.12,-0.35,0,7); ctx.fill(); ctx.fillStyle=hair;
      if(hs==="kuncir"){ ctx.beginPath(); ctx.arc(hx+R+1.5*u,hy-R*0.45,3.2*u,0,7); ctx.fill(); ctx.stroke(); } }
    if(hs==="jabrik"){ ctx.beginPath(); ctx.moveTo(hx-R-0.6*u,hy-1*u); for(let i=0;i<6;i++){ const a=Math.PI*(1.0+i/6), b=Math.PI*(1.0+(i+0.5)/6), c=Math.PI*(1.0+(i+1)/6); ctx.lineTo(hx+Math.cos(b)*(R+4.5*u),hy-1*u+Math.sin(b)*(R+4.5*u)); ctx.lineTo(hx+Math.cos(c)*(R+0.6*u),hy-1*u+Math.sin(c)*(R+0.6*u)); }
      ctx.quadraticCurveTo(hx,hy-R*0.35,hx-R-0.6*u,hy-1*u); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    if(hs==="botak"){ ctx.fillStyle="#ffffff50"; ctx.beginPath(); ctx.ellipse(hx-R*0.35,hy-R*0.6,R*0.3,R*0.16,-0.4,0,7); ctx.fill(); } }
  // wajah
  const ey=hy+1.6*u;
  ctx.fillStyle="#ff8a8a55"; ctx.beginPath(); ctx.ellipse(hx-5.6*u,ey+2.6*u,2*u,1.2*u,0,0,7); ctx.ellipse(hx+5.6*u,ey+2.6*u,2*u,1.2*u,0,0,7); ctx.fill();
  for(const dx of [-3.4,3.4]){ ctx.fillStyle="#2b1a10"; ctx.beginPath(); ctx.ellipse(hx+dx*u,ey,1.55*u,2.15*u,0,0,7); ctx.fill(); ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(hx+dx*u-0.5*u,ey-0.8*u,0.6*u,0,7); ctx.fill(); }
  if(lk.glasses==="hitam"){ ctx.fillStyle="#141414"; rrect(hx-6*u,ey-2.2*u,5*u,3.8*u,1.4*u); ctx.fill(); rrect(hx+1*u,ey-2.2*u,5*u,3.8*u,1.4*u); ctx.fill(); ctx.fillRect(hx-1*u,ey-1.2*u,2*u,0.8*u); ctx.fillStyle="#ffffff55"; ctx.fillRect(hx-5*u,ey-1.6*u,1.4*u,0.8*u); }
  else if(lk.glasses){ ctx.strokeStyle="#3a2a20"; ctx.lineWidth=0.75*u; ctx.beginPath(); ctx.arc(hx-3.4*u,ey,2.7*u,0,7); ctx.moveTo(hx+6.1*u,ey); ctx.arc(hx+3.4*u,ey,2.7*u,0,7); ctx.moveTo(hx-0.7*u,ey); ctx.lineTo(hx+0.7*u,ey); ctx.stroke(); }
  if(lk.smile!==false){ ctx.strokeStyle="#7a3b2e"; ctx.lineWidth=0.8*u; ctx.beginPath(); ctx.arc(hx,ey+3.1*u,1.4*u,0.25,Math.PI-0.25); ctx.stroke(); }
  // penutup kepala
  ctx.lineWidth=lw; ctx.strokeStyle=OUTL;
  if(lk.hat==="koboi"){ ctx.beginPath(); ctx.ellipse(hx,top+3.5*u,R*1.35,3.4*u,0,0,7); pfill("#8d5524",lw); rrect(hx-R*0.6,top-5.5*u,R*1.2,8*u,2.5*u); pfill("#9c6230",lw); ctx.fillStyle="#5d3a1a"; ctx.fillRect(hx-R*0.6,top,R*1.2,1.6*u); }
  else if(lk.hat==="baret"){ ctx.beginPath(); ctx.ellipse(hx-1*u,top+2.5*u,R*0.95,4*u,-0.2,0,7); pfill("#c62828",lw); ctx.fillStyle="#8e1b1b"; ctx.fillRect(hx-0.6*u,top-2.5*u,1.2*u,2.4*u); }
  else if(lk.hat==="bandana"){ ctx.beginPath(); ctx.arc(hx,hy-0.5*u,R+0.8*u,Math.PI*1.04,Math.PI*1.96); ctx.closePath(); pfill("#d32f2f",lw); ctx.beginPath(); ctx.moveTo(hx+R*0.8,top+R*0.45); ctx.lineTo(hx+R+5*u,top+R*0.8); ctx.lineTo(hx+R+3.5*u,top+R*0.25); ctx.closePath(); pfill("#d32f2f",lw); ctx.fillStyle="#fff"; for(let i=0;i<4;i++){ ctx.beginPath(); ctx.arc(hx-R*0.6+i*R*0.4,top+R*0.45,0.7*u,0,7); ctx.fill(); } }
  else if(lk.hat==="chef"){ rrect(hx-R*0.62,top-4*u,R*1.24,7*u,1.5*u); pfill("#fafafa",lw); ctx.beginPath(); ctx.arc(hx-R*0.38,top-5*u,3.8*u,0,7); ctx.arc(hx+R*0.38,top-5*u,3.8*u,0,7); ctx.arc(hx,top-7.5*u,4.2*u,0,7); pfill("#ffffff",lw); }
  else if(lk.hat==="blangkon"){ ctx.beginPath(); ctx.arc(hx,hy-1*u,R+1*u,Math.PI,0); ctx.closePath(); pfill("#5d4037",lw); ctx.fillStyle="#8d6e63"; for(let i=0;i<4;i++) ctx.fillRect(hx-R*0.7+i*R*0.42,top+0.5*u,1.4*u,4*u); ctx.beginPath(); ctx.arc(hx+R+0.5*u,hy-1.5*u,2.8*u,0,7); pfill("#3e2723",lw); }
  else if(lk.hat==="headset"){ ctx.strokeStyle="#212121"; ctx.lineWidth=1.8*u; ctx.beginPath(); ctx.arc(hx,hy,R+1.2*u,Math.PI*1.05,Math.PI*1.95); ctx.stroke(); rrect(hx-R-2.5*u,hy-3*u,3.4*u,6*u,1.4*u); pfill("#00bcd4",lw); rrect(hx+R-0.9*u,hy-3*u,3.4*u,6*u,1.4*u); pfill("#00bcd4",lw); }
  else if(lk.hat==="mahkota"){ ctx.beginPath(); ctx.moveTo(hx-R*0.7,top+3*u); ctx.lineTo(hx-R*0.7,top-5*u); ctx.lineTo(hx-R*0.35,top-1*u); ctx.lineTo(hx,top-7*u); ctx.lineTo(hx+R*0.35,top-1*u); ctx.lineTo(hx+R*0.7,top-5*u); ctx.lineTo(hx+R*0.7,top+3*u); ctx.closePath(); pfill("#ffc107",lw); ctx.fillStyle="#e53935"; ctx.beginPath(); ctx.arc(hx,top+0.5*u,1.3*u,0,7); ctx.fill(); }
  else if(lk.helm){ ctx.beginPath(); ctx.arc(hx,hy-0.5*u,R+1.6*u,Math.PI*0.98,Math.PI*2.02); ctx.closePath(); pfill(lk.helm,lw); ctx.fillStyle="#ffffff70"; ctx.beginPath(); ctx.ellipse(hx-R*0.35,top+2.5*u,R*0.35,1.4*u,-0.2,0,7); ctx.fill(); rrect(hx-R-1.6*u,hy-1.5*u,2*R+3.2*u,2.4*u,1*u); pfill(shade(lk.helm,0.75),lw*0.7); }
  else if(lk.peci){ rrect(hx-R*0.72,top-3*u,R*1.44,6.5*u,1.2*u); pfill("#1b1b1b",lw); ctx.fillStyle="#ffffff22"; ctx.fillRect(hx-R*0.6,top-2*u,R*1.2,1*u); }
  else if(lk.cap){ ctx.beginPath(); ctx.arc(hx,hy-1*u,R+0.8*u,Math.PI,0); ctx.closePath(); pfill(lk.cap,lw); rrect(hx-1*u,hy-2.6*u,R+5*u,2.6*u,1.2*u); pfill(shade(lk.cap,0.8),lw); ctx.fillStyle="#ffffff40"; ctx.beginPath(); ctx.arc(hx-R*0.3,top+3*u,1.6*u,0,7); ctx.fill(); }
  if(lbl){ ctx.font=`800 ${Math.round(9*z)}px Nunito`; ctx.textAlign="center"; ctx.fillStyle="#fff"; ctx.strokeStyle="#3b2414cc"; ctx.lineWidth=3; const ly=top-(lk.hat||lk.peci||lk.cap||lk.helm?10:5)*u; ctx.strokeText(lbl,sx,ly); ctx.fillText(lbl,sx,ly); }
}
const DEFAULT_LOOK = {skin:"#e0ac69", hs:"pendek", hair:"#1b1b1b", shirt:"#1f5f4a", pants:"#2c3e50", apron:"#ffcf3f", cap:"#c8643b", hijab:null, glasses:false, peci:false, shoes:"#222"};
const EX_HATS = ["koboi","mahkota","baret","bandana","chef","blangkon","headset"];
const myLook = () => Object.assign({}, DEFAULT_LOOK, me.look||{});
function bubble(sx,sy,t){ ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(sx,sy,10*cam.z,0,7); ctx.fill(); ctx.beginPath(); ctx.moveTo(sx-4*cam.z,sy+8*cam.z); ctx.lineTo(sx,sy+14*cam.z); ctx.lineTo(sx+3*cam.z,sy+8*cam.z); ctx.fill();
  ctx.font=`${Math.round(12*cam.z)}px serif`; ctx.textAlign="center"; ctx.fillText(t, sx, sy+4*cam.z); }

function draw(){ ctx.setTransform(DPR,0,0,DPR,0,0); if(scene==="town") drawTown(); else drawShop(); }
// ---------- sprite dunia: aset dari sheet Kampung Cuan (rumah, gerobak, bangku, pot, motor, dll) ----------
const SPR={};
function sprImg(n){ let i=SPR[n]; if(!i){ i=SPR[n]=new Image(); i.src=`assets/world/${n}.webp`; } return (i.complete&&i.naturalWidth)?i:null; }
function spr(n, sx, sy, w, base, flip){ const im=sprImg(n); if(!im) return false; const W=w*cam.z, H=W*im.naturalHeight/im.naturalWidth, b=base==null?0.06:base;
  if(flip){ ctx.save(); ctx.translate(sx,0); ctx.scale(-1,1); ctx.drawImage(im,-W/2,sy-H*(1-b),W,H); ctx.restore(); } else ctx.drawImage(im, sx-W/2, sy-H*(1-b), W, H); return true; }
["rak","kulkas","vitrin","rak_snack","meja_kasir","poster","rumah1","rumah2","tiang_lampu","bangku1","pot_besar","papan_menu","meja_dingklik","payung_merah","motor1","pot_g","pot_bunga1","g_bakso","g_esteh","gerobak_kopi","bak_bunga","tong_hijau","krat_aqua","pot_tinggi"].forEach(sprImg);
const hsh=(x,y,s)=>(((x*73856093)^(y*19349663)^((s||0)*83492791))>>>0);
// pohon gaya kartun: tajuk bulat bergaris tepi
const VCACHE=new Map();
function cached(key, w, h, ax, ay, sx, sy, paint){ const sc=DPR; let c=VCACHE.get(key); if(!c){ if(VCACHE.size>400) VCACHE.clear(); c=document.createElement("canvas"); c.width=Math.ceil(w*sc); c.height=Math.ceil(h*sc); const g=c.getContext("2d"); g.scale(sc,sc); const keep=ctx; ctx=g; try{ paint(ax,ay); } finally { ctx=keep; } VCACHE.set(key,c); }
  ctx.drawImage(c, sx-ax, sy-ay, w, h); }
function tree(sx,sy,k,v0){ const z=cam.z*(k||1), v=v0!=null?v0&3:Math.round((k||1)*100)&3; cached(`t${v}|${Math.round(z*40)}`, 46*z, 62*z, 23*z, 55*z, sx, sy, (x,y)=>treeRaw(x,y,z,v)); }
function treeRaw(sx,sy,z,v){ const lw=Math.max(0.7,1*z);
  const base=["#4caf3f","#43a047","#5cb83f","#3f9b3a"][v], hi=["#86d65a","#7ccf52","#95dd62","#79c84f"][v];
  ctx.fillStyle="#0003"; ctx.beginPath(); ctx.ellipse(sx,sy+1*z,14*z,5*z,0,0,7); ctx.fill();
  rrect(sx-3*z,sy-17*z,6*z,17*z,2.4*z); pfill("#80502a",lw);
  const B=[[0,-33,13],[-10,-26,9.5],[10,-26,9.5],[-6,-40,9],[6,-40,9],[0,-22,9]];
  ctx.fillStyle=OUTL; for(const [x,y,r] of B){ ctx.beginPath(); ctx.arc(sx+x*z,sy+y*z,r*z+lw*1.2,0,7); ctx.fill(); }
  ctx.fillStyle=base; for(const [x,y,r] of B){ ctx.beginPath(); ctx.arc(sx+x*z,sy+y*z,r*z,0,7); ctx.fill(); }
  ctx.fillStyle=hi; for(const [x,y,r] of B.slice(0,5)){ ctx.beginPath(); ctx.arc(sx+(x-2)*z,sy+(y-2.5)*z,r*0.55*z,0,7); ctx.fill(); }
  ctx.fillStyle="#ffffff40"; ctx.beginPath(); ctx.arc(sx-5*z,sy-42*z,2.4*z,0,7); ctx.fill(); }
function lamp(sx,sy,on){ const z=cam.z; if(on){ ctx.fillStyle="rgba(255,226,122,.25)"; ctx.beginPath(); ctx.ellipse(sx,sy,22*z,11*z,0,0,7); ctx.fill(); }
  if(!spr("tiang_lampu", sx, sy, 17, 0.02)){ ctx.fillStyle="#3a3a3a"; ctx.fillRect(sx-1.2*z,sy-34*z,2.4*z,34*z); } }
// tile tanah kota
const GAPS=[]; for(let y=0;y<N;y++) for(let x=0;x<N;x++) if(!isRoad(x,y)&&!isSpecial(x,y)&&nearRoad(x,y)&&(x+y)%2===1) GAPS.push([x,y]);
const GAPSET=new Set(GAPS.map(([x,y])=>y*N+x));
function tileColor(x,y){ if(isRoad(x,y)) return isPlaza(x,y)?"#8b867c":"#77736c"; if(isPlaza(x,y)&&!isPark(x,y)) return gardenTile(x,y); if(isPark(x,y)) return ((x+y)%2)?"#86d461":"#7ecb59";
  if(x===GROSIR[0]&&y===GROSIR[1]) return "#e6d2a8"; return ((x+y)%2)?"#93cf65":"#8fcb61"; }
var townOcc=new Set();
function tileDetail(x,y,s){ const z=cam.z, i=y*N+x;
  if(townOcc.has(i)||(x===GROSIR[0]&&y===GROSIR[1])){ ctx.strokeStyle="#c9a97355"; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(s.x-16*z,s.y-8*z); ctx.lineTo(s.x+16*z,s.y+8*z); ctx.moveTo(s.x-16*z,s.y+8*z); ctx.lineTo(s.x+16*z,s.y-8*z); ctx.stroke(); return; }
  if(isRoad(x,y)||isPlaza(x,y)) return; const h=hsh(x,y,3)%9;
  if(h<3){ ctx.strokeStyle="#5fa63f"; ctx.lineWidth=Math.max(1,1.1*z); const ox=((h*11)%20-10)*z, oy=((h*7)%8-4)*z; ctx.beginPath(); ctx.moveTo(s.x+ox-3*z,s.y+oy); ctx.lineTo(s.x+ox-1.5*z,s.y+oy-4*z); ctx.moveTo(s.x+ox,s.y+oy); ctx.lineTo(s.x+ox,s.y+oy-5*z); ctx.moveTo(s.x+ox+3*z,s.y+oy); ctx.lineTo(s.x+ox+1.5*z,s.y+oy-4*z); ctx.stroke(); }
  else if(h===4){ for(let k=0;k<3;k++){ ctx.fillStyle=["#fff59d","#f8bbd0","#ffffff"][(k+x)%3]; ctx.beginPath(); ctx.arc(s.x+(k*7-7)*z,s.y+((k%2)*3-1)*z,1.4*z,0,7); ctx.fill(); } } }
// set aksen di sela-sela kavling (teras kampung)
const GROBAK=["g_bakso","g_esteh","g_goreng","g_sate","g_mie","g_kelapa","g_pentol","gerobak_kopi"], MOTOR=["motor1","motor2","motor_hijau","motor_kuning"];
function gapProps(x,y,busy){ const s=toScreen(x+0.5,y+0.5), z=cam.z, h=hsh(x,y,7), kind = busy ? h%9 : -1; if(kind<0) return;
  const P=(n,dx,dy,w,fl)=>spr(n, s.x+dx*z, s.y+dy*z, w*1.3, null, fl);
  switch(kind){
    case 0: P("meja_dingklik",-2,4,30); P("payung_merah",-2,2,30); break;
    case 1: P("bangku1",-4,2,30); P("pot_besar",13,-4,15); break;
    case 2: P(GROBAK[(h>>>4)%GROBAK.length],-2,4,30,(h>>>8)&1); break;
    case 3: P(MOTOR[(h>>>4)%MOTOR.length],-3,4,27,(h>>>8)&1); P("pot_bunga1",13,-3,11); break;
    case 4: P("bak_bunga",4,-2,24); P("papan_menu",-10,6,14); break;
    case 5: P("meja_bulat",0,4,25); P("payung_pelangi",0,1,28); break;
    case 6: P("tong_hijau",-10,0,10); P("krat_aqua",3,2,15); P("galon",12,4,7); break;
    case 7: P("pot_tinggi",-11,-1,13); P("bangku_kecil",4,4,22); break;
    case 8: P(GROBAK[(h>>>5)%GROBAK.length],-4,2,28,(h>>>9)&1); P("dingklik",11,6,16); break;
    case 9: P("pot_g",0,2,10); break;
    case 10: P("pot_bunga2",0,3,11); break; } }
// rumah warga & fasilitas kampung pengganti sebagian pohon
const HOUSES=[["rumah1",64],["rumah2",64],["rumah1",62],["rumah2",62],["posronda",54],["mushola",54],["warkop",40],["jemuran",36],["rumah1",64],["sd",68],["puskesmas",70],["masjid",62],["satpam",34],["balai",70]];
function townFiller(x,y){ const h=hsh(x,y,11);
  if(x%6===0 && y%6===0 && h%4!==0){ const [n,w]=HOUSES[(h>>>3)%HOUSES.length]; return {house:n, w:w*1.25, flip:(h>>>7)&1}; }
  if(x%6===0 && y%6===0) return {k:1.2, ox:0, oy:0, v:h&3};
  const r=h%7, ox=((h>>>4)%14)-7, oy=((h>>>8)%6)-3; if(r<3) return {k:0.85+((h>>>12)%5)*0.1, ox, oy, v:(h>>>16)&3}; if(r===3) return {bush:1, k:1, ox, oy, v:(h>>>16)%9}; return null; }
function bush(sx,sy,k,f0){ const z=cam.z*(k||1), fl=!!f0; cached(`b${fl?1:0}|${Math.round(z*40)}`, 28*z, 24*z, 14*z, 19*z, sx, sy, (x,y)=>bushRaw(x,y,z,fl)); }
function bushRaw(sx,sy,z,fl){ const lw=Math.max(0.6,0.9*z); ctx.fillStyle="#0002"; ctx.beginPath(); ctx.ellipse(sx,sy+1*z,11*z,4*z,0,0,7); ctx.fill();
  const B=[[-5,-5,6],[5,-5,6],[0,-8,7]]; ctx.fillStyle=OUTL; for(const [x,y,r] of B){ ctx.beginPath(); ctx.arc(sx+x*z,sy+y*z,r*z+lw,0,7); ctx.fill(); }
  ctx.fillStyle="#4caf3f"; for(const [x,y,r] of B){ ctx.beginPath(); ctx.arc(sx+x*z,sy+y*z,r*z,0,7); ctx.fill(); } ctx.fillStyle="#86d65a"; for(const [x,y,r] of B){ ctx.beginPath(); ctx.arc(sx+(x-1.5)*z,sy+(y-2)*z,r*0.5*z,0,7); ctx.fill(); }
  if(fl){ ctx.fillStyle="#ff8fb1"; ctx.beginPath(); ctx.arc(sx+3*z,sy-9*z,1.5*z,0,7); ctx.arc(sx-4*z,sy-6*z,1.5*z,0,7); ctx.fill(); } }
// halaman di sekitar ruangan toko (kampung di luar warung)
// siang-malam di warung: luar ikut langit, dalam ruangan tetap terang oleh lampu (lebih redup kalau toko tutup)
function shopSky(){ const z=cam.z, sky=skyRGBA(), m=sky.match(/rgba\((\d+),(\d+),(\d+),([\d.]+)\)/); if(!m) return; const al=+m[4]; if(al<0.01){ weather(); return; }
  const c0=toScreen(0,0), cR=toScreen(RW,0), cF=toScreen(RW,RH), cL=toScreen(0,RH), WH=96*z, room=[[c0.x,c0.y-WH],[cR.x,cR.y-WH],[cR.x,cR.y],[cF.x,cF.y],[cL.x,cL.y],[cL.x,cL.y-WH]];
  const path=()=>{ ctx.beginPath(); ctx.moveTo(...room[0]); for(const p of room.slice(1)) ctx.lineTo(...p); ctx.closePath(); };
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,innerWidth,innerHeight); ctx.moveTo(...room[0]); for(const p of room.slice(1)) ctx.lineTo(...p); ctx.closePath(); ctx.clip("evenodd"); ctx.fillStyle=sky; ctx.fillRect(0,0,innerWidth,innerHeight); ctx.restore();
  const lit = shopOpen || isNight(); ctx.save(); path(); ctx.clip(); ctx.fillStyle=`rgba(${m[1]},${m[2]},${m[3]},${(al*(lit?0.28:0.75)).toFixed(3)})`; ctx.fillRect(0,0,innerWidth,innerHeight);
  if(lit && al>0.15){ ctx.globalCompositeOperation="lighter"; const ctr=toScreen(RW/2,RH/2); const g=ctx.createRadialGradient(ctr.x,ctr.y-30*z,10*z,ctr.x,ctr.y-30*z,260*z); g.addColorStop(0,`rgba(255,190,110,${(al*0.35).toFixed(3)})`); g.addColorStop(1,"rgba(255,190,110,0)"); ctx.fillStyle=g; ctx.fillRect(0,0,innerWidth,innerHeight); }
  ctx.restore();
  if(isNight()){ ctx.save(); ctx.globalCompositeOperation="lighter"; for(const [x,y] of [[RW+2.4,RH+2.4],[-0.6,RH+2.6]]){ const p=toScreen(x,y); glow(p.x+5*z,p.y-40*z,46*z); const q=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,40*z); q.addColorStop(0,"rgba(255,214,110,.22)"); q.addColorStop(1,"rgba(255,214,110,0)"); ctx.fillStyle=q; ctx.beginPath(); ctx.ellipse(p.x,p.y,40*z,20*z,0,0,7); ctx.fill(); } ctx.restore(); }
  weather(); }
function drawShopYard(owner){ const z=cam.z;
  ctx.fillStyle="#8dc95f"; ctx.fillRect(0,0,innerWidth,innerHeight);
  for(let y=-6;y<RH+6;y++) for(let x=-6;x<RW+6;x++){ if(x>=0&&y>=0&&x<RW&&y<RH) continue; const s=toScreen(x+0.5,y+0.5); if(s.x<-60||s.x>innerWidth+60||s.y<-60||s.y>innerHeight+60) continue;
    const road = y===RH+3||y===RH+4||x===RW+3||x===RW+4, pave=!road && ((y>=RH&&y<RH+3&&x>-2&&x<RW+3)||(x>=RW&&x<RW+3&&y>-2));
    diamond(s.x,s.y, road?"#77736c": pave?(((x+y)%4<2)?"#ecd9b0":"#e5cfa3"):(((x+y)%2)?"#95d066":"#8dc95f"));
    if(pave){ ctx.strokeStyle="#c9a97355"; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(s.x-16*z,s.y-8*z); ctx.lineTo(s.x+16*z,s.y+8*z); ctx.moveTo(s.x-16*z,s.y+8*z); ctx.lineTo(s.x+16*z,s.y-8*z); ctx.stroke(); }
    else if(road){ if((x+y)%2===0 && (y===RH+3||x===RW+3)){ ctx.fillStyle="#ffffffaa"; ctx.fillRect(s.x-3*z,s.y-1*z,6*z,2*z); } }
    else tileDetail(x+200,y+200,s); }
  // di belakang dinding: rumah tetangga & pohon
  const back=[[-3.2,1.6,"rumah2",72],[-3.2,5.4,"rumah1",70],[2.6,-3.2,"rumah1",70],[7.4,-3.4,"posronda",60],[11.5,-2.6,"rumah2",70]];
  const trees=[[-1.3,-1.3,1.15],[0.6,-1.8,0.95],[5.1,-1.7,1.1],[9.6,-1.4,1],[-1.7,0.4,0.9],[-1.6,3.6,1],[-4.4,-0.6,1.1],[13,0.5,1]];
  const items=[...back.map(([x,y,n,w])=>({d:x+y, f:()=>{ const s=toScreen(x,y); spr(n,s.x,s.y,w,0.08); }})), ...trees.map(([x,y,k])=>({d:x+y, f:()=>{ const s=toScreen(x,y); tree(s.x,s.y,k); }}))];
  items.sort((a,b)=>a.d-b.d).forEach(o=>o.f()); }
function shopYardProps(objs, owner){ const z=cam.z, bz=owner.biz;
  const cart = bz==="makan"?"g_bakso": bz==="kakilima"?"g_goreng": bz==="kelontong"?"gerobak_sayur":"gerobak_kopi";
  const L=[[1.3,RH+1.1,"bangku1",34],[2.9,RH+0.8,"pot_besar",18],[4.6,RH+1.0,"papan_menu",16],[0.2,RH+2.1,"pot_bunga1",13],[8.9,RH+1.2,"meja_dingklik",34],[8.9,RH+1.15,"payung_merah",36],
    [RW+1.2,1.4,cart,36],[RW+1.0,3.5,"motor1",30],[RW+1.4,5.4,"bak_bunga",26],[RW+0.6,0.2,"pot_tinggi",15],[RW+2.4,RH+2.4,"tiang_lampu",18],[-0.6,RH+2.6,"tiang_lampu",18],[RW+0.5,RH+0.6,"tong_hijau",11]];
  L.forEach(([x,y,n,w],i)=>objs.push({d:x+y+(n.startsWith("payung")?0.01:0), f:()=>{ const s=toScreen(x,y); spr(n,s.x,s.y,w*1.35); }})); }
function shopAccents(sx,sy,p){ const z=cam.z, h=hsh(p.plot||0,7,5); spr(h&1?"pot_bunga1":"pot_g", sx-33*z, sy+3*z, 11); spr("papan_menu", sx+31*z, sy+4*z, 13); if(h%3===0) spr("pot_bunga2", sx-8*z, sy+18*z, 10); }
function drawTown(){
  const night = gameMin<6*60+30||gameMin>18.5*60;
  { townOcc=new Set(); const add=id=>{ if(id==null||id<0) return; townOcc.add(id); const x=id%N, y=Math.floor(id/N); for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const j=(y+dy)*N+x+dx; if(GAPSET.has(j)) townOcc.add(j); } };
    npcList().forEach(o=>add(o.plot)); others.forEach(o=>add(o.plot)); if((!me.province||me.province===CURRENT_PROV)&&(me.village||1)===CURRENT_VILLAGE) add(me.plot); }
  ctx.fillStyle = "#79b35c"; ctx.fillRect(0,0,innerWidth,innerHeight);
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const s=toScreen(x+0.5,y+0.5); if(s.x<-80||s.x>innerWidth+80||s.y<-80||s.y>innerHeight+80) continue;
    diamond(s.x,s.y,townOcc.has(y*N+x)?(((x+y)%4<2)?"#ecd9b0":"#e5cfa3"):tileColor(x,y)); if(isRoad(x,y)){ if((x%6===3)!==(y%6===3) && (x+y)%2===0){ctx.fillStyle="#ffffffaa";ctx.fillRect(s.x-3*cam.z,s.y-1*cam.z,6*cam.z,2*cam.z)} } else tileDetail(x,y,s); }
  // jalan setapak taman (salib) + air mancur
  for(let i=22;i<=26;i++){ for(const [x,y] of [[24,i],[i,24]]){ const s=toScreen(x+0.5,y+0.5); diamond(s.x,s.y,"#e6d6b0",null,TW/2-2,TH/2-1); } }
  const objs=[], occupied=new Set(); const ranked=provList().filter(p=>weekScore(p)>0).sort((a,c)=>weekScore(c)-weekScore(a)); const rankMap=new Map(ranked.map((p,i)=>[p.uid,i+1]));
  const addShop=(p,mine)=>{ if(p.plot<0) return; const g=plotXY(p.plot); occupied.add(p.plot); const b=BIZ.find(z=>z.id===p.biz)||BIZ[0];
    objs.push({d:g.x+g.y+1, f:()=>{const s=toScreen(g.x+0.5,g.y+0.5); if(s.x<-120||s.x>innerWidth+120||s.y<-140||s.y>innerHeight+80) return; if(isNight()) glow(s.x-10*cam.z, s.y-14*cam.z, 46*cam.z); building(s.x,s.y,shopStyle(p),(badgeFor(rankMap.get(p.uid||me.uid))?badgeFor(rankMap.get(p.uid||me.uid))+" ":"")+(!mine&&p.last_seen&&Date.now()-new Date(p.last_seen).getTime()>25*864e5?"😴 ":"")+p.name,b.e,mine,p.lvl,(mine&&shopOpen)||(!mine&&isNight())); shopAccents(s.x,s.y,p)}}); };
  const npcNow = npcList(); npcNow.forEach(o=>addShop(o,false));
  others.forEach(o=>addShop(o,false)); if((!me.province||me.province===CURRENT_PROV)&&(me.village||1)===CURRENT_VILLAGE) addShop(me,true);
  npcNow.forEach(o=>{ const f=plotFront(o.plot); objs.push({d:f.x+f.y, f:()=>{ const s=toScreen(f.x,f.y); if(s.x<-60||s.x>innerWidth+60||s.y<-80||s.y>innerHeight+60) return; person(s.x,s.y,cam.z*0.9,Object.assign({},DEFAULT_LOOK,o.look),0,false,null); }}); });
  others.forEach(o=>{ if(o.plot<0||!o.look) return; const f=plotFront(o.plot); objs.push({d:f.x+f.y, f:()=>{ const s=toScreen(f.x,f.y); person(s.x,s.y,cam.z*0.9,Object.assign({},DEFAULT_LOOK,o.look),0,false,cam.z>0.8?title(o.lvl||1):null); }}); });
  // taman: pohon hanya di belakang balai kota, monumen provinsi di depan, papan juara di samping
  for(const [x,y] of [[22.3,22.3],[23.4,22.2],[22.2,23.4]].filter(([x,y])=>!projState.done.some(i=>Math.hypot(PROJECTS[i].at[0]-x,PROJECTS[i].at[1]-y)<1.3))) objs.push({d:x+y, f:()=>{const s=toScreen(x,y); tree(s.x,s.y,0.85)}});
  objs.push({d:50.4, f:()=>{ const s=toScreen(24.5,25.9); drawMonument(CURRENT_PROV, s.x, s.y); }});
  objs.push({d:49.2, f:()=>{ const s=toScreen(22.7,26.5); drawChampionBoard(s.x, s.y); }});
  objs.push({d:48.6, f:()=>drawHall()});
  objs.push({d:GROSIR[0]+GROSIR[1]+1, f:()=>{const s=toScreen(GROSIR[0]+0.5,GROSIR[1]+0.5); building(s.x,s.y,{wall:"#ede7f6",awning:"#7a4fb3",sign:"#4a2c7a",roof:"#5e35b1",decos:["cart","lamp"]},"🚚 Grosir Kampung","",false,0,true,true)}});
  objs.push({d:GROSIR[0]+GROSIR[1]+1.6, f:()=>{ const s=toScreen(GROSIR[0]+1.05,GROSIR[1]+0.9); spr("krat_aqua",s.x-6*cam.z,s.y,16); spr("galon",s.x+8*cam.z,s.y+3*cam.z,8); }});
  const npcPlots=new Set(npcNow.map(n=>n.plot));
  if(me.plot<0) PLOTS.forEach(id=>{ if(occupied.has(id) && !npcPlots.has(id)) return; const g=plotXY(id), s=toScreen(g.x+0.5,g.y+0.5);
    if(s.x<-60||s.x>innerWidth+60||s.y<-60||s.y>innerHeight+60) return; objs.push({d:g.x+g.y, f:()=>{ diamond(s.x,s.y,"#ffffff2a","#ffffffaa",TW/2-6,TH/2-3); if(cam.z>0.8){ctx.font=`800 ${Math.round(8*cam.z)}px Nunito`;ctx.fillStyle="#2a2118";ctx.textAlign="center";ctx.fillText("Dijual",s.x,s.y+3)}}}); });
  drawPlaza(objs);
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){ if(isRoad(x,y)||isSpecial(x,y)||nearRoad(x,y)) continue; const fl=townFiller(x,y); if(!fl) continue;
    objs.push({d:x+y+(fl.house?0.2:0.5), f:()=>{const s=toScreen(x+0.5,y+0.5); if(s.x<-100||s.x>innerWidth+100||s.y<-40||s.y>innerHeight+140) return;
      if(fl.house){ if(!spr(fl.house,s.x,s.y+8*cam.z,fl.w,0.08,fl.flip)) tree(s.x,s.y); } else if(fl.bush) bush(s.x+fl.ox*cam.z,s.y+fl.oy*cam.z,fl.k,fl.v%3===0); else tree(s.x+fl.ox*cam.z,s.y+fl.oy*cam.z,fl.k,fl.v)}}); }
  for(const [x,y] of GAPS){ const busy=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>occupied.has((y+dy)*N+x+dx)); objs.push({d:x+y+0.6, f:()=>{ const s=toScreen(x+0.5,y+0.5); if(s.x<-60||s.x>innerWidth+60||s.y<-40||s.y>innerHeight+80) return; gapProps(x,y,busy); }}); }
  for(let i=3;i<N;i+=12) for(let j=3;j<N;j+=12){ objs.push({d:i+j+1, f:()=>{ const s=toScreen(i+1,j+1); lamp(s.x,s.y,isNight()); }}); }
  drawProjects(objs);
  objs.push({d:avatar.x+avatar.y, f:()=>{const s=toScreen(avatar.x,avatar.y); person(s.x,s.y,cam.z*1.1,myLook(),avatar.ph||0,avatar.moving,me.name?`${hasCos("stiker")?"🌟 ":""}${title(me.lvl)} · Kamu`:"Tamu")}});
  if(target){ const s=toScreen(target.x,target.y); ctx.strokeStyle="#ffcf3f"; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(s.x,s.y,10*cam.z,5*cam.z,0,0,7); ctx.stroke(); }
  objs.sort((a,b)=>a.d-b.d).forEach(o=>o.f());
  weather(); ctx.fillStyle=skyRGBA(); ctx.fillRect(0,0,innerWidth,innerHeight);
  if(isNight()){ ctx.globalCompositeOperation="lighter"; for(let i=3;i<N;i+=12) for(let j=3;j<N;j+=12){ const s=toScreen(i+1,j+1); glow(s.x,s.y-30*cam.z,40*cam.z); } ctx.globalCompositeOperation="source-over"; }
}
const REGION = p => { const i=PROVINCES.findIndex(x=>x[0]===p); return i<10?"sumatra": i<17?"jawa": i<19?"nusa": i<24?"kalimantan": i<30?"sulawesi":"timur"; };
function drawHall(){
  const z=cam.z, s=toScreen(24.5,23.6), w=40*z, h=20*z, H=56*z, sx=s.x, sy=s.y, rg=REGION(CURRENT_PROV);
  face([[sx-w,sy],[sx,sy+h],[sx,sy+h-H],[sx-w,sy-H]], "#fbf3e2"); face([[sx+w,sy],[sx,sy+h],[sx,sy+h-H],[sx+w,sy-H]], "#e5d6b8");
  for(let i=0;i<5;i++){ const t=0.12+i*0.19; ctx.fillStyle="#d8c7a3"; const x=sx-w+t*w, y=sy+t*h; ctx.fillRect(x-2*z,y-H+10*z,4*z,H-12*z); }
  face([[sx-w*0.62,sy+h*0.62],[sx-w*0.38,sy+h*0.38],[sx-w*0.38,sy+h*0.38-H*0.5],[sx-w*0.62,sy+h*0.62-H*0.5]], "#6b4a2b");
  const top=sy-H, roof = {sumatra:"#7b1f1f", jawa:"#5d4037", nusa:"#a1887f", kalimantan:"#4e342e", sulawesi:"#3e2723", timur:"#8d6e63"}[rg];
  const R=(pts,c)=>face(pts.map(([a,b])=>[sx+a*z,top+b*z]),c);
  if(rg==="sumatra"){ // gonjong: atap melengkung bertanduk
    R([[-46,0],[0,22],[46,0],[0,-22]],shade(roof,0.8)); ctx.fillStyle=roof; ctx.beginPath(); ctx.moveTo(sx-48*z,top-4*z); ctx.quadraticCurveTo(sx-20*z,top-14*z,sx,top-12*z); ctx.quadraticCurveTo(sx+20*z,top-14*z,sx+48*z,top-4*z);
    ctx.lineTo(sx+54*z,top-38*z); ctx.quadraticCurveTo(sx+26*z,top-22*z,sx,top-30*z); ctx.quadraticCurveTo(sx-26*z,top-22*z,sx-54*z,top-38*z); ctx.closePath(); ctx.fill();
    ctx.fillStyle="#fbc02d"; ctx.beginPath(); ctx.moveTo(sx,top-30*z); ctx.lineTo(sx-4*z,top-48*z); ctx.lineTo(sx+4*z,top-48*z); ctx.fill(); }
  else if(rg==="jawa"){ // joglo: atap limas bertingkat
    R([[-48,2],[0,26],[48,2],[0,-22]],roof); R([[-28,-10],[0,4],[28,-10],[0,-24]],shade(roof,1.15)); R([[-28,-10],[0,4],[0,-26],[-14,-34]],shade(roof,0.85)); R([[28,-10],[0,4],[0,-26],[14,-34]],shade(roof,0.7)); R([[-14,-34],[0,-26],[14,-34],[0,-40]],shade(roof,1.2)); }
  else if(rg==="kalimantan"){ // betang: atap pelana panjang
    R([[-48,2],[0,26],[0,-6],[-48,-30]],roof); R([[48,2],[0,26],[0,-6],[48,-30]],shade(roof,0.75)); R([[-48,-30],[0,-6],[48,-30],[0,-54]],shade(roof,1.2)); }
  else if(rg==="sulawesi"){ // tongkonan: atap perahu
    ctx.fillStyle=roof; ctx.beginPath(); ctx.moveTo(sx-56*z,top-40*z); ctx.quadraticCurveTo(sx,top+4*z,sx+56*z,top-40*z); ctx.lineTo(sx+44*z,top-6*z); ctx.quadraticCurveTo(sx,top+26*z,sx-44*z,top-6*z); ctx.closePath(); ctx.fill();
    ctx.fillStyle="#c62828"; ctx.fillRect(sx-10*z,top-14*z,20*z,8*z); ctx.fillStyle="#fbc02d"; ctx.fillRect(sx-6*z,top-12*z,12*z,4*z); }
  else if(rg==="nusa"){ R([[-46,2],[0,24],[46,2],[0,-20]],roof); R([[-46,2],[0,24],[0,-46]],shade(roof,0.9)); R([[46,2],[0,24],[0,-46]],shade(roof,0.7)); }
  else { ctx.fillStyle=roof; ctx.beginPath(); ctx.ellipse(sx,top+2*z,48*z,22*z,0,Math.PI,0); ctx.fill(); ctx.beginPath(); ctx.ellipse(sx,top-8*z,34*z,30*z,0,Math.PI,0); ctx.fill(); ctx.strokeStyle=shade(roof,0.7); ctx.lineWidth=1.2*z; for(let k=0;k<6;k++){ ctx.beginPath(); ctx.ellipse(sx,top-8*z+k*4*z,34*z-k*2*z,30*z-k*5*z,0,Math.PI,0); ctx.stroke(); } }
  ctx.fillStyle="#ffcf3f"; ctx.fillRect(sx+30*z,top-56*z,1.6*z,30*z); ctx.fillStyle="#e53935"; ctx.fillRect(sx+31.6*z,top-56*z,12*z,4*z); ctx.fillStyle="#fff"; ctx.fillRect(sx+31.6*z,top-52*z,12*z,4*z);
  label(`${provIcon(CURRENT_PROV)} Balai Kota ${CURRENT_PROV}`, sx, sy+h+20*z, "#1f5f4a", "#fff");
}
function drawChampionBoard(bx, byy){
  const z=cam.z, top = provList().filter(p=>weekScore(p)>0).sort((a,c)=>weekScore(c)-weekScore(a)).slice(0,3);
  ctx.fillStyle="#6b4a2b"; ctx.fillRect(bx-26*z,byy-8*z,3*z,18*z); ctx.fillRect(bx+23*z,byy-8*z,3*z,18*z);
  ctx.fillStyle="#fff8ea"; ctx.strokeStyle="#b8860b"; ctx.lineWidth=2.5*z; ctx.beginPath(); ctx.roundRect(bx-52*z,byy-66*z,104*z,60*z,5*z); ctx.fill(); ctx.stroke();
  ctx.textAlign="center"; ctx.fillStyle="#b8860b"; ctx.font=`800 ${Math.round(8.5*z)}px Nunito`; ctx.fillText("🏆 JUARA MINGGU INI", bx, byy-54*z);
  top.forEach((p,i)=>{ ctx.fillStyle="#2a2118"; ctx.font=`${i===0?800:700} ${Math.round((i===0?10:8.5)*z)}px Nunito`; const t=(["👑","🥈","🥉"][i])+" "+(p.name.length>15?p.name.slice(0,14)+"…":p.name); ctx.fillText(t, bx, byy-(40-i*13)*z); });
  if(!top.length){ ctx.fillStyle="#7d6b58"; ctx.font=`700 ${Math.round(8.5*z)}px Nunito`; ctx.fillText("Belum ada juara", bx, byy-32*z); }
}
// ---------- monumen tiap provinsi ----------
const MONUMENTS = {
  "Aceh":["masjid","Masjid Raya Baiturrahman",{dome:"#212121"}], "Sumatera Utara":["palace","Istana Maimun",{wall:"#fdd835",roof:"#2e7d32"}],
  "Sumatera Barat":["jamgadang","Jam Gadang"], "Riau":["masjid","Masjid Agung An-Nur",{dome:"#2e7d32"}], "Kepulauan Riau":["bridge","Jembatan Barelang",{c:"#1565c0"}],
  "Jambi":["tower","Menara Gentala Arasy",{c:"#c62828",cap:"#fbc02d"}], "Sumatera Selatan":["bridge","Jembatan Ampera",{c:"#c62828"}],
  "Kepulauan Bangka Belitung":["lighthouse","Mercusuar"], "Bengkulu":["fort","Benteng Marlborough"], "Lampung":["siger","Menara Siger"],
  "DKI Jakarta":["monas","Monas"], "Jawa Barat":["gedungsate","Gedung Sate"], "Banten":["tower","Menara Masjid Agung Banten",{c:"#fafafa",cap:"#eeeeee"}],
  "Jawa Tengah":["stupa","Candi Borobudur"], "DI Yogyakarta":["obelisk","Tugu Jogja",{c:"#fafafa",top:"#fbc02d"}], "Jawa Timur":["obelisk","Tugu Pahlawan",{c:"#eeeeee",top:"#eeeeee",nail:1}],
  "Bali":["gate","Candi Bentar"], "Nusa Tenggara Barat":["masjid","Islamic Center NTB",{dome:"#00897b"}], "Nusa Tenggara Timur":["statue","Patung Komodo",{e:"🦎"}],
  "Kalimantan Barat":["equator","Tugu Khatulistiwa"], "Kalimantan Tengah":["house","Rumah Betang",{k:"betang"}], "Kalimantan Selatan":["house","Rumah Banjar",{k:"banjar"}],
  "Kalimantan Timur":["masjid","Islamic Center Samarinda",{dome:"#43a047"}], "Kalimantan Utara":["house","Rumah Baloy",{k:"panggung"}],
  "Sulawesi Utara":["house","Rumah Walewangko",{k:"panggung"}], "Gorontalo":["tower","Menara Limboto",{c:"#e53935",cap:"#ffffff"}],
  "Sulawesi Tengah":["bridge","Jembatan Ponulele",{c:"#fbc02d",arch:1}], "Sulawesi Barat":["house","Rumah Boyang",{k:"panggung"}],
  "Sulawesi Selatan":["house","Tongkonan",{k:"tongkonan"}], "Sulawesi Tenggara":["tower","Tugu Persatuan",{c:"#fafafa",cap:"#c62828"}],
  "Maluku":["statue","Patung Pattimura",{e:"🗿"}], "Maluku Utara":["fort","Benteng Oranje"], "Papua Barat":["house","Rumah Kaki Seribu",{k:"panggung"}], "Papua":["bridge","Jembatan Youtefa",{c:"#c62828",arch:1}],
  "Papua Barat Daya":["statue","Tugu Raja Ampat",{e:"🐠"}], "Papua Selatan":["obelisk","Tugu Sabang–Merauke",{c:"#fafafa",top:"#c62828"}],
  "Papua Tengah":["statue","Patung Hiu Paus Nabire",{e:"🦈"}], "Papua Pegunungan":["house","Honai Wamena",{k:"honai"}],
};
function drawMonument(prov, sx, sy){
  const [type, name, o={}] = MONUMENTS[prov] || ["obelisk","Tugu",{}], z=cam.z;
  const F=(pts,c)=>face(pts.map(([a,b])=>[sx+a*z,sy+b*z]),c), Rc=(x,y,w,h,c)=>{ ctx.fillStyle=c; ctx.fillRect(sx+x*z,sy+y*z,w*z,h*z); };
  F([[-30,0],[0,15],[30,0],[0,-15]],"#cfc6b0"); // alas
  if(type==="monas"){ F([[-20,-2],[0,8],[20,-2],[0,-12]],"#eeeeee"); Rc(-14,-14,28,10,"#e0e0e0"); F([[-5,-14],[5,-14],[3,-92],[-3,-92]],"#fafafa"); F([[0,-14],[5,-14],[3,-92],[0,-92]],"#e0e0e0"); Rc(-6,-96,12,4,"#bdbdbd");
    ctx.fillStyle="#ffc107"; ctx.beginPath(); ctx.moveTo(sx-5*z,sy-96*z); ctx.quadraticCurveTo(sx-6*z,sy-108*z,sx,sy-116*z); ctx.quadraticCurveTo(sx+6*z,sy-106*z,sx+5*z,sy-96*z); ctx.fill(); }
  else if(type==="gedungsate"){ Rc(-26,-22,52,20,"#f5f0e1"); for(let k=0;k<6;k++) Rc(-22+k*8,-18,4,10,"#90a4ae"); Rc(-8,-40,16,18,"#ede4cc"); F([[-10,-40],[10,-40],[0,-50]],"#6d4c41");
    ctx.strokeStyle="#5d4037"; ctx.lineWidth=1.6*z; ctx.beginPath(); ctx.moveTo(sx,sy-50*z); ctx.lineTo(sx,sy-78*z); ctx.stroke(); for(let k=0;k<6;k++){ ctx.fillStyle="#8d6e63"; ctx.beginPath(); ctx.arc(sx,sy-(54+k*4)*z,1.8*z,0,7); ctx.fill(); } }
  else if(type==="stupa"){ for(let k=0;k<5;k++){ const w=34-k*6, y=-k*8; F([[-w,y],[0,y+w/2],[w,y],[0,y-w/2]],"#8d8d7a"); F([[-w,y],[0,y+w/2],[0,y+w/2+6],[-w,y+6]],"#6f6f5e"); F([[w,y],[0,y+w/2],[0,y+w/2+6],[w,y+6]],"#5f5f50"); }
    ctx.fillStyle="#7c7c6a"; ctx.beginPath(); ctx.arc(sx,sy-46*z,9*z,Math.PI,0); ctx.fill(); Rc(-1.5,-66,3,14,"#7c7c6a"); }
  else if(type==="obelisk"){ Rc(-12,-10,24,10,"#e0e0e0"); if(o.nail){ F([[-6,-10],[6,-10],[2,-80],[-2,-80]],o.c); F([[-2,-80],[2,-80],[0,-86]],o.c); }
    else { F([[-6,-10],[6,-10],[4,-60],[-4,-60]],o.c); ctx.fillStyle=o.top; ctx.beginPath(); ctx.arc(sx,sy-64*z,5*z,0,7); ctx.fill(); F([[-2,-68],[2,-68],[0,-84]],o.top); } }
  else if(type==="masjid"){ Rc(-28,-26,56,24,"#fafafa"); for(let k=0;k<5;k++) Rc(-24+k*11,-22,6,12,"#90a4ae"); ctx.fillStyle=o.dome; ctx.beginPath(); ctx.ellipse(sx,sy-30*z,14*z,16*z,0,Math.PI,0); ctx.fill();
    for(const dx of [-22,22]){ ctx.beginPath(); ctx.ellipse(sx+dx*z,sy-28*z,7*z,8*z,0,Math.PI,0); ctx.fill(); } Rc(32,-70,6,68,"#fafafa"); ctx.fillStyle=o.dome; ctx.beginPath(); ctx.moveTo(sx+30*z,sy-70*z); ctx.lineTo(sx+35*z,sy-82*z); ctx.lineTo(sx+40*z,sy-70*z); ctx.fill(); }
  else if(type==="jamgadang"){ Rc(-10,-70,20,70,"#eceff1"); F([[0,-2],[10,0],[10,-70],[0,-72]],"#cfd8dc"); ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(sx,sy-58*z,6*z,0,7); ctx.fill(); ctx.strokeStyle="#333"; ctx.lineWidth=1.2*z; ctx.stroke();
    ctx.fillStyle="#3e2723"; ctx.beginPath(); ctx.moveTo(sx-16*z,sy-70*z); ctx.quadraticCurveTo(sx,sy-78*z,sx+16*z,sy-70*z); ctx.lineTo(sx+20*z,sy-94*z); ctx.quadraticCurveTo(sx+8*z,sy-82*z,sx,sy-92*z); ctx.quadraticCurveTo(sx-8*z,sy-82*z,sx-20*z,sy-94*z); ctx.closePath(); ctx.fill(); }
  else if(type==="bridge"){ ctx.strokeStyle=o.c; ctx.lineWidth=4*z; for(const dx of [-22,22]){ ctx.beginPath(); ctx.moveTo(sx+dx*z,sy+2*z); ctx.lineTo(sx+dx*z,sy-60*z); ctx.stroke(); }
    ctx.lineWidth=2*z; ctx.beginPath(); ctx.moveTo(sx-40*z,sy-8*z); ctx.lineTo(sx+40*z,sy-8*z); ctx.stroke(); if(o.arch){ ctx.beginPath(); ctx.moveTo(sx-40*z,sy-8*z); ctx.quadraticCurveTo(sx,sy-80*z,sx+40*z,sy-8*z); ctx.stroke(); }
    else { ctx.lineWidth=1*z; for(let k=0;k<6;k++){ ctx.beginPath(); ctx.moveTo(sx-22*z,sy-58*z); ctx.lineTo(sx-40*z+k*6*z,sy-8*z); ctx.moveTo(sx+22*z,sy-58*z); ctx.lineTo(sx+40*z-k*6*z,sy-8*z); ctx.stroke(); } Rc(-24,-62,48,4,o.c); } }
  else if(type==="tower"){ Rc(-7,-80,14,80,o.c); F([[0,0],[7,-2],[7,-80],[0,-80]],shade(o.c,0.85)); Rc(-11,-88,22,8,o.cap); F([[-9,-88],[9,-88],[0,-104]],o.cap); for(let k=0;k<5;k++) Rc(-3,-70+k*12,6,5,"#90caf9"); }
  else if(type==="siger"){ Rc(-14,-40,28,40,"#fafafa"); ctx.fillStyle="#fbc02d"; ctx.beginPath(); ctx.moveTo(sx-30*z,sy-40*z); for(let k=0;k<=8;k++){ const x=sx-30*z+k*7.5*z, y=sy-(k%2?52:72)*z+(Math.abs(k-4)*4)*z; ctx.lineTo(x,y); } ctx.lineTo(sx+30*z,sy-40*z); ctx.closePath(); ctx.fill(); }
  else if(type==="gate"){ for(const dx of [-24,8]){ F([[dx,0],[dx+16,0],[dx+14,-60],[dx+2,-60]],"#a1887f"); for(let k=0;k<5;k++) F([[dx+1+k,-60-k*6],[dx+15-k,-60-k*6],[dx+14-k,-66-k*6],[dx+2+k,-66-k*6]],"#8d6e63"); } }
  else if(type==="equator"){ for(const dx of [-12,-4,4,12]) Rc(dx-1.5,-50,3,50,"#fafafa"); ctx.strokeStyle="#455a64"; ctx.lineWidth=1.6*z; ctx.beginPath(); ctx.arc(sx,sy-60*z,12*z,0,7); ctx.stroke(); ctx.beginPath(); ctx.ellipse(sx,sy-60*z,12*z,4*z,0,0,7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(sx+14*z,sy-60*z); ctx.lineTo(sx+26*z,sy-60*z); ctx.stroke(); }
  else if(type==="lighthouse"){ F([[-8,0],[8,0],[5,-70],[-5,-70]],"#fafafa"); for(let k=0;k<3;k++) F([[-7.5+k*1,-12-k*20],[7.5-k*1,-12-k*20],[7-k*1,-20-k*20],[-7+k*1,-20-k*20]],"#e53935"); Rc(-6,-80,12,10,"#fff59d"); F([[-7,-80],[7,-80],[0,-88]],"#e53935"); }
  else if(type==="fort"){ Rc(-30,-26,60,26,"#bcaaa4"); for(let k=0;k<7;k++) Rc(-30+k*9,-32,5,6,"#a1887f"); Rc(-8,-14,16,14,"#5d4037"); Rc(24,-46,10,46,"#a1887f"); Rc(23,-50,12,4,"#8d6e63"); }
  else if(type==="palace"){ Rc(-32,-24,64,24,o.wall); for(let k=0;k<6;k++) Rc(-28+k*10,-20,5,10,"#795548"); F([[-34,-24],[34,-24],[24,-36],[-24,-36]],o.roof); ctx.fillStyle=o.roof; ctx.beginPath(); ctx.ellipse(sx,sy-38*z,10*z,10*z,0,Math.PI,0); ctx.fill(); }
  else if(type==="statue"){ Rc(-12,-30,24,30,"#9e9e9e"); F([[0,0],[12,-2],[12,-30],[0,-30]],"#757575"); ctx.font=`${Math.round(38*z)}px serif`; ctx.textAlign="center"; ctx.fillText(o.e, sx, sy-34*z); }
  else if(type==="house"){ const k=o.k; for(const dx of [-20,-8,8,20]) Rc(dx-1.5,-16,3,16,"#5d4037"); Rc(-24,-36,48,20,"#8d6e63"); Rc(-6,-30,12,14,"#4e342e");
    if(k==="tongkonan"){ ctx.fillStyle="#3e2723"; ctx.beginPath(); ctx.moveTo(sx-40*z,sy-64*z); ctx.quadraticCurveTo(sx,sy-30*z,sx+40*z,sy-64*z); ctx.lineTo(sx+28*z,sy-36*z); ctx.lineTo(sx-28*z,sy-36*z); ctx.closePath(); ctx.fill(); }
    else if(k==="honai"){ ctx.fillStyle="#a1887f"; ctx.beginPath(); ctx.ellipse(sx,sy-36*z,28*z,30*z,0,Math.PI,0); ctx.fill(); }
    else if(k==="betang"){ F([[-34,-36],[34,-36],[24,-54],[-24,-54]],"#4e342e"); }
    else if(k==="banjar"){ F([[-26,-36],[26,-36],[0,-74]],"#4e342e"); F([[-34,-36],[-26,-36],[-26,-44]],"#4e342e"); F([[34,-36],[26,-36],[26,-44]],"#4e342e"); }
    else F([[-30,-36],[30,-36],[0,-62]],"#6d4c41"); }
  label(`🏛️ ${name}`, sx, sy+22*z, "#2a2118", "#fff8ea");
}
function treeBlocked(x,y){ for(let dy=-2;dy<=1;dy++) for(let dx=-2;dx<=1;dx++){ const a=x+dx,b=y+dy; if(a<0||b<0||a>=N||b>=N) continue; if(PLOTSET.has(b*N+a)||isSpecial(a,b)) return true; } return false; }
function weather(){ if(!NEWS_TODAY.rain) return; ctx.strokeStyle="#ffffff55"; ctx.lineWidth=1; const t=performance.now();
  for(let i=0;i<70;i++){ const x=(i*97+t*0.3)%innerWidth, y=(i*53+t*0.6)%innerHeight; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-3,y+9); ctx.stroke(); } }

// ---------- interior ----------
function wallPattern(kind, base, p0, p1, H){ // p0 -> p1 adalah garis bawah dinding (layar)
  const z=cam.z;
  face([[p0.x,p0.y],[p1.x,p1.y],[p1.x,p1.y-H],[p0.x,p0.y-H]], base);
  const lerp=(t,v)=>[p0.x+(p1.x-p0.x)*t, p0.y+(p1.y-p0.y)*t - v];
  if(kind==="garis"){ for(let i=0;i<24;i+=2){ face([lerp(i/24,0),lerp((i+1)/24,0),lerp((i+1)/24,H),lerp(i/24,H)], shade(base,0.92)); } }
  if(kind==="bata"){ ctx.strokeStyle=shade(base,0.75); ctx.lineWidth=1; for(let r=0;r<10;r++){ const v=r*H/10; ctx.beginPath(); ctx.moveTo(...lerp(0,v)); ctx.lineTo(...lerp(1,v)); ctx.stroke();
      for(let k=0;k<14;k++){ const t=(k+(r%2?0.5:0))/14; ctx.beginPath(); ctx.moveTo(...lerp(t,v)); ctx.lineTo(...lerp(t,v+H/10)); ctx.stroke(); } } }
  if(kind==="panel"){ face([lerp(0,0),lerp(1,0),lerp(1,H*0.45),lerp(0,H*0.45)], "#8b5a2b"); ctx.strokeStyle="#6b4226"; ctx.lineWidth=1.2; for(let k=0;k<=12;k++){ ctx.beginPath(); ctx.moveTo(...lerp(k/12,0)); ctx.lineTo(...lerp(k/12,H*0.45)); ctx.stroke(); } }
  if(kind==="jati"){ ctx.strokeStyle=shade(base,0.72); ctx.lineWidth=1.1; for(let k=0;k<=20;k++){ ctx.beginPath(); ctx.moveTo(...lerp(k/20,0)); ctx.lineTo(...lerp(k/20,H)); ctx.stroke(); } face([lerp(0,H*0.9),lerp(1,H*0.9),lerp(1,H*0.94),lerp(0,H*0.94)], shade(base,0.6)); }
  if(kind==="marmerd"){ ctx.strokeStyle="#b0bec5aa"; ctx.lineWidth=1*z; for(let k=0;k<7;k++){ const [x,y]=lerp(0.07+k*0.14, H*(0.3+(k%3)*0.2)); ctx.beginPath(); ctx.moveTo(x-10*z,y); ctx.quadraticCurveTo(x,y+6*z,x+12*z,y-3*z); ctx.stroke(); } face([lerp(0,H*0.0),lerp(1,0),lerp(1,H*0.06),lerp(0,H*0.06)], "#c9a227"); }
  if(kind==="batik"){ ctx.strokeStyle="#7a4a1d88"; ctx.lineWidth=1.2*z; for(let r=1;r<6;r++) for(let k=0;k<12;k++){ const [x,y]=lerp((k+(r%2?0.5:0))/12, r*H/6); ctx.beginPath(); ctx.arc(x,y,4*z,0,Math.PI*2); ctx.stroke(); ctx.beginPath(); ctx.arc(x,y,1.3*z,0,7); ctx.stroke(); } }
}
function floorTile(kind, x, y, s){
  const odd=(x+y)%2;
  const col = kind==="parket" ? ((Math.floor(x/1)+Math.floor(y/2))%2?"#b07a45":"#c48d56") : kind==="teraso" ? (odd?"#e8e1d4":"#ded5c4") : kind==="emas" ? (odd?"#f6d365":"#e8b923") : kind==="keramik" ? (odd?"#f2efe9":"#e9e4da") : kind==="catur" ? (odd?"#2d3436":"#f5f5f5") : kind==="marmer" ? (odd?"#eceff1":"#e3e7ea") : kind==="karpet" ? ((x>=3&&x<=7&&y>=2&&y<=5)?(odd?"#b71c1c":"#c62828"):(odd?"#c9945e":"#c08a55")) : (odd?"#c9945e":"#c08a55");
  diamond(s.x,s.y,col, kind==="kayu"||kind==="karpet"?"#a8743f55":"#00000018");
  if(kind==="teraso"){ for(let k=0;k<4;k++){ const hx=((x*7+y*13+k*5)%10)/10-0.5, hy=((x*3+y*11+k*7)%10)/10-0.5; ctx.fillStyle=["#a1887f","#90a4ae","#c5a880","#6d4c41"][k]; ctx.beginPath(); ctx.arc(s.x+hx*22*cam.z,s.y+hy*10*cam.z,1*cam.z,0,7); ctx.fill(); } }
  if(kind==="emas" && (x+y*2)%3===0){ ctx.fillStyle="#ffffffaa"; const ph=(performance.now()/1500+(x*0.13+y*0.29))%1; if(ph<0.3){ ctx.beginPath(); ctx.arc(s.x+(ph*30-5)*cam.z,s.y-1*cam.z,1.4*cam.z,0,7); ctx.fill(); } }
  if(kind==="parket"){ ctx.strokeStyle="#7a4a2266"; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(s.x-16*cam.z,s.y); ctx.lineTo(s.x,s.y+8*cam.z); ctx.moveTo(s.x,s.y-8*cam.z); ctx.lineTo(s.x+16*cam.z,s.y); ctx.stroke(); }
  if(kind==="marmer" && (x*3+y)%4===0){ ctx.strokeStyle="#b0bec599"; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(s.x-10*cam.z,s.y-2*cam.z); ctx.quadraticCurveTo(s.x,s.y+4*cam.z,s.x+12*cam.z,s.y); ctx.stroke(); }
}
function drawRoom(owner, preview){
  const z=cam.z, it = owner===me ? interior() : Object.assign({floor:"kayu",wall:"polos",items:[]}, owner.interior||{}), stl=shopStyle(owner);
  const c0=toScreen(0,0), cR=toScreen(RW,0), cL=toScreen(0,RH), WH=96*z, base = it.wall==="jati"?"#8a5a33": it.wall==="marmerd"?"#eef0f2": it.wall==="panel"?"#e9d6b4": it.wall==="batik"?"#f3e1bd": it.wall==="bata"?"#c4704f": stl.wall;
  wallPattern(it.wall, base, c0, cR, WH); wallPattern(it.wall, shade(base,0.9), c0, cL, WH);
  face([[c0.x,c0.y-WH],[cR.x,cR.y-WH],[cR.x,cR.y-WH+9*z],[c0.x,c0.y-WH+9*z]], stl.awning); face([[c0.x,c0.y-WH],[cL.x,cL.y-WH],[cL.x,cL.y-WH+9*z],[c0.x,c0.y-WH+9*z]], shade(stl.awning,0.85));
  for(let y=0;y<RH;y++) for(let x=0;x<RW;x++) floorTile(it.floor,x,y,toScreen(x+0.5,y+0.5));
  // jendela di dinding kiri
  const wn=toScreen(0,RH*0.72); face([[wn.x,wn.y-WH*0.78],[wn.x-34*z,wn.y-WH*0.78+17*z],[wn.x-34*z,wn.y-WH*0.32+17*z],[wn.x,wn.y-WH*0.32]], gameMin>18.5*60||gameMin<6*60?"#28306b":"#bfe3f5");
  // papan nama
  const sn=toScreen(RW*0.55,0); label(`${(BIZ.find(x=>x.id===owner.biz)||BIZ[0]).e} ${owner.name||"Tokoku"}`, sn.x, sn.y-WH*0.66, stl.sign, "#fff");
  // hiasan dinding
  const onR=(t,v)=>{ const p=toScreen(RW*t,0); return [p.x,p.y-v*z]; }, onL=(t,v)=>{ const p=toScreen(0,RH*t); return [p.x,p.y-v*z]; };
  ctx.textAlign="center";
  if(it.items.includes("poster")){ const [x,y]=onR(0.12,70); face([[x-9*z,y-12*z],[x+9*z,y-7*z],[x+9*z,y+11*z],[x-9*z,y+6*z]],"#ffcf3f"); ctx.font=`${Math.round(11*z)}px serif`; ctx.fillText("🏷️",x,y+3*z); }
  if(it.items.includes("jam")){ const [x,y]=onL(0.28,78); ctx.fillStyle="#fff"; ctx.beginPath(); ctx.ellipse(x,y,7*z,8*z,0,0,7); ctx.fill(); ctx.strokeStyle="#333"; ctx.lineWidth=1.5*z; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y-5*z); ctx.moveTo(x,y); ctx.lineTo(x+4*z,y+1*z); ctx.stroke(); }
  if(it.items.includes("tv")){ const [x,y]=onR(0.88,68); face([[x-16*z,y-14*z],[x+16*z,y-30*z+16*z],[x+16*z,y+4*z],[x-16*z,y+12*z]],"#222"); face([[x-14*z,y-11*z],[x+14*z,y-12*z],[x+14*z,y+2*z],[x-14*z,y+9*z]],"#4fc3f7"); }
  if(it.items.includes("ac")){ const [x,y]=onL(0.55,86); face([[x+2*z,y-6*z],[x-24*z,y+7*z],[x-24*z,y+15*z],[x+2*z,y+2*z]],"#f5f5f5"); ctx.strokeStyle="#bbb"; ctx.beginPath(); ctx.moveTo(x-2*z,y+2*z); ctx.lineTo(x-21*z,y+11*z); ctx.stroke(); }
  if(it.items.includes("kipas")){ const [x,y]=onR(0.7,74); ctx.fillStyle="#90a4ae"; ctx.beginPath(); ctx.arc(x,y,9*z,0,7); ctx.fill(); ctx.fillStyle="#eceff1"; const a=performance.now()/80; for(let k=0;k<3;k++){ ctx.beginPath(); ctx.ellipse(x+Math.cos(a+k*2.1)*5*z,y+Math.sin(a+k*2.1)*5*z,4*z,2*z,a+k*2.1,0,7); ctx.fill(); } }
  if(it.items.includes("lukisan")){ const [x,y]=onR(0.38,82); face([[x-12*z,y-9*z],[x+12*z,y-15*z],[x+12*z,y+3*z],[x-12*z,y+9*z]],"#6d4c41"); face([[x-10*z,y-7*z],[x+10*z,y-12*z],[x+10*z,y+1*z],[x-10*z,y+6*z]],"#81d4fa"); face([[x-10*z,y+1*z],[x-2*z,y-7*z],[x+5*z,y-3*z],[x+10*z,y-6*z],[x+10*z,y+1*z],[x-10*z,y+6*z]],"#66bb6a"); ctx.fillStyle="#ffeb3b"; ctx.beginPath(); ctx.arc(x+5*z,y-8*z,1.8*z,0,7); ctx.fill(); }
  if(it.items.includes("wayang")){ const [x,y]=onL(0.9,74); ctx.font=`${Math.round(18*z)}px serif`; ctx.fillText("🎭",x-6*z,y+4*z); ctx.strokeStyle="#5d4037"; ctx.lineWidth=1.2*z; ctx.beginPath(); ctx.moveTo(x-6*z,y+8*z); ctx.lineTo(x-6*z,y+20*z); ctx.stroke(); }
  if(it.items.includes("cermin")){ const [x,y]=onL(0.42,70); ctx.save(); ctx.shadowColor="#ffd54f"; ctx.shadowBlur=6*z; ctx.fillStyle="#d4af37"; ctx.beginPath(); ctx.ellipse(x,y,8*z,12*z,0.45,0,7); ctx.fill(); ctx.restore(); ctx.fillStyle="#cfe8f3"; ctx.beginPath(); ctx.ellipse(x,y,6*z,9.5*z,0.45,0,7); ctx.fill(); ctx.strokeStyle="#ffffffcc"; ctx.lineWidth=1.2*z; ctx.beginPath(); ctx.moveTo(x-2*z,y-5*z); ctx.lineTo(x+1*z,y-1*z); ctx.stroke(); }
  if(it.items.includes("neonopen")){ const [x,y]=onR(0.27,46); ctx.save(); ctx.shadowColor="#ff4081"; ctx.shadowBlur=(10+3*Math.sin(performance.now()/300))*z; ctx.strokeStyle="#ff80ab"; ctx.lineWidth=1.6*z; ctx.beginPath(); ctx.roundRect(x-13*z,y-7*z,26*z,12*z,4*z); ctx.stroke(); ctx.fillStyle="#ff80ab"; ctx.font=`900 ${Math.round(8*z)}px Nunito,sans-serif`; ctx.fillText("BUKA",x,y+2*z); ctx.restore(); }
  if(it.items.includes("ledstrip")){ const tt=performance.now()/400; for(const [p0,p1] of [[c0,cR],[c0,cL]]) for(let k=0;k<=20;k++){ const f=k/20, x=p0.x+(p1.x-p0.x)*f, y=p0.y+(p1.y-p0.y)*f-WH+10.5*z; ctx.fillStyle=`hsl(${(k*18+tt*60)%360},90%,60%)`; ctx.beginPath(); ctx.arc(x,y,1.3*z,0,7); ctx.fill(); } }
  if(it.items.includes("lampu")){ for(const t of [0.35,0.7]){ const p=toScreen(RW*t,RH*0.45); ctx.strokeStyle="#555"; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(p.x,p.y-150*z); ctx.lineTo(p.x,p.y-118*z); ctx.stroke(); ctx.fillStyle="#ffe082"; ctx.beginPath(); ctx.arc(p.x,p.y-114*z,5*z,0,7); ctx.fill(); ctx.fillStyle="rgba(255,224,130,.12)"; ctx.beginPath(); ctx.ellipse(p.x,p.y,40*z,20*z,0,0,7); ctx.fill(); } }
  if(it.wall==="polos"){ for(const [p0,p1,f] of [[c0,cR,1],[c0,cL,0.9]]){ const lp=(t,v)=>[p0.x+(p1.x-p0.x)*t, p0.y+(p1.y-p0.y)*t-v*z];
      face([lp(0,0),lp(1,0),lp(1,30),lp(0,30)], shade("#b98250",f)); ctx.strokeStyle=shade("#8a5a30",f); ctx.lineWidth=Math.max(0.6,0.8*z); for(let k=1;k<16;k++){ ctx.beginPath(); ctx.moveTo(...lp(k/16,0)); ctx.lineTo(...lp(k/16,30)); ctx.stroke(); }
      face([lp(0,30),lp(1,30),lp(1,33),lp(0,33)], shade("#7a4a24",f)); } }
  if(!it.items.includes("poster")){ const [x,y]=onR(0.13,52); spr("poster",x,y,18,0); }
  { const on=isNight()||shopOpen, tt=performance.now()/600; for(const [p0,p1] of [[c0,cR],[c0,cL]]){ const n=6; ctx.strokeStyle="#3b2414"; ctx.lineWidth=Math.max(0.6,0.8*z);
      for(let i=0;i<n;i++){ const a=[p0.x+(p1.x-p0.x)*i/n, p0.y+(p1.y-p0.y)*i/n-86*z], b=[p0.x+(p1.x-p0.x)*(i+1)/n, p0.y+(p1.y-p0.y)*(i+1)/n-86*z], m=[(a[0]+b[0])/2,(a[1]+b[1])/2+7*z];
        ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(...m,...b); ctx.stroke();
        for(const t of [0.25,0.5,0.75]){ const x=(1-t)*(1-t)*a[0]+2*(1-t)*t*m[0]+t*t*b[0], y=(1-t)*(1-t)*a[1]+2*(1-t)*t*m[1]+t*t*b[1]+2*z, k=(i*3+t*4)|0;
          if(on){ ctx.fillStyle="rgba(255,214,110,.35)"; ctx.beginPath(); ctx.arc(x,y,4.5*z,0,7); ctx.fill(); } ctx.fillStyle=on?((k+Math.floor(tt))%5?"#ffe27a":"#fff6c8"):"#f3e3b5"; ctx.beginPath(); ctx.arc(x,y,1.9*z,0,7); ctx.fill(); } } } }
  // pintu
  const d=toScreen(DOOR.x,RH); diamond(d.x,d.y-2*z,"#8b5a2b",null,24,12);
  if(preview){ const prods = (BIZ.find(x=>x.id===owner.biz)||BIZ[0]).prods.slice(0,4); prods.forEach((p,i)=>{ const sp=shelfPos(i), s2=toScreen(sp.x,sp.y); drawDisplay(p.d,s2.x,s2.y,p,8); });
    const kc=toScreen(KASIR.x,KASIR.y); drawCounter(kc.x,kc.y,false); if(it.items.includes("tanaman")){ const tp=toScreen(RW-0.6,0.6); plant(tp.x,tp.y); } }
}
function plant(x,y){ const z=cam.z; ctx.fillStyle="#8d6e63"; face([[x-6*z,y-10*z],[x+6*z,y-10*z],[x+4*z,y],[x-4*z,y]],"#8d6e63"); ctx.fillStyle="#2e7d32"; for(let k=0;k<5;k++){ ctx.beginPath(); ctx.ellipse(x+(k-2)*3.5*z,y-18*z-Math.abs(k-2)*-2*z,3*z,9*z,(k-2)*0.35,0,7); ctx.fill(); } }
// ---------- etalase per jenis menu ----------
const DISP_SPR={rak:["rak",44],kulkas:["kulkas",38],kaca:["vitrin",50],gantung:["rak_snack",36]};
function drawDisplay(type, sx, sy, p, n){
  const z=cam.z, ds=DISP_SPR[type||"rak"]||(!type?DISP_SPR.rak:null);
  if(ds && sprImg(ds[0])){ if(n<=0) ctx.globalAlpha=0.55; spr(ds[0], sx, sy+4*z, ds[1], 0.04); ctx.globalAlpha=1;
    const im=sprImg(ds[0]), hgt=ds[1]*im.naturalHeight/im.naturalWidth; ctx.fillStyle="#fffdf6"; ctx.strokeStyle=OUTL; ctx.lineWidth=Math.max(0.8,1*z); ctx.beginPath(); ctx.arc(sx+ds[1]*0.32*z, sy-hgt*0.78*z, 7.5*z, 0, 7); ctx.fill(); ctx.stroke();
    ctx.textAlign="center"; ctx.font=`${Math.round(10*z)}px serif`; ctx.fillStyle="#000"; ctx.fillText(p.e, sx+ds[1]*0.32*z, sy-hgt*0.78*z+3.5*z); return; }
  const show=Math.min(8,Math.ceil(n/6)); ctx.textAlign="center"; ctx.font=`${Math.round(10*z)}px serif`;
  const icons=(pos)=>{ for(let k=0;k<show && k<pos.length;k++) ctx.fillText(p.e, pos[k][0], pos[k][1]); };
  if(type==="kulkas"){ box(sx,sy,20,10,62,"#eceff1","#f5f5f5","#cfd8dc"); face([[sx-18*z,sy-2*z],[sx-2*z,sy+6*z],[sx-2*z,sy+6*z-56*z],[sx-18*z,sy-2*z-56*z]],"#b3e5fc99");
    ctx.fillStyle="#90a4ae"; ctx.fillRect(sx-4*z,sy-34*z,1.6*z,12*z); ctx.fillStyle="#e53935"; ctx.fillRect(sx-19*z,sy-62*z,17*z,5*z);
    icons([[sx-14*z,sy-44*z],[sx-8*z,sy-41*z],[sx-14*z,sy-30*z],[sx-8*z,sy-27*z],[sx-14*z,sy-16*z],[sx-8*z,sy-13*z],[sx-14*z,sy-50*z],[sx-8*z,sy-47*z]]); }
  else if(type==="kaca"){ box(sx,sy,24,12,22,"#d7b98e","#b98a52","#9c6f3c"); face([[sx,sy-12*z-20*z],[sx+24*z,sy-20*z],[sx,sy+12*z-20*z],[sx-24*z,sy-20*z]],"#ffffff33");
    face([[sx-24*z,sy-20*z],[sx,sy+12*z-20*z],[sx,sy+12*z-36*z],[sx-24*z,sy-36*z]],"#b3e5fc66"); face([[sx+24*z,sy-20*z],[sx,sy+12*z-20*z],[sx,sy+12*z-36*z],[sx+24*z,sy-36*z]],"#b3e5fc44");
    face([[sx,sy-12*z-36*z],[sx+24*z,sy-36*z],[sx,sy+12*z-36*z],[sx-24*z,sy-36*z]],"#e1f5fe88");
    icons([[sx-12*z,sy-24*z],[sx-4*z,sy-20*z],[sx+4*z,sy-24*z],[sx+12*z,sy-28*z],[sx-6*z,sy-30*z],[sx+6*z,sy-32*z]]); }
  else if(type==="panci"){ box(sx,sy,22,11,24,"#8d6e63","#a1887f","#795548"); ctx.fillStyle="#9e9e9e"; ctx.beginPath(); ctx.ellipse(sx,sy-30*z,13*z,6*z,0,0,7); ctx.fill(); ctx.fillRect(sx-13*z,sy-40*z,26*z,10*z); ctx.fillStyle="#bdbdbd"; ctx.beginPath(); ctx.ellipse(sx,sy-40*z,13*z,6*z,0,0,7); ctx.fill();
    ctx.strokeStyle="#ffffffaa"; ctx.lineWidth=1.5*z; const t=performance.now()/300; for(let k=0;k<3;k++){ ctx.beginPath(); ctx.moveTo(sx-6*z+k*6*z,sy-46*z); ctx.quadraticCurveTo(sx-9*z+k*6*z+Math.sin(t+k)*3*z,sy-54*z,sx-6*z+k*6*z,sy-62*z); ctx.stroke(); }
    icons([[sx-16*z,sy-26*z],[sx+16*z,sy-26*z]]); }
  else if(type==="grill"){ box(sx,sy,24,12,22,"#424242","#616161","#303030"); ctx.fillStyle="#ff7043"; face([[sx,sy-12*z-22*z],[sx+20*z,sy-22*z-2*z],[sx,sy+8*z-22*z],[sx-20*z,sy-24*z]],"#ff704399");
    ctx.strokeStyle="#bdbdbd"; ctx.lineWidth=1; for(let k=-3;k<=3;k++){ ctx.beginPath(); ctx.moveTo(sx-18*z+k*2*z,sy-24*z+k*2.5*z); ctx.lineTo(sx+18*z+k*2*z,sy-24*z+k*2.5*z-10*z); ctx.stroke(); }
    ctx.fillStyle="#ffffff55"; const t=performance.now()/250; for(let k=0;k<3;k++){ ctx.beginPath(); ctx.arc(sx-8*z+k*8*z, sy-36*z-((t+k*7)%12)*z, 3*z,0,7); ctx.fill(); }
    icons([[sx-10*z,sy-26*z],[sx,sy-28*z],[sx+10*z,sy-30*z],[sx-4*z,sy-22*z]]); }
  else if(type==="keranjang"){ box(sx,sy,24,12,14,"#a1887f","#8d6e63","#6d4c41"); for(const [dx,dy] of [[-10,-4],[6,-2],[-2,6]]){ ctx.fillStyle="#d7a86e"; ctx.beginPath(); ctx.ellipse(sx+dx*z,sy+dy*z-18*z,9*z,4.5*z,0,0,7); ctx.fill(); ctx.strokeStyle="#a0763c"; ctx.stroke(); }
    icons([[sx-10*z,sy-20*z],[sx+6*z,sy-18*z],[sx-2*z,sy-10*z],[sx-12*z,sy-24*z],[sx+8*z,sy-23*z],[sx-1*z,sy-15*z]]); }
  else if(type==="gantung"){ ctx.fillStyle="#795548"; ctx.fillRect(sx-16*z,sy-62*z,2*z,62*z); ctx.fillRect(sx+14*z,sy-62*z,2*z,62*z); ctx.fillRect(sx-16*z,sy-62*z,32*z,2*z);
    const cols=["#e53935","#fdd835","#43a047","#1e88e5","#8e24aa"]; for(let r=0;r<Math.min(8,Math.ceil(n/6));r++){ ctx.fillStyle=cols[r%5]; ctx.fillRect(sx-12*z+(r%4)*7*z, sy-58*z+Math.floor(r/4)*26*z, 5*z, 22*z); }
    ctx.fillText(p.e, sx, sy-4*z); }
  else if(type==="tabung"){ for(let k=0;k<Math.min(6,Math.ceil(n/4));k++){ const x=sx-12*z+(k%3)*12*z, y=sy-(k>2?16:0)*z+(k%3)*2*z; ctx.fillStyle="#2e7d32"; ctx.beginPath(); ctx.roundRect(x-5*z,y-16*z,10*z,16*z,4*z); ctx.fill(); ctx.fillStyle="#1b5e20"; ctx.fillRect(x-2*z,y-19*z,4*z,3*z); } }
  else { box(sx,sy,24,12,52,"#a0693a","#8b5a2b","#6d4226"); for(let r=0;r<3;r++){ const y=sy-14*z-r*15*z; face([[sx-22*z,y],[sx,y+11*z],[sx,y+9*z],[sx-22*z,y-2*z]],"#5d3a1a"); }
    icons([[sx-15*z,sy-18*z],[sx-7*z,sy-14*z],[sx-15*z,sy-33*z],[sx-7*z,sy-29*z],[sx-15*z,sy-48*z],[sx-7*z,sy-44*z]]); }
}
function drawCounter(sx,sy,open){
  const z=cam.z; if(spr("meja_kasir", sx-2*z, sy+6*z, 50, 0.05)){ if(open){ ctx.fillStyle="#69f0ae"; ctx.beginPath(); ctx.arc(sx+6*z,sy-38*z,2.2*z,0,7); ctx.fill(); } return; }
  box(sx,sy,16,26,30,"#e8d5b0","#c49a62","#a77b45");
  face([[sx-16*z,sy-30*z],[sx,sy-30*z+26*z],[sx,sy-26*z+26*z],[sx-16*z,sy-26*z]],"#8b5a2b");
  // mesin kasir
  face([[sx+2*z,sy-36*z-2*z],[sx+12*z,sy-36*z+3*z],[sx+2*z,sy-36*z+9*z],[sx-8*z,sy-36*z+4*z]],"#455a64");
  box(sx+2*z/cam.z*cam.z,sy-30*z,8,6,7,"#546e7a","#37474f","#263238");
  ctx.fillStyle=open?"#69f0ae":"#90a4ae"; ctx.fillRect(sx-2*z,sy-48*z,10*z,6*z); ctx.fillStyle="#263238"; ctx.fillRect(sx+2*z,sy-42*z,2*z,5*z);
  ctx.font=`${Math.round(9*z)}px serif`; ctx.textAlign="center"; ctx.fillText("🧾", sx-10*z, sy-32*z);
}
function drawShop(){
  const owner = visiting || me, z=cam.z;
  drawShopYard(owner);
  drawRoom(owner,false);
  const objs=[];
  const b = BIZ.find(x=>x.id===owner.biz)||BIZ[0];
  if(visiting){ b.prods.filter(p=>p.lv<=Math.min(visiting.lvl||1,13)&&!p.dia).slice(0,13).forEach((p,i)=>{ const sp=DEF_SHELF(i); objs.push({d:sp.x+sp.y, f:()=>{ const s=toScreen(sp.x,sp.y); drawDisplay(p.d||"rak", s.x, s.y, p, 30); }}); }); }
  else { const d=display(), own=new Set(menusOwned().map(p=>p.id));
    shopHits=[]; const showMarks=!layoutMode && !visiting, nwN=newMenus().length, tt=performance.now()/300;
    d.forEach((id,i)=>{ const sp=shelfPos(i), p=id&&own.has(id)?b.prods.find(q=>q.id===id):null, picked=layoutMode&&layoutPick==="shelf:"+i;
      objs.push({d:sp.x+sp.y, f:()=>{ const s=toScreen(sp.x,sp.y);
        if(p){ const n=stockOf(p.id); drawDisplay(p.d||"rak", s.x, s.y, p, n); label(`${p.n.split(" ")[0]} · ${n}`, s.x, s.y+18*z, n?"#fff8ea":"#c8423a", n?"#2a2118":"#fff"); }
        else { box(s.x,s.y,12,6,20,"#bcaaa4","#a1887f","#8d6e63"); label(nwN?"✨ Pilih / beli menu":"Etalase kosong", s.x, s.y+18*z, nwN?"#ffcf3f":"#7d6b58", nwN?"#2a2118":"#fff"); }
        if(showMarks){ shopHits.push({x:s.x, y:s.y-16*z, r:20*z, fn:()=>shelfSheet(i)});
          if(!p){ const by=s.y-40*z+Math.sin(tt+i)*2*z; markBadge(s.x, by, "+", "#ffcf3f", "#2a2118", true); shopHits.push({x:s.x, y:by, r:18*z, fn:()=>menuPicker(i)}); }
          else if(capLv(p)<capMaxLv()){ const ok=me.money>=capUpCost(p,capLv(p)), bx=s.x+12*z, by=s.y-50*z+(ok?Math.sin(tt+i)*2*z:0); markBadge(bx, by, "⬆", ok?"#2e8b57":"#9e9e9e", "#fff", ok); shopHits.push({x:bx, y:by, r:17*z, fn:()=>shelfSheet(i)}); } }
        if(picked){ ctx.strokeStyle="#ffcf3f"; ctx.lineWidth=3*z; ctx.strokeRect(s.x-16*z,s.y-44*z,32*z,48*z); } }}); }); }
  if(!visiting && !layoutMode){ const g=nextShelfSpot(); if(g){ const n=layout().shelves.length, pr=SHELF_PRICE[n], ok=me.money>=pr, nwN=newMenus().length, full=display().every(Boolean);
    objs.push({d:g[0]+g[1]-0.01, f:()=>{ const s=toScreen(g[0],g[1]), w=TW/2*z, h=TH/2*z, t=performance.now()/300;
      ctx.save(); ctx.setLineDash([5*z,4*z]); ctx.lineWidth=2*z; ctx.strokeStyle=ok?"#ffcf3f":"#ffffff88"; ctx.fillStyle=ok?"#ffcf3f22":"#ffffff11";
      ctx.beginPath(); ctx.moveTo(s.x,s.y-h); ctx.lineTo(s.x+w,s.y); ctx.lineTo(s.x,s.y+h); ctx.lineTo(s.x-w,s.y); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      const by=s.y-20*z+(ok?Math.sin(t)*2*z:0); markBadge(s.x, by, "+", ok?"#ffcf3f":"#bdbdbd", "#2a2118", ok);
      label(full&&nwN?"✨ Menu baru":"Tambah etalase", s.x, s.y+16*z, ok?"#2a2118":"#7d6b58", ok?"#ffcf3f":"#fff");
      shopHits.push({x:s.x, y:by, r:18*z, fn:addShelfFlow}); shopHits.push({x:s.x, y:s.y, r:18*z, fn:addShelfFlow}); }}); } }
  const it = owner===me ? interior() : (owner.interior||{items:[]});
  if((it.items||[]).includes("tanaman")) objs.push({d:RW-0.6+0.6, f:()=>{ const tp=toScreen(RW-0.6,0.6); plant(tp.x,tp.y); }});
  const nC = visiting ? 1 : counterCount(), st = visiting ? [] : staff();
  for(let c=0;c<nC;c++){ const k=visiting?COUNTERS_DEF[c]:counterPos(c), sc=c>0?st[c-1]:null; objs.push({d:k.x+k.y, f:()=>{ const s=toScreen(k.x,k.y); drawCounter(s.x,s.y,shopOpen&&!visiting);
      if(layoutMode&&layoutPick==="counter:"+c){ ctx.strokeStyle="#ffcf3f"; ctx.lineWidth=3*z; ctx.strokeRect(s.x-20*z,s.y-52*z,40*z,58*z); } if(!visiting) label(`KASIR ${c+1}${c===0?" · Kamu":sc?" · "+sc.name:""}`, s.x+8*z, s.y+24*z, sc||c===0?(shopOpen?"#2e8b57":"#7d6b58"):"#9e9e9e", "#fff"); }});
    if(sc) objs.push({d:k.x-0.75+k.y, f:()=>{ const s=toScreen(k.x-0.75,k.y); person(s.x,s.y,z,sc.look,0,false); }}); }
  walkers.forEach(w=>{ if(visiting) return; objs.push({d:w.x+w.y, f:()=>{ const s=toScreen(w.x,w.y); person(s.x,s.y,z,w.look,w.ph,w.moving);
    if(w.state==="queue"){ const f=clamp(w.patience/(w.patMax||10),0,1); ctx.fillStyle="#0006"; ctx.fillRect(s.x-10*z,s.y-48*z,20*z,4*z); ctx.fillStyle=f>0.5?"#2ecc71":f>0.25?"#f1c40f":"#e74c3c"; ctx.fillRect(s.x-10*z,s.y-48*z,20*f*z,4*z); const ol=(w.order||[]).find(o=>o.got<o.need); bubble(s.x+13*z,s.y-58*z,(w.rewel&&w.miniDone?"😤":"")+(ol?prodById(ol.id)?.e||"📋":"✅")+((w.order||[]).length>1?"+":"")); if(w.tier==="vip"){ ctx.font=`${Math.round(11*z)}px serif`; ctx.textAlign="center"; ctx.fillText("👑",s.x,s.y-64*z); } }
    else if(w.bubble) bubble(s.x+13*z,s.y-52*z,w.bubble); }}); });
  objs.push({d:avatar.x+avatar.y, f:()=>{ const s=toScreen(avatar.x,avatar.y); person(s.x,s.y,z*1.1,myLook(),avatar.ph||0,avatar.moving,`${hasCos("stiker")?"🌟 ":""}${title(me.lvl)} · Kamu`); }});
  if(visiting){ objs.push({d:0.5+2.4, f:()=>{ const s=toScreen(0.5,2.4); person(s.x,s.y,z*1.1,Object.assign({},DEFAULT_LOOK,visiting.look||{}),0,false,`${title(visiting.lvl||1)} · Pemilik`); }});
    for(let i=0;i<3;i++){ const lk={skin:SKIN[i],hair:HAIR[i],shirt:SHIRT[i+2],pants:PANTS[i]}; const p={x:3.4+i*1.1,y:4.8}; objs.push({d:p.x+p.y, f:()=>{const s=toScreen(p.x,p.y); person(s.x,s.y,z,lk,0,false)}}); } }
  drawFurniture(objs, owner); shopYardProps(objs, owner);
  objs.sort((a,c)=>a.d-c.d).forEach(o=>o.f());
  drawLayoutGrid(); shopSky();
  const d=toScreen(DOOR.x,RH); label("🚪 Keluar ke kota", d.x, d.y+22*z, "#2a2118", "#fff");
}

// ================= INPUT =================
let drag=null, moved=false, pinch=null; const pts = new Map();
cv.addEventListener("pointerdown", e=>{ cv.setPointerCapture(e.pointerId); pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2){ const [a,b]=[...pts.values()]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y), z:cam.z}; }
  drag={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y}; moved=false; });
cv.addEventListener("pointermove", e=>{ if(!pts.has(e.pointerId)) return; pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch && pts.size===2){ const [a,b]=[...pts.values()]; cam.z=pinch.z*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d; clampCam(); moved=true; return; }
  if(!drag) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y; if(Math.abs(dx)+Math.abs(dy)>8){ moved=true; follow=false; }
  if(moved){ cam.x=drag.cx-dx/cam.z; cam.y=drag.cy-dy/cam.z; clampCam(); } });
cv.addEventListener("pointerup", e=>{ pts.delete(e.pointerId); if(pts.size<2) pinch=null; if(!moved && drag) tap(e.clientX,e.clientY); if(pts.size===0) drag=null; });
cv.addEventListener("wheel", e=>{ e.preventDefault(); cam.z=cam.z*(e.deltaY<0?1.1:0.9); clampCam(); }, {passive:false});

// ---- kamera toko: zoom dibatasi & tidak bisa digeser sampai toko hilang ----
const shopFitZ = () => clamp(Math.min(innerWidth/560, (innerHeight-200)/430), 0.45, 1.5);
function fitShop(){ cam.z=shopFitZ(); centerOn(RW/2, RH/2+0.6); }
function zoomLimits(){ return scene==="shop" ? [shopFitZ()*0.9, shopFitZ()*2.2] : [0.5, 2.4]; }
function clampCam(){ const [a,b]=zoomLimits(); cam.z=clamp(cam.z,a,b); if(scene!=="shop") return;
  const c=iso(RW/2, RH/2+0.6), mx=Math.max(60, innerWidth*0.28)/cam.z, my=Math.max(60, innerHeight*0.22)/cam.z;
  cam.x=clamp(cam.x, c.x-mx, c.x+mx); cam.y=clamp(cam.y, c.y-my, c.y+my); }
addEventListener("resize", ()=>{ if(scene==="shop") fitShop(); });
// iOS tidak mematuhi user-scalable=no: cegah zoom halaman supaya UI tidak bergeser/terpotong
["gesturestart","gesturechange","gestureend"].forEach(t=>document.addEventListener(t, e=>e.preventDefault(), {passive:false}));
document.addEventListener("touchmove", e=>{ if(e.touches.length>1) e.preventDefault(); }, {passive:false});
let lastTouchEnd=0; document.addEventListener("touchend", e=>{ const n=Date.now(); if(n-lastTouchEnd<300 && e.target===cv) e.preventDefault(); lastTouchEnd=n; }, {passive:false});
function walkTo(x,y,fn){ follow = scene==="town"; target={x,y}; arriveAction=fn||null; }
// di kota tidak berjalan: ketuk bangunan langsung membuka/masuk
function goNow(x,y,fn){ walkTo(x,y,fn); }   // di kota karakter berjalan ke bangunan lalu masuk
function townHit(sx,sy){ const z=cam.z; let best=null, bd=-1; const cand=new Set([...PLOTS]); cand.add(GROSIR[1]*N+GROSIR[0]);
  for(const id of cand){ const x=id%N, y=Math.floor(id/N), s=toScreen(x+0.5,y+0.5); if(Math.abs(sx-s.x)<30*z && sy>s.y-72*z && sy<s.y+16*z && x+y>bd){ best=id; bd=x+y; } } return best; }
function useTile(x,y){
  if(x<0||y<0||x>=N||y>=N) return false;
  const id=y*N+x;
  if(x>=23&&x<=26&&y>=22&&y<=25) { goNow(24.5,27.4,()=>$("bSeason").click()); return true; }
  if(x===GROSIR[0]&&y===GROSIR[1]) { goNow(27.4,24.5,()=>openPanel("pGrosir")); return true; }
  const f=plotFront(id);
  const home = !me.province || me.province===CURRENT_PROV;
  if(home && id===me.plot){ goNow(f.x,f.y, ()=>enterShop(null)); return true; }
  const o = others.find(p=>p.plot===id); if(o){ goNow(f.x,f.y, ()=>visitCard(o)); return true; }
  const n = npcList().find(p=>p.plot===id); if(n && !(me.plot<0||relocating)){ goNow(f.x,f.y, ()=>npcCard(n)); return true; }
  if((me.plot<0||relocating) && PLOTSET.has(id)){ goNow(f.x,f.y, ()=>claimPlot(id)); return true; }
  return false;
}
let shopHits=[];
function markBadge(x,y,t,bg,fg,glow){ const z=cam.z, r=11*z; ctx.save(); if(glow){ ctx.shadowColor=bg; ctx.shadowBlur=10*z; } ctx.fillStyle=bg; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill(); ctx.restore();
  ctx.strokeStyle="#fff"; ctx.lineWidth=1.6*z; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.stroke(); ctx.fillStyle=fg; ctx.font=`900 ${Math.round(16*z)}px Nunito,sans-serif`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(t,x,y+0.5*z); ctx.textBaseline="alphabetic"; }
function tap(sx,sy){
  if(scene==="shop" && !visiting && !layoutMode){ let best=null, bd=1e9; for(const h of shopHits){ const dd=Math.hypot(sx-h.x, sy-h.y); if(dd<=h.r && dd<bd){ best=h; bd=dd; } } if(best){ sfx("click"); best.fn(); return; } }
  const g = toGrid(sx,sy);
  if(scene==="town"){ const hit=townHit(sx,sy); if(hit!=null && useTile(hit%N, Math.floor(hit/N))) return; if(!useTile(Math.floor(g.fx), Math.floor(g.fy))) walkTo(clamp(g.fx,0.2,N-0.2), clamp(g.fy,0.2,N-0.2)); return; }
  // di dalam toko
  if(layoutMode && !visiting){ layoutTap(g.fx,g.fy); return; }
  if(g.fy > RH-0.7 && g.fy < RH+0.9 && Math.abs(g.fx-DOOR.x)<1.2){ walkTo(DOOR.x, RH-0.2, exitShop); return; }
  if(g.fx < 0 || g.fy < 0 || g.fx > RW || g.fy > RH) return;   // ketukan di halaman luar warung: karakter tidak berjalan
  if(visiting){ walkTo(clamp(g.fx,0.3,RW-0.3), clamp(g.fy,1.4,RH-0.1)); return; }
  if([0,1,2].slice(0,counterCount()).map(counterPos).some(k=>Math.hypot(g.fx-k.x, g.fy-k.y)<0.9) || queue.some(w=>Math.hypot(g.fx-w.x,g.fy-w.y)<0.6)){ if(queue.length) serve(); else openPanel("pShop"); return; }
  const si = display().findIndex((p,i)=>{ const s=shelfPos(i); return Math.abs(g.fx-s.x)<0.55 && Math.abs(g.fy-s.y)<0.8; });
  if(si>=0){ const sp=shelfPos(si); walkTo(sp.x, sp.y+0.9); shelfSheet(si); return; }
  walkTo(clamp(g.fx,0.3,RW-0.3), clamp(g.fy,1.4,RH-0.1));
}

// ================= UI =================
function ask(html, opts, after){ return new Promise(res=>{ $("mbox").innerHTML = html + `<div class="opts">${opts.map((o,i)=>`<button class="${o.sec?"sec":""}" data-i="${i}">${esc(o.l)}</button>`).join("")}</div>`;
  $("modal").className="modal on"; if(after) after($("mbox")); $("mbox").querySelectorAll("button[data-i]").forEach(b=>b.onclick=()=>{ $("modal").className="modal"; res(+b.dataset.i); }); }); }
function closePanels(){ document.querySelectorAll(".panel").forEach(p=>p.classList.remove("on")); }
// tutup panel dengan mudah: ketuk area game di luar panel, atau tombol Esc
cv.addEventListener("pointerdown", ()=>{ const open=[...document.querySelectorAll(".panel.on")].filter(p=>!p.classList.contains("fullpage")); if(open.length && !layoutMode) open.forEach(p=>p.classList.remove("on")); }, true);
addEventListener("keydown", e=>{ if(e.key==="Escape"){ if($("modal").classList.contains("on")) return; closePanels(); } });
function openPanel(id){ document.querySelectorAll(".panel").forEach(p=>p.classList.toggle("on", p.id===id && !p.classList.contains("on"))); renderPanels(); }
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>b.closest(".panel").classList.remove("on"));
$("bShop").onclick=()=>{ if(me.plot<0){ toast("Ketuk kavling “Dijual” di kota untuk buka toko"); return; } if(scene==="shop"&&!visiting){ openPanel("pShop"); return; } if(scene==="shop") exitShop(); enterShop(null); };
$("bGrosir").onclick=()=>{ if(me.plot<0){ toast("Buka toko dulu"); return; } if(owns("grosir_online")){ openPanel("pGrosir"); return; } if(scene==="shop") exitShop(); walkTo(27.4,24.5,()=>openPanel("pGrosir")); toast("Jalan ke Grosir…"); };
$("bBoard").onclick=async()=>{ sfx("click"); openPanel("pBoard"); renderBoard(); await loadWinners(); renderBoard(); }; $("bSeason").onclick=()=>{ renderProject(); openPanel("pSeason"); loadProject().then(renderProject); }; $("bBiz").onclick=()=>openProfile("biz");
$("bExit").onclick=()=>exitShop(); $("bDecor").onclick=openDecor; $("bDecor2").onclick=openDecor; $("bManage").onclick=()=>openPanel("pShop");
$("bServe").onclick=()=>{ if(scene==="shop"&&!visiting) serve(); else enterShop(null); };
$("price").oninput=e=>{ me.priceP=+e.target.value; renderPanels(); }; $("price").onchange=saveLocal;
function toggleOpen(){ if(me.plot<0) return;
  if(shopOpen){ shopOpen=false; walkers.forEach(w=>{ if(w.state!=="out"&&w.state!=="tag") leave(w,null); }); queue=[]; renderServe(); toast("🔒 Toko tutup. Jam berhenti, kamu bebas jalan-jalan."); saveLocal(); renderPanels(); return; }
  autoRestockAll();
  if(!shopOpen && totalStock()===0){toast("Rak kosong! Kulakan dulu di Grosir 🚚");return}
  shopOpen=!shopOpen; if(shopOpen){ autoRestockAll(); spawnAcc=Math.max(spawnAcc,0.85); } if(!shopOpen && (today.served>0||today.cost>0)) closeDay(); renderPanels(); }
$("bOpen").onclick=toggleOpen; $("bOpen2").onclick=toggleOpen;
let boardTab="week";
$("tabs").onclick=async e=>{ const t=e.target.dataset.t; if(!t) return; boardTab=t; if(boardScope==="all") await loadAllBoard(); [...$("tabs").children].forEach(b=>b.className=b.dataset.t===t?"":"sec"); renderPanels(); };
$("grosirList").onchange=e=>{ const t=e.target, k=me.biz+":"+(t.dataset.auto||t.dataset.amin);
  if(t.dataset.auto){ me.autoOff=Object.assign({},me.autoOff||{},{[k]:!t.checked}); if(t.checked) autoRestock(t.dataset.auto); }
  if(t.dataset.amin){ me.autoMin=Object.assign({},me.autoMin||{},{[k]:clamp(+t.value||0,0,capOf(t.dataset.amin)-1)}); autoRestock(t.dataset.amin); }
  saveLocal(); saveProgress(); renderPanels(); };
$("grosirList").onclick=async e=>{ const b=e.target.closest("button"); if(!b) return;
  if(b.dataset.buy) buyStock(b.dataset.buy, +b.dataset.n);
  if(b.dataset.unlock){ const p=curBiz().prods.find(x=>x.id===b.dataset.unlock); await buyMenu(p); }
  if(b.dataset.mbuy){ const p=curBiz().prods.find(x=>x.id===b.dataset.mbuy); await buyMenu(p); }
  if(b.dataset.capup){ const p=curBiz().prods.find(x=>x.id===b.dataset.capup); await capUp(p); } };
// ---- beli menu / naikkan kapasitas etalase (dipakai Grosir & tombol di dalam toko) ----
async function buyMenu(p, shelfIdx){ if(!p||menuOwned(p)) return false; if(p.lv>me.lvl){ toast(`Menu ${p.n} terbuka di Lv ${p.lv}`); return false; }
  if(p.dia){ if(!(await payDiamond("menu_"+p.id,p.dia,p.n))) return false; }
  else { if((await ask(`<div class="big">${p.e}</div><h3>Buka menu ${esc(p.n)}?</h3><p>Biaya buka menu <b>${rpS(p.unlock)}</b> (sekali bayar).</p><p class="mut">Jual ±${rp(baseOf(p))} · untung ±${rp(baseOf(p)-buyOf(p))} per porsi.</p>`,[{l:`Buka menu · ${rpS(p.unlock)}`},{l:"Batal",sec:true}]))!==0) return false;
    if(!(await payMoney(p.unlock, `Menu ${p.n} terbuka`))) return false; me.menus=me.menus||{}; me.menus[me.biz]=[...new Set([...(me.menus[me.biz]||[]), p.id])]; }
  if(shelfIdx!=null){ const d=display(); if(!d.includes(p.id)) d[shelfIdx]=p.id; }
  afterMenuBought(p); return true; }
const capLv = p => (me.cap||{})[me.biz+":"+p.id]||1, capMaxLv = () => CAP_MAX/CAP_STEP;
async function capUp(p){ const lv=capLv(p); if(lv>=capMaxLv()) return false; const c=capUpCost(p,lv);
  if((await ask(`<div class="big">⬆️</div><h3>Tingkatkan etalase ${p.e} ${esc(p.n)}?</h3><p>Kapasitas <b>${CAP_STEP*lv} → ${CAP_STEP*(lv+1)}</b> barang. Stok lebih banyak = lebih jarang kulakan.</p><p>Biaya <b>${rpS(c)}</b></p>`,[{l:`Tingkatkan · ${rpS(c)}`},{l:"Batal",sec:true}]))!==0) return false;
  if(!(await payMoney(c, `Etalase ${p.n} jadi ${CAP_STEP*(lv+1)}`))) return false;
  me.cap=Object.assign({},me.cap||{},{[me.biz+":"+p.id]:lv+1}); saveLocal(); saveProgress(); renderPanels(); sfx("claim"); toast(`⬆️ Etalase ${p.n} kini muat ${CAP_STEP*(lv+1)}`); return true; }
const newMenus = () => curBiz().prods.filter(p=>!menuOwned(p) && p.lv<=me.lvl);
// lembar etalase: muncul saat etalase / tanda di atasnya diketuk
async function shelfSheet(i){ const d=display(), id=d[i], p=id?curBiz().prods.find(x=>x.id===id&&menuOwned(x)):null;
  if(!p) return menuPicker(i);
  const lv=capLv(p), n=stockOf(p.id), cap=capOf(p.id), can=lv<capMaxLv(), c=can?capUpCost(p,lv):0;
  const opts=[...(can?[{l:`⬆️ Tingkatkan kapasitas ${cap}→${cap+CAP_STEP} · ${rpS(c)}`}]:[]), {l:"🔄 Ganti menu di etalase ini", sec:true}, {l:"📦 Kulakan di Grosir", sec:true}, {l:"Tutup", sec:true}];
  const r=await ask(`<div class="big">${p.e}</div><h3>Etalase #${i+1}: ${esc(p.n)}</h3><p>Stok <b>${n}/${cap}</b> · jual ±${rp(price(p))} · untung ±${rp(price(p)-buyOf(p))}/porsi</p>${can?"":`<p class="mut">Kapasitas sudah maksimal (${cap}).</p>`}`, opts);
  const k = can ? r : r+1;
  if(k===0) await capUp(p); else if(k===1) await menuPicker(i); else if(k===2) $("bGrosir").click(); }
async function menuPicker(i){ const d=display(), own=menusOwned().filter(p=>!d.includes(p.id)), nw=newMenus(), next=curBiz().prods.filter(p=>!p.dia&&!menuOwned(p)&&p.lv>me.lvl).sort((a,b)=>a.lv-b.lv)[0];
  const row=(p,tag,btn)=>`<button class="pickrow" data-pk="${p.id}"><span class="e">${p.e}</span><span class="g"><b>${esc(p.n)}</b><small>${tag}</small></span><span class="pb">${btn}</span></button>`;
  const html=`<div class="big">🗄️</div><h3>Etalase #${i+1}: pilih menu</h3>
    ${own.length?`<div class="pickh">Menu milikmu</div>`+own.map(p=>row(p,`untung ±${rp(baseOf(p)-buyOf(p))}/porsi`,"Pajang")).join(""):""}
    ${nw.length?`<div class="pickh">✨ Menu baru bisa dibuka</div>`+nw.map(p=>row(p,`untung ±${rp(baseOf(p)-buyOf(p))}/porsi`,p.dia?`💎 ${p.dia}`:rpS(p.unlock))).join(""):""}
    ${!own.length&&!nw.length?`<p class="mut">Semua menu sudah dipajang. ${next?`Menu berikutnya: ${next.e} ${esc(next.n)} di Lv ${next.lv}.`:""}</p>`:next?`<p class="mut">Menu berikutnya: ${next.e} ${esc(next.n)} terbuka di Lv ${next.lv}.</p>`:""}`;
  let pick=null; await ask(html,[{l:"Tutup",sec:true}], el=>el.querySelectorAll("[data-pk]").forEach(b=>b.onclick=()=>{ pick=b.dataset.pk; $("modal").className="modal"; el.querySelector("[data-i]")?.click(); }));
  if(!pick) return; const p=curBiz().prods.find(x=>x.id===pick);
  if(menuOwned(p)){ const j=d.indexOf(p.id); if(j>=0&&j!==i) d[j]=d[i]; d[i]=p.id; saveLocal(); saveProgress(); renderPanels(); sfx("click"); toast(`${p.e} ${p.n} dipajang di etalase #${i+1}`); }
  else await buyMenu(p, i); }
function nextShelfSpot(){ const L=layout(), n=L.shelves.length; if(n>=SHELF_MAX) return null;
  for(let i=0;i<40;i++){ const dp=DEF_SHELF(i), x=Math.floor(dp.x), y=Math.floor(dp.y); if(!blockedTile(x,y,"shelf:"+n)) return [x+0.5,y+0.5]; }
  for(let y=0;y<RH-1;y++) for(let x=2;x<RW;x++) if(!blockedTile(x,y,"shelf:"+n)) return [x+0.5,y+0.5]; return null; }
$("bizList").addEventListener("click",async e=>{ const mid=e.target.dataset?.menu; if(mid){ const p=curBiz().prods.find(x=>x.id===mid); if(await payDiamond("menu_"+mid,p.dia,p.n)) renderPanels(); return; } if(e.target.id==="bMove") relocateStart(); if(e.target.id==="bTut"){ closePanels(); if(scene==="shop") exitShop(); tutStart(true); return; } if(e.target.id==="bOut") logout(); if(e.target.id==="bRep") showReport("now"); if(e.target.id==="bRepLast") showReport("last");  if(e.target.id==="bTut"){ try{localStorage.removeItem("kc_tut")}catch(_){} tutStart(); }
  if(e.target.id==="bRef"){ const u=session.user.user_metadata.username, link=location.origin+location.pathname+"?ref="+u;
    navigator.clipboard?.writeText(`Main Kampung Cuan bareng aku! Daftar pakai kode ${u}, kita sama-sama dapat Rp 50.000: ${link}`).then(()=>toast("Link ajak teman disalin")).catch(()=>toast(link)); } });

async function claimPlot(id){
  if(sb && !session) return showAuth("daftar", ()=>claimPlot(id));
  if(me.closed && !relocating){ // toko lama ditutup sementara: pindah kavling, progres tetap
    if(me.province && me.province!==CURRENT_PROV){ toast(`Tokomu terdaftar di ${me.province}. Satu akun hanya punya satu toko di provinsi itu.`); return; }
    const k = await ask(`<div class="big">🏪</div><h3>Buka lagi ${esc(me.name)} di sini?</h3><p>Desa Cuan ${CURRENT_VILLAGE}, kavling #${id}. Uang, level, stok, dan dekorasi tetap.</p>`, [{l:"Buka di sini 🎉"},{l:"Batal",sec:true}]); if(k!==0) return;
    const r = await serverCall("reopen_shop",{p_plot:id, p_village:CURRENT_VILLAGE}); if(!r.ok) return;
    if(!sb){ me.plot=id; me.village=CURRENT_VILLAGE; } me.closed=false; townPos=plotFront(id); saveLocal(); renderHUD(); renderPanels(); renderVillageBar(); toast("Tokomu buka lagi! 🎉"); return; }
  $("mbox").innerHTML = `<div class="big">🏪</div><h3>Buka toko di kavling ini</h3>
    <label class="mut">Server provinsi (1 akun = 1 toko di 1 server)</label><select id="fProv" class="sel">${provOptions(CURRENT_PROV)}</select><label class="mut">Nama toko</label><input type="text" id="fName" maxlength="24" placeholder="Warung Bu Rini">
    <label class="mut">Pilih usaha (permanen, tidak bisa diganti)</label><div id="fBiz">${BIZ.map((b,i)=>`<div class="biz ${i===0?"cur":""}" data-b="${b.id}"><span class="e">${b.e}</span><div class="g"><b>${b.n}</b><div class="mut">${b.prods.filter(p=>p.lv===1).map(p=>p.e+" "+p.n).join(" · ")}</div></div></div>`).join("")}</div>
    <div class="opts"><button id="fOk">Buka toko 🎉</button><button class="sec" id="fNo">Nanti dulu</button></div>`;
  $("modal").className="modal on"; let biz="kelontong";
  $("fBiz").onclick=e=>{ const d=e.target.closest("[data-b]"); if(!d) return; biz=d.dataset.b; [...$("fBiz").children].forEach(c=>c.classList.toggle("cur",c===d)); };
  $("fNo").onclick=()=>$("modal").className="modal";
  $("fOk").onclick=async()=>{ const nm=$("fName").value.trim().slice(0,24); if(nm.length<3){toast("Nama toko minimal 3 huruf");return}
    const pv=$("fProv").value; if(pv!==CURRENT_PROV){ setProv(pv); others=[]; $("modal").className="modal"; CURRENT_VILLAGE=await pickVillage(); await refreshWorld(); renderPanels(); toast(`${provIcon(pv)} Pindah ke server ${pv}. Pilih kavling “Dijual” di sini.`); return; }
    if(others.some(o=>o.plot===id)){toast("Kavling sudah diambil orang lain");return}
    const r = relocating ? await serverCall("relocate_shop",{p_name:nm, p_plot:id, p_biz:biz, p_province:CURRENT_PROV, p_village:CURRENT_VILLAGE}) : await serverCall("create_shop",{p_name:nm, p_plot:id, p_biz:biz, p_ref:"", p_province:CURRENT_PROV, p_village:CURRENT_VILLAGE}); if(!r.ok) return;
    if(relocating){ relocating=false; const keepCos=me.cosmetics||[], keepItems=(me.items||[]).filter(x=>/^(skin|champ)_/.test(x));
      for(const k of ["prog","ledger","lastLedger","staff","interior","cap","promos","regulars","streak","hypeUntil","kampungBuff","autoMin","autoOff","menus","display","layout","missionDia"]) delete me[k];
      Object.assign(me,{stock:{}, debts:[], priceP:100, cosmetics:keepCos, cond:100});
      if(!sb) Object.assign(me,{money:START_MONEY,lvl:1,xp:0,rating:0,fans:0,viral:0,day:1,diamonds:0,items:keepItems,shop:null}); saveProgress(); }
    if(!sb){ Object.assign(me,{name:nm, plot:id, biz, owned:[biz], province:CURRENT_PROV, village:CURRENT_VILLAGE, code:me.code||"KCDEMO1"}); }
    townPos=plotFront(id);
    $("modal").className="modal"; saveLocal(); renderHUD(); renderPanels(); toast("Toko resmi dibuka! Ke Grosir dulu untuk kulakan 🚚"); closePanels(); setTimeout(()=>{ if(tutStep<0 && !tutDone()) tutStart(); else if(tutStep>=0){ window.tutTick&&tutTick(); } }, 400);
    const refc=(session?.user?.user_metadata?.ref||"").toUpperCase(); if(sb&&session&&/^KC[A-Z0-9]{6}$/.test(refc)) redeemRef(refc, true); };
}
// ================= WARUNG NPC (meramaikan kota yang masih sepi; acak tiap login, bukan pemain) =================
const NPC_MAX = 20;
const NPC_NAMES = ["Warung Bu Tini","Toko Pak Darto","Kedai Mbak Yuli","Warung Mang Oleh","Toko Koh Ahong","Warung Ceu Ani","Kedai Bang Jali","Toko Bu Ratna","Warung Uda Rizal","Kedai Kak Nur",
  "Toko Berkah Jaya","Warung Sumber Rezeki","Kedai Kopi Senja","Toko Maju Lancar","Warung Sederhana","Kedai Mak Ijah","Toko Sinar Abadi","Warung Barokah","Kedai Cak Mat","Toko Mekar Sari",
  "Warung Oma Lin","Kedai Teh Neneng","Toko Pakde Joko","Warung Ibu Wati","Kedai Bli Komang","Toko Daeng Rudi","Warung Ama Yohan","Kedai Om Frans","Toko Lancar Rejeki","Warung Mbok Sumi"];
const NPC_PAL = [{wall:"#f6ead2",awning:"#c8643b",sign:"#1f5f4a",roof:"#8b5a2b"},{wall:"#e8f1f8",awning:"#2f6fb0",sign:"#173e66",roof:"#455a64"},{wall:"#fdf1e6",awning:"#e2a72e",sign:"#6d3f12",roof:"#8d4b2a"},
  {wall:"#eef6e9",awning:"#3f8f4f",sign:"#1f4d2a",roof:"#5d4037"},{wall:"#fbe9ee",awning:"#c2185b",sign:"#6a0f35",roof:"#6d4c41"},{wall:"#f3eefb",awning:"#7a4fb3",sign:"#3f2369",roof:"#4e342e"}];
let npcs = [], npcKey = "";
function genNpcs(){ npcKey = CURRENT_PROV+":"+CURRENT_VILLAGE;
  const taken = new Set(others.map(o=>o.plot)); if(me.plot>=0) taken.add(me.plot);
  const free = PLOTS.filter(id=>!taken.has(id)), want = Math.max(0, Math.min(NPC_MAX, NPC_MAX - others.length, Math.floor(free.length*0.6)));
  const cm = wibMonth(), names=[...NPC_NAMES].sort(()=>Math.random()-0.5);
  // pilih kavling acak, cenderung dekat alun-alun & dekat tokomu supaya terasa ramai
  const home = me.plot>=0 ? plotXY(me.plot) : {x:24,y:24};
  const pool = free.map(id=>{ const g=plotXY(id); return {id, w:Math.random()*14 + Math.min(Math.hypot(g.x-24,g.y-24), Math.hypot(g.x-home.x,g.y-home.y))}; }).sort((a,b)=>a.w-b.w).slice(0,want);
  npcs = pool.map(({id},i)=>{ const limited = i%2===0, biz = pick(BIZ).id, lvl = 3+Math.floor(Math.random()*28);
    let shop = Object.assign({}, pick(NPC_PAL), {model:pick(["warung","warung","ruko","kontainer","joglo","kaca"]), tier:Math.min(4,Math.floor(lvl/8)), decos:[...DECOS].sort(()=>Math.random()-0.5).slice(0,1+Math.floor(Math.random()*3)).map(d=>d.id)});
    if(limited){ const k = 1+Math.floor(Math.random()*3), mm = String(((cm+k-1)%12)+1).padStart(2,"0"); shop.skin = `skin_${mm}${Math.random()<0.5?"a":"b"}`; }
    return {npc:true, uid:"npc"+i, plot:id, name:names[i%names.length], biz, lvl, rating:2.5+Math.random()*2.4, look:newLook(), shop}; }); }
function npcList(){ const key=CURRENT_PROV+":"+CURRENT_VILLAGE; if(key!==npcKey) genNpcs(); const taken=new Set(others.map(o=>o.plot)); return npcs.filter(n=>!taken.has(n.plot) && n.plot!==me.plot); }
async function npcCard(o){ const b=BIZ.find(x=>x.id===o.biz)||BIZ[0], sk=skinById(o.shop.skin);
  await ask(`<div class="big">${b.e}</div><h3>${esc(o.name)}</h3><p class="mut">🤖 Warga NPC · ${esc(b.n)} · Lv ${o.lvl}</p>
    ${sk?`<div class="card" style="text-align:left"><b>${esc(sk.n)}</b><div class="mut">Skin edisi terbatas <b>${BULAN[sk.month]}</b>. Akan dijual di Hias toko selama bulan ${BULAN[sk.month]} saja, harga 💎 ${SKIN_PRICE.toLocaleString("id-ID")}. Bikin pembeli ${Math.round(SKIN_PATIENCE*100)}% lebih sabar.</div></div>`:`<p>Warung tetangga yang meramaikan kampung. Ajak temanmu buka warung asli di sini!</p>`}
    <p class="mut">Warung NPC bukan pemain dan tidak ikut peringkat. Mampir ke sini tetap dihitung untuk misi "mampir ke toko tetangga".</p>`, [{l:"🚪 Masuk untuk mampir"},{l:"Tutup",sec:true}]).then(i=>{ if(i===0){ enterShop(o); dAdd("visits",1); toast(`Mampir ke ${o.name} 👋`); } }); }
async function visitCard(o){
  const b = BIZ.find(x=>x.id===o.biz)||BIZ[0]; const lk = likesCount[o.uid]||0;
  const i = await ask(`<div class="big">${b.e}</div><h3>${esc(o.name)}</h3><p class="mut">${esc(b.n)} · Lv ${Number(o.lvl)||1} · ${esc(title(Number(o.lvl)||1))}</p>
    <div class="stat"><span>Kekayaan</span><b class="num">${esc(rpS(Number(o.money)||0))}</b></div>
    <div class="stat"><span>Rating</span><b>⭐ ${Number(o.rating||0).toFixed(1)}</b></div><div class="stat"><span>Disukai</span><b>👍 ${lk}</b></div>`,
    [{l:"🚪 Masuk untuk mampir"},{l:"Tutup",sec:true}]);
  if(i===0){ enterShop(o); dAdd("visits",1); }
}
async function likeVisited(){
  const o=visiting; if(!o) return; if(o.npc){ toast("Warung NPC tidak bisa diberi 👍. Mampirmu sudah dihitung untuk misi."); return; }
  const can = (!sb||session) && me.plot>=0 && me.lvl>=3 && !(me.likeDay===todayStr() && (me.liked.includes(o.uid) || me.liked.length>=3));
  if(!can){ toast(me.lvl<3?"Kasih 👍 terbuka di Lv 3":"Sudah memberi 👍 / jatah hari ini habis"); return; }
  const r = await serverCall("like_shop",{p_target:o.uid}); if(!r.ok) return;
  if(me.likeDay!==todayStr()){me.likeDay=todayStr();me.liked=[]} me.liked.push(o.uid); me.xp+=5; while(me.lvl<MAX_LV&&me.xp>=xpNeed(me.lvl)){me.xp-=xpNeed(me.lvl);me.lvl++}
  likesCount[o.uid]=(likesCount[o.uid]||0)+1; saveLocal(); renderHUD(); toast("Kamu kasih 👍 ke "+o.name);
}
$("bLike").onclick=likeVisited;

function renderClock(){ const h=Math.floor(gameMin/60), m=Math.floor(gameMin%60); $("hClock").textContent = lastCall ? `Hari ${me.day} · tutup ⏳ ${pendingCustomers()} pembeli` : `Hari ${me.day} · ${String(h).padStart(2,"0")}.${String(m).padStart(2,"0")}`+(shopOpen?" 🟢":" ⏸"); }
var hudRate=null;
function renderHUD(){
  $("hDia").textContent = me.diamonds;
  drawHudAvatar(); renderMissionBadge();
  $("hName").textContent = me.name||"Tamu"; $("hTitle").textContent = title(me.lvl); $("hLv").textContent=me.lvl; $("hLvB").textContent=me.lvl; $("hXp").style.width=(100*me.xp/xpNeed(me.lvl))+"%"; $("hXpT").textContent = me.lvl>=MAX_LV ? "MAKS" : `${me.xp} / ${xpNeed(me.lvl)}`;
  { const r=Math.max(0,+me.rating||0), tr=$("hRateTr"); if(hudRate!=null && Math.abs(r-hudRate)>=0.005){ tr.className=r>hudRate?"up":"dn"; tr.textContent=r>hudRate?"▲":"▼"; clearTimeout(tr._h); tr._h=setTimeout(()=>{tr.className="";tr.textContent="";},4000); } hudRate=r; }
  $("hMoney").textContent=rpS(me.money); $("hRating").textContent=Math.max(0,+me.rating||0).toFixed(1); $("hFans").textContent=me.fans; $("hViral").textContent=Math.round(me.viral);
  $("hWeather").textContent = NEWS_TODAY.rain ? "🌧️ Hujan" : "☀️ Cerah";
  renderTracker(); renderStockDot();
}
function renderPanels(){
  if($("staffBox")) renderStaff(); if($("promoBox")) renderPromo();
  const b = curBiz(), cm = NEWS_TODAY.cost||1;
  $("bLike").style.display = visiting ? "" : "none";
  $("shopTitle").textContent = (me.name||"Tokoku")+" · "+b.e+" "+b.n;
  $("shopState").textContent = shopOpen ? "🟢 Buka · pembeli berdatangan" : gameMin<8*60 ? "Persiapan, pembeli datang mulai 08.00" : "🔴 Tutup";
  const ot = shopOpen ? "🔒 Tutup toko" : "🔔 Buka toko"; $("bOpen").textContent = ot; $("bOpen2").innerHTML = uimg(shopOpen?"btn_x":"ic_layanan")+`<span>${shopOpen?"Tutup toko":"Buka toko"}</span>`; $("bOpen2").classList.toggle("closeit", shopOpen);
  $("prods").innerHTML = prodsNow().map(p=>`<div class="prod"><span class="e">${p.e}</span><div><b>${p.n}</b><div class="mut num">di rak ${stockOf(p.id)} · jual ${rp(price(p))}</div></div><span></span><span class="num">${stockOf(p.id)?"":"⚠️ kosong"}</span></div>`).join("");
  const owned=menusOwned(), disp=display();
  const nextMenus = curBiz().prods.filter(p=>!menuOwned(p)).sort((a,c)=>a.lv-c.lv||(a.dia?1:0)-(c.dia?1:0));
  const canBuy = nextMenus.filter(p=>p.lv<=me.lvl), soon = nextMenus.filter(p=>p.lv>me.lvl&&!p.dia).slice(0,3);
  $("grosirList").innerHTML = `<p class="mut">Harga grosir hari ini${cm>1?" naik 30% 🌶️":""}. Hanya menu yang dipajang di etalase yang dicari pembeli.</p>`
   + (canBuy.length||soon.length ? `<div class="menushop"><b>📜 Menu baru</b><div class="mut">Naik level membuka hak membeli menu baru. Beli pakai uang, atau pakai 💎 untuk menu spesial.</div>`
      + canBuy.map(p=>`<div class="prod"><span class="e">${p.e}</span><div><b>${p.n}${p.dia?" 💎":""}</b><div class="mut num">jual ${rp(baseOf(p))} · untung ±${rp(baseOf(p)-buyOf(p))}/porsi · Lv ${p.lv}</div></div><span></span>${p.dia?`<button data-unlock="${p.id}">💎 ${p.dia}</button>`:`<button data-mbuy="${p.id}" ${me.money<p.unlock?"disabled":""}>Buka ${rpS(p.unlock)}</button>`}</div>`).join("")
      + soon.map(p=>`<div class="prod lock"><span class="e">${p.e}</span><div><b>${p.n}</b><div class="mut num">jual ${rp(baseOf(p))} · biaya buka ${rpS(p.unlock)}</div></div><span></span><span class="mut">🔒 Lv ${p.lv}</span></div>`).join("") + `</div>` : "")
   + `<b>📦 Stok menu milikmu</b>` + owned.map(p=>{
    const cap=capOf(p.id), st=stockOf(p.id), clv=(me.cap||{})[me.biz+":"+p.id]||1, sj=disp.indexOf(p.id);
    return `<div class="prod"><span class="e">${p.e}</span><div><b>${p.n}</b> ${sj>=0?`<i class="tagon">etalase ${sj+1}</i>`:`<i class="tagoff">tidak dipajang</i>`}<div class="mut num">modal ${rp(buyOf(p))} · stok ${st}/${cap}</div><div class="bar" style="margin:3px 0 0"><i style="width:${st/cap*100}%"></i></div>
      ${clv<CAP_MAX/CAP_STEP?`<button class="mini-btn" data-capup="${p.id}">⬆️ Kapasitas ${cap}→${cap+CAP_STEP} · ${rpS(capUpCost(p,clv))}</button>`:`<span class="mut">Kapasitas maksimal</span>`}
      ${owns("grosir_online")?`<div class="autorow"><label><input type="checkbox" data-auto="${p.id}" ${autoOn(p.id)?"checked":""}> 🔄 Auto restok bila stok ≤</label><input type="number" min="0" max="${cap-1}" value="${autoMin(p.id)}" data-amin="${p.id}" aria-label="Batas minimal stok"></div>`:""}</div>
      <button class="sec" data-buy="${p.id}" data-n="5" ${me.money<buyOf(p)*5||st>=cap?"disabled":""}>+5</button><button data-buy="${p.id}" data-n="10" ${me.money<buyOf(p)*10||st>=cap?"disabled":""}>+10</button></div>`; }).join("");
  renderShelves();
  $("price").value=me.priceP; $("pLbl").textContent=me.priceP+"%";
  $("pHint").textContent = me.priceP>130?"· ⚠️ kemahalan, banyak yang batal beli":me.priceP>100?"· di atas harga pasar, sebagian pembeli batal":me.priceP<100?"· lebih murah: pembeli lebih ramai, untung per porsi tipis":"· wajar 👍 hampir semua pembeli jadi beli";
  const debts=me.debts||[]; $("debtList").innerHTML = debts.length ? `<b>📒 Buku utang</b> <span class="mut">· total ${rpS(debts.reduce((a,d)=>a+d.amt,0))}</span>`+debts.map((d,i)=>`<div class="debt"><div><b>${esc(d.name)}</b> · ${rp(d.amt)}<div class="mut">sejak hari ke-${d.day}${d.tagih===me.day?" · sudah ditagih hari ini":""}</div></div><button class="sec" data-tagih="${i}" ${d.tagih===me.day?"disabled":""}>💬 Tagih</button></div>`).join("") : "";
  $("todayStat").textContent = `Hari ini: omzet ${rpS(today.income)} · modal ${rpS(today.cost)} · ${today.sold} terjual · ${today.lost} batal · peluang pelanggan rewel ${Math.round(clamp(0.5-calmPct()/100,0.15,0.7)*100)}% (pasang hiasan & perabot untuk menurunkan)`;
  const all = [...others, ...((!me.province||me.province===CURRENT_PROV)?[{...me, uid:me.uid}]:[])].filter(p=>p.plot>=0);
  renderBoard();
  const ss = serverStats[CURRENT_PROV]; const lv10 = ss&&sb ? (ss.lv10||0) : all.filter(p=>p.lvl>=10).length, money = ss&&sb ? Number(ss.money||0) : all.reduce((s,p)=>s+(Number(p.money)||0),0);
  $("sName").textContent = `Balai Kota ${provIcon(CURRENT_PROV)} ${CURRENT_PROV}`; renderProvPick(); if($("pSeason").classList.contains("on")) renderProject(); $("sLv").textContent=`${lv10} / ${SEASON.targetPlayersLv10}`; $("sLvBar").style.width=Math.min(100,lv10/SEASON.targetPlayersLv10*100)+"%";
  $("sMoney").textContent=`${rpS(money)} / ${rpS(SEASON.targetMoney)}`; $("sMoneyBar").style.width=Math.min(100,money/SEASON.targetMoney*100)+"%";
  $("sPlayers").textContent = ss&&sb ? `${(ss.players||0).toLocaleString("id-ID")} warga · ${ss.villages||1} desa` : `${all.length} warga · 1 desa`;
  $("lvInfo").textContent = me.lvl>=MAX_LV ? `Lv ${me.lvl} (${title(me.lvl)}): level maksimal sementara. Level baru dibuka di update berikutnya.` : `Lv ${me.lvl} (${title(me.lvl)}): ${me.xp}/${xpNeed(me.lvl)} XP ke level berikutnya. Level maksimal saat ini ${MAX_LV}, gelar baru tiap 10 level.`;
  const cb = curBiz();
  $("bizList").innerHTML = `<div class="row" style="margin:6px 0"><button class="sec" id="bRep">📊 Laporan bulan ini</button><button class="sec" id="bRepLast">📊 Bulan lalu</button><button class="sec" id="bMove">🔁 Pindah provinsi</button><button class="sec" id="bTut">🎓 Ulangi tutorial</button><button class="sec" id="bTut">📘 Ulangi tutorial</button>${session?`<button class="sec" id="bRef">🔗 Salin link ajak teman</button><button class="sec" id="bOut">Keluar</button>`:""}</div>`
  $("bizList").insertAdjacentHTML("beforeend", `<p class="mut" style="text-align:center;margin-top:10px">Kampung Cuan v${APP_VER}</p>`);
    + `<div class="biz cur"><span class="e">${cb.e}</span><div class="g"><b>${cb.n}</b><div class="mut">Satu toko satu usaha. Naik level untuk membuka rak produk baru dan upgrade.</div></div></div>`
    + `<div class="mut" style="margin-top:8px">Menu terbuka per level (makin tinggi makin mahal & untung besar). Menu 💎 bisa dibuka dengan diamond.</div>`
    + cb.prods.map(p=>{ const lock=p.lv>me.lvl, dl=p.dia && !owns("menu_"+p.id);
      return `<div class="biz ${lock?"lock":""}"><span class="e">${p.e}</span><div class="g"><b>${p.n}${p.dia?" 💎":""}</b><div class="mut">jual ${rp(p.base)} · modal ${rp(p.buy)} · untung ${rp(p.base-p.buy)}</div></div>
      ${lock?`<span class="mut">🔒 Lv ${p.lv}</span>`: dl?`<button data-menu="${p.id}" ${me.diamonds<p.dia?"":""}>Buka 💎${p.dia}</button>`:"<b>✔</b>"}</div>`; }).join("")
    + UPGRADES.filter(u=>!u.t.startsWith("Produk")).map(u=>`<div class="biz ${u.lv>me.lvl?"lock":""}"><span class="e">⬆️</span><div class="g"><b>${u.t}</b></div>${u.lv>me.lvl?`<span class="mut">🔒 Lv ${u.lv}</span>`:"<b>✔</b>"}</div>`).join("");
}

// ================= MISI (harian · mingguan · bulanan, reset WIB) =================
const MPOOL = {
  d:[{k:"served",t:n=>`Layani ${n} pembeli`,b:12},{k:"sold",t:n=>`Jual ${n} barang`,b:25},{k:"income",t:n=>`Raih omzet ${rpS(n)}`,b:40},
     {k:"special",t:n=>`Hadapi ${n} pembeli spesial`,b:2,flat:1},{k:"restock",t:n=>`Kulakan ${n} barang di Grosir`,b:40},{k:"visits",t:n=>`Mampir ke ${n} toko tetangga`,b:2,flat:1}],
  w:[{k:"served",t:n=>`Layani ${n} pembeli`,b:110},{k:"sold",t:n=>`Jual ${n} barang`,b:220},{k:"income",t:n=>`Raih omzet ${rpS(n)}`,b:300},
     {k:"days",t:n=>`Tutup buku ${n} hari`,b:12,flat:1},{k:"special",t:n=>`Hadapi ${n} pembeli spesial`,b:12,flat:1},{k:"visits",t:n=>`Mampir ke ${n} toko tetangga`,b:10,flat:1}],
  m:[{k:"served",t:n=>`Layani ${n} pembeli`,b:450},{k:"income",t:n=>`Raih omzet ${rpS(n)}`,b:1200},{k:"profitDays",t:n=>`Untung di ${n} hari`,b:40,flat:1},
     {k:"days",t:n=>`Tutup buku ${n} hari`,b:60,flat:1},{k:"special",t:n=>`Hadapi ${n} pembeli spesial`,b:45,flat:1},{k:"restock",t:n=>`Kulakan ${n} barang`,b:1500}],
};
const MREWARD = {d:[10000,15000,20000,50000,0], w:[120000,180000,250000], m:[600000,900000,1300000]};
const MXP = {d:[30,40,50,120,150], w:[250,350,450], m:[1200,1600,2000]};
const MBONUS = {d:[40000,100], w:[300000,600], m:[2000000,3000]};
const MISSION_DIA = 25;   // bonus harian: selesaikan semua misi utama → 💎25 (sekali per hari WIB, dicatat server)
const MLABEL = {d:"Harian", w:"Mingguan", m:"Bulanan"};
let missionTab = "d";
function missions(sc){
  const p=P(sc); if(p.tg) return p.tg;
  const sd = seedOf(p.key+sc), pool=[...MPOOL[sc]], out=[], lv=1+Math.min(4,(me.lvl-1)/8);
  if(sc==="d"){ const easy=[...MPOOL_D_EASY], med=MPOOL_D_MED[sd%MPOOL_D_MED.length];
    for(let i=0;i<3;i++){ const m=easy.splice((sd>>>(i*5))%easy.length,1)[0]; out.push({k:m.k, n:m.flat?m.b:Math.round(m.b*lv), reward:MREWARD.d[i], xp:MXP.d[i], tier:"Mudah"}); }
    out.push({k:med.k, n: med.k==="income"?Math.round(baseOf(prodsNow()[0]||menusOwned()[0])*med.b*lv/1000)*1000:Math.round(med.b*lv), reward:MREWARD.d[3], xp:MXP.d[3], tier:"Sedang"});
    out.push({k:"kampung", n:kampungTarget(), reward:0, xp:MXP.d[4], tier:"Kampung"}); p.tg=out; saveLocal(); return out; }
  for(let i=0;i<3;i++){ const m=pool.splice((sd>>>(i*5))%pool.length,1)[0];
    const n = m.k==="income" ? Math.round((prodsNow()[0]||menusOwned()[0]).base*m.b*lv/1000)*1000 : m.flat ? m.b : Math.round(m.b*lv);
    out.push({k:m.k, n, reward:MREWARD[sc][i], xp:MXP[sc][i]}); }
  p.tg = out; saveLocal(); return out;
}
const MT = {served:n=>`Layani ${n} pembeli`, sold:n=>`Jual ${n} barang`, income:n=>`Raih omzet ${rpS(n)}`, special:n=>`Hadapi ${n} pembeli spesial`, restock:n=>`Kulakan ${n} barang di Grosir`,
  visits:n=>`Mampir ke ${n} toko tetangga`, days:n=>`Tutup buku ${n} hari`, profitDays:n=>`Untung di ${n} hari`, kampung:n=>`Misi kampung: satu server jual ${n} barang hari ini`};
const mText = m => MT[m.k](m.n);
const mVal = (p,m) => m.k==="kampung" ? kampungSold : (p.c[m.k]||0);
const coreIdx = sc => sc==="d" ? [0,1,2,3] : [0,1,2];
function resetIn(sc){ const now=wibNow(); let end;
  if(sc==="d") end=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+1));
  else if(sc==="w"){ const dow=(now.getUTCDay()+6)%7; end=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+7-dow)); }
  else end=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()+1,1));
  const ms=end-now, h=Math.floor(ms/36e5), d=Math.floor(h/24); return d>0?`${d} hari ${h%24} jam`:`${h} jam ${Math.floor(ms/6e4)%60} menit`; }
function renderMissions(){
  const sc=missionTab, p=P(sc), ms=missions(sc), core=coreIdx(sc);
  if(sc==="d" && ms[4]) ms[4].n = Math.max(ms[4].n, kampungTarget());
  $("mTabs").innerHTML = ["d","w","m"].map(k=>`<button class="${k===sc?"":"sec"}" data-mt="${k}">${MLABEL[k]}${readyCount(k)?` <i class="badge">${readyCount(k)}</i>`:""}</button>`).join("");
  $("missionList").innerHTML = (sc==="d"?renderStreak()+renderFollowQuest():"") + `<p class="mut">Reset dalam ${resetIn(sc)} (WIB)</p>` + ms.map((m,i)=>{ const v=Math.min(m.n,mVal(p,m)), mine=(p.c.sold||0), done=v>=m.n && (m.k!=="kampung"||mine>=5), cl=p.cl.includes(i);
    const rw = m.k==="kampung" ? `${m.xp} XP + 🏘️ Semangat kampung (+15% pembeli besok)${mine<5?" · syarat: kamu ikut jual 5 barang":""}` : `${rpS(m.reward)} + ${m.xp} XP`;
    return `<div class="mission ${cl?"claimed":""} ${m.k==="kampung"?"kampungm":""}"><div class="g">${m.tier?`<span class="tier t-${m.tier}">${m.tier}</span> `:""}<b>${esc(mText(m))}</b><div class="bar"><i style="width:${v/m.n*100}%"></i></div><div class="mut num">${m.k==="income"?rpS(v)+" / "+rpS(m.n):v+" / "+m.n} · ${rw}</div></div>
      ${cl?"<b>✔</b>":`<button data-claim="${i}" ${done?"":"disabled"}>${done?"Ambil":"Belum"}</button>`}</div>`; }).join("")
    + `<div class="mission bonus ${p.cl.includes(9)?"claimed":""}"><div class="g"><b>🎁 Bonus ${MLABEL[sc].toLowerCase()}: selesaikan ${core.length} misi utama</b><div class="mut">${rpS(MBONUS[sc][0])} + ${MBONUS[sc][1]} XP${sc==="d"?` + 💎${MISSION_DIA}`:""}</div></div>${p.cl.includes(9)?"<b>✔</b>":`<button data-claim="9" ${core.every(i=>p.cl.includes(i))?"":"disabled"}>Ambil</button>`}</div>`;
  if($("bStreak")) $("bStreak").onclick=claimStreak;
}
function readyCount(sc){ const p=P(sc), ms=missions(sc), core=coreIdx(sc); return ms.filter((m,i)=>mVal(p,m)>=m.n && (m.k!=="kampung"||(p.c.sold||0)>=5) && !p.cl.includes(i)).length + (core.every(i=>p.cl.includes(i))&&!p.cl.includes(9)?1:0) + (sc==="d"&&me.streak&&me.streak.claimed!==keyDay()?1:0); }
function renderMissionBadge(){ if(me.plot<0) return; const n=readyCount("d")+readyCount("w")+readyCount("m")+(loginClaimable()?1:0)+(followReady()?1:0); const b=$("mBadge"); b.textContent=n; b.style.display=n?"":"none"; }
$("mTabs").onclick=e=>{ const b=e.target.closest("[data-mt]"); if(b){ missionTab=b.dataset.mt; renderMissions(); } };
async function claimMissionDia(){
  if(sb&&session){ const {data,error}=await sb.rpc("claim_mission_dia"); if(error){ if(/sudah/i.test(error.message)) return true; toast(error.message); return false; } applyRow(data); }
  else { if(me.missionDia===keyDay()) return true; me.missionDia=keyDay(); me.diamonds+=MISSION_DIA; }
  toast(`💎 +${MISSION_DIA} diamond dari misi harian!`); renderHUD(); return true; }
$("missionList").onclick=async e=>{ const b=e.target.closest("button[data-claim]"); if(!b) return; const sc=missionTab, p=P(sc), i=+b.dataset.claim; if(p.cl.includes(i)) return;
  const r = i===9 ? {reward:MBONUS[sc][0], xp:MBONUS[sc][1]} : missions(sc)[i];
  if(r.k==="kampung"){ p.cl.push(i); me.kampungBuff=me.day+1; gainXp(r.xp); sfx("claim"); saveLocal(); saveProgress(); toast("🏘️ Misi kampung beres! Besok tokomu +15% pembeli."); renderMissions(); renderMissionBadge(); return; }
  if(i===9 && sc==="d"){ b.disabled=true; const ok=await claimMissionDia(); if(!ok){ b.disabled=false; return; } }
  p.cl.push(i); me.money+=r.reward; today.income+=r.reward; L("bonus",r.reward); gainXp(r.xp); saveLocal(); saveProgress();
  sfx("claim"); const bb=b.getBoundingClientRect(); coinFly(bb.left+bb.width/2, bb.top, 4); floatText(bb.left, bb.top-10, "+"+rpS(r.reward));
  toast(`🎉 Misi ${MLABEL[sc].toLowerCase()} selesai! +${rpS(r.reward)} +${r.xp} XP`); renderMissions(); renderMissionBadge(); renderHUD(); };
$("bMission").onclick=async()=>{ sfx("click"); if(me.plot<0){ toast("Buka toko dulu untuk mulai misi"); return; } renderMissions(); openPanel("pMission"); await loadKampung(); renderMissions(); };
$("mTrack").onclick=()=>$("bMission").click();

// ================= SIMULASI OFFLINE (karyawan jaga toko · 20 menit nyata = 1 hari game, maks. 24 jam nyata) =================
const OFF_MIN_PER_DAY = 20, OFF_MAX_H = 24;
function offlineSim(){
  if(!me.lastSeen || me.plot<0) return null;
  const st = staff().length; const away = (Date.now()-me.lastSeen)/1000; if(away < 300) return null;
  const lastDay = new Date(me.lastSeen).toLocaleDateString("sv-SE",{timeZone:"Asia/Jakarta"});
  const base = {away, newDay:lastDay!==todayStr(), staffN:st, wasOpen:true, auto:owns("grosir_online"), income:0, cost:0, sold:0, served:0, days:0, wage:0, mins:0, items:{}, restockN:0, restockCost:0, stop:""};
  if(!st || (totalStock()<=0 && !owns("grosir_online"))) { base.wasOpen=!!me.wasOpen; return base; }
  // karyawan membuka toko sendiri; restok otomatis (kalau dimiliki) terus mengisi etalase selama saldo cukup
  let gm = Math.min(away, OFF_MAX_H*3600) / (OFF_MIN_PER_DAY*60) * 1440, clock = me.clock||0, res = Object.assign(base, {mins:gm, capped: away > OFF_MAX_H*3600});
  const ratio=me.priceP/100, chance=clamp(0.97-1.3*Math.max(0,ratio-1),0.05,0.97);
  offRun = {cost:0, n:0, broke:false};
  silentStock=true; try{ autoRestockAll();
  while(gm>0){ const step=Math.min(gm, 1440-clock);
    // simpan keadaan awal hari: kalau hari ini rugi, hari itu dibatalkan (karyawan libur, offline tidak pernah rugi)
    const snap={money:me.money, stock:{...me.stock}, day:me.day, clock, income:res.income, cogs:res.cogs||0, sold:res.sold, served:res.served, wage:res.wage, items:{...res.items}, rc:offRun.cost, rn:offRun.n};
    for(let m=0;m<step;m+=30){ const h=Math.floor((clock+m)/60)%24, curve=h<5?0.12:h<6?0.35:h<9?0.9:h<11?0.6:h<14?1.6:h<17?0.7:h<21?1.5:0.45;
      const rate=(0.12+me.rating*0.05+me.fans*0.005)*curve*0.6*priceDraw(); let n=Math.round(rate*30*(60/288) + Math.random()*0.5); n=Math.min(n, st*4);
      for(let k=0;k<n;k++){ const pl=prodsNow().filter(p=>stockOf(p.id)>0); if(!pl.length) break; const p=pl[Math.floor(Math.random()*pl.length)];
        if(Math.random()<chance){ const pr=price(p); me.money+=pr; res.income+=pr; res.cogs=(res.cogs||0)+buyOf(p); res.sold++; res.served++; res.items[p.id]=(res.items[p.id]||0)+1; setStock(p.id,stockOf(p.id)-1); } } }
    clock+=step; gm-=step; let o=0;
    if(clock>=1440){ const ox=opexToday(); o=Math.round((ox.gaji+ox.sewa+ox.listrik)*(1440-snap.clock)/1440); }   // hari pertama yang setengah jalan: biaya dihitung sebagian
    const dayProfit=(res.income-snap.income)-((res.cogs||0)-snap.cogs)-o;   // laba hari ini (modal barang terjual dihitung, stok baru tidak dianggap rugi)
    if(dayProfit<0 || me.money-o<0){ // hari ini rugi → batalkan, toko tutup sampai kamu kembali
      me.money=snap.money; me.stock=snap.stock; clock=snap.clock; Object.assign(res,{income:snap.income, cogs:snap.cogs, sold:snap.sold, served:snap.served, wage:snap.wage, items:snap.items}); offRun.cost=snap.rc; offRun.n=snap.rn;
      res.stop="rugi"; break; }
    if(clock>=1440){ clock=0; res.days++; res.wage+=o; me.money-=o; }   // offline hanya mengubah uang (hari, XP, rating, misi, peringkat tidak berubah)
    if(totalStock()<=0 && !offRun.broke && !owns("grosir_online")){ res.stop="stok"; break; }
    if(totalStock()<=0 && offRun.broke){ res.stop="saldo"; break; } }
  } finally { res.restockN=offRun.n; res.restockCost=offRun.cost; offRun=null; silentStock=false; }
  if(!res.stop && totalStock()<=0) res.stop = res.auto ? "saldo" : "stok";
  L("income",res.income); L("wage",res.wage); if(res.restockCost) L("cost",res.restockCost);   // hanya catatan keuangan
  gameMin = clock; shopOpen = totalStock()>0; res.cost=res.wage+res.restockCost; return res;
}
async function showOffline(res){
  if(!res) return;
  if(res.income || res.cost){ if(sb&&session){ const moneyLocal=me.money; const {data,error}=await sb.rpc("submit_offline",{p_income:Math.round(res.income), p_cost:Math.round(res.cost), p_sold:res.sold, p_days:Math.max(1,res.days)});
      if(error){ toast("Server: "+error.message); me.money=moneyLocal-(Math.round(res.income)-Math.round(res.cost)); } else if(data){ const r=fromRow(data); me.money=r.money; } }
    saveLocal(); saveProgress(); renderHUD(); }
  const a=res.away, awayTxt = a<3600 ? `${Math.round(a/60)} menit` : a<86400 ? `${Math.floor(a/3600)} jam ${Math.round((a%3600)/60)} menit` : `${Math.floor(a/86400)} hari ${Math.floor((a%86400)/3600)} jam`;
  const top = Object.entries(res.items||{}).sort((x,y)=>y[1]-x[1]).slice(0,3).map(([id,n])=>{ const p=curBiz().prods.find(z=>z.id===id); return p?`${p.e} ${esc(p.n)} ×${n}`:""; }).join(" · ");
  const empty = prodsNow().filter(p=>stockOf(p.id)<=0), rank = provList().filter(p=>weekScore(p)>0).sort((x,y)=>weekScore(y)-weekScore(x)).findIndex(p=>p.uid===me.uid)+1;
  const pj = PROJECTS[projState.idx], pjPct = pj ? Math.floor((projState.raised||0)/pj.target*100) : 100;
  const net=res.income-res.cost, stopTxt = res.stop==="stok" ? "📦 Etalase habis, karyawan berhenti jualan. Beli <b>Restok otomatis</b> supaya toko jalan terus." : res.stop==="saldo" ? "💸 Saldo tidak cukup untuk restok otomatis, jadi jualan berhenti saat stok habis." : res.stop==="rugi" ? "😴 Penjualan sedang sepi dan hasilnya tidak menutup gaji, sewa & listrik, jadi karyawan menutup toko supaya kamu tidak rugi. Tambah menu, etalase, dan stok supaya jualan offline lebih untung." : res.capped ? `⏱️ Jualan offline dihitung maksimal ${OFF_MAX_H} jam nyata (${OFF_MAX_H*60/OFF_MIN_PER_DAY} hari game).` : "";
  const sales = res.stop==="rugi" && !res.income ? `<div class="card"><div>😴 Karyawan menutup toko selama kamu pergi</div><div class="mut">Penjualan sedang sepi dan tidak menutup gaji, sewa & listrik, jadi toko ditutup supaya kamu tidak rugi. Tambah menu, etalase, dan stok supaya jualan offline lebih untung.</div></div>`
    : res.income||res.days ? `<div class="card"><div>🧑‍💼 ${res.staffN} kasir menjaga toko selama kamu pergi${res.auto?" · 🔄 restok otomatis aktif":""}</div><div class="big">${net>=0?"+":"−"}${esc(rpS(Math.abs(net)))}</div>
      <div>${res.days} hari game berjalan</div><div>${res.served} pembeli · omzet ${esc(rpS(res.income))}</div>
      <div>Gaji, sewa & listrik ${esc(rpS(res.wage))}${res.restockN?` · restok otomatis ${res.restockN} barang (${esc(rpS(res.restockCost))})`:""}</div>${top?`<div style="opacity:.9;font-size:13px">Terlaris: ${top}</div>`:""}</div>${stopTxt?`<p class="mut">${stopTxt}</p>`:""}`
    : `<div class="card"><div>🔒 Tokomu tutup selama kamu pergi</div><div class="mut">${!res.staffN?(me.lvl>=NPC_KASIR_LV[0]?"Belum ada kasir NPC. Rekrut karyawan di menu Kelola supaya tetap jualan saat kamu offline.":`Di Lv ${NPC_KASIR_LV[0]} kamu bisa merekrut kasir NPC supaya toko tetap jualan saat kamu offline.`):"Etalase kosong, tidak ada yang bisa dijual."}</div></div>`;
  const rows = [
    res.newDay ? `📋 <b>Misi harian baru</b> sudah tersedia` : "",
    loginClaimable() ? `📅 Hadiah login harian <b>hari ke-${loginInfo().count+1}</b> menunggu di Misi` : "",
    rank ? `🏆 Peringkatmu minggu ini: <b>#${rank}</b> di ${esc(me.province||CURRENT_PROV)}` : "",
    pj ? `🏗️ Proyek kampung: ${pj.e} ${esc(pj.n)} <b>${pjPct}%</b>` : "",
    empty.length ? `⚠️ Stok habis: ${empty.slice(0,4).map(p=>p.e+" "+esc(p.n)).join(", ")}` : `📦 Stok aman (${totalStock()} barang di etalase)`,
    DAY_EVENT ? `${DAY_EVENT.e} Hari ini: ${esc(DAY_EVENT.t)} jam ${fmtHM(DAY_EVENT.from)}–${fmtHM(DAY_EVENT.to)}` : ""].filter(Boolean);
  await ask(`<div class="big">👋</div><h3>Selamat datang kembali!</h3><p class="mut">Kamu pergi ${awayTxt}.</p>${sales}<div class="recap">${rows.map(r=>`<div>${r}</div>`).join("")}</div>
    <p class="mut">Saat offline, karyawan tetap jualan${res.auto?" dan restok otomatis tetap jalan":""}. Yang berubah hanya uang: rating, XP, misi, dan peringkat tidak terpengaruh. Waktu berjalan lebih lambat: ${OFF_MIN_PER_DAY} menit nyata = 1 hari game (maks. ${OFF_MAX_H} jam nyata).</p>`, [{l:"Lanjut main"}]);
}

// ================= LAPORAN KEUANGAN BULANAN =================
function reportHTML(l, title){
  const laba = l.income + l.debtPaid - l.cost - (l.wage||0) - (l.invest||0) - l.loss - l.debtLost;
  const row=(a,b,cls)=>`<tr class="${cls||""}"><td>${a}</td><td class="num">${b}</td></tr>`;
  return `<div class="report"><div class="rhead"><div class="mut">Laporan Keuangan</div><div class="rtitle">${esc(title)}</div><div class="mut">${esc(me.name)} · ${provIcon(me.province||CURRENT_PROV)} ${esc(me.province||CURRENT_PROV)}</div></div>
    <table class="rate">${row("Omzet penjualan",rp(l.income-l.bonus))}${row("Bonus misi",rp(l.bonus))}${row("Utang yang dibayar",rp(l.debtPaid))}
    ${row("Modal kulakan","− "+rp(l.cost))}${row("Gaji karyawan","− "+rp(l.wage||0))}${row("Belanja toko (karyawan & dekorasi)","− "+rp(l.invest||0))}${row("Kerugian (uang palsu, barang rusak)","− "+rp(l.loss))}${row("Utang hangus","− "+rp(l.debtLost))}
    ${row("<b>Laba bersih</b>",`<b>${laba>=0?"":"− "}${rp(Math.abs(laba))}</b>`,"total")}</table>
    <div class="kpis"><div><b>${l.days}</b><span>hari buka</span></div><div><b>${l.served}</b><span>pembeli dilayani</span></div><div><b>${l.sold}</b><span>barang terjual</span></div><div><b>${l.lost}</b><span>pembeli batal</span></div></div>
    <p class="mut">${l.best?`Hari terbaik: hari ke-${l.best.d} (${rpS(l.best.p)}). `:""}${l.worst?`Hari terburuk: hari ke-${l.worst.d} (${rpS(l.worst.p)}). `:""}Piutang berjalan: ${rpS((me.debts||[]).reduce((s,d)=>s+d.amt,0))}.</p></div>`;
}
async function showReport(which){
  const l = which==="last" ? me.lastLedger : LG(); if(!l){ toast("Belum ada laporan bulan lalu"); return; }
  const t = (which==="last"?"":"Berjalan · ")+monthName(l.month);
  const laba = l.income + l.debtPaid - l.cost - (l.wage||0) - (l.invest||0) - l.loss - l.debtLost;
  const i = await ask(reportHTML(l,t), [{l:"Tutup"},{l:"📋 Salin ringkasan",sec:true}]);
  if(i===1) navigator.clipboard?.writeText(`Laporan ${monthName(l.month)} ${me.name}: omzet ${rpS(l.income)}, laba bersih ${rpS(laba)}, ${l.served} pembeli, ${l.days} hari buka. #KampungCuan`).then(()=>toast("Ringkasan disalin"));
}
let lastMonthSeen = null;
function checkMonthRollover(){ const k=keyMonth(); if(lastMonthSeen===null){ lastMonthSeen=k; return; } if(k!==lastMonthSeen){ lastMonthSeen=k; LG(); saveLocal(); if(me.lastLedger) setTimeout(()=>showReport("last"), 500); } }
function bootReport(){ const before = me.ledger?.month; LG(); if(before && before!==keyMonth() && me.lastLedger){ saveLocal(); setTimeout(()=>showReport("last"), 1500); } }

// ================= PERINGKAT & PENGHARGAAN =================
function monthScore(p){ if(p.uid===me.uid || p===me) return (P("m").c.income)||0; return p.month_key===keyMonth() ? (p.month_income||0) : 0; }
const PRIZE_M = rk => rk===1?[30000000,1500]:rk===2?[22500000,1100]:rk===3?[15000000,800]:rk<=10?[6000000,500]:rk<=100?[1500000,300]:[0,0];
const champTier = rk => rk===1?"gold":rk<=3?"silver":rk<=10?"bronze":"star";
function prizeForM(rk){ const [m,d]=PRIZE_M(rk); return m?`🎁 ${rpS(m)} + 💎${d}${rk<=100?` + skin ${({gold:"Istana Emas",silver:"Gedung Perak",bronze:"Ruko Perunggu",star:"Kios Bintang"})[champTier(rk)]}`:""}`:""; }
let lastMonthWinners=[];
async function loadMonthWinners(){ if(!sb) return; try{ const {data}=await sb.from("monthly_winners").select("*").order("month",{ascending:false}).order("rank").limit(10); lastMonthWinners=(data||[]).filter(w=>w.rank>0); }catch(e){} }
async function claimMonthPrize(){ if(!(sb&&session)) return; try{ const {data}=await sb.rpc("claim_month_prize"); if(data && data.rank){ const {data:row}=await sb.from("players").select("*").eq("id",me.uid).maybeSingle(); if(row) applyRow(row); renderHUD();
  await ask(`<div class="big">${["👑","🥈","🥉"][data.rank-1]||"🏅"}</div><h3>Juara Nasional #${data.rank} bulan ${esc((BULAN[+String(data.month).slice(5,7)-1]||"")+" "+String(data.month).slice(0,4))}!</h3><p>Omzet sebulanmu ${rpS(data.income)}, peringkat ${data.rank} dari semua provinsi.</p><p class="big num">+${rpS(data.money_prize)} · 💎 ${data.diamonds}</p><p>✨ Skin warung juara <b>${esc(skinById(data.skin)?.n||"")}</b> sudah masuk koleksi (Hias → Bentuk & skin).</p>`,[{l:"Ambil hadiah 🎉"}]); sfx("claim"); } }catch(e){} }
function weekScore(p){ if(p.uid===me.uid || p===me) return (P("w").c.income)||0; return p.week_key===keyWeek() ? (p.week_income||0) : 0; }
const AWARDS_OLD = [{r:"#1",i:"👑",t:"Juragan Utama",p:"Nama terpampang di Balai Kota + 💎 300 di akhir bulan"},{r:"#2",i:"🥈",t:"Juragan Perak",p:"💎 200 di akhir bulan"},{r:"#3",i:"🥉",t:"Juragan Perunggu",p:"💎 100 di akhir bulan"},{r:"#4–10",i:"🏅",t:"Juragan Top 10",p:"💎 30 + lencana Top 10"}];
const AWARDS = [{r:"#1",i:"👑",t:"Juara minggu ini",p:"Rp 10.000.000 + 💎500 + nama di Papan Juara"},{r:"#2",i:"🥈",t:"Runner-up",p:"Rp 7.500.000 + 💎350"},{r:"#3",i:"🥉",t:"Peringkat 3",p:"Rp 5.000.000 + 💎250"},{r:"#4–10",i:"🏅",t:"Top 10",p:"Rp 2.000.000 + 💎175"},{r:"#11–100",i:"🎗️",t:"Top 100",p:"Rp 500.000 + 💎50"}];
const PRIZE = rk => rk===1?[10000000,500]:rk===2?[7500000,350]:rk===3?[5000000,250]:rk<=10?[2000000,175]:rk<=100?[500000,50]:[0,0];
function prizeFor(rk){ const [m,d]=PRIZE(rk); return m?`🎁 ${rpS(m)}${d?` + 💎${d}`:""}`:""; }
let lastWinners=[];
async function loadWinners(){ if(!sb) return; try{ const {data}=await sb.from("weekly_winners").select("*").eq("province",CURRENT_PROV).order("week",{ascending:false}).order("rank").limit(3); lastWinners=data||[]; }catch(e){} }
async function claimWeekPrize(){ if(!(sb&&session)) return; try{ const {data}=await sb.rpc("claim_week_prize"); if(data && data.rank){ const {data:row}=await sb.from("players").select("*").eq("id",me.uid).maybeSingle(); if(row) applyRow(row); renderHUD();
  await ask(`<div class="big">${data.rank<=3?["👑","🥈","🥉"][data.rank-1]:"🏅"}</div><h3>Peringkat #${data.rank} minggu lalu!</h3><p>Omzet mingguanmu ${rpS(data.income)} di server ${esc(me.province)}.</p><p class="big num">+${rpS(data.money_prize)}${data.diamonds?` · 💎 ${data.diamonds}`:""}</p>`,[{l:"Ambil hadiah 🎉"}]); sfx("claim"); } }catch(e){} }
const BOARD_KEYS = {week:{col:"week_income",f:p=>rpS(weekScore(p))}, money:{col:"money",f:p=>rpS(p.money)}, lvl:{col:"total_xp",f:p=>"Lv "+p.lvl}, fav:{col:"rating",f:p=>"⭐ "+Number(p.rating).toFixed(2)}};
let boardScope="server", allBoard=[];
function serverList(){ return [...others, ...((!me.province||me.province===CURRENT_PROV)&&me.plot>=0&&(me.village||1)===CURRENT_VILLAGE?[{...me, uid:me.uid}]:[])].filter(p=>p.plot>=0); }
function provList(){ // peringkat & event tetap satu provinsi (semua desa)
  if(!sb) return serverList(); const m=new Map(provTop.map(p=>[p.uid,p])); if(me.plot>=0&&me.province===CURRENT_PROV) m.set(me.uid,{...me, uid:me.uid}); return [...m.values()]; }
function serverRankOf(uid){ const a=serverList().sort((x,y)=>y.money-x.money); const i=a.findIndex(p=>p.uid===uid); return i<0?a.length+1:i+1; }
function badgeFor(rank){ return rank===1?"👑":rank===2?"🥈":rank===3?"🥉":rank<=10?"🏅":""; }
async function loadAllBoard(){ if(!sb){ allBoard=[]; return; }
  let q=sb.from("players").select("id,name,province,lvl,total_xp,money,rating,week_income,week_key,month_income,month_key"); if(boardTab==="week") q=q.eq("month_key",keyMonth()).gt("month_income",0);
  const {data}=await q.order(boardTab==="week"?"month_income":BOARD_KEYS[boardTab].col,{ascending:false}).limit(100); allBoard=data||[]; loadMonthWinners().then(()=>{ if(boardScope==="all") renderBoard(); }); renderBoard(); }
function renderBoard(){ boardTab="week"; if(boardScope==="desa") boardScope="server"; const bn=$("boardNote"); if(bn) bn.textContent = boardScope==="all" ? "Omzet bulan ini se-Indonesia. Hadiah dibagikan & peringkat direset tiap awal bulan." : `Omzet minggu ini se-provinsi ${CURRENT_PROV}. Hadiah dibagikan & peringkat direset tiap minggu.`;
  let list;
  if(boardScope==="server"){ const key={week:p=>weekScore(p), money:p=>p.money, lvl:p=>p.lvl*1e7+(p.xp||0), fav:p=>p.rating*1000+(likesCount[p.uid]||0)}[boardTab]; list=(boardTab==="week"?provList():serverList()).sort((a,c)=>key(c)-key(a)); }
  else if(boardScope==="desa"){ const L0=villageStats.length?villageStats:[{village:1,week_income:weekScore(me),players:1}]; $("board").innerHTML=[...L0].sort((a,b)=>(b.week_income||0)-(a.week_income||0)).map((v,i)=>`<li class="${v.village===myVillageHere()?"me":""}"><span class="rk">${badgeFor(i+1)||"#"+(i+1)}</span><span class="nm">Desa Cuan ${v.village} <span class="mut">${v.players} toko</span></span><span class="num">${rpS(v.week_income||0)}</span></li>`).join(""); $("awards").innerHTML=`<div class="mut" style="margin:8px 0">🏘️ Desa terkaya minggu ini dihitung dari total omzet semua toko di desa itu. Ajak tetangga desamu jualan!</div>`; return; }
  else list = sb ? allBoard.map(r=>({...r, uid:r.id})) : [{...me, uid:me.uid}].sort((a,c)=>c.money-a.money);
  const tw=[...$("tabs").children].find(b=>b.dataset.t==="week"); if(tw) tw.textContent = boardScope==="all" ? "Bulanan" : "Mingguan";
  if(boardScope==="all" && boardTab==="week"){ list=list.filter(p=>monthScore(p)>0).sort((a,c)=>monthScore(c)-monthScore(a));
    $("board").innerHTML = list.slice(0,100).map((p,i)=>`<li class="${p.uid===me.uid?"me":""}"><span class="rk">${badgeFor(i+1)||"#"+(i+1)}</span><span class="nm">${esc(p.name)} <span class="mut">${provIcon(p.province)} ${esc(p.province||"")}</span></span><span class="num">${rpS(monthScore(p))}${i<100?`<small class="prz">${prizeForM(i+1)}</small>`:""}</span></li>`).join("") || `<p class="mut">Belum ada omzet bulan ini. Jadilah yang pertama!</p>`;
    $("awards").innerHTML = (lastMonthWinners.length?`<div class="mut" style="margin:8px 0 4px">🏛️ Juara nasional bulan ${esc(lastMonthWinners[0].month)}</div>`+lastMonthWinners.slice(0,3).map(w=>`<div class="award"><span>${["👑","🥈","🥉"][w.rank-1]||"🏅"}</span><div><b>${esc(w.name)}</b><div class="mut">${provIcon(w.province)} ${esc(w.province||"")} · ${rpS(w.income)}</div></div></div>`).join(""):"")
      + (keyMonth()==="2026-11"?`<div class="hintbox">🚀 <b>Bonus rilis awal!</b> Peringkat November sudah dihitung. Top 100 November dapat <b>skin juara edisi pertama</b> + diamond + uang saat bulan ditutup 1 Desember 00.00 WIB.</div>`:"")
      + `<div class="mut" style="margin:8px 0 4px">🇮🇩 Peringkat nasional semua provinsi dari omzet sebulan. Reset tiap tanggal 1 pukul 00.00 WIB (sisa ${resetIn("m")}). Top 10 dapat skin warung juara edisi terbatas, top 11–100 dapat skin Kios Bintang (beda dengan skin event).</div>`
      + [{r:"#1",i:"👑",p:prizeForM(1)},{r:"#2",i:"🥈",p:prizeForM(2)},{r:"#3",i:"🥉",p:prizeForM(3)},{r:"#4–10",i:"🏅",p:prizeForM(4)},{r:"#11–100",i:"🎗️",p:prizeForM(11)}].map(a=>`<div class="award"><span>${a.i}</span><div><b>${a.r}</b><div class="mut">${a.p.replace("🎁 ","")}</div></div></div>`).join("");
    return; }
  $("board").innerHTML = list.slice(0,100).map((p,i)=>`<li class="${p.uid===me.uid?"me":""}"><span class="rk">${badgeFor(i+1)||"#"+(i+1)}</span><span class="nm">${esc(p.name)}${boardScope==="all"?` <span class="mut">${provIcon(p.province)} ${esc(p.province||"")}</span>`:""}</span><span class="num">${esc(BOARD_KEYS[boardTab].f(p))}${boardTab==="week"&&boardScope==="server"&&weekScore(p)>0?`<small class="prz">${prizeFor(i+1)}</small>`:""}</span></li>`).join("")
    || `<p class="mut">Belum ada juragan. Jadilah yang pertama!</p>`;
  $("awards").innerHTML = (lastWinners.length?`<div class="mut" style="margin:8px 0 4px">🏛️ Juara minggu ${esc(lastWinners[0].week)} di ${esc(CURRENT_PROV)}</div>`+lastWinners.map(w=>`<div class="award"><span>${["👑","🥈","🥉"][w.rank-1]||"🏅"}</span><div><b>${esc(w.name)}</b><div class="mut">${rpS(w.income)} · hadiah ${prizeFor(w.rank)}</div></div></div>`).join(""):"") + `<div class="mut" style="margin:8px 0 4px">Hadiah mingguan tiap server dari omzet minggu ini. Reset tiap Senin 00.00 WIB (sisa ${resetIn("w")}).</div>` + AWARDS.map(a=>`<div class="award"><span>${a.i}</span><div><b>${a.r} ${a.t}</b><div class="mut">${a.p}</div></div></div>`).join("");
}
$("scopeTabs").onclick=async e=>{ const b=e.target.closest("[data-s]"); if(!b) return; boardScope=b.dataset.s; [...$("scopeTabs").children].forEach(x=>x.className=x.dataset.s===boardScope?"":"sec"); if(boardScope==="all") await loadAllBoard(); renderBoard(); };

// ================= PINDAH SERVER (mulai ulang) =================
let relocating = false;
async function relocateStart(){
  const i = await ask(`<div class="big">⚠️</div><h3>Pindah provinsi?</h3><p>Satu akun hanya punya satu toko. Pindah provinsi berarti <b>akunmu di-reset total</b>: uang, level, menu, stok, etalase, karyawan, rating, dekorasi, perabot, dan diamond hasil main/hadiah <b>hilang semua</b> dan tidak bisa dikembalikan.</p>
    <p class="mut">Yang tetap: 🎨 skin warung yang pernah kamu dapat, kosmetik karakter, 💎 diamond dari top up${sb&&session?"":" (mode lokal: diamond tidak disimpan)"}, dan kode akun.</p>
    <label class="mut">Server tujuan</label><select id="rlProv" class="sel">${provOptions(CURRENT_PROV)}</select>`, [{l:"Ya, pilih kavling di server baru"},{l:"Batal",sec:true}]);
  if(i!==0) return; const p = document.getElementById("rlProv")?.value || CURRENT_PROV;
  if(p===me.province){ toast("Pilih provinsi lain"); return; }
  const j = await ask(`<div class="big">🔁</div><h3>Yakin reset akun & pindah ke ${esc(p)}?</h3><p>Ketik <b>PINDAH</b> untuk melanjutkan.</p><input type="text" id="rlSure" maxlength="10" placeholder="PINDAH" style="width:100%;text-transform:uppercase">`, [{l:"Reset & pindah"},{l:"Batal",sec:true}]);
  if(j!==0 || (document.getElementById("rlSure")?.value||"").trim().toUpperCase()!=="PINDAH"){ if(j===0) toast("Dibatalkan: ketik PINDAH untuk konfirmasi"); return; }
  relocating = true; setProv(p); others=[]; if(scene==="shop") exitShop(); me.plot=-1; CURRENT_VILLAGE=await pickVillage(); await refreshWorld();
  me.plot=-1; renderPanels(); renderHUD(); toast(`${provIcon(p)} Pilih kavling “Dijual” di ${p} untuk toko barumu`);
}

// ================= KARAKTER =================// ================= KARAKTER =================
const OPT = {
  skin:["#ffdbac","#f1c27d","#e0ac69","#c68642","#8d5524"],
  hs:[["pendek","Pendek"],["panjang","Panjang"],["jabrik","Jabrik"],["kuncir","Kuncir"],["botak","Botak"]],
  hair:["#1b1b1b","#4a2f1d","#6b4a2b","#b5651d","#d4a017","#9a9a9a","#7b2cbf","#e84393"],
  shirt:["#1f5f4a","#e74c3c","#3498db","#27ae60","#f39c12","#9b59b6","#e84393","#2d3436","#fdcb6e","#ffffff"],
  pants:["#2c3e50","#34495e","#1e3799","#6d4c41","#7f8c8d","#2d3436"],
  apron:[null,"#ffcf3f","#ffffff","#c8643b","#3498db","#e84393"],
  head:[["none","Tanpa"],["cap","Topi"],["peci","Peci"],["hijab","Hijab"],["koboi","🤠 Koboi"],["baret","🎨 Baret"],["bandana","🧣 Bandana"],["chef","👨‍🍳 Topi koki"],["blangkon","🎎 Blangkon"],["headset","🎧 Headset"],["mahkota","👑 Mahkota"]],
  capc:["#c8643b","#e74c3c","#3498db","#27ae60","#2d3436","#ffcf3f"],
  hijab:["#e84393","#74b9ff","#a29bfe","#55efc4","#fab1a0","#2d3436","#ffffff"],
};
let draft = null;
function openCharacter(){
  draft = myLook();
  $("profChar").innerHTML = `<canvas id="pv" width="200" height="200" class="pv"></canvas><div id="cOpts"></div>
    <div class="opts"><button id="cSave">Simpan karakter</button><button class="sec" id="cRand">🎲 Acak</button><button class="sec" id="cCancel">Kembalikan</button></div>`;
  renderCharOpts(); drawPreview();
  $("cCancel").onclick=()=>openCharacter();
  $("cRand").onclick=()=>{ draft={...draft, skin:pick(OPT.skin), hs:pick(OPT.hs)[0], hair:pick(OPT.hair), shirt:pick(OPT.shirt), pants:pick(OPT.pants), apron:pick(OPT.apron), glasses:Math.random()<0.3};
    const h=pick(OPT.head.slice(0,4))[0]; draft.hat=null; draft.cap=h==="cap"?pick(OPT.capc):null; draft.peci=h==="peci"; draft.hijab=h==="hijab"?pick(OPT.hijab):null; renderCharOpts(); drawPreview(); };
  $("cSave").onclick=async()=>{ me.look = draft; saveLocal(); if(sb&&session){ const {error}=await sb.rpc("set_look",{p_look:draft}); if(error) toast("Gagal simpan ke server: "+error.message); }
    drawHudAvatar(); sfx("claim"); toast("Karakter disimpan! 🎉"); };
}
function sw(key, vals){ return `<div class="sw">${vals.map(v=>`<button class="dot ${draft[key]===v?"on":""}" data-k="${key}" data-v="${v??""}" style="background:${v||"repeating-linear-gradient(45deg,#ddd 0 4px,#fff 4px 8px)"}" aria-label="${key} ${v||"tanpa"}"></button>`).join("")}</div>`; }
function renderCharOpts(){
  const head = draft.hat||(draft.hijab?"hijab":draft.peci?"peci":draft.cap?"cap":"none");
  $("cOpts").innerHTML = `<label class="mut">Warna kulit</label>${sw("skin",OPT.skin)}
    <label class="mut">Gaya rambut</label><div class="sw">${OPT.hs.map(([v,l])=>`<button class="chipb ${draft.hs===v?"on":""}" data-k="hs" data-v="${v}">${l}</button>`).join("")}</div>
    <label class="mut">Warna rambut</label>${sw("hair",OPT.hair)}
    <label class="mut">Penutup kepala</label><div class="sw">${OPT.head.filter(([v])=>!EX_HATS.includes(v)||hasCos(v)).map(([v,l])=>`<button class="chipb ${head===v?"on":""}" data-head="${v}">${l}</button>`).join("")}</div>
    ${head==="cap"?`<label class="mut">Warna topi</label>${sw("cap",OPT.capc)}`:""}${head==="hijab"?`<label class="mut">Warna hijab</label>${sw("hijab",OPT.hijab)}`:""}
    <label class="mut">Baju</label>${sw("shirt",OPT.shirt)}
    <label class="mut">Celana</label>${sw("pants",OPT.pants)}
    <label class="mut">Celemek</label>${sw("apron",OPT.apron)}${hasCos("batik")?`<button class="chipb ${draft.apron==="batik"?"on":""}" data-k="apron" data-v="batik">🎨 Celemek batik</button>`:""}
    <label class="mut">Kacamata</label><div class="sw">${[["","Tanpa"],["bening","Bening"]].concat(hasCos("kacamata")?[["hitam","🕶️ Hitam"]]:[]).map(([v,l])=>`<button class="chipb ${(draft.glasses===true?"bening":draft.glasses||"")===v?"on":""}" data-k="glasses" data-v="${v}">${l}</button>`).join("")}</div>
    <p class="mut">Kosmetik eksklusif (topi, mahkota, kacamata hitam, celemek batik, dll.) didapat dari hadiah login harian hari ke-3 & ke-5 di menu Misi.</p>`;
  $("cOpts").onclick=e=>{ const b=e.target.closest("button"); if(!b) return;
    if(b.dataset.head){ const h=b.dataset.head; draft.hat=EX_HATS.includes(h)?h:null; draft.cap=h==="cap"?(draft.cap||OPT.capc[0]):null; draft.peci=h==="peci"; draft.hijab=h==="hijab"?(draft.hijab||OPT.hijab[0]):null; }
    else draft[b.dataset.k] = b.dataset.v || null; renderCharOpts(); drawPreview(); };

}
function withCtx(c, fn){ const keep=ctx; ctx=c; try{ fn(); } finally { ctx=keep; } }
function drawPreview(){ const c=$("pv"); if(!c) return; const g=c.getContext("2d"); g.clearRect(0,0,200,200);
  g.fillStyle="#f6ead2"; g.beginPath(); g.arc(100,108,86,0,7); g.fill(); withCtx(g,()=>person(100,178,3.6,draft,0,false)); }
function drawHudAvatar(){ const c=$("hAvatar"); if(!c) return; const g=c.getContext("2d"); g.clearRect(0,0,c.width,c.height);
  withCtx(g,()=>person(c.width/2,92,2.2,myLook(),0,false)); }
$("bChar").onclick=()=>openProfile("char"); $("hAvatar").onclick=()=>openProfile("char");

// ================= BELANJA (uang / diamond) =================
const owns = id => (me.items||[]).includes(id) || (me.interior?.owned||[]).includes(id) || (me.cosmetics||[]).includes(id);
async function payMoney(amount, what){ if(me.money<amount){ toast("Uang belum cukup"); return false; } me.money-=amount; today.cost+=amount; L("invest",amount); saveLocal(); renderHUD(); toast(`✅ ${what} (−${rpS(amount)})`); return true; }
async function payDiamond(item, price, what){
  if(me.diamonds<price){ toast("Diamond kurang 💎"); openTopup(); return false; }
  if(sb&&session){ const {data,error}=await sb.rpc("buy_item",{p_item:item}); if(error){ toast("Gagal: "+error.message); return false; } applyRow(data); }
  else { me.diamonds-=price; me.items=[...(me.items||[]), item]; }
  saveLocal(); renderHUD(); toast(`💎 ${what} terbuka!`); return true; }
function interior(){ me.interior = Object.assign({floor:"kayu", wall:"polos", items:[], owned:["kayu","polos"]}, me.interior||{}); return me.interior; }

// ================= PROMOSI =================
function renderPromo(){
  $("promoBox").innerHTML = `<b>📣 Promosi toko</b><div class="mut">Menambah jumlah pembeli. Total bonus sekarang: <b>+${Math.round((boostMult()-1)*100)}%</b> (termasuk tingkat gedung).</div>` + PROMOS.map(pr=>{
    const active = pr.perm ? owns("promo_"+pr.id) : (me.promos||{})[pr.id]>=me.day, left = pr.perm?"":` · sisa ${((me.promos||{})[pr.id]||0)-me.day+1} hari`;
    return `<div class="biz"><span class="e">${pr.e}</span><div class="g"><b>${pr.n}</b><div class="mut">+${pr.pct}% pembeli${pr.perm?" selamanya":` selama ${pr.days} hari game`}${active?left:""}</div></div>
      ${active&&pr.perm?"<b>Aktif ✔</b>":`<button data-promo="${pr.id}">${active?"Perpanjang ":""}${pr.dia?"💎"+pr.dia:rpS(pr.rp)}</button>`}</div>`; }).join("");
}
$("promoBox")?.addEventListener("click", async e=>{ const id=e.target.dataset.promo; if(!id) return; const pr=PROMOS.find(x=>x.id===id);
  if(pr.perm){ if(await payDiamond("promo_"+pr.id, pr.dia, pr.n)) renderPromo(); return; }
  let ok=false; if(pr.dia){ ok = await spendDiamond("promo_"+pr.id, pr.dia, pr.n); } else ok = await payMoney(pr.rp, pr.n+" dipasang");
  if(!ok) return; const cur=Math.max(me.day-1,(me.promos||{})[pr.id]||0); me.promos=Object.assign({},me.promos||{},{[pr.id]:cur+pr.days}); saveLocal(); saveProgress(); renderPromo(); toast(`${pr.e} ${pr.n} aktif! +${pr.pct}% pembeli`); });
async function spendDiamond(item, price, what){ // barang habis pakai
  if(me.diamonds<price){ toast("Diamond kurang 💎"); openTopup(); return false; }
  if(sb&&session){ const {data,error}=await sb.rpc("use_consumable",{p_item:item}); if(error){ toast("Gagal: "+error.message); return false; } applyRow(data); }
  else me.diamonds-=price; saveLocal(); renderHUD(); return true; }

// ================= KARYAWAN =================
function renderStaff(){
  const n=counterCount(), st=me.staff||[];
  let h=`<b>🧑‍💼 Karyawan kasir</b><div class="mut">Warung punya 1 kasir pemain + maksimal 2 kasir NPC. Karyawan memproses pembayaran otomatis di kasirnya, juga saat kamu jalan-jalan atau offline (20 menit nyata = 1 hari game, maks. 24 jam). Punya Restok otomatis? Etalase terus diisi selama saldo cukup. Gaji ${rpS(WAGE)}/hari, dipotong saat tutup buku.</div>`;
  h+=`<div class="biz cur"><span class="e">🙋</span><div class="g"><b>Kasir 1 · Kamu</b> <span class="tbadge t2">🧾 ${KASIR_ROLE[0]}</span><div class="mut">Pembeli di kasirmu memicu panel Kasir & pelanggan rewel. Hanya kasirmu yang memberi tip pelayanan, peluang bonus rating & penggemar. Pelanggan VIP lebih suka kasirmu.</div></div></div>`;
  for(let i=0;i<NPC_KASIR_MAX;i++){ const c=i+1, need=NPC_KASIR_LV[i], lock=me.lvl<need, s2=st[i];
    h+=`<div class="biz ${lock&&!s2?"lock":""}"><span class="e">${s2?"🧑‍💼":"🧾"}</span><div class="g"><b>Kasir ${c+1}${s2?` · ${esc(s2.name)}`:""}</b> <span class="tbadge t2">🤖 ${KASIR_ROLE[c]}</span><div class="mut">Melayani antreannya otomatis: transaksi stabil tanpa bonus tip/rating. Pembeli biasa memilih antrean terpendek, jadi kasir NPC menambah kapasitas warung.<br>${s2?`✔ ${esc(STAFF_LV[(s2.lv||1)-1].perk)}${(s2.lv||1)<5?`<br>⬆️ Lv ${(s2.lv||1)+1}: ${esc(STAFF_LV[s2.lv||1].perk)}`:""}`: lock?`Terbuka di Lv ${need}`:"Rekrut karyawan untuk membuka kasir ini"}</div></div>
      ${s2?`<div class="col"><span class="mut">Lv ${s2.lv||1} · ${STAFF_SPEED(s2.lv).toFixed(1)} dtk/pembeli</span>${(s2.lv||1)<5?`<button data-sup="${i}">⬆️ Lv ${(s2.lv||1)+1} · ${rpS(STAFF_UP(s2.lv||1))}</button>`:`<b>Lv MAKS</b>`}<button class="sec" data-fire="${i}">Berhentikan</button></div>`: lock?`<span class="mut">🔒 Lv ${need}</span>`: i===st.length?`<button data-hire="${i}" ${me.money<HIRE?"disabled":""}>Rekrut ${rpS(HIRE)}</button>`:""}</div>`; }
  st.slice(NPC_KASIR_MAX).forEach((s2,j)=>{ const i=j+NPC_KASIR_MAX; h+=`<div class="biz lock"><span class="e">🧑‍💼</span><div class="g"><b>${esc(s2.name)} · tidak bertugas</b><div class="mut">Maksimal 2 kasir NPC. Tidak digaji selama tidak bertugas.</div></div><button class="sec" data-fire="${i}">Berhentikan</button></div>`; });
  const cur=Math.max(1,...st.map(x=>x.lv||1));
  h+=`<details class="perks"><summary>📈 Keahlian kasir per level</summary>${STAFF_LV.map((L,i)=>`<div class="perk ${i+1<=cur&&st.length?"on":""}"><b>Lv ${i+1}</b><span>${L.spd.toFixed(1)} dtk/pembeli · ${esc(L.perk)}</span><i class="num">${i?rpS(STAFF_UP(i)):"rekrut"}</i></div>`).join("")}</details>`;
  $("staffBox").innerHTML = h;
  const go = owns("grosir_online");
  const ox=opexToday(), sc=serviceCost();
  $("upkeepBox").innerHTML = `<b>🧾 Biaya harian (dibayar saat tutup buku)</b><div class="mut">Sewa ${rpS(ox.sewa)} · listrik ${rpS(ox.listrik)} · gaji ${rpS(ox.gaji)} · iuran kampung 0–15% dari omzet di atas Rp 500 rb · harga pemasok +${Math.round((supplyInfl()-1)*100)}% (naik tiap level)</div>
    <div class="biz"><span class="e">🔧</span><div class="g"><b>Kondisi peralatan ${cond()}%</b><div class="bar"><i style="width:${cond()}%;background:${cond()>=60?"#2e8b57":cond()>=30?"#f1c40f":"#e74c3c"}"></i></div><div class="mut">${cond()>=60?"Prima":"Pelayanan melambat & pembeli cepat bosan"}</div></div>${cond()<100?`<button id="bService">Servis ${rpS(sc)}</button>`:"<b>✔</b>"}</div>`;
  $("onlineBox").innerHTML = `<button class="sec" id="bGoGrosir" style="width:100%;margin-bottom:6px">🚚 ${owns("grosir_online")?"Grosir & atur restok otomatis":"Jalan ke Grosir untuk kulakan"}</button><div class="biz"><span class="e">🔄</span><div class="g"><b>Restok otomatis</b><div class="mut">Stok tidak pernah habis: saat stok ≤ batas minimal, etalase diisi penuh otomatis dan saldo langsung terpotong. Atur batasnya di Grosir.</div></div>${go?`<button id="bOnline">⚙️ Atur</button>`:`<button id="bBuyOnline">Buka 💎250</button>`}</div>`;
}
$("staffBox").onclick=async e=>{ const h=e.target.dataset.hire, f=e.target.dataset.fire, up=e.target.dataset.sup;
  if(up!=null){ const st=me.staff[up]; const lv=st.lv||1; if(lv>=5) return; if(await payMoney(STAFF_UP(lv), `${st.name} naik ke Lv ${lv+1}`)){ st.lv=lv+1; saveLocal(); saveProgress(); renderStaff(); } return; }
  if(h!=null){ const n0=(me.staff||[]).length; if(n0>=NPC_KASIR_MAX || me.lvl<NPC_KASIR_LV[n0]) return; if(!(await payMoney(HIRE,"Karyawan direkrut"))) return; const used=(me.staff||[]).map(x=>x.name);
    me.staff=[...(me.staff||[]), {lv:1, name:randStaffName(), look:{...newLook(), apron:"#ffcf3f", kid:false, old:false}}]; saveLocal(); saveProgress(); renderStaff(); }
  if(f!=null){ me.staff=(me.staff||[]).filter((_,i)=>i!=f); saveLocal(); saveProgress(); renderStaff(); toast("Karyawan diberhentikan"); } };
$("upkeepBox").onclick=async e=>{ if(e.target.id==="bService"){ const c=serviceCost(); if(await payMoney(c,"Peralatan diservis")){ me.cond=100; sfx("claim"); saveLocal(); saveProgress(); renderPanels(); } } };
$("onlineBox").onclick=async e=>{ if(e.target.id==="bGoGrosir"){ $("bGrosir").click(); return; } if(e.target.id==="bOnline") openPanel("pGrosir"); if(e.target.id==="bBuyOnline"){ if(await payDiamond("grosir_online",250,"Restok otomatis")){ autoRestockAll(); renderStaff(); } } };

// ================= HIAS TOKO =================
let shopDraft=null, intDraft=null, decorTab="out";
function openDecor(){
  if(me.plot<0){ toast("Buka toko dulu"); return; }
  shopDraft = JSON.parse(JSON.stringify(shopStyle(me))); intDraft = JSON.parse(JSON.stringify(interior()));
  $("mbox").innerHTML = `<h3>🎨 Hias tokomu</h3><div class="tabs" id="dTabs" style="justify-content:center"><button data-dt="model">🏠 Bentuk & skin</button><button class="sec" data-dt="out">🏡 Warna & halaman</button><button class="sec" data-dt="in">🛋️ Dalam toko</button></div>
    <canvas id="dpv" width="300" height="230" class="dpv"></canvas><div id="dPv"></div>
    <div class="row" style="justify-content:center"><span class="pill">💎 <b id="dDia">${me.diamonds}</b></span><span class="pill" style="background:#e9f7ee;color:#1f5f4a">💰 <b id="dRp">${rpS(me.money)}</b></span><button class="sec" id="dTop">+ Top up</button></div>
    <div id="dOpts"></div><div class="opts"><button id="dSave">Simpan</button><button class="sec" id="dCancel">Tutup</button></div>`;
  $("modal").className="modal on"; decorTab="model"; renderDecor();
  $("dTabs").onclick=e=>{ const b=e.target.closest("[data-dt]"); if(!b) return; clearPreview(); decorTab=b.dataset.dt; [...$("dTabs").children].forEach(x=>x.className=x.dataset.dt===decorTab?"":"sec"); renderDecor(); };
  $("dCancel").onclick=()=>{ clearPreview(); $("modal").className="modal"; };
  $("dTop").onclick=()=>{ clearPreview(); $("modal").className="modal"; openTopup(); };
  $("dPv").onclick=async e=>{ const b=e.target.closest("button"); if(!b||!pv) return;
    if(b.dataset.pvoff){ clearPreview(); }
    else if(b.dataset.pvbuy){ pv.confirm=true; }
    else if(b.dataset.pvno){ pv.confirm=false; }
    else if(b.dataset.pvyes){ const cur=pv; b.disabled=true; const ok=await cur.buy(); if(ok){ if(pv===cur) pv=null; sfx("claim"); } else if(pv===cur) cur.confirm=false; if(!$("dpv")) return; }
    $("dDia").textContent=me.diamonds; $("dRp").textContent=rpS(me.money); renderDecor(); };
  $("dSave").onclick=async()=>{ if(pv){ clearPreview(); toast("Pratinjau yang belum dibeli dilepas"); }
    if(sb&&session){ const {error}=await sb.rpc("set_shop",{p_shop:shopDraft}); if(error){ toast("Gagal: "+error.message); return; } }
    me.shop=shopDraft; me.interior=Object.assign(interior(), {floor:intDraft.floor, wall:intDraft.wall, items:intDraft.items}); saveLocal(); saveProgress(); $("modal").className="modal"; toast("Tampilan toko disimpan! 🏪✨"); };
}
// ---- pratinjau sebelum beli: barang dicoba dulu di gambar, lalu konfirmasi pembelian ----
let pv=null;
function clearPreview(){ if(pv){ try{ pv.undo(); }catch(e){} pv=null; } }
function tryItem(kind, id, grp){ clearPreview(); let o, undo=()=>{}, buy, tag, note="";
  if(kind==="model"){ o=SHOP_MODELS.find(x=>x.id===id); const pm=shopDraft.model, ps=shopDraft.skin; shopDraft.model=id; shopDraft.skin=null; undo=()=>{ shopDraft.model=pm; shopDraft.skin=ps; };
    tag=`💎 ${o.dia}`; note="Bentuk bangunan dipakai selamanya."; buy=async()=>payDiamond("model_"+id, o.dia, o.n); }
  else if(kind==="skin"){ o=skinById(id); const ps=shopDraft.skin; shopDraft.skin=id; undo=()=>{ shopDraft.skin=ps; }; tag=`💎 ${SKIN_PRICE.toLocaleString("id-ID")}`; note=`Edisi terbatas ${BULAN[o.month]}. Pembeli ${Math.round(SKIN_PATIENCE*100)}% lebih sabar.`;
    buy=async()=>{ if(o.month!==wibMonth()-1){ toast("Skin ini sudah tidak dijual"); return false; } return payDiamond(id, SKIN_PRICE, o.n); }; }
  else if(kind==="deco"){ o=DECOS.find(x=>x.id===id); shopDraft.decos=[...shopDraft.decos,id]; undo=()=>{ shopDraft.decos=shopDraft.decos.filter(x=>x!==id); };
    buy=async()=>{ if(!(await buyThing(o, o.id))) return false; if(o.rp){ const it=interior(); if(!it.owned.includes(o.id)) it.owned=[...it.owned,o.id]; } return true; }; }
  else if(kind==="int"){ o=INTERIOR[grp].find(x=>x.id===id); if(grp==="item"){ intDraft.items=[...intDraft.items,id]; undo=()=>{ intDraft.items=intDraft.items.filter(x=>x!==id); }; } else { const p0=intDraft[grp]; intDraft[grp]=id; undo=()=>{ intDraft[grp]=p0; }; }
    buy=async()=>{ if(!(await buyThing(o, o.dia?"int_"+o.id:o.id))) return false; intDraft.owned=interior().owned; if(o.dia) intDraft.owned=[...intDraft.owned,o.id]; return true; }; }
  else if(kind==="furn"){ o=FURN.find(x=>x.id===id); note="Setelah dibeli, atur posisinya lewat tombol tata letak.";
    buy=async()=>{ if(!(await buyThing(o, o.dia?"int_"+o.id:o.id))) return false; intDraft.owned=interior().owned; toast(`${o.e} ${o.n} dibeli. Atur posisinya lewat tombol tata letak.`); return true; }; }
  if(!o) return; pv={kind, id, grp, n:o.n, e:o.e||"", tag:tag||priceTag(o), note, undo, buy, confirm:false}; }
function pvBar(){ if(!pv) return "";
  return `<div class="pvbar ${pv.confirm?"ask":""}">${pv.kind==="furn"&&pv.e?`<span class="pve">${pv.e}</span>`:""}<div class="g"><b>${pv.confirm?"🛒 Konfirmasi pembelian":"👀 Pratinjau"}: ${esc(pv.n)}</b>
    <div class="mut">${pv.confirm?`Yakin beli seharga <b>${esc(pv.tag)}</b>? ${esc(pv.note)}`:`${pv.kind==="furn"?"Perabot lantai":"Lihat hasilnya di gambar atas"}. Harga <b>${esc(pv.tag)}</b>. Belum dibeli.`}</div></div>
    <div class="row">${pv.confirm?`<button data-pvyes="1">✔ Ya, beli</button><button class="sec" data-pvno="1">Batal</button>`:`<button data-pvbuy="1">Beli ${esc(pv.tag)}</button><button class="sec" data-pvoff="1">Lepas</button>`}</div></div>`; }
const tryBtn = (kind, id, o, grp, cls) => { const on = pv && pv.kind===kind && pv.id===id; return `<button class="${on?"pvon":cls||""}" data-try="${kind}" data-id="${id}"${grp?` data-grp="${grp}"`:""}>${on?"👀 Dicoba":"👀 Coba"} · ${esc(kind==="skin"?`💎 ${SKIN_PRICE.toLocaleString("id-ID")}`:priceTag(o))}</button>`; };
function priceTag(o){ return o.dia?`💎 ${o.dia}`: o.price?`💎 ${o.price}`: o.rp?rpS(o.rp):"Gratis"; }
async function buyThing(o, key){ // key = id kepemilikan
  const dia = o.dia||o.price||0;
  if(dia){ return payDiamond(key, dia, o.n); }
  if(o.rp){ if(!(await payMoney(o.rp, o.n+" dibeli"))) return false; const it=interior(); it.owned=[...it.owned, key]; intDraft.owned=it.owned; saveLocal(); saveProgress(); return true; }
  return true;
}
function shopCard(style, label, sub, btn, cls){ return `<div class="mcard ${cls||""}"><canvas width="150" height="120" data-pv='${esc(JSON.stringify(style))}'></canvas><b>${label}</b><span class="mut">${sub}</span>${btn}</div>`; }
function paintCards(){ document.querySelectorAll("#dOpts canvas[data-pv]").forEach(c=>{ const g=c.getContext("2d"), st=JSON.parse(c.dataset.pv); g.fillStyle="#9ed27e"; g.fillRect(0,0,c.width,c.height);
  const kz=cam.z, kx=cam.x, ky=cam.y; const tall=["ruko","joglo"].includes(effShop(st).model); cam.z=tall?0.95:1.1; try{ withCtx(g,()=>building(75,tall?100:96,st,"",curBiz().e,false,0,true)); } finally { cam.z=kz; cam.x=kx; cam.y=ky; } }); }
function renderDecor(){
  const ownedAny = (o,key)=> (!o.price && !o.rp && !o.dia) || owns(key);
  let h="";
  if(decorTab==="model"){
    const base = Object.assign({}, shopDraft, {skin:null}), cur = shopDraft.skin ? null : (shopDraft.model||"warung");
    h = `<div class="mut" style="margin:6px 0">Ubah bentuk bangunan tokomu di kota. Warna tetap bisa diatur di tab Warna & halaman.</div><div class="mgrid">`
      + SHOP_MODELS.map(m=>{ const own=!m.dia||owns("model_"+m.id), on=cur===m.id;
        return shopCard(Object.assign({}, base, {model:m.id}), `${m.e} ${m.n}`, m.d, own?`<button class="${on?"":"sec"}" data-model="${m.id}">${on?"Dipakai ✔":"Pakai"}</button>`:tryBtn("model",m.id,m), on?"on":""); }).join("") + `</div>`;
    const ss=seasonSkins(), left=seasonLeft();
    h += `<div class="skinhead"><b>✨ Skin edisi terbatas · ${BULAN[wibMonth()-1]}</b><span>⏳ ${left} hari lagi</span></div><div class="mut">Hanya bisa dibeli bulan ini, berganti tiap season (1 bulan). Efek: <b>pembeli ${Math.round(SKIN_PATIENCE*100)}% lebih sabar</b> menunggu di antrean selama skin dipakai. Setelah dibeli, skin jadi milikmu selamanya.</div><div class="mgrid">`
      + ss.map(sk=>{ const own=owns(sk.id), on=shopDraft.skin===sk.id;
        return shopCard(Object.assign({}, shopDraft, {skin:sk.id}), sk.n, "Edisi terbatas · +25% sabar", own?`<button class="${on?"":"sec"}" data-skin="${sk.id}">${on?"Dipakai ✔":"Pakai"}</button>`:tryBtn("skin",sk.id,sk,null,"gold"), "limited"+(on?" on":"")); }).join("") + `</div>`;
    const mine = (me.items||[]).filter(i=>/^(skin|champ)_/.test(i) && !ss.some(x=>x.id===i)).map(skinById).filter(Boolean).sort((a,b)=>(b.champ?1:0)-(a.champ?1:0));
    h += `<div class="mut" style="margin-top:8px">🏆 <b>Skin juara nasional</b> (Istana Emas, Gedung Perak, Ruko Perunggu, Kios Bintang) tidak dijual. Hanya untuk peringkat 1–10 omzet bulanan semua provinsi.</div>`;
    if(mine.length) h += `<b>🎒 Koleksi skin</b><div class="mgrid">` + mine.map(sk=>{ const on=shopDraft.skin===sk.id; return shopCard(Object.assign({}, shopDraft, {skin:sk.id}), sk.n, sk.champ?sk.sub:`Edisi ${BULAN[sk.month]}`, `<button class="${on?"":"sec"}" data-skin="${sk.id}">${on?"Dipakai ✔":"Pakai"}</button>`, on?"on":""); }).join("") + `</div>`;
  }
  else if(decorTab==="out"){
    const cs=(k,l)=>`<label class="mut">${l}</label><div class="sw">${COLORS[k].map(c=>`<button class="dot ${shopDraft[k]===c?"on":""}" data-ck="${k}" data-cv="${c}" style="background:${c}" aria-label="${l} ${c}"></button>`).join("")}</div>`;
    const tr=shopTier({shop:shopDraft}), nx=TIERS[tr+1];
    h = `<div class="tierbox"><b>🏗️ Tingkat gedung: ${TIERS[tr].n}</b> <span class="mut">(${"★".repeat(tr+1)}${"☆".repeat(TIERS.length-tr-1)}) · +${TIERS[tr].pct}% pembeli</span>
      ${nx?`<div class="row"><span class="mut">Berikutnya: ${nx.n} · +${nx.pct}% pembeli · butuh Lv ${nx.lv}</span><button data-tier="1" ${me.lvl<nx.lv||me.money<nx.rp?"disabled":""}>Renovasi ${rpS(nx.rp)}</button></div>`:`<div class="mut">Tingkat tertinggi! 🏆</div>`}</div>` + (shopDraft.skin?`<div class="promo-first">✨ Skin ${esc(skinById(shopDraft.skin)?.n||"")} sedang dipakai, jadi warna mengikuti skin. Lepas skin di tab Bentuk & skin untuk memakai warnamu sendiri.</div>`:"") + cs("wall","Warna dinding luar")+cs("awning","Warna tenda")+cs("sign","Warna papan nama")+cs("roof","Warna atap")
      + `<label class="mut">Dekorasi halaman (beli sekali, bisa pakai uang atau diamond)</label>` + DECOS.map(d=>{ const own=ownedAny(d,d.id), on=shopDraft.decos.includes(d.id);
        return `<div class="biz"><span class="e">${d.e}</span><div class="g"><b>${d.n}</b><div class="mut">${priceTag(d)}${own&&(d.price||d.rp)?" · dimiliki":""}</div></div>
        ${own?`<button class="${on?"":"sec"}" data-eq="${d.id}">${on?"Dipasang ✔":"Pasang"}</button>`:tryBtn("deco",d.id,d)}</div>`; }).join("");
  } else {
    const row=(grp,o)=>{ const key="int_"+o.id, own=ownedAny(o,key)||intDraft.owned.includes(o.id), on = grp==="item" ? intDraft.items.includes(o.id) : intDraft[grp]===o.id;
      return `<div class="biz"><span class="e">${o.e||(grp==="floor"?"🟫":"🧱")}</span><div class="g"><b>${o.n}</b><div class="mut">${priceTag(o)}${CALM[o.id]?` · 😌 −${CALM[o.id]}% pelanggan rewel`:""}</div></div>
      ${own?`<button class="${on?"":"sec"}" data-ig="${grp}" data-iv="${o.id}">${on?(grp==="item"?"Dipasang ✔":"Dipakai ✔"):(grp==="item"?"Pasang":"Pakai")}</button>`:tryBtn("int",o.id,o,grp)}</div>`; };
    h = `<div class="hintbox">😌 Peluang pelanggan rewel sekarang <b>${Math.round(clamp(0.5-calmPct()/100,0.15,0.7)*100)}%</b>. Tiap hiasan & perabot yang dipasang membuat pembeli lebih tenang (maks. −30%).</div><label class="mut">Lantai</label>`+INTERIOR.floor.map(o=>row("floor",o)).join("")+`<label class="mut">Dinding dalam</label>`+INTERIOR.wall.map(o=>row("wall",o)).join("")+`<label class="mut">Hiasan dinding & elektronik</label>`+INTERIOR.item.map(o=>row("item",o)).join("")
      + `<label class="mut">🧩 Perabot lantai (atur posisinya sendiri di grid)</label>` + FURN.map(f=>{ const own=ownsFurn(f); return `<div class="biz"><span class="e">${f.e}</span><div class="g"><b>${f.n}</b><div class="mut">${priceTag(f)}${CALM[f.id]?` · 😌 −${CALM[f.id]}% rewel`:""}${own?" · dimiliki":""}</div></div>${own?`<span class="mut">${(interior().placed||{})[f.id]?"terpasang":"belum dipasang"}</span>`:tryBtn("furn",f.id,f)}</div>`; }).join("")
      + `<button id="bLayout" style="width:100%;margin-top:6px">🧩 Atur tata letak di dalam toko</button>`;
  }
  $("dOpts").innerHTML = h; if($("dPv")) $("dPv").innerHTML = pvBar(); if(decorTab==="model") paintCards();
  $("dOpts").onclick=async e=>{ const b=e.target.closest("button"); if(!b) return;
    if(b.dataset.try){ if(pv && pv.kind===b.dataset.try && pv.id===b.dataset.id) clearPreview(); else tryItem(b.dataset.try, b.dataset.id, b.dataset.grp); renderDecor(); $("dPv")?.scrollIntoView({block:"nearest", behavior:"smooth"}); return; }
    if(pv) clearPreview();
    if(b.dataset.tier && !b.dataset.sure){ const nx=TIERS[shopTier({shop:shopDraft})+1]; b.dataset.sure="1"; b.textContent=`Yakin renovasi ${rpS(nx.rp)}?`; b.classList.add("sure"); return; }
    if(b.dataset.tier){ const tr=shopTier({shop:shopDraft}), nx=TIERS[tr+1]; if(nx && me.lvl>=nx.lv && await payMoney(nx.rp, `Toko naik jadi ${nx.n}`)){ shopDraft.tier=tr+1; me.shop=Object.assign({},shopStyle(me),{tier:tr+1}); if(sb&&session) await sb.rpc("set_shop",{p_shop:shopDraft}); saveLocal(); } }
    if(b.dataset.ck){ shopDraft[b.dataset.ck]=b.dataset.cv; }
    if(b.dataset.model){ shopDraft.model=b.dataset.model; shopDraft.skin=null; }
    if(b.dataset.skin){ shopDraft.skin = shopDraft.skin===b.dataset.skin ? null : b.dataset.skin; }
    if(b.dataset.bmodel){ const m=SHOP_MODELS.find(x=>x.id===b.dataset.bmodel); if(await payDiamond("model_"+m.id, m.dia, m.n)){ shopDraft.model=m.id; shopDraft.skin=null; } }
    if(b.dataset.bskin){ const sk=skinById(b.dataset.bskin); if(!sk || sk.month!==wibMonth()-1){ toast("Skin ini sudah tidak dijual"); }
      else if(!b.dataset.sure){ b.dataset.sure="1"; b.textContent=`Yakin? Beli 💎${SKIN_PRICE.toLocaleString("id-ID")}`; b.classList.add("sure"); return; }
      else if(await payDiamond(sk.id, SKIN_PRICE, sk.n)) shopDraft.skin=sk.id; }
    if(b.dataset.eq){ const k=b.dataset.eq; shopDraft.decos = shopDraft.decos.includes(k) ? shopDraft.decos.filter(x=>x!==k) : [...shopDraft.decos,k]; }
    if(b.dataset.buyo){ const d=DECOS.find(x=>x.id===b.dataset.buyo); if(await buyThing(d, d.id)){ if(d.rp){ const it=interior(); if(!it.owned.includes(d.id)) it.owned=[...it.owned,d.id]; } shopDraft.decos=[...shopDraft.decos,d.id]; } }
    if(b.dataset.ig){ const g=b.dataset.ig, v=b.dataset.iv; if(g==="item") intDraft.items = intDraft.items.includes(v)?intDraft.items.filter(x=>x!==v):[...intDraft.items,v]; else intDraft[g]=v; }
    if(b.id==="bLayout"){ startLayout(); return; }
    if(b.dataset.fbuy){ const f=FURN.find(x=>x.id===b.dataset.fbuy); if(await buyThing(f, f.dia?"int_"+f.id:f.id)){ if(f.dia){} intDraft.owned=interior().owned; toast(`${f.e} ${f.n} dibeli. Atur posisinya lewat tombol tata letak.`); } }
    if(b.dataset.ibuy){ const g=b.dataset.ibuy, o=INTERIOR[g].find(x=>x.id===b.dataset.iv); if(await buyThing(o, o.dia?"int_"+o.id:o.id)){ intDraft.owned=interior().owned; if(o.dia) intDraft.owned=[...intDraft.owned,o.id]; if(g==="item") intDraft.items=[...intDraft.items,o.id]; else intDraft[g]=o.id; } }
    $("dDia").textContent=me.diamonds; $("dRp").textContent=rpS(me.money); renderDecor(); };
  const c=$("dpv"), g=c.getContext("2d"); g.clearRect(0,0,c.width,c.height);
  const keepZ=cam.z, keepX=cam.x, keepY=cam.y;
  if(decorTab!=="in"){ g.fillStyle="#86bf69"; g.fillRect(0,0,c.width,c.height); const tall=["ruko","joglo"].includes(effShop(shopDraft).model); cam.z=tall?1.6:2.1; withCtx(g,()=>building(150,tall?178:150,shopDraft,me.name||"Tokoku",curBiz().e,true,me.lvl,true)); }
  else { g.fillStyle="#2a2118"; g.fillRect(0,0,c.width,c.height); const keepI=me.interior; me.interior=intDraft; const W0=innerWidth,H0=innerHeight;
    cam.z=0.62; const p=iso(RW/2,RH/2+0.4); cam.x=p.x+(W0/2-150)/cam.z; cam.y=p.y+(H0/2-120)/cam.z; withCtx(g,()=>drawRoom(me,true)); me.interior=keepI; }
  cam.z=keepZ; cam.x=keepX; cam.y=keepY;
}

// ================= DIAMOND & TOP UP// ================= DIAMOND & TOP UP (Saweria) =================
const TOPUP_RATE = 10; // 💎 per Rp 1.000
async function openTopup(){
  const online = !!(sb&&session), code = me.code || "—"; let first = true;
  if(online){ try{ const {count}=await sb.from("topups").select("id",{count:"exact",head:true}); first = !count; }catch(e){} } else first = !me.toppedUp;
  $("topBody").innerHTML = `<div class="dia-big">💎 ${me.diamonds}</div>
    <p class="mut" style="text-align:center">Diamond dipakai untuk hiasan, menu spesial, promosi & restok otomatis. Diamond tidak bisa ditukar menjadi uang.</p>
    <div class="codebox"><div class="mut">Kode akunmu</div><div class="code num" id="myCode">${esc(code)}</div><button class="sec" id="cpCode">📋 Salin kode & buka Saweria</button></div>
    <ol class="steps"><li>Tekan <b>Salin kode &amp; buka Saweria</b>. Kodemu otomatis tersalin.</li>
      <li>Di Saweria, pilih atau isi <b>nominal</b>.</li>
      <li>Kolom <b>Dari</b> dan <b>Email</b> <b>bebas</b>, boleh diisi nama atau email apa saja.</li>
      <li>Kolom <b>Pesan</b>: tempel <b>kode akunmu saja</b>. Jangan ditambah kata, emoji, atau tanda baca apa pun.</li>
      <li>Bayar (QRIS, e-wallet, dll). Diamond masuk otomatis 1–2 menit.</li></ol>
    <div class="sawform"><div class="sf"><span>Dari</span><i>bebas, contoh: Budi</i></div><div class="sf"><span>Email</span><i>bebas</i></div>
      <div class="sf ok"><span>Pesan</span><b class="num">${esc(code)}</b> ✅</div>
      <div class="sf bad"><span>Pesan</span><s>kode ${esc(code)} ya min 🙏</s> ❌</div></div>
    <p class="mut">Kalau pesan berisi selain kode, diamond bisa tidak masuk. Belum masuk setelah 10 menit? Kirim bukti bayar dan kode akunmu ke admin lewat Instagram/TikTok @wargakampungcuan.</p>
    ${first?`<div class="promo-first">🎁 <b>Paket Pemula: Rp 10.000 → 💎 250 + Rp 2.000.000</b><br>🎉 Top up pertama nominal lain: <b>diamond 2x lipat</b> (mulai Rp 10.000 juga dapat <b>+Rp 2.000.000</b>) <span class="mut">(hanya top up pertama)</span></div>`:""}<p style="text-align:center"><b>Rp 1.000 = 💎 10</b></p>
    <table class="rate"><tr><th>Saweria</th><th>Diamond</th></tr>${[[5000,50],[10000,100],[25000,250],[50000,550],[100000,1100]].map(([a,d])=>`<tr><td>Rp ${a.toLocaleString("id-ID")}</td><td>${first?`<s class="mut">💎${d}</s> <b>💎 ${a===10000?250:d*2}</b>${a>=10000?` <span class="tagon">+Rp 2 jt</span>`:""}`:`💎 ${d.toLocaleString("id-ID")}`}${a>=50000?` <span class="mut">(+10%)</span>`:""}</td></tr>`).join("")}</table>
    ${online && CFG.SAWERIA_URL ? `<button class="btn" id="goSaweria" style="width:100%">💸 Salin kode & buka Saweria</button><button class="sec" id="cekDia" style="width:100%;margin-top:6px">🔄 Cek saldo diamond</button>`
      : `<p class="mut">${online?"Halaman Saweria belum diatur admin.":"Top up hanya tersedia di versi online setelah login."}</p>`}`;
  openPanel("pTopup"); if(!$("pTopup").classList.contains("on")) openPanel("pTopup");
  const goSaw=()=>{ const w = CFG.SAWERIA_URL ? window.open(CFG.SAWERIA_URL,"_blank","noopener") : null; // buka dulu agar tidak diblokir popup
    (navigator.clipboard?.writeText(code)||Promise.reject()).then(()=>toast(`📋 Kode ${code} disalin. Tempel di kolom pesan Saweria`)).catch(()=>toast("Kode akunmu: "+code));
    if(!CFG.SAWERIA_URL) toast("Halaman Saweria belum diatur admin"); };
  $("cpCode").onclick=goSaw; if($("goSaweria")) $("goSaweria").onclick=goSaw;
  if($("cekDia")) $("cekDia").onclick=async()=>{ const {data}=await sb.from("players").select("*").eq("id",me.uid).maybeSingle(); if(data){ const before=me.diamonds; Object.assign(me,fromRow(data)); renderHUD(); toast(me.diamonds>before?`💎 +${me.diamonds-before} diamond masuk!`:"Belum ada top up baru"); openTopup(); } };
}
$("hDiamond").onclick=openTopup;

// ================= KTP & REFERAL =================
function openKTP(){
  if(me.plot<0){ $("ktpBody").innerHTML=`<p class="mut">Buka toko dulu untuk mendapat KTP Kampung Cuan.</p>`; return; }
  const code = me.code||"—", joined = me.created_at ? new Date(me.created_at).toLocaleDateString("id-ID",{day:"2-digit",month:"long",year:"numeric"}) : "-";
  $("ktpBody").innerHTML = `<div class="ktp ${hasCos("bingkai")?"gold":""}"><div class="ktp-h">KARTU TANDA PENDUDUK<br><span>KAMPUNG CUAN · ${esc((me.province||CURRENT_PROV).toUpperCase())} ${provIcon(me.province||CURRENT_PROV)}</span></div>
    <div class="ktp-b"><div class="ktp-f">
      <div><span>NIK</span><b class="num">${esc(code)}</b></div><div><span>Nama</span><b>${esc(session?.user?.user_metadata?.username||me.username||"warga")}</b></div>
      <div><span>Usaha</span><b>${esc(me.name)} · ${esc(curBiz().n)}</b></div><div><span>Gelar</span><b>${esc(title(me.lvl))} · Lv ${me.lvl}</b></div>
      <div><span>Gedung</span><b>${esc(TIERS[shopTier(me)].n)}</b></div><div><span>Terdaftar</span><b>${esc(joined)}</b></div></div>
      <canvas id="ktpPic" width="90" height="110"></canvas></div></div>
    <div class="codebox"><div class="mut">Kode referalmu (sama dengan NIK)</div><div class="code num">${esc(code)}</div>
      <button class="sec" id="ktpShare">🔗 Salin link ajak teman</button> <button id="ktpCard">📸 Bagikan profil warung</button><div class="mut" style="margin-top:4px">Teman yang memasukkan kodemu dapat ${rpS(REF_BONUS)}, kamu juga dapat ${rpS(REF_BONUS)}.</div></div>
    ${me.referred?`<p class="mut">✔ Kamu sudah memakai kode referal.</p>`:`<label class="mut">Punya kode referal teman? (sekali per akun & sekali per perangkat)</label><div class="row"><input type="text" id="refIn" maxlength="8" placeholder="KCxxxxxx" style="flex:1;text-transform:uppercase"><button id="refGo">Pakai</button></div>`}`;
  const c=$("ktpPic"), g=c.getContext("2d"); g.fillStyle="#d32f2f"; g.fillRect(0,0,90,110); withCtx(g,()=>person(45,150,3.2,myLook(),0,false));
  $("ktpCard").onclick=()=>{ sfx("click"); shareProfile(); };
  $("ktpShare").onclick=()=>{ const link=location.origin+location.pathname+"?ref="+code; navigator.clipboard?.writeText(`Main Kampung Cuan bareng aku! Pakai kode referal ${code}, kita sama-sama dapat ${rpS(REF_BONUS)}: ${link}`).then(()=>toast("Link ajak teman disalin")).catch(()=>toast(link)); };
  if($("refGo")) $("refGo").onclick=async()=>{ const v=$("refIn").value.trim().toUpperCase(); if(!/^KC[A-Z0-9]{6}$/.test(v)){ toast("Kode tidak valid"); return; } if(v===me.code){ toast("Tidak bisa pakai kode sendiri"); return; }
    await redeemRef(v); };
}
$("bKTP").onclick=()=>openProfile("ktp");
// ---- identitas perangkat (anti satu orang banyak akun) ----
let _dev=null;
async function deviceInfo(){ if(_dev) return _dev; let local=""; try{ local=localStorage.getItem("kc_dev")||""; if(!local){ local=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)); localStorage.setItem("kc_dev",local); } }catch(e){}
  let cv=""; try{ const c=document.createElement("canvas"); c.width=220; c.height=30; const g=c.getContext("2d"); g.textBaseline="top"; g.font="16px Arial"; g.fillStyle="#f60"; g.fillRect(2,2,80,22); g.fillStyle="#069"; g.fillText("KampungCuan,ok 😀",4,4); cv=c.toDataURL(); }catch(e){}
  let gl=""; try{ const c=document.createElement("canvas").getContext("webgl"); const x=c&&c.getExtension("WEBGL_debug_renderer_info"); gl=x?c.getParameter(x.UNMASKED_RENDERER_WEBGL):""; }catch(e){}
  const fp=[navigator.userAgent, navigator.platform, screen.width+"x"+screen.height+"x"+screen.colorDepth, devicePixelRatio, Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.language, navigator.hardwareConcurrency||0, navigator.deviceMemory||0, gl, cv].join("|");
  let h=""; try{ const b=await crypto.subtle.digest("SHA-256", new TextEncoder().encode(fp)); h=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }catch(e){ let a=5381; for(const ch of fp) a=((a<<5)+a+ch.charCodeAt(0))|0; h=("h"+(a>>>0).toString(16)).padEnd(32,"0"); }
  return _dev={device:h.slice(0,40), local}; }
async function registerDevice(){ if(!(sb&&session)) return; try{ const d=await deviceInfo(); await sb.rpc("register_device",{p_device:d.device, p_local:d.local}); }catch(e){} }
async function redeemRef(v, quiet){
  if(sb&&session){ const d=await deviceInfo(); const {data,error}=await sb.rpc("redeem_referral",{p_code:v, p_device:d.device, p_local:d.local}); if(error){ toast(error.message); return false; } applyRow(data); }
  else { if(localStorage.getItem("kc_refdev")){ toast("Perangkat ini sudah pernah memakai kode referal"); return false; } me.money+=REF_BONUS; me.referred=true; try{localStorage.setItem("kc_refdev","1")}catch(e){} }
  saveLocal(); renderHUD(); toast(`🎉 Kode referal dipakai! +${rpS(REF_BONUS)}`); if(!quiet) openKTP(); return true; }

// ================= SERVER PROVINSI =================
function renderProvPick(){ $("provSel").innerHTML = provOptions(CURRENT_PROV); }
$("provGo").onclick=async()=>{ const p=$("provSel").value; if(p===CURRENT_PROV) return;
  if(me.plot>=0 && (me.province||CURRENT_PROV)!==p){ toast(`Kamu bertamu ke server ${p}. Tokomu tetap di ${me.province||CURRENT_PROV}.`); }
  await gotoProv(p); renderPanels(); toast(`${provIcon(p)} Masuk server ${p}`); };

// ================= TUTORIAL (wajib diikuti; tombol lain dikunci sampai langkahnya selesai) =================
const isOn = id => $(id)?.classList.contains("on");
const TUT = [
  {t:"Selamat datang di Kampung Cuan! 🏘️ Kamu akan buka warung, kulakan, lalu melayani pembeli. Ikuti langkah ini sampai selesai, cuma ±2 menit. Tombol lain dikunci dulu supaya tidak bingung.", next:true},
  {t:"Langkah 1 · Pilih tempat usaha. Ketuk kavling bertanda 🏷️ DIJUAL di peta (geser peta kalau belum kelihatan), lalu isi nama warungmu.", canvas:true, done:()=>me.plot>=0},
  {t:"Langkah 2 · Kulakan barang. Ketuk tombol 🚚 Grosir yang berkedip.", hl:"bGrosir", close:true, done:()=>isOn("pGrosir")||totalStock()>=20},
  {t:"Langkah 3 · Di Grosir, tekan +10 pada setiap barang sampai stok terisi (minimal 20 barang). Uangmu langsung terpotong untuk modal.", panel:true, done:()=>totalStock()>=20},
  {t:"Langkah 4 · Masuk ke warungmu. Ketuk tombol 🏪 Tokoku yang berkedip.", hl:"bShop", close:true, done:()=>scene==="shop"&&!visiting},
  {t:"Langkah 5 · Buka warung. Tekan 🔔 Buka toko. Jam hanya berjalan saat toko buka, dan pembeli mulai berdatangan.", hl:"bOpen2", close:true, done:()=>shopOpen},
  {t:"Langkah 6 · Layani pembeli! Saat ada antrean, panel Kasir muncul. Ketuk menu yang dipesan sampai semua ✔. Kalau pelanggan rewel, pilih barang yang benar sebelum waktu habis. Layani 3 pembeli.", hl:"bServe", canvas:true, done:()=>today.served+today.lost>=3},
  {t:"Langkah 7 · Ketuk ⚙️ Kelola untuk melihat harga, etalase, dan karyawan.", hl:"bManage", close:true, done:()=>isOn("pShop")},
  {t:"Di Kelola kamu bisa atur harga jual. Terlalu mahal = pembeli kabur, terlalu murah = untung tipis. Nanti di sini juga tempat menambah etalase & merekrut kasir. Tekan Lanjut.", panel:true, next:true},
  {t:"Langkah 8 · Ketuk 📋 Misi. Selesaikan misi harian untuk uang, XP, dan 💎 diamond.", hl:"bMission", close:true, done:()=>isOn("pMission")},
  {t:"Selesai! 🎉 Satu hari = 5 menit nyata, jam 00.00 buku ditutup otomatis. Menu baru dibeli di Grosir tiap naik level. Punya kasir + restok otomatis? Warung tetap jualan saat kamu offline. Selamat jadi juragan!", panel:true, next:true, last:true},
];
let tutStep = -1;
function tutDone(){ try{return localStorage.getItem("kc_tut")==="1"}catch(e){return false} }
function tutStart(force){ if(!force && tutDone()) return; tutStep = me.plot>=0 ? 2 : 0; tutShow(); }
function tutShow(){
  document.querySelectorAll(".pulse").forEach(e=>e.classList.remove("pulse"));
  const st = TUT[tutStep]; if(!st){ tutEnd(); return; } $("news").style.display="none";
  $("coach").className="coach on"; $("cStep").textContent=`TUTORIAL · ${Math.max(1,tutStep)}/${TUT.length-1}`; $("cText").textContent=st.t;
  $("cBar").style.width = `${Math.round(Math.max(0,tutStep)/(TUT.length-1)*100)}%`;
  $("cNext").style.display = st.next ? "" : "none"; $("cNext").textContent = st.last ? "Mulai main! 🎉" : "Lanjut";
  if(st.hl) $(st.hl)?.classList.add("pulse"); tutSpot();
}
function tutAdvance(){ tutStep++; if(tutStep===1 && me.plot>=0) tutStep=2; const st=TUT[tutStep]; if(st?.close && !st.panel) closePanels(); tutShow(); sfx("click"); }
function tutEnd(){ tutStep=-1; $("coach").className="coach"; $("tutSpot").className="tutspot"; document.querySelectorAll(".pulse").forEach(e=>e.classList.remove("pulse")); try{localStorage.setItem("kc_tut","1")}catch(e){} }
// sorot tombol yang harus ditekan, layar lain digelapkan
function tutSpot(){ const sp=$("tutSpot"), st=TUT[tutStep]; if(!sp) return;
  const modal = document.querySelector(".modal.on"), panel = document.querySelector(".panel.on");
  $("coach").classList.toggle("under", !!modal);
  { const el0 = st && st.hl && $(st.hl), r0 = el0 && el0.offsetParent!==null ? el0.getBoundingClientRect() : null, kas=$("kasir")?.classList.contains("on");
    $("coach").classList.toggle("bot", !!(r0 && r0.top < innerHeight*0.45 && !panel && !kas)); }
  if(tutStep<0 || !st || modal || panel || st.canvas){ sp.className="tutspot"; return; }
  const el = st.hl && $(st.hl); const r = el && el.offsetParent!==null ? el.getBoundingClientRect() : null;
  if(r && r.width){ sp.className="tutspot on"; Object.assign(sp.style,{left:(r.left-6)+"px", top:(r.top-6)+"px", width:(r.width+12)+"px", height:(r.height+12)+"px"}); }
  else { sp.className="tutspot on full"; Object.assign(sp.style,{left:"50%", top:"50%", width:"0px", height:"0px"}); } }
// apa yang boleh disentuh di langkah ini
function tutAllowed(t){ const st=TUT[tutStep]; if(!st) return true;
  if(t.closest("#coach") || t.closest(".modal.on") || t.closest("#toast")) return true;
  if(t.closest(".panel.on") || t.closest("#kasir") || t.closest("#rwCard") || t.closest("#txCard") || t.closest("#thCard")) return true;
  if(st.hl && t.closest("#"+st.hl)) return true;
  if(st.canvas && t.id==="cv") return true;
  return false; }
let tutNudgeT=0;
function tutGuard(e){ if(tutStep<0) return; const t=e.target; if(!(t instanceof Element) || tutAllowed(t)) return;
  e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
  if(e.type==="pointerdown" && Date.now()-tutNudgeT>900){ tutNudgeT=Date.now(); const c=$("coach"); c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake"); toast("Ikuti langkah tutorial dulu ya 👆"); } }
for(const ev of ["pointerdown","pointerup","mousedown","mouseup","touchstart","touchend","click","dblclick","wheel","contextmenu"]) window.addEventListener(ev, tutGuard, {capture:true, passive:false});
window.addEventListener("keydown", e=>{ if(tutStep<0) return; const st=TUT[tutStep]; if(document.querySelector(".modal.on") || e.target.closest?.("input,textarea,select")) return; if(st && !st.canvas){ e.preventDefault(); e.stopPropagation(); } }, {capture:true});
window.tutTick = function(){ if(tutStep<0) return; const st=TUT[tutStep]; if(st && st.done && st.done()) tutAdvance(); else tutSpot(); };
$("cNext").onclick=()=>{ if(TUT[tutStep]?.last) tutEnd(); else tutAdvance(); };
$("cSkip").onclick=async()=>{ const i = await ask(`<div class="big">🎓</div><h3>Lewati tutorial?</h3><p>Tutorial menjelaskan cara kulakan, membuka warung, dan melayani pembeli. Pemain baru <b>sangat disarankan</b> mengikutinya sampai selesai.</p><p class="mut">Kamu bisa mengulang tutorial kapan saja lewat Profil → Usaha → 🎓 Ulangi tutorial.</p>`,
  [{l:"Lanjut tutorial"},{l:"Ya, lewati", sec:true}]); if(i===1){ tutEnd(); toast("Tutorial dilewati"); } else tutShow(); };

// ================= PWA =================
let deferredInstall=null;
addEventListener("beforeinstallprompt", e=>{ e.preventDefault(); deferredInstall=e; $("bInstall").style.display=""; });
$("bInstall").onclick=async()=>{ if(!deferredInstall) return; deferredInstall.prompt(); deferredInstall=null; $("bInstall").style.display="none"; };
if("serviceWorker" in navigator && location.protocol==="https:") navigator.serviceWorker.register("sw.js").catch(()=>{});
// ---- pemberitahuan update: cek version.json, tawarkan mulai ulang (penting untuk yang memasang game sebagai aplikasi)
let updShown=false;
async function checkUpdate(){ if(updShown || location.protocol!=="https:") return; try{ const r=await fetch("version.json?t="+Date.now(),{cache:"no-store"}); if(!r.ok) return; const j=await r.json();
  if(j && j.v && (String(j.v)!==APP_VER || (j.b||1)>APP_BUILD)){ updShown=true; const b=document.createElement("div"); b.className="updbar"; b.innerHTML=`<span>🎉 <b>Kampung Cuan v${esc(String(j.v))}</b> sudah tersedia!${j.note?`<small>${esc(j.note)}</small>`:""}</span><button id="bUpd">🔄 Mulai ulang</button><button class="sec" id="bUpdX" aria-label="Nanti">Nanti</button>`; document.body.appendChild(b);
    $("bUpd").onclick=async()=>{ $("bUpd").disabled=true; $("bUpd").textContent="Memperbarui…"; try{ saveLocal(); await Promise.race([saveProgress(), new Promise(r=>setTimeout(r,2500))]); }catch(e){}
      try{ const reg=await navigator.serviceWorker?.getRegistration(); if(reg) await reg.update(); }catch(e){} location.reload(); };
    $("bUpdX").onclick=()=>{ b.remove(); setTimeout(()=>{ updShown=false; }, 15*60*1000); }; } }catch(e){} }
setTimeout(checkUpdate, 8000); setInterval(checkUpdate, 3*60*1000); document.addEventListener("visibilitychange", ()=>{ if(!document.hidden) checkUpdate(); });

// ================= SUARA & MUSIK (WebAudio, tanpa file) =================
const AUD = (()=>{ const d={music:0.7, sfx:0.8, vib:true}; try{ Object.assign(d, JSON.parse(localStorage.getItem("kc_audio")||"{}")); }catch(e){} return d; })();
let actx=null, musicGain=null, sfxGain=null, musicTimer=null, musicStep=0;
function audioInit(){ if(actx) { if(actx.state==="suspended") actx.resume(); return; } try{ actx=new (window.AudioContext||window.webkitAudioContext)();
  musicGain=actx.createGain(); sfxGain=actx.createGain(); applyAudio(); musicGain.connect(actx.destination); sfxGain.connect(actx.destination); startMusic(); }catch(e){} }
function applyAudio(){ if(musicGain) musicGain.gain.value=AUD.music*0.6; if(sfxGain) sfxGain.gain.value=AUD.sfx*0.55; try{ localStorage.setItem("kc_audio", JSON.stringify(AUD)); }catch(e){} }
addEventListener("pointerdown", audioInit); addEventListener("keydown", audioInit);
function tone(f, t0, dur, type, vol, dest){ const o=actx.createOscillator(), g=actx.createGain(); o.type=type||"sine"; o.frequency.value=f;
  g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(vol||0.3,t0+0.012); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur); o.connect(g); g.connect(dest||sfxGain); o.start(t0); o.stop(t0+dur+0.05); }
function sfx(name){ if(!actx||AUD.sfx<=0) return; const t=actx.currentTime+0.01;
  if(name==="coin"){ tone(1319,t,0.09,"square",0.12); tone(1976,t+0.07,0.3,"square",0.1); }
  else if(name==="click") tone(700,t,0.05,"triangle",0.12);
  else if(name==="bell"){ tone(1568,t,0.6,"sine",0.25); tone(2093,t+0.02,0.45,"sine",0.12); }
  else if(name==="level") [523,659,784,1047].forEach((f,i)=>tone(f,t+i*0.09,0.28,"triangle",0.2));
  else if(name==="claim") [784,988,1175,1568].forEach((f,i)=>tone(f,t+i*0.07,0.22,"square",0.08));
  else if(name==="alarm") for(let i=0;i<4;i++) tone(i%2?740:988,t+i*0.12,0.11,"sawtooth",0.1);
  else if(name==="bad"){ tone(233,t,0.25,"sawtooth",0.14); tone(175,t+0.16,0.32,"sawtooth",0.12); } }
const PENTA=[0,2,4,7,9,12,14,16];
function startMusic(){ if(musicTimer) return; const root=220; // pola tenang ala gamelan: melodi pentatonik + gong
  musicTimer=setInterval(()=>{ if(!actx||AUD.music<=0||document.hidden) return; const t=actx.currentTime+0.05;
    for(let i=0;i<8;i++){ const st=musicStep++, bar=Math.floor(st/8), deg=PENTA[(st*3 + bar*2 + (st%3===0?2:0)) % PENTA.length];
      if(st%2===0 || (st*7)%5===0) tone(root*2*Math.pow(2,deg/12), t+i*0.32, 0.9, "triangle", 0.06, musicGain);
      if(st%8===0) tone(root/2*Math.pow(2,PENTA[bar%5]/12), t+i*0.32, 2.6, "sine", 0.1, musicGain);
      if(st%16===8) tone(root*Math.pow(2,PENTA[(bar+2)%5]/12), t+i*0.32, 1.6, "sine", 0.05, musicGain); } }, 2560); }
function buzz(p){ try{ if(AUD.vib) navigator.vibrate?.(p); }catch(e){} }

// ================= JUICE: angka melayang, koin terbang =================
function floatText(x,y,txt,cls){ const d=document.createElement("div"); d.className="floatx "+(cls||""); d.textContent=txt; d.style.left=x+"px"; d.style.top=y+"px"; document.body.appendChild(d); setTimeout(()=>d.remove(),1300); }
function coinFly(x,y,n){ const tg=$("hMoney").getBoundingClientRect(), tx=tg.left+tg.width/2, ty=tg.top+tg.height/2;
  for(let i=0;i<(n||3);i++){ const c=document.createElement("div"); c.className="coinfly"; c.textContent="🪙"; c.style.left=(x+(i-1)*10)+"px"; c.style.top=y+"px"; document.body.appendChild(c);
    setTimeout(()=>{ c.style.transform=`translate(${tx-x-(i-1)*10}px,${ty-y}px) scale(.5)`; c.style.opacity=".3"; }, 40+i*70); setTimeout(()=>c.remove(), 800+i*70); }
  setTimeout(()=>{ const m=$("hMoney"); m.classList.remove("bump"); void m.offsetWidth; m.classList.add("bump"); }, 650); }

// ================= NOTIFIKASI =================
let lastNote={};
function notify(msg, snd, key){ if(key){ const k=key+":"+msg; if(lastNote[k] && Date.now()-lastNote[k]<20000) return; lastNote[k]=Date.now(); }
  const box=$("notes"), d=document.createElement("div"); d.className="note-pop"; const ic={claim:"n_gift",level:"n_star",bad:"warn",coin:"coin",alarm:"warn",bell:"n_cart"}[snd]||"n_ok"; d.innerHTML=uimg(ic); d.append(document.createTextNode(msg)); box.prepend(d); while(box.children.length>3) box.lastChild.remove();
  setTimeout(()=>{ d.classList.add("out"); setTimeout(()=>d.remove(),400); }, 4200); if(snd) sfx(snd); }
function renderStockDot(){ const empty=prodsNow().some(p=>stockOf(p.id)===0); const d=$("stockDot"); if(d) d.style.display = (empty && me.plot>=0) ? "" : "none"; }

// ================= PROYEK KAMPUNG (donasi bersama satu server) =================
const PROJECTS = [
  {n:"Pasar Malam", e:"🎡", target:500000000, at:[24.5,30.4]},
  {n:"Pendopo Alun-alun", e:"🛖", target:1000000000, at:[18.6,24.5]},
  {n:"Panggung Seni Kampung", e:"🎭", target:2000000000, at:[30.4,30.4]}];
let projState = {idx:0, raised:0, done:[], donors:[]};
function projectsDone(){ return projState.done.length; }
function localProject(tax){ const lp=me.localProject||{idx:0,raised:0,done:[]}; if(lp.idx>=PROJECTS.length) return; lp.raised+=tax; if(lp.raised>=PROJECTS[lp.idx].target){ lp.done.push(lp.idx); lp.idx++; lp.raised=0; } me.localProject=lp; projState={...lp, donors:me.localProject.donors||[]}; }
async function loadProject(){
  if(!sb){ const lp=me.localProject||{idx:0,raised:0,done:[],donors:[]}; projState={idx:lp.idx, raised:lp.raised, done:lp.done||[], donors:lp.donors||[]}; return; }
  try{ const [{data:pr},{data:dn}] = await Promise.all([ sb.from("kampung_projects").select("*").eq("province",CURRENT_PROV), sb.from("donor_board").select("*").eq("province",CURRENT_PROV).order("total",{ascending:false}).limit(5) ]);
    const done=(pr||[]).filter(r=>r.done_at).map(r=>r.idx), cur=(pr||[]).find(r=>!r.done_at); const idx = cur ? cur.idx : done.length;
    projState={idx, raised: cur?Number(cur.raised):0, done, donors:dn||[]}; }catch(e){}
}
function renderProject(){
  const P0=PROJECTS[projState.idx];
  $("projBox").innerHTML = `<b>🏗️ Pembangunan kampung ${provIcon(CURRENT_PROV)} ${esc(CURRENT_PROV)}</b>
    <div class="mut">Sumbangan & iuran kampung semua warga server. Tiap bangunan selesai: muncul di kota + <b>+5% pembeli</b> untuk semua.</div>`
   + (P0 ? `<div class="projcard"><div class="pe">${P0.e}</div><div class="g"><b>${P0.n}</b><div class="bar"><i style="width:${Math.min(100,projState.raised/P0.target*100)}%"></i></div>
      <div class="mut num">${rpS(projState.raised)} / ${rpS(P0.target)}</div></div></div>
      <div class="row">${[100000,1000000,10000000].map(v=>`<button class="sec" data-don="${v}">Sumbang ${rpS(v)}</button>`).join("")}</div>` : `<p>🎉 Semua bangunan kampung selesai!</p>`)
   + `<div class="mut" style="margin-top:6px">Selesai: ${projState.done.map(i=>PROJECTS[i].e+" "+PROJECTS[i].n).join(", ")||"belum ada"}</div>`
   + `<div class="prasasti"><b>🪨 Prasasti donatur terbesar</b>${(projState.donors||[]).map((d,i)=>`<div class="rr"><span>${i+1}. ${esc(d.name)}</span><span class="num">${rpS(Number(d.total))}</span></div>`).join("")||`<div class="mut">Belum ada donatur. Jadilah yang pertama!</div>`}</div>`;
}
$("projBox")?.addEventListener("click", async e=>{ const v=+e.target.dataset.don; if(!v) return; if(me.plot<0){ toast("Buka toko dulu"); return; }
  if(me.money<v){ toast("Uang belum cukup"); return; }
  if(sb&&session){ const {data,error}=await sb.rpc("donate",{p_amount:v}); if(error){ toast(error.message); return; } applyRow(data); await loadProject(); }
  else { me.money-=v; const lp=me.localProject||{idx:0,raised:0,done:[],donors:[]}; lp.donors=[{name:me.name,total:(lp.donors?.[0]?.total||0)+v}]; me.localProject=lp; localProject(v); }
  L("donate",v); saveLocal(); renderHUD(); renderProject(); sfx("claim"); toast(`🙏 Terima kasih! Sumbangan ${rpS(v)} tercatat di prasasti.`); });
// ---------- alun-alun: taman di sekeliling balai kota ----------
function gardenTile(x,y){ const lx=(x-16)%6, ly=(y-16)%6; if(lx===2||ly===2) return "#e6d6b0";
  if((lx===0||lx===4)&&(ly===0||ly===4)) return ["#f48fb1","#ffcc80","#ce93d8","#fff59d"][(x+y)%4];
  return ((x+y)%2)?"#7fcf60":"#77c658"; }
function hedge(sx,sy,len){ const z=cam.z; box(sx,sy,len,len/2,7,"#4caf50","#388e3c","#2e7d32"); }
function bench2(sx,sy){ const z=cam.z; ctx.fillStyle="#8b5a2b"; ctx.fillRect(sx-9*z,sy-7*z,18*z,3*z); ctx.fillRect(sx-9*z,sy-11*z,18*z,2*z); ctx.fillRect(sx-8*z,sy-4*z,2*z,4*z); ctx.fillRect(sx+6*z,sy-4*z,2*z,4*z); }
function fountain(sx,sy,k){ const z=cam.z*(k||1); ctx.fillStyle="#b0bec5"; ctx.beginPath(); ctx.ellipse(sx,sy,22*z,11*z,0,0,7); ctx.fill(); ctx.fillStyle="#4fc3f7"; ctx.beginPath(); ctx.ellipse(sx,sy-2*z,18*z,8*z,0,0,7); ctx.fill();
  ctx.fillStyle="#90a4ae"; ctx.fillRect(sx-3*z,sy-16*z,6*z,14*z); const t=performance.now()/200; ctx.fillStyle="#e1f5fe"; for(let i=0;i<8;i++){ const a=i/8*6.28; ctx.beginPath(); ctx.arc(sx+Math.cos(a)*(6+Math.abs(Math.sin(t+i))*6)*z, sy-14*z-Math.abs(Math.cos(t+i))*8*z, 1.6*z,0,7); ctx.fill(); } }
function flowers(sx,sy,n){ const z=cam.z; for(let i=0;i<n;i++){ const a=i*2.4, r=(4+i*1.3)*z, x=sx+Math.cos(a)*r, y=sy+Math.sin(a)*r*0.5; ctx.fillStyle="#2e7d32"; ctx.fillRect(x-0.5*z,y-5*z,1*z,5*z); ctx.fillStyle=["#e91e63","#ffeb3b","#ff7043","#ab47bc","#fff"][i%5]; ctx.beginPath(); ctx.arc(x,y-6*z,2.2*z,0,7); ctx.fill(); } }
function drawPlaza(objs){
  const blocks=[[18,18],[24,18],[30,18],[18,24],[30,24],[18,30],[24,30],[30,30]];
  const projAt=PROJECTS.map(p=>p.at);
  for(const [cx,cy] of blocks){ const hasProj=projAt.some(([a,b])=>Math.abs(a-cx-0.5)<2&&Math.abs(b-cy-0.5)<2), grosir=cx===30&&cy===24;
    // pagar tanaman rendah di 4 sudut blok
    for(const [dx,dy] of [[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]]){ const x=cx+0.5+dx, y=cy+0.5+dy; if(grosir&&dx<0&&dy>-2) continue; objs.push({d:x+y, f:()=>{ const s=toScreen(x,y); if(s.x<-60||s.x>innerWidth+60||s.y<-60||s.y>innerHeight+60) return; hedge(s.x,s.y,9); flowers(s.x,s.y-7*cam.z,3); }}); }
    if(hasProj||grosir) continue;
    const isFront = cx+cy>=54, k=(cx*7+cy*3)%3;
    if(cx===18&&cy===30) objs.push({d:cx+cy+1, f:()=>{ const s=toScreen(cx+0.5,cy+0.5); fountain(s.x,s.y,1.1); }});
    else if(isFront||k===0) objs.push({d:cx+cy+1, f:()=>{ const s=toScreen(cx+0.5,cy+0.5); flowers(s.x,s.y,9); bench2(s.x-18*cam.z,s.y+8*cam.z); bench2(s.x+18*cam.z,s.y+8*cam.z); }});
    else objs.push({d:cx+cy+1, f:()=>{ const s=toScreen(cx+0.5,cy+0.5); tree(s.x-14*cam.z,s.y,0.8); tree(s.x+14*cam.z,s.y+4*cam.z,0.7); flowers(s.x,s.y+10*cam.z,5); }});
  }
  for(const [x,y] of [[21,21],[27,21],[21,27],[27,27],[15,21],[33,27]]) objs.push({d:x+y+1.2, f:()=>{ const s=toScreen(x+1,y+1); lamp(s.x,s.y,isNight()); }});
  // lokasi proyek berikutnya: tampak sedang dibangun
  const i=projState.idx; if(i<PROJECTS.length && !projState.done.includes(i)){ const P0=PROJECTS[i], [x,y]=P0.at, pct=clamp((projState.raised||0)/P0.target,0,1);
    objs.push({d:x+y, f:()=>{ const s=toScreen(x,y), z=cam.z; ctx.strokeStyle="#ff9800"; ctx.lineWidth=1.4*z;
      for(let k=0;k<=10;k++){ const t=k/10; for(const [ax,ay,bx,by] of [[-30,0,0,15],[0,15,30,0]]){ const px=s.x+(ax+(bx-ax)*t)*z, py=s.y+(ay+(by-ay)*t)*z; ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(px,py-8*z); ctx.stroke(); } }
      const hgt=8+pct*30; box(s.x,s.y,20,10,hgt,"#bcaaa4","#a1887f","#8d6e63"); ctx.strokeStyle="#ffb300"; ctx.lineWidth=1.2*z; for(let k=0;k<3;k++){ ctx.strokeRect(s.x-20*z+k*14*z, s.y-(hgt+12)*z, 12*z, (hgt+10)*z); }
      ctx.fillStyle="#fbc02d"; ctx.fillRect(s.x+24*z,s.y-64*z,2.5*z,64*z); ctx.fillRect(s.x-4*z,s.y-64*z,40*z,2.5*z); ctx.strokeStyle="#5d4037"; ctx.lineWidth=0.8*z; ctx.beginPath(); ctx.moveTo(s.x+2*z,s.y-62*z); ctx.lineTo(s.x+2*z,s.y-(hgt+16)*z); ctx.stroke();
      const bw=64*z, bx=s.x-bw/2, by=s.y+18*z; ctx.fillStyle="#fff8ea"; ctx.beginPath(); ctx.roundRect(bx-4*z,by-11*z,bw+8*z,22*z,4*z); ctx.fill(); ctx.strokeStyle="#ff9800"; ctx.lineWidth=1.5*z; ctx.stroke();
      ctx.font=`800 ${Math.round(7.5*z)}px Nunito`; ctx.textAlign="center"; ctx.fillStyle="#2a2118"; ctx.fillText(`🚧 ${P0.n} ${Math.floor(pct*100)}%`, s.x, by-1*z);
      ctx.fillStyle="#e0d4bd"; ctx.fillRect(bx,by+3*z,bw,4*z); ctx.fillStyle="#ff9800"; ctx.fillRect(bx,by+3*z,bw*pct,4*z); }}); }
}
function drawProjects(objs){ projState.done.forEach(i=>{ const P0=PROJECTS[i], [x,y]=P0.at; objs.push({d:x+y, f:()=>{ const s=toScreen(x,y), z=cam.z;
  if(i===0){ for(let k=0;k<3;k++){ const ox=(k-1)*16*z; box(s.x+ox,s.y+k*3*z,9,5,14,"#fff",["#e53935","#fbc02d","#1e88e5"][k],shade(["#e53935","#fbc02d","#1e88e5"][k],0.8)); }
    ctx.strokeStyle="#ffeb3b"; ctx.lineWidth=1.2*z; ctx.beginPath(); ctx.moveTo(s.x-28*z,s.y-26*z); ctx.quadraticCurveTo(s.x,s.y-14*z,s.x+28*z,s.y-26*z); ctx.stroke();
    ctx.strokeStyle="#795548"; ctx.lineWidth=2*z; ctx.beginPath(); ctx.arc(s.x+22*z,s.y-34*z,14*z,0,7); ctx.stroke(); for(let k=0;k<8;k++){ const a=k/8*6.28+performance.now()/2000; ctx.fillStyle=["#e53935","#fbc02d","#43a047","#1e88e5"][k%4]; ctx.fillRect(s.x+22*z+Math.cos(a)*14*z-2*z,s.y-34*z+Math.sin(a)*14*z-2*z,4*z,4*z); } }
  else if(i===1){ for(const [dx,dy] of [[-14,-4],[14,-4],[-14,6],[14,6]]) { ctx.fillStyle="#6d4c41"; ctx.fillRect(s.x+dx*z-1.5*z,s.y+dy*z-22*z,3*z,22*z); }
    face([[s.x-26*z,s.y-22*z],[s.x,s.y-10*z],[s.x+26*z,s.y-22*z],[s.x,s.y-48*z]],"#8d6e63"); face([[s.x-26*z,s.y-22*z],[s.x,s.y-10*z],[s.x,s.y-48*z]],"#6d4c41"); }
  else { box(s.x,s.y,24,12,8,"#c62828","#b71c1c","#8e0000"); ctx.fillStyle="#fbc02d"; ctx.fillRect(s.x-22*z,s.y-38*z,3*z,30*z); ctx.fillRect(s.x+19*z,s.y-38*z,3*z,30*z);
    ctx.fillStyle="#7b1fa2"; ctx.fillRect(s.x-22*z,s.y-40*z,44*z,6*z); }
  label(`${P0.e} ${P0.n}`, s.x, s.y+16*z, "#7b1fa2", "#fff"); }}); }); }

// ================= MISI BERTINGKAT & STREAK =================
const MPOOL_D_EASY = [{k:"served",b:8},{k:"sold",b:15},{k:"restock",b:20},{k:"visits",b:1,flat:1},{k:"special",b:1,flat:1}];
const MPOOL_D_MED = [{k:"served",b:25},{k:"income",b:60},{k:"sold",b:50}];
let kampungSold = 0, serverPlayers = 1;
async function loadKampung(){ if(!sb){ kampungSold = daily().sold||0; serverPlayers=1; return; }
  try{ const {data}=await sb.from("server_daily").select("sold").eq("province",CURRENT_PROV).eq("day",keyDay()).maybeSingle(); kampungSold=Number(data?.sold||0); }catch(e){}
  serverPlayers = Math.max(1, serverList().length); }
const kampungTarget = () => 150 + 40*serverPlayers;
const STREAK = [{id:"stiker",n:"Stiker bintang di nama",e:"🌟"},{id:"koboi",n:"Topi koboi",e:"🤠"},{id:"kacamata",n:"Kacamata hitam",e:"🕶️"},
  {id:"lampion",n:"Lampion halaman toko",e:"🏮"},{id:"batik",n:"Celemek batik",e:"🎨"},{id:"bingkai",n:"Bingkai KTP emas",e:"🖼️"},{id:"mahkota",n:"Mahkota juragan",e:"👑"}];
const hasCos = id => (me.cosmetics||[]).includes(id);
// ---- Login harian: dihitung per hari login (WIB 00.00), tidak hangus kalau bolos, hadiah baru terbuka setelah diklaim ----
const LOGIN_REWARD = [{t:"money",v:50000},{t:"money",v:75000},{t:"cos"},{t:"money",v:100000},{t:"cos"},{t:"money",v:150000},{t:"dia",v:25}];
const LOGIN_COS = [{id:"koboi",n:"Topi koboi",e:"🤠"},{id:"kacamata",n:"Kacamata hitam",e:"🕶️"},{id:"baret",n:"Baret seniman",e:"🎨"},{id:"bandana",n:"Bandana merah",e:"🧣"},
  {id:"chef",n:"Topi koki",e:"👨‍🍳"},{id:"blangkon",n:"Blangkon",e:"🎎"},{id:"headset",n:"Headset gaming",e:"🎧"},{id:"batik",n:"Celemek batik",e:"🎨"},{id:"mahkota",n:"Mahkota juragan",e:"👑"},{id:"stiker",n:"Stiker bintang di nama",e:"🌟"}];
const loginInfo = () => me.login || (me.login={count:0,last:""});
const loginClaimable = () => me.plot>=0 && loginInfo().last!==keyDay();
function loginCosFor(count){ const wk=Math.floor((count-1)/7), d=((count-1)%7)+1; return LOGIN_COS[(wk*2+(d===5?1:0))%LOGIN_COS.length]; }
function rewardLabel(r, count){ return r.t==="money"?`💰 ${rpS(r.v)}`: r.t==="dia"?`💎 ${r.v}`: (c=>`${c.e} ${c.n}`)(loginCosFor(count)); }
// ---- Quest spesial: follow semua akun Kampung Cuan (sekali per akun & per perangkat) ----
const SOCIALS = (CFG.SOCIALS||[]).filter(x=>x&&x.url);
const followClicked = () => { try{ return JSON.parse(localStorage.getItem("kc_follow")||"[]"); }catch(e){ return []; } };
const followReady = () => SOCIALS.length && me.plot>=0 && !me.follow && SOCIALS.every(x=>followClicked().includes(x.id));
function renderFollowQuest(){ if(!SOCIALS.length || me.plot<0) return ""; const fc=followClicked();
  if(me.follow) return `<div class="quest done"><b>⭐ Quest spesial selesai</b><div class="mut">Terima kasih sudah follow Kampung Cuan! 💎100 + Rp 500.000 sudah diterima.</div></div>`;
  return `<div class="quest"><b>⭐ Quest spesial: Follow Kampung Cuan</b><div class="mut">Follow semua akun di bawah, lalu klaim <b>💎 100 + Rp 500.000</b>. Hanya sekali per akun.</div>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0">${SOCIALS.map(x=>`<a class="btnlink ${fc.includes(x.id)?"ok":""}" href="${esc(x.url)}" target="_blank" rel="noopener" data-follow="${esc(x.id)}">${x.e||"🔗"} ${esc(x.n)}${fc.includes(x.id)?" ✔":""}</a>`).join("")}</div>
    <button id="bFollow" ${SOCIALS.every(x=>fc.includes(x.id))?"":"disabled"}>Klaim 💎 100 + Rp 500.000</button></div>`; }
document.addEventListener("click", e=>{ const a=e.target.closest("[data-follow]"); if(!a) return; const fc=followClicked(); if(!fc.includes(a.dataset.follow)){ fc.push(a.dataset.follow); try{ localStorage.setItem("kc_follow",JSON.stringify(fc)); }catch(_){} } setTimeout(()=>{ renderMissions(); renderMissionBadge(); }, 400); });
async function claimFollow(){ if(!followReady()) return;
  if(sb&&session){ const d=await deviceInfo(); const {data,error}=await sb.rpc("claim_follow",{p_device:d.device, p_local:d.local}); if(error){ toast(error.message); return; } applyRow(data); }
  else { if(localStorage.getItem("kc_followdev")){ toast("Perangkat ini sudah pernah klaim quest follow"); return; } me.money+=500000; me.diamonds+=100; me.follow=true; try{ localStorage.setItem("kc_followdev","1"); }catch(_){} }
  sfx("claim"); toast("⭐ Quest follow selesai: 💎 100 + Rp 500.000"); saveLocal(); renderHUD(); renderMissions(); renderMissionBadge(); }
// ---- Tagih utang ----
async function tagihUtang(i){ const d=(me.debts||[])[i]; if(!d) return; if(d.tagih===me.day){ toast(`${d.name} sudah ditagih hari ini. Coba besok.`); return; } d.tagih=me.day;
  const r=Math.random(), old=me.day-d.day; let msg;
  if(r < 0.5+Math.min(0.2,old*0.05)){ me.money+=d.amt; today.income+=d.amt; L("debtPaid",d.amt); me.debts.splice(i,1); msg=`💵 ${d.name} melunasi ${rpS(d.amt)}`; sfx("cash"); }
  else if(r < 0.78){ const h=Math.round(d.amt/2/500)*500; me.money+=h; today.income+=h; L("debtPaid",h); d.amt-=h; msg=`🪙 ${d.name} bayar setengah: ${rpS(h)}. Sisa ${rpS(d.amt)}`; sfx("cash"); }
  else if(r < 0.95){ msg=`🙏 ${d.name}: "Besok ya, belum gajian…"`; }
  else { me.debts.splice(i,1); me.rating=clamp(me.rating-0.03,0,5); msg=`🏃 ${d.name} kabur dan pindah langganan. Utang hangus ⭐↓`; L("debtLost",d.amt); }
  toast(msg); saveLocal(); saveProgress(); renderHUD(); renderPanels(); }
document.addEventListener("click", e=>{ const b=e.target.closest("[data-tagih]"); if(b) tagihUtang(+b.dataset.tagih); if(e.target.closest("#bFollow")) claimFollow(); });
function updateStreak(){ /* login harian kini dihitung saat klaim (lihat claimLogin) */ }
function renderStreak(){ const L=loginInfo(), can=loginClaimable(), cnt = can ? L.count+1 : Math.max(1,L.count), day=((cnt-1)%7)+1, base=cnt-day;
  return `<div class="streak"><b>📅 Login harian · hari ke-${cnt}</b><div class="mut">Klaim 1× setiap hari (reset 00.00 WIB). Kalau tidak login, hitungan berhenti di tempat, tidak hangus. Hari ke-7: 💎 25.</div>
    <div class="srow">${LOGIN_REWARD.map((r,i)=>{ const n=base+i+1, got = n<cnt || (n===cnt && !can), now = n===cnt && can, ic = r.t==="money"?"💰":r.t==="dia"?"💎":loginCosFor(n).e;
      return `<div class="sday ${got?"got":""} ${now?"now":""} ${!got&&!now?"lock":""}" title="${esc(rewardLabel(r,n))}"><span>${got?"✔":ic}</span><small>H${i+1}</small></div>`; }).join("")}</div>
    ${can?`<button id="bStreak">Klaim ${esc(rewardLabel(LOGIN_REWARD[day-1], cnt))}</button>`:`<div class="mut">✔ Hadiah hari ini sudah diklaim. Kembali besok setelah 00.00 WIB.</div>`}</div>`; }
async function claimStreak(){ if(!loginClaimable()) return; const L=loginInfo();
  let res;
  if(sb&&session){ const {data,error}=await sb.rpc("claim_login"); if(error){ toast(error.message); return; } res=data; if(res.row) applyRow(res.row); }
  else { const c=L.count+1, d=((c-1)%7)+1, r=LOGIN_REWARD[d-1]; res={count:c, day:d, money:r.t==="money"?r.v:0, diamonds:r.t==="dia"?r.v:0}; me.money+=res.money; me.diamonds+=res.diamonds; me.login={count:c,last:keyDay()}; }
  const r=LOGIN_REWARD[res.day-1]; let msg = rewardLabel(r, res.count);
  if(r.t==="cos"){ const c=loginCosFor(res.count); if(hasCos(c.id)){ gainXp(80); msg=`${c.e} ${c.n} sudah dimiliki → +80 XP`; } else me.cosmetics=[...(me.cosmetics||[]), c.id]; }
  sfx("claim"); toast(`🎁 Login hari ke-${res.count}: ${msg}`); saveLocal(); saveProgress(); renderHUD(); renderMissions(); renderMissionBadge(); }


// ================= PELACAK MISI DI POJOK =================
function renderTracker(){ const el=$("mTrack"); if(!el) return; if(me.plot<0 || scene==="shop"){ el.style.display="none"; return; }
  const p=P("d"), ms=missions("d"); const i=ms.findIndex((m,k)=>!p.cl.includes(k)); if(i<0){ el.style.display="none"; return; } el.style.display="";
  const m=ms[i], v=Math.min(m.n, m.k==="kampung"?kampungSold:(p.c[m.k]||0)); el.innerHTML=`📋 ${esc(mText(m))} <b class="num">${m.k==="income"?rpS(v):v}/${m.k==="income"?rpS(m.n):m.n}</b>`; }

// ================= PROFIL (KTP · Karakter · Usaha · Suara) =================
let profTab="ktp";
function openProfile(tab){ profTab=tab||profTab; const pnl=$("pProfile"); document.querySelectorAll(".panel").forEach(p=>{ if(p!==pnl) p.classList.remove("on"); }); pnl.classList.add("on");
  [...$("profTabs").children].forEach(b=>b.className=b.dataset.pt===profTab?"":"sec");
  $("ptDev").hidden = !DEV_OK; if(profTab==="dev" && !DEV_OK) profTab="ktp";
  for(const [k,id] of [["ktp","profKTP"],["char","profChar"],["biz","profBiz"],["sound","profSound"],["help","profHelp"],["dev","profDev"]]) $(id).hidden = k!==profTab;
  if(profTab==="ktp") openKTP(); if(profTab==="char") openCharacter(); if(profTab==="biz") renderPanels(); if(profTab==="sound") renderSound(); if(profTab==="help") renderHelp(); if(profTab==="dev") renderDev(); }

// ================= BANTUAN: SARAN & KENDALA =================
const FB_TOPIC = {saran:["Fitur baru","Tampilan","Keseimbangan harga","Lainnya"], kendala:["Top up / diamond","Akun / login","Bug / error","Progres hilang","Lainnya"]};
let fbKind="saran";
async function renderHelp(){
  const el=$("profHelp");
  el.innerHTML = `<div class="tabs" id="fbKind"><button data-k="saran" class="${fbKind==="saran"?"":"sec"}">💡 Saran & masukan</button><button data-k="kendala" class="${fbKind==="kendala"?"":"sec"}">⚠️ Kendala permainan</button></div>
    <p class="mut">${fbKind==="saran"?"Punya ide supaya Kampung Cuan makin seru? Tulis di sini, dibaca langsung oleh pengembang.":"Ada masalah top up, akun, atau bug? Ceritakan sedetail mungkin. Untuk top up, sebutkan waktu bayar, nominal, dan nama di Saweria."}</p>
    <label class="mut">Topik</label><select id="fbTopic" class="sel">${FB_TOPIC[fbKind].map(t=>`<option>${t}</option>`).join("")}</select>
    <label class="mut">Pesan</label><textarea id="fbMsg" rows="4" maxlength="1000" placeholder="${fbKind==="saran"?"Contoh: tambah menu bakso di warung makan":"Contoh: sudah top up Rp 10.000 jam 14.05 tapi diamond belum masuk"}"></textarea>
    <label class="mut">Kontak untuk dibalas (opsional: WA / email / IG)</label><input type="text" id="fbContact" maxlength="80">
    <button id="fbSend" style="width:100%;margin-top:8px">📨 Kirim</button>
    <hr class="sep"><b>Riwayat laporanmu</b><div id="fbList" class="mut">Memuat…</div>`;
  $("fbKind").onclick=e=>{ const b=e.target.closest("[data-k]"); if(b){ fbKind=b.dataset.k; renderHelp(); } };
  $("fbSend").onclick=async()=>{ const msg=$("fbMsg").value.trim(); if(msg.length<8){ toast("Pesan terlalu pendek"); return; }
    const row={p_kind:fbKind, p_topic:$("fbTopic").value, p_message:msg, p_contact:$("fbContact").value.trim(), p_meta:{ver:"v9", env:CFG.ENV||"", ua:navigator.userAgent.slice(0,160), lvl:me.lvl, prov:me.province||CURRENT_PROV, code:me.code||""}};
    $("fbSend").disabled=true;
    if(sb&&session){ const {error}=await sb.rpc("submit_feedback",row); $("fbSend").disabled=false; if(error){ toast(error.message); return; } }
    else { const l=JSON.parse(localStorage.getItem("kc_fb")||"[]"); l.unshift({kind:fbKind, topic:row.p_topic, message:msg, status:"tersimpan di perangkat", created_at:new Date().toISOString()}); localStorage.setItem("kc_fb",JSON.stringify(l.slice(0,20))); }
    sfx("claim"); toast("Terima kasih! Laporanmu terkirim 🙏"); renderHelp(); };
  let list=[]; if(sb&&session){ try{ const {data}=await sb.from("feedback").select("kind,topic,message,status,reply,created_at").order("created_at",{ascending:false}).limit(20); list=data||[]; }catch(e){} } else list=JSON.parse(localStorage.getItem("kc_fb")||"[]");
  $("fbList").innerHTML = list.length ? list.map(f=>`<div class="fb"><b>${f.kind==="kendala"?"⚠️":"💡"} ${esc(f.topic||"")}</b> <span class="tag">${esc(f.status||"baru")}</span><div>${esc(f.message)}</div>${f.reply?`<div class="reply">💬 ${esc(f.reply)}</div>`:""}<small>${new Date(f.created_at).toLocaleString("id-ID")}</small></div>`).join("") : "Belum ada laporan.";
}

// ================= AKUN TESTING (hanya server testing / mode lokal) =================
const DEV_OK = (CFG.ENV==="test") || !CFG.SUPABASE_URL;
function allDiaItems(){ const out=new Set(["grosir_online","promo_billboard"]); DECOS.forEach(d=>{ if(d.price) out.add(d.id); }); Object.values(BIZ).forEach(b=>b.prods.forEach(p=>{ if(p.dia) out.add("menu_"+p.id); }));
  ["floor","wall","item"].forEach(k=>INTERIOR[k].forEach(x=>{ if(x.dia) out.add("int_"+x.id); })); FURN.forEach(f=>{ if(f.dia) out.add("int_"+f.id); }); return [...out]; }
function renderDev(){
  $("profDev").innerHTML = `<div class="promo-first">🧪 <b>Akun testing</b> · server ${esc(CFG.ENV==="test"?"TESTING":"lokal")}<br><span class="mut">Fitur ini tidak ada di server publik. Server menolaknya di sana.</span></div>
    <div class="grid2"><button data-dev="money">💰 Uang tak terbatas</button><button data-dev="dia">💎 Diamond 99.999</button><button data-dev="lvl">⭐ Level mentok (Lv 100)</button><button data-dev="items">🔓 Buka semua menu & item</button><button data-dev="stock">📦 Penuhi semua stok</button><button data-dev="staff">🧑‍💼 3 kasir Lv 5</button><button data-dev="time">⏩ Lompat ke 23.50</button><button data-dev="all" class="gold">🚀 Semua sekaligus</button></div>
    <hr class="sep"><b>♻️ Reset akun testing</b><div class="mut">Untuk mencoba lagi dari awal seperti pemain baru (modal ${rpS(START_MONEY)}, 💎0, Lv 1).</div>
    <div class="grid2"><button class="sec" data-dev="reset">♻️ Reset progres (kavling tetap)</button><button class="sec" data-dev="wipe">🗑️ Hapus toko (pilih kavling lagi)</button><button class="sec" data-dev="localclr" style="grid-column:1/-1">🧹 Hapus data browser (tutorial, peta, referal perangkat)</button></div>`;
}
async function devReset(kind){
  if(kind==="localclr"){ if((await ask(`<h3>Hapus data browser?</h3><p class="mut">Tutorial, peta pertama, audio, dan penanda referal perangkat ini akan muncul lagi.</p>`,[{l:"Hapus"},{l:"Batal",sec:true}]))!==0) return;
    ["kc_tut","kc_seenmap","kc_refdev","kc_fb","kc_dev"].forEach(k=>{ try{localStorage.removeItem(k)}catch(e){} }); toast("Data browser dihapus"); setTimeout(()=>location.reload(),600); return; }
  const wipe = kind==="wipe";
  if((await ask(`<div class="big">${wipe?"🗑️":"♻️"}</div><h3>${wipe?"Hapus toko testing?":"Reset progres testing?"}</h3><p>${wipe?"Toko dihapus dan kamu memilih kavling & usaha dari awal.":"Uang, level, diamond, stok, misi, dan item kembali seperti pemain baru. Kavling tetap."}</p>`,[{l:wipe?"Ya, hapus":"Ya, reset"},{l:"Batal",sec:true}]))!==0) return;
  if(sb&&session){ const {data,error}=await sb.rpc("dev_reset",{p_full:wipe}); if(error){ toast("Ditolak server: "+error.message); return; } if(data&&data.id){ Object.assign(me, fromRow(data)); } }
  const keep = {uid:me.uid, username:me.username, code:me.code, look:me.look, province:me.province, village:me.village, plot:me.plot, name:me.name, biz:me.biz, owned:me.owned};
  me = Object.assign(blank(), wipe ? {uid:me.uid, username:me.username, look:me.look} : keep); if(!sb) me.code = keep.code||"KCDEMO1";
  if(wipe){ me.plot=-1; me.closed=false; me.province=""; }
  today=newToday(); gameMin=0; shopOpen=false; if(scene==="shop") exitShop();
  saveLocal(); saveProgress(); renderHUD(); renderPanels(); renderTracker(); renderVillageBar(); sfx("claim"); toast(wipe?"🗑️ Toko dihapus. Pilih kavling “Dijual” untuk mulai lagi":"♻️ Progres direset seperti pemain baru"); if(profTab==="dev") renderDev(); }
async function devGrant(kind){
  if(["reset","wipe","localclr"].includes(kind)) return devReset(kind);
  const kinds = kind==="all" ? ["money","dia","lvl","items","stock","staff"] : [kind];
  if(sb&&session && kinds.some(k=>["money","dia","lvl","items"].includes(k))){
    const {data,error}=await sb.rpc("dev_grant",{p_kinds:kinds, p_items:allDiaItems()}); if(error){ toast("Ditolak server: "+error.message); return; } Object.assign(me, fromRow(data)); }
  for(const k of kinds){
    if(!(sb&&session)){ if(k==="money") me.money=999999999999; if(k==="dia") me.diamonds=99999; if(k==="lvl"){ me.lvl=100; me.xp=0; } if(k==="items") me.items=[...new Set([...(me.items||[]), ...allDiaItems()])]; }
    if(k==="items"){ const it=interior(); it.owned=[...new Set([...it.owned, ...["floor","wall","item"].flatMap(x=>INTERIOR[x].map(i=>i.id)), ...FURN.map(f=>f.id)])]; me.cosmetics=[...new Set([...(me.cosmetics||[]), ...STREAK.map(c=>c.id), ...DECOS.filter(d=>d.cos||d.rp).map(d=>d.id)])]; }
    if(k==="stock") Object.values(BIZ).forEach(()=>prodsNow().forEach(p=>{ silentStock=true; setStock(p.id, capOf(p.id)); silentStock=false; }));
    if(k==="staff"){ const used=[]; me.staff=[0,1,2].map(i=>{ const n=STAFF_NAMES[i]||"Kasir "+(i+1); used.push(n); return {lv:5, name:n, look:{...newLook(), apron:"#ffcf3f", kid:false, old:false}}; }); }
    if(k==="time") gameMin=23*60+50; }
  saveLocal(); saveProgress(); renderHUD(); renderPanels(); sfx("claim"); toast("🧪 Akun testing diperbarui"); renderDev(); }
$("profDev").onclick=e=>{ const b=e.target.closest("[data-dev]"); if(b) devGrant(b.dataset.dev); };
$("profTabs").onclick=e=>{ const b=e.target.closest("[data-pt]"); if(b){ sfx("click"); openProfile(b.dataset.pt); } };
function renderSound(){
  $("profSound").innerHTML = `<label class="mut">🎵 Musik lobby <b id="vMusic">${Math.round(AUD.music*100)}%</b></label><input type="range" id="rMusic" min="0" max="100" value="${Math.round(AUD.music*100)}">
    <label class="mut">🔔 Efek suara (koin, bel, alarm) <b id="vSfx">${Math.round(AUD.sfx*100)}%</b></label><input type="range" id="rSfx" min="0" max="100" value="${Math.round(AUD.sfx*100)}">
    <label class="mut"><input type="checkbox" id="rVib" ${AUD.vib?"checked":""}> 📳 Getar saat transaksi (HP)</label>
    <div class="row" style="margin-top:10px"><button class="sec" id="tSfx">▶️ Tes suara koin</button></div>`;
  $("rMusic").oninput=e=>{ AUD.music=e.target.value/100; $("vMusic").textContent=e.target.value+"%"; audioInit(); applyAudio(); };
  $("rSfx").oninput=e=>{ AUD.sfx=e.target.value/100; $("vSfx").textContent=e.target.value+"%"; audioInit(); applyAudio(); };
  $("rVib").onchange=e=>{ AUD.vib=e.target.checked; applyAudio(); buzz(20); };
  $("tSfx").onclick=()=>{ audioInit(); sfx("coin"); }; }

// ================= PETA: PILIH SERVER PROVINSI =================
let serverStats = {};
async function loadServerStats(){ if(!sb) return; try{ const {data}=await sb.from("server_stats").select("*"); serverStats={}; (data||[]).forEach(r=>serverStats[r.province]=r); }catch(e){} }
const REGION_COLOR = {sumatra:["#c8643b","#8e3b1e"], jawa:["#1f5f4a","#0f3d2e"], nusa:["#f6a821","#b87800"], kalimantan:["#2e7d32","#1b4d1f"], sulawesi:["#1e88e5","#0d4f8f"], timur:["#7b1fa2","#4a0f63"]};
async function openMap(first){
  await loadServerStats(); const pnl=$("pMap"); document.querySelectorAll(".panel").forEach(p=>{ if(p!==pnl) p.classList.remove("on"); }); pnl.classList.add("on");
  $("mapGrid").innerHTML = PROVINCES.map(([n,ic])=>{ const st=serverStats[n]||{}, c=REGION_COLOR[REGION(n)], mine=me.province===n&&me.plot>=0, cur=n===CURRENT_PROV;
    const pj = st.project_idx!=null && PROJECTS[st.project_idx] ? `🏗️ ${PROJECTS[st.project_idx].n} ${Math.min(99,Math.round((st.project_raised||0)/PROJECTS[st.project_idx].target*100))}%` : (st.projects_done>=PROJECTS.length?"🎉 Kampung lengkap":"🏗️ Pasar Malam 0%");
    return `<button class="pcard ${cur?"cur":""}" data-prov="${esc(n)}" style="--c1:${c[0]};--c2:${c[1]}"><span class="pic">${ic}</span><b>${esc(n)}</b>
      <span class="pmeta">👥 ${st.players||0} warga · <span class="on">● ${st.online||0} online</span></span><span class="pmeta">${pj}</span>${mine?`<i class="ptag">Tokomu</i>`:cur?`<i class="ptag">Di sini</i>`:""}</button>`; }).join("");
  $("mapIntro").innerHTML = first ? `<b>Selamat datang di Kampung Cuan! 🏘️</b><div class="mut">Pilih kampung provinsimu. Satu akun = satu toko di satu server. Kamu tetap bisa bertamu ke server lain.</div>`
    : `<div class="mut">Server sekarang: ${provIcon(CURRENT_PROV)} <b>${esc(CURRENT_PROV)}</b>${me.province&&me.province!==CURRENT_PROV?` · tokomu di ${esc(me.province)}`:""}</div>`;
}
$("mapGrid").onclick=async e=>{ const b=e.target.closest("[data-prov]"); if(!b) return; const p=b.dataset.prov; sfx("click");
  try{ localStorage.setItem("kc_seenmap","1"); }catch(_){} $("pMap").classList.remove("on");
  if(p!==CURRENT_PROV){ if(scene==="shop") exitShop(); await gotoProv(p); await loadProject(); renderPanels(); }
  toast(`${provIcon(p)} Selamat datang di kampung ${p}!`); if(me.plot<0) toast("Ketuk kavling “Dijual” untuk membuka tokomu"); };
$("bMap").onclick=()=>{ sfx("click"); openMap(false); };
$("bRank").onclick=()=>$("bBoard").click();
$("villageBar").onclick=()=>{ sfx("click"); openVillages(); };
$("mapBoard").onclick=()=>{ $("pMap").classList.remove("on"); openPanel("pBoard"); };
$("mapHall").onclick=()=>{ $("pMap").classList.remove("on"); renderProject(); openPanel("pSeason"); };
$("bProfile").onclick=()=>{ sfx("click"); openProfile(profTab); };

// ================= TATA LETAK INTERIOR (grid) =================
const FURN = [
  {id:"meja", n:"Meja & kursi nongkrong", e:"🪑", rp:400000}, {id:"potbesar", n:"Pot tanaman besar", e:"🪴", rp:150000},
  {id:"dispenser", n:"Dispenser air", e:"🚰", rp:300000}, {id:"rakhias", n:"Rak pajangan", e:"🏺", rp:600000},
  {id:"kucingemas", n:"Kucing keberuntungan", e:"🐱", rp:1000000}, {id:"sofa", n:"Sofa tunggu (+5% sabar)", e:"🛋️", rp:1500000},
  {id:"akuarium", n:"Akuarium", e:"🐠", dia:50},
  {id:"banner", n:"Banner promo berdiri", e:"🪧", rp:250000}, {id:"gerobakkopi", n:"Gerobak kopi mini", e:"☕", rp:2500000}, {id:"kursipijat", n:"Kursi pijat (+5% sabar)", e:"💺", rp:5000000},
  {id:"arcade", n:"Mesin arcade", e:"🕹️", dia:80}, {id:"jukebox", n:"Jukebox retro", e:"📻", dia:90}];
let layoutMode=false, layoutPick=null;
const ownsFurn = f => (me.interior?.owned||[]).includes(f.id) || (me.items||[]).includes("int_"+f.id);
function tileUsedBy(x,y){ const L=layout();
  for(let i=0;i<L.shelves.length;i++){ const s=shelfPos(i); if(Math.floor(s.x)===x && Math.floor(s.y)===y) return "shelf:"+i; }
  for(let c=0;c<counterCount();c++){ const k=counterPos(c); if(Math.floor(k.x)===x && Math.floor(k.y)===y) return "counter:"+c; }
  const pl=interior().placed||{}; const f=Object.entries(pl).find(([k,v])=>v[0]===x&&v[1]===y); return f?f[0]:null; }
function blockedTile(x,y,forWhat){ const minX = forWhat&&forWhat.startsWith("counter") ? 1 : 2;
  if(x<minX||y<0||x>=RW||y>=RH) return true; if(Math.abs(x+0.5-DOOR.x)<1.2 && y>=RH-1) return true;
  if(forWhat&&forWhat.startsWith("counter") && (x>RW-5 || y<1)) return true;          // antrean kasir butuh ruang di kanan
  if(forWhat&&forWhat.startsWith("shelf") && y>RH-2) return true;                    // pembeli berdiri di depan etalase
  if(forWhat && !forWhat.startsWith("shelf") && !forWhat.startsWith("counter") && y<1) return true;
  const u=tileUsedBy(x,y); return !!u && u!==forWhat; }
function startLayout(){ if(scene!=="shop"||visiting) enterShop(null); layoutMode=true; layoutPick=null; $("modal").className="modal"; renderLayoutBar(); }
function renderLayoutBar(){ const bar=$("layoutBar"); if(!layoutMode){ bar.style.display="none"; return; } bar.style.display="";
  const owned=FURN.filter(ownsFurn);
  const pk = layoutPick && /^(shelf|counter):/.test(layoutPick) ? (layoutPick.startsWith("shelf")?"etalase":"kasir") : null;
  bar.innerHTML = `<b>🧩 Tata letak</b> <span class="mut">${pk?`Ketuk kotak kuning di lantai untuk memindah ${pk}`:"Ketuk etalase, kasir, atau perabot untuk memindah · atau pilih perabot di bawah"}</span>
    <div class="row">${owned.map(f=>`<button class="${layoutPick===f.id?"":"sec"}" data-lp="${f.id}">${f.e} ${esc(f.n.split(" (")[0])}${(me.interior?.placed||{})[f.id]?" ✔":""}</button>`).join("")}<button data-lp="__done">✅ Selesai</button></div>`; }
$("layoutBar").onclick=e=>{ const b=e.target.closest("[data-lp]"); if(!b) return; const v=b.dataset.lp;
  if(v==="__done"){ layoutMode=false; layoutPick=null; renderLayoutBar(); saveLocal(); saveProgress(); toast("Tata letak disimpan 🛋️"); return; }
  layoutPick = layoutPick===v ? null : v; renderLayoutBar(); };
function layoutTap(fx,fy){ const x=Math.floor(fx), y=Math.floor(fy), it=interior(); it.placed=it.placed||{}; const L=layout();
  const here = tileUsedBy(x,y);
  if(layoutPick){
    if(here===layoutPick){ layoutPick=null; renderLayoutBar(); return; }
    if(blockedTile(x,y,layoutPick)){ if(here && here!==layoutPick){ layoutPick=here; sfx("click"); renderLayoutBar(); return; } toast("Tidak bisa di situ"); return; }
    if(layoutPick.startsWith("shelf:")){ L.shelves[+layoutPick.split(":")[1]]=[x+0.5,y+0.5]; }
    else if(layoutPick.startsWith("counter:")){ const c=+layoutPick.split(":")[1]; while(L.counters.length<=c) L.counters.push(null); for(let k=0;k<c;k++) if(!L.counters[k]){ const d=COUNTERS_DEF[k]; L.counters[k]=[d.x,d.y]; } L.counters[c]=[x+0.25,y+0.4]; if(c===0){ avatar.x=x-0.5; avatar.y=y+0.4; } }
    else it.placed[layoutPick]=[x,y];
    sfx("click"); layoutPick=null; }
  else if(here){ layoutPick=here; sfx("click"); }
  renderLayoutBar(); }
function drawFurniture(objs, owner){ const pl=(owner===me?interior().placed:owner.interior?.placed)||{};
  for(const [id,[x,y]] of Object.entries(pl)){ const f=FURN.find(q=>q.id===id); if(!f) continue; objs.push({d:x+y+1, f:()=>{ const s=toScreen(x+0.5,y+0.5), z=cam.z;
    if(id==="meja"){ box(s.x,s.y,14,7,12,"#a1887f","#8d6e63","#6d4c41"); for(const [dx,dy] of [[-16,2],[16,2]]) box(s.x+dx*z,s.y+dy*z,5,3,7,"#5d4037","#4e342e","#3e2723"); }
    else if(id==="sofa"){ box(s.x,s.y,20,10,10,"#c62828","#b71c1c","#8e0000"); face([[s.x-20*z,s.y-10*z],[s.x,s.y],[s.x,s.y-22*z],[s.x-20*z,s.y-32*z]],"#d32f2f"); }
    else if(id==="akuarium"){ box(s.x,s.y,14,7,10,"#5d4037","#4e342e","#3e2723"); face([[s.x-14*z,s.y-10*z],[s.x,s.y-3*z],[s.x,s.y-25*z],[s.x-14*z,s.y-32*z]],"#4fc3f7aa"); face([[s.x+14*z,s.y-10*z],[s.x,s.y-3*z],[s.x,s.y-25*z],[s.x+14*z,s.y-32*z]],"#29b6f688"); ctx.font=`${Math.round(9*z)}px serif`; ctx.textAlign="center"; ctx.fillText("🐠",s.x-5*z+Math.sin(performance.now()/600)*4*z,s.y-16*z); }
    else if(id==="rakhias"){ box(s.x,s.y,12,6,40,"#795548","#6d4c41","#4e342e"); ctx.font=`${Math.round(10*z)}px serif`; ctx.textAlign="center"; ctx.fillText("🏺",s.x-4*z,s.y-30*z); ctx.fillText("🎎",s.x-4*z,s.y-14*z); }
    else if(id==="dispenser"){ box(s.x,s.y,6,3,24,"#e3f2fd","#eceff1","#cfd8dc"); ctx.fillStyle="#4fc3f7cc"; ctx.beginPath(); ctx.ellipse(s.x,s.y-30*z,5*z,7*z,0,0,7); ctx.fill(); }
    else if(id==="banner"){ ctx.fillStyle="#455a64"; ctx.fillRect(s.x-0.8*z,s.y-30*z,1.6*z,30*z); face([[s.x-8*z,s.y-32*z],[s.x+8*z,s.y-28*z],[s.x+8*z,s.y-6*z],[s.x-8*z,s.y-10*z]],"#ffcf3f"); ctx.fillStyle="#c62828"; ctx.font=`900 ${Math.round(6*z)}px Nunito`; ctx.textAlign="center"; ctx.fillText("PROMO",s.x,s.y-18*z); ctx.font=`${Math.round(8*z)}px serif`; ctx.fillText(curBiz().e,s.x,s.y-10*z); }
    else if(id==="gerobakkopi"){ box(s.x,s.y,14,7,14,"#6d4c41","#5d4037","#4e342e"); face([[s.x-16*z,s.y-30*z],[s.x+16*z,s.y-30*z+0*z],[s.x+14*z,s.y-24*z],[s.x-14*z,s.y-24*z]],"#2e7d32"); ctx.fillStyle="#4e342e"; ctx.fillRect(s.x-13*z,s.y-24*z,1.5*z,10*z); ctx.fillRect(s.x+11.5*z,s.y-24*z,1.5*z,10*z); ctx.font=`${Math.round(9*z)}px serif`; ctx.textAlign="center"; ctx.fillText("☕",s.x-4*z,s.y-15*z); ctx.fillText("🥤",s.x+5*z,s.y-15*z); }
    else if(id==="kursipijat"){ box(s.x,s.y,10,6,9,"#37474f","#263238","#1c262b"); face([[s.x-10*z,s.y-9*z],[s.x,s.y-3*z],[s.x,s.y-30*z],[s.x-10*z,s.y-34*z]],"#455a64"); ctx.fillStyle="#ffcf3f"; ctx.beginPath(); ctx.arc(s.x-5*z,s.y-22*z+Math.sin(performance.now()/150)*1*z,1.4*z,0,7); ctx.fill(); }
    else if(id==="arcade"){ box(s.x,s.y,9,5,36,"#7b1fa2","#6a1b9a","#4a148c"); const g2=Math.floor(performance.now()/300)%3; face([[s.x-8*z,s.y-33*z],[s.x,s.y-29*z],[s.x,s.y-19*z],[s.x-8*z,s.y-23*z]],["#00e5ff","#76ff03","#ff4081"][g2]); ctx.fillStyle="#ffd600"; ctx.beginPath(); ctx.arc(s.x-4*z,s.y-15*z,1.5*z,0,7); ctx.fill(); }
    else if(id==="jukebox"){ box(s.x,s.y,9,5,30,"#bf360c","#a52a00","#7f2000"); ctx.save(); ctx.shadowColor="#ffd740"; ctx.shadowBlur=8*z; ctx.strokeStyle=`hsl(${(performance.now()/10)%360},90%,60%)`; ctx.lineWidth=1.6*z; ctx.beginPath(); ctx.arc(s.x-4*z,s.y-26*z,5*z,Math.PI,0); ctx.stroke(); ctx.restore(); ctx.font=`${Math.round(8*z)}px serif`; ctx.textAlign="center"; ctx.fillText(Math.floor(performance.now()/600)%2?"🎵":"🎶",s.x+3*z,s.y-38*z); }
    else if(id==="kucingemas"){ box(s.x,s.y,6,3,8,"#b71c1c","#8e0000","#6a0000"); ctx.font=`${Math.round(16*z)}px serif`; ctx.textAlign="center"; ctx.fillText("🐱",s.x,s.y-10*z); ctx.fillStyle="#ffd700"; ctx.beginPath(); ctx.arc(s.x+6*z,s.y-20*z+Math.sin(performance.now()/300)*2*z,2*z,0,7); ctx.fill(); }
    else { ctx.font=`${Math.round(18*z)}px serif`; ctx.textAlign="center"; ctx.fillText(f.e,s.x,s.y); } }}); } }
function drawLayoutGrid(){ if(!layoutMode) return; const pk=layoutPick;
  for(let y=0;y<RH;y++) for(let x=1;x<RW;x++){ const s=toScreen(x+0.5,y+0.5), used=tileUsedBy(x,y), bad=pk?blockedTile(x,y,pk):false;
    if(!pk && !used) diamond(s.x,s.y,"#ffffff10","#ffffff40");
    else if(pk) diamond(s.x,s.y, used===pk?"#ffcf3f66":bad?"#e5393518":"#ffcf3f30", used===pk?"#ffcf3f":bad?"#e5393540":"#ffcf3fcc");
    else diamond(s.x,s.y,"#4fc3f722","#4fc3f788"); } }

// ================= LANGIT & SIKLUS HARI =================
const SKY = [[0,[15,20,60,.46]],[4.5,[15,20,60,.42]],[6,[255,150,90,.2]],[8,[255,240,200,0]],[15.5,[255,230,180,.03]],[17.3,[255,140,60,.22]],[18.8,[110,60,120,.32]],[20.3,[15,20,60,.46]],[24,[15,20,60,.46]]];
function skyRGBA(){ const h=gameMin/60; let a=SKY[0], b=SKY[1]; for(let i=0;i<SKY.length-1;i++){ if(h>=SKY[i][0]&&h<=SKY[i+1][0]){ a=SKY[i]; b=SKY[i+1]; break; } }
  const t=(h-a[0])/Math.max(0.001,b[0]-a[0]), c=a[1].map((v,k)=>v+(b[1][k]-v)*t); return `rgba(${c[0]|0},${c[1]|0},${c[2]|0},${c[3].toFixed(3)})`; }
const isNight = () => gameMin<6*60 || gameMin>18.5*60;
function glow(sx,sy,r){ const g=ctx.createRadialGradient(sx,sy,0,sx,sy,r); g.addColorStop(0,"rgba(255,214,110,.35)"); g.addColorStop(1,"rgba(255,214,110,0)"); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(sx,sy,r,0,7); ctx.fill(); }

// ================= BANTUAN: terapkan data server tanpa menghapus omzet yang belum disetor =================
function applyRow(data){ const pend = today.income - today.cost; Object.assign(me, fromRow(data)); me.money += pend; }
setInterval(()=>{ if(sb&&session&&!document.hidden) sb.rpc("heartbeat").then(()=>{},()=>{}); }, 60000);

// ================= BOOT =================
if(CFG.ENV==="test"){ const b=document.createElement("div"); b.className="testbar"; b.textContent=`🧪 SERVER TESTING · v${APP_VER} · progres tidak dihitung di server publik`; document.body.appendChild(b); }
function showNews(){ const el=$("news"); if(!el) return; el.innerHTML = `<b>📰 Kabar kampung · Hari ${me.day}:</b> ${esc(NEWS_TODAY.t)}<div class="mut">${DAY_EVENT?`${DAY_EVENT.e} <b>${esc(DAY_EVENT.t)}</b> jam ${fmtHM(DAY_EVENT.from)}–${fmtHM(DAY_EVENT.to)} · `:""}🗣️ ${esc(NEWS_TODAY.gosip)}</div>`;
  if(scene==="town") el.style.display=""; clearTimeout(showNews.h); showNews.h=setTimeout(()=>el.style.display="none", 12000); }
showNews(); $("news").onclick=()=>$("news").style.display="none";
if(me.plot>=0){ townPos=plotFront(me.plot); avatar=townPos; }
centerOn(avatar.x, avatar.y);
if(me.clock!=null) gameMin=me.clock; updateStreak(); const offRes = CFG.SUPABASE_URL?null:offlineSim(); bootReport(); renderHUD(); renderPanels(); requestAnimationFrame(tick); if(offRes) setTimeout(()=>showOffline(offRes),900);
addEventListener("visibilitychange",()=>{ if(document.hidden){ saveLocal(); if(sb&&session) saveProgress(); } });
addEventListener("pagehide",()=>saveLocal());
initServer().then(async()=>{ await loadProject(); await loadKampung(); updateStreak(); let seen=false; try{ seen=localStorage.getItem("kc_seenmap")==="1"; }catch(e){}
  if(me.plot<0 && !seen) openMap(true); else if(!(sb && !session)) setTimeout(tutStart, 600); renderPanels(); renderHUD(); renderVillageBar(); });
}
