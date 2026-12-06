// LANTERNLIGHT — story.js
// Semua naskah, petunjuk, dan pohon dialog. NPC mengingat perbuatan pemain:
// setiap baris dialog bisa punya `when` (flag yang harus ada) dan `set`
// (flag yang ditulis) — inilah mekanik bernama "The Harbour Remembers".
// Tulis naskah di sini, bukan di kode logika, supaya juri membaca cerita,
// bukan mesin.

export const INTRO = {
  title: 'LANTERNLIGHT',
  subtitle: 'Mara of Teluk Senja',
  lines: [
    'Malam Festival Lentera. Jam Besar Mercusuar berhenti pukul 23:58.',
    'Dua belas lentera kuningan pelabuhan padam — dan kapal-kapal tak bisa pulang tanpa cahayanya.',
    'Master Olan menyerahkan kunci itu padamu, Mara. "Pelabuhan mengingat," katanya.',
    '"Ia mengingat siapa yang menolong — dan siapa yang hanya lewat."',
  ],
};

// Dialog: { speaker, text, when?, set?, choices? }
// choices: [{ text, when?, set?, goto }] — goto = id node berikutnya.
export const DIALOGUE = {
  olan_first: [
    { speaker: 'Master Olan', text: 'Mara. Jam Besar berhenti pukul 23:58 — dua menit sebelum tengah malam. Lentera padam semua. Kapal-kapal di luar sana menunggu cahaya kita.' },
    { speaker: 'Mara', text: 'Dua belas lentera, satu jam besar, dan aku cuma magang tiga bulan, Master.' },
    { speaker: 'Master Olan', text: 'Magang yang tahu letak setiap roda gigi di bengkel ini. Ambil Kunci Kuningan di meja — dan Kaleng Minyak Paus. Roda gigi kering takkan berputar hanya karena disuruh.' },
    { speaker: 'Master Olan', text: 'Satu hal lagi: baca Bagan Pasang di dinding. Pasang menyebut urutan lentera. Tujuh, empat, sembilan. Jangan asal menyalakan — lentera yang salah urutan akan padam lagi.' },
    {
      speaker: 'Mara', text: 'Tujuh, empat, sembilan. Lalu ke mercusuar?',
      choices: [
        { text: '"Aku berangkat sekarang."', set: ['olanBriefed'], goto: 'olan_go' },
        { text: '"Kenapa jamnya berhenti, Master?"', goto: 'olan_why' },
      ],
    },
  ],
  olan_why: [
    { speaker: 'Master Olan', text: 'Karena jam itu sudah tua, dan aku sudah lebih tua. Ia berhenti setiap kali aku lupa meminyakinya. Malam ini — aku lupa. Maafkan aku, Nak.' },
    { speaker: 'Mara', text: 'Bukan salahmu. Aku yang akan meminyakinya malam ini. Dan setiap malam sesudahnya.' },
    { speaker: 'Master Olan', text: 'Pelabuhan mengingat, Mara. Ia mengingat kalimat itu.', set: ['olanBriefed', 'olanKind'] },
  ],
  olan_go: [
    { speaker: 'Master Olan', text: 'Dermaga dulu, Nak. Lentera tujuh, empat, sembilan. Pak Darman pasti masih di sana — ia tak pernah pulang sebelum kapal terakhir.', set: ['olanBriefed'] },
  ],
  olan_after_key_rude: [
    { speaker: 'Master Olan', text: 'Kau ambil kunci itu tanpa pamit, Mara. Aku melihatmu. Pelabuhan juga melihatmu.', set: ['olanNoted'] },
    { speaker: 'Mara', text: 'Maaf, Master. Aku terburu-buru —' },
    { speaker: 'Master Olan', text: 'Terburu-buru adalah alasan, bukan maaf. Tapi kunci itu tetap di tangan yang benar. Pergilah. Kita bicara besok pagi — bila lentera menyala.' },
  ],
  olan_after_key_kind: [
    { speaker: 'Master Olan', text: 'Kau pamit dulu sebelum mengambil kunci. Bagus. Jam yang baik pun dimulai dari sopan santun.', set: ['olanPleased'] },
    { speaker: 'Mara', text: 'Kau yang mengajarkan itu, Master.' },
    { speaker: 'Master Olan', text: 'Dan kau yang mengingatnya. Pergilah — pasang tak menunggu.', set: ['olanBriefed'] },
  ],
  olan_done: [
    { speaker: 'Master Olan', text: 'Lentera menyala, Nak. Dari jendela bengkel ini aku melihatnya — tujuh, empat, sembilan, lalu semuanya. Kau melakukannya.', when: ['clockWound'] },
    { speaker: 'Master Olan', text: 'Besok pagi, kau bukan magang lagi. Kau Penjaga Lentera Teluk Senja.', when: ['clockWound'] },
  ],
  olan_idle: [
    { speaker: 'Master Olan', text: 'Bagan Pasang di dinding, Mara. Tujuh, empat, sembilan. Dan minyak untuk roda gigi — jangan lupa minyak.' },
  ],

  darman_first: [
    { speaker: 'Pak Darman', text: 'Mara! Kau datang di malam paling gelap tahun ini. Lentera padam, ikan takut, dan kait pancing kesayanganku hilang entah ke mana.' },
    { speaker: 'Mara', text: 'Kait perak kecil berukir "D."? Aku melihatnya di laci bengkel — tersangkut di kain lap Olan.' },
    { speaker: 'Pak Darman', text: 'Di bengkel?! Aku mencarinya seminggu! Kalau kau membawakannya kembali, Nak, aku berutang budi.', set: ['darmanWantsHook'] },
    {
      speaker: 'Mara', text: 'Aku akan mencarikannya. Tapi lentera harus menyala dulu —',
      choices: [
        { text: '"Kaitmu dulu, baru lentera. Janji."', set: ['darmanPromised'], goto: 'darman_promise' },
        { text: '"Lentera dulu. Kaitmu menyusul."', goto: 'darman_later' },
      ],
    },
  ],
  darman_promise: [
    { speaker: 'Pak Darman', text: 'Kau berjanji di depan laut, Mara. Laut mengingat janji. Begitu juga aku.', set: ['darmanWantsHook'] },
  ],
  darman_later: [
    { speaker: 'Pak Darman', text: 'Hmph. Lentera dulu, katanya. Baiklah — tapi jangan salahkan aku bila kunang-kunangku pergi tidur.', set: ['darmanWantsHook'] },
  ],
  darman_hook_returned: [
    { speaker: 'Pak Darman', text: 'Kaitku! Kau benar-benar membawanya kembali! Mara, kau menepati janji di depan laut.', set: ['hookReturned'] },
    { speaker: 'Pak Darman', text: 'Ambil Stoples Kunang-Kunang ini. Tiga kunang-kunang paling terang di Teluk Senja — mereka hanya mau ikut orang yang menepati janji.', set: ['hasJar'], give: 'fireflyJar' },
    { speaker: 'Pak Darman', text: 'Satu petunjuk gratis: bintang penunjuk malam ini ada tiga, tepat di atas menara. Nia si Penjual Tinta bisa membacanya — bila kau sudah menyalakan satu lentera untuknya.', set: ['darmanHint'] },
  ],
  darman_hook_broken_promise: [
    { speaker: 'Pak Darman', text: 'Kau berjanji, Mara — lalu datang tanpa kaitku. Laut mencatat itu.', set: ['darmanDisappointed'] },
    { speaker: 'Pak Darman', text: 'Stoples ini tetap kuberi — lentera lebih penting dari harga diriku. Tapi lain kali, jangan berjanji di depan laut.', set: ['hasJar'], give: 'fireflyJar' },
  ],
  darman_after: [
    { speaker: 'Pak Darman', text: 'Lentera tujuh dulu, Nak. Tujuh, empat, sembilan. Pasang tidak suka dibantah.', when: ['hasJar'] },
    { speaker: 'Pak Darman', text: 'Kunang-kunang itu lapar cahaya, Mara. Dekatkan stoples ke lentera dan mereka akan tahu apa yang harus dilakukan.', when: ['hasJar'] },
  ],
  darman_no_hook_yet: [
    { speaker: 'Pak Darman', text: 'Kaitku masih di bengkel, Nak. Laci Olan, kain lap biru. Bawa kembali — dan stoples ini milikmu.' },
  ],

  nia_first: [
    { speaker: 'Nia si Penjual Tinta', text: 'Mara! Malam festival tapi tintaku tak laku — siapa yang mau menulis dalam gelap?' },
    { speaker: 'Mara', text: 'Nia, aku butuh Bagan Bintangmu. Pak Darman bilang tiga bintang di atas menara menunjuk angka jam.' },
    { speaker: 'Nia si Penjual Tinta', text: 'Bagan Bintangku tidak gratis, Nak. Tapi — nyalakan satu lentera untukku, supaya aku bisa melihat tintaku sendiri, dan bagan itu milikmu.' },
    { speaker: 'Mara', text: 'Satu lentera. Tujuh, empat, atau sembilan — mana yang kau mau?' },
    { speaker: 'Nia si Penjual Tinta', text: 'Tujuh. Lentera tujuh tepat di depan lapakku. Nyalakan, dan aku akan membaca bintang untukmu.', set: ['niaWantsSeven'] },
  ],
  nia_after_seven: [
    { speaker: 'Nia si Penjual Tinta', text: 'Lihat — lapakku terang lagi! Kau menepati kata-katamu, Mara. Ini Bagan Bintangku.', set: ['niaPaid'], give: 'starChart' },
    { speaker: 'Nia si Penjual Tinta', text: 'Tiga bintang di atas menara: yang pertama menunjuk angka tujuh, kedua empat, ketiga sembilan. Sama seperti pasang. Jam Besar itu suka angka yang sama di mana-mana — putar dialnya 7, lalu 4, lalu 9.', set: ['knowsCode'] },
    { speaker: 'Nia si Penjual Tinta', text: 'Dan Mara — terima kasih. Pelabuhan mengingat malam ini.', set: ['niaKind'] },
  ],
  nia_waiting: [
    { speaker: 'Nia si Penjual Tinta', text: 'Lentera tujuh, Nak. Nyalakan dulu, baru bintang mau bicara.' },
  ],
  nia_done: [
    { speaker: 'Nia si Penjual Tinta', text: 'Tiga bintang itu masih di sana, Mara — dan sekarang dua belas lentera menemani mereka. Malam ini milikmu.', when: ['clockWound'] },
  ],

  gull_first: [
    { speaker: 'Si Camar Kuningan', text: '*KLIK-KLIK. KRAAAK.* "Tamu malam. Jam berhenti. Tiga angka. Tujuh — empat — sembilan."', set: ['gullMet'] },
    { speaker: 'Mara', text: 'Kau bisa bicara?! Kau burung jam?!' },
    { speaker: 'Si Camar Kuningan', text: '*KLIK.* "Olan membuatnya dari jam rusak dan rasa rindu. Aku mengingat setiap penjaga lentera. Kau yang keempat belas."', set: ['gullMet'] },
    { speaker: 'Si Camar Kuningan', text: '*KRAAAK.* "Dial itu macet bila kering. Minyak dulu. Baru kunci. Urutan salah — jam akan menolakmu."', set: ['gullHint'] },
  ],
  gull_after: [
    { speaker: 'Si Camar Kuningan', text: '*KLIK-KLIK.* "Minyak dulu. Baru kunci. Tujuh — empat — sembilan."', when: ['gullMet'] },
  ],
  gull_done: [
    { speaker: 'Si Camar Kuningan', text: '*KRAAAK!* "Jam berdenyut lagi! Penjaga keempat belas — namamu akan kuukir di sayapku."', when: ['clockWound'] },
  ],
};

// Hotspot: { id, scene, x, y, r, label, verb, icon, when?, look, use? }
// look: teks saat diperiksa. use: { item?, need?, deny?, ok, set?, give?, win? }
export const HOTSPOTS = [
  // ---- Bengkel Olan ----
  { id: 'olan', scene: 'workshop', x: 300, y: 470, r: 90, label: 'Master Olan', verb: 'Bicara', icon: 'npc',
    look: 'Master Olan, 71 tahun, janggut putih, kacamata retak di satu sisi. Tangannya masih stabil memegang obeng — tapi malam ini, tangannya gemetar.' },
  { id: 'workbench', scene: 'workshop', x: 640, y: 520, r: 80, label: 'Meja Kerja', verb: 'Periksa', icon: 'gear',
    look: 'Meja kerja Olan: roda gigi kuningan, obeng, dan secarik kertas — "Minyak dulu, baru kunci. Jam yang kering takkan berputar karena disuruh."' },
  { id: 'brassKeySpot', scene: 'workshop', x: 700, y: 430, r: 55, label: 'Kunci Kuningan', verb: 'Ambil', icon: 'key',
    look: 'Kunci Kuningan Jam Besar — berat, dingin, berukir camar. Gantung di paku dekat jendela.',
    take: { item: 'brassKey', needFlag: 'olanBriefed', rudeFlag: 'tookKeyRude', rudeLine: 'Kau mengambil Kunci Kuningan tanpa pamit pada Olan. Di belakangmu, kursi goyangnya berhenti bergoyang.', politeLine: 'Kau pamit pada Olan, lalu mengambil Kunci Kuningan. Beratnya pas di tanganmu.' } },
  { id: 'oilCanSpot', scene: 'workshop', x: 830, y: 500, r: 55, label: 'Kaleng Minyak Paus', verb: 'Ambil', icon: 'oil',
    look: 'Kaleng Minyak Paus murni. Bau laut dan lemak — persis bau bengkel ini sejak kau kecil.',
    take: { item: 'oilCan', line: 'Kau mengambil Kaleng Minyak Paus. Olan mengangguk dari kursinya: "Roda gigi kering bernyanyi bila diberi itu."' } },
  { id: 'tideChartSpot', scene: 'workshop', x: 1020, y: 300, r: 60, label: 'Bagan Pasang', verb: 'Baca', icon: 'scroll',
    look: 'Bagan Pasang Olan, tinta biru di kertas kuning: "PASANG MENYEBUT URUTAN — TUJUH, EMPAT, SEMBILAN. Lentera yang salah urutan akan padam lagi."',
    read: { set: ['knowsTide'], line: 'Kau membaca Bagan Pasang: TUJUH, EMPAT, SEMBILAN. Urutan lentera. Kau mencatatnya di jurnal.' } },
  { id: 'drawerSpot', scene: 'workshop', x: 470, y: 540, r: 55, label: 'Laci Bengkel', verb: 'Buka', icon: 'box',
    look: 'Laci bengkel: kain lap biru, dan — tersangkut di lipatannya — sebuah kait pancing perak kecil berukir "D."',
    take: { item: 'fishHook', needFlag: 'darmanWantsHook', denyLine: 'Laci ini penuh kain lap dan perkakas. Ada kait pancing perak di sini — tapi milik siapa? Kau belum tahu. Sebaiknya tanyakan dulu pada yang kehilangan.', line: 'Kau menemukan Kait Pancing Darman di laci! Tersangkut di kain lap biru, persis seperti kata Pak Darman.' } },
  { id: 'doorToPier', scene: 'workshop', x: 1180, y: 470, r: 70, label: 'Pintu ke Dermaga', verb: 'Pergi', icon: 'door',
    look: 'Pintu kayu ke Dermaga Teluk Senja. Dari celahnya masuk angin laut dan bau ikan asin.' },

  // ---- Dermaga ----
  { id: 'darman', scene: 'pier', x: 250, y: 480, r: 90, label: 'Pak Darman', verb: 'Bicara', icon: 'npc',
    look: 'Pak Darman, nelayan 60 tahun, topi jerami, kemeja garis. Jaringnya kosong malam ini — ikan takut pada gelap.' },
  { id: 'nia', scene: 'pier', x: 1010, y: 470, r: 90, label: 'Nia si Penjual Tinta', verb: 'Bicara', icon: 'npc',
    look: 'Nia, 34 tahun, syal kepala ungu, celemek bernoda tinta tujuh warna. Lapaknya gelap — ia tak bisa melihat tintanya sendiri.' },
  { id: 'lantern7', scene: 'pier', x: 560, y: 300, r: 60, label: 'Lentera 7', verb: 'Nyalakan', icon: 'flame', lantern: 7,
    look: 'Lentera 7 — tiang kuningan di depan lapak Nia. Padam. Di dalamnya, sumbu menunggu api.' },
  { id: 'lantern4', scene: 'pier', x: 800, y: 300, r: 60, label: 'Lentera 4', verb: 'Nyalakan', icon: 'flame', lantern: 4,
    look: 'Lentera 4 — tiang kuningan di tengah dermaga. Padam. Angin laut berdesir lewat kacanya yang kosong.' },
  { id: 'lantern9', scene: 'pier', x: 420, y: 250, r: 55, label: 'Lentera 9', verb: 'Nyalakan', icon: 'flame', lantern: 9,
    look: 'Lentera 9 — tiang kuningan di ujung dermaga. Padam. Paling dekat dengan laut, paling jauh dari cahaya.' },
  { id: 'boat', scene: 'pier', x: 1080, y: 330, r: 80, label: 'Kapal SRI WIDURI', verb: 'Periksa', icon: 'boat',
    look: 'Kapal SRI WIDURI — perahu kayu terakhir yang belum berlayar malam ini. Nakhoda di geladak melambai: "Lentera, Nak Mara! Kami menunggu lentera!"' },
  { id: 'crates', scene: 'pier', x: 210, y: 545, r: 55, label: 'Peti Ikan', verb: 'Periksa', icon: 'box',
    look: 'Peti ikan kosong. Di tutupnya, seseorang mengukir: "LAUT MENGINGAT JANJI — 1964".' },
  { id: 'doorToLighthouse', scene: 'pier', x: 720, y: 510, r: 70, label: 'Jalan ke Mercusuar', verb: 'Pergi', icon: 'door',
    look: 'Jalan batu menanjak ke Mercusuar Teluk Senja. Di puncaknya, Jam Besar menunggu — berhenti di 23:58.' },
  { id: 'doorToWorkshop', scene: 'pier', x: 90, y: 470, r: 60, label: 'Kembali ke Bengkel', verb: 'Pergi', icon: 'door',
    look: 'Jalan pulang ke Bengkel Olan — jendela kuningnya satu-satunya cahaya di malam ini.' },

  // ---- Mercusuar ----
  { id: 'gull', scene: 'lighthouse', x: 950, y: 420, r: 80, label: 'Si Camar Kuningan', verb: 'Bicara', icon: 'npc',
    look: 'Si Camar Kuningan — burung jam buatan Olan dari roda gigi rusak dan rasa rindu. Matanya menyala kuning. Ia mengingat setiap Penjaga Lentera.' },
  { id: 'grandClock', scene: 'lighthouse', x: 560, y: 345, r: 130, label: 'Jam Besar Mercusuar', verb: 'Periksa', icon: 'clock',
    look: 'Jam Besar Mercusuar — kuningan dan kaca, jarum berhenti di 23:58. Tiga dial kecil di bawahnya: angka-angka pasang. Di balik panelnya, roda gigi kering menunggu minyak.' },
  { id: 'clockDials', scene: 'lighthouse', x: 560, y: 495, r: 120, label: 'Tiga Dial Jam', verb: 'Putar', icon: 'dial',
    look: 'Tiga dial kuningan. Masing-masing berputar 0–9. Di atasnya terukir: "PASANG MENYEBUT URUTAN."' },
  { id: 'clockGears', scene: 'lighthouse', x: 780, y: 555, r: 70, label: 'Roda Gigi Jam', verb: 'Minyaki', icon: 'gear',
    look: 'Roda gigi Jam Besar — kering, berdebu, diam. Tanpa minyak, kunci sebesar apa pun takkan memutarnya.' },
  { id: 'lampRoom', scene: 'lighthouse', x: 220, y: 300, r: 80, label: 'Lampu Mercusuar', verb: 'Periksa', icon: 'flame',
    look: 'Lampu Mercusuar — lensa raksasa yang gelap malam ini. Bila Jam Besar berdenyut lagi, lampu ini akan menyala dan kapal-kapal pulang.' },
  { id: 'stairsDown', scene: 'lighthouse', x: 1160, y: 500, r: 70, label: 'Tangga ke Dermaga', verb: 'Pergi', icon: 'door',
    look: 'Tangga batu melingkar turun ke Dermaga. Angin laut naik dari bawah, membawa bau garam.' },
];

export const LANTERN_LINES = {
  wrongOrder: 'Kunang-kunang berputar bingung, lalu kembali ke stoples. Lentera ini bukan gilirannya — pasang menyebut urutan: tujuh, empat, sembilan.',
  noJar: 'Lentera ini padam, dan tanganmu kosong. Kau butuh cahaya hidup — kunang-kunang, mungkin. Pak Darman di dermaga memelihara yang paling terang.',
  noTide: 'Kau mengangkat tangan ke lentera — tapi urutan apa? Bagan Pasang di bengkel Olan pasti menyebutnya. Sebaiknya kau membacanya dulu.',
  lit: (n) => `Kunang-kunang melesat dari stoples, berputar tiga kali, dan — NYALA! Lentera ${n} menyala kuning hangat. Di kejauhan, seseorang bersorak.`,
  already: (n) => `Lentera ${n} sudah menyala, hangat dan tenang. Cahayanya memantul di air seperti koin emas.`,
  niaGift: 'Nia menepuk tangan: "Lentera tujuh! Lapakku terang lagi!" Ia menyelipkan Bagan Bintang ke tanganmu.',
};

export const DIAL_LINES = {
  needCode: 'Dial-dial itu berputar, tapi ke angka berapa? Tiga bintang di atas menara menunjuk angkanya — Nia si Penjual Tinta bisa membacanya. Atau Bagan Pasang di bengkel.',
  set: (vals) => `Kau memutar dial: ${vals[0]} — ${vals[1]} — ${vals[2]}. Dari dalam jam, terdengar bunyi KLIK yang dalam.`,
  wrong: 'Dial berputar — lalu terdengar bunyi KRAK yang salah. Jam menolak angka itu. Tujuh, empat, sembilan: pasang tak pernah berbohong.',
  open: 'KLIK-KLIK-KLIK. Panel jam terbuka! Roda gigi di dalamnya terlihat — kering dan berdebu, menunggu minyak.',
};

export const WIN_TEXT = {
  title: 'TENGAH MALAM — LENTERA MENYALA',
  lines: [
    'Kunci berputar. Minyak bernyanyi. Jam Besar berdenyut — DONG. DONG. DONG.',
    'Dua belas lentera Teluk Senja menyala serentak, dan dari laut, kapal-kapal menyalakan lampunya sebagai jawaban.',
    'SRI WIDURI membunyikan klaksonnya. Nia menari di lapaknya. Pak Darman mengangkat kaitnya ke langit.',
    'Si Camar Kuningan mengepakkan sayap kuningan: "Penjaga keempat belas — namamu kuukir di sayapku."',
    'Mara si Magang Jam kini Mara si Penjaga Lentera. Pelabuhan mengingat — dan malam ini, ia mengingatmu dengan baik.',
  ],
};

export const JOURNAL_INTRO = 'Jurnal Mara — malam Festival Lentera. Tulis petunjuk di sini, supaya pelabuhan tak perlu mengulanginya.';
export const JOURNAL_HINTS = {
  knowsTide: 'Bagan Pasang: lentera menyala berurutan — TUJUH, EMPAT, SEMBILAN.',
  knowsCode: 'Bagan Bintang: dial Jam Besar diputar 7, lalu 4, lalu 9.',
  darmanHint: 'Pak Darman: tiga bintang di atas menara menunjuk angka jam. Nia bisa membacanya.',
  gullHint: 'Si Camar Kuningan: minyak dulu, baru kunci. Urutan salah — jam menolak.',
  hookReturned: 'Kait Darman kembali. Ia memberimu Stoples Kunang-Kunang.',
  niaPaid: 'Nia memberimu Bagan Bintang setelah lentera tujuh menyala.',
};
