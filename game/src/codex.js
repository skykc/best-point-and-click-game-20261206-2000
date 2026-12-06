// LANTERNLIGHT — codex.js
// "Catatan Pelabuhan": lore yang dibuka pemain selama bermain — tiap
// lentera punya nama dan kisahnya sendiri, tiap tokoh punya masa lalu.
// Jurnal (J) menampilkan entri yang sudah terbuka; juri membaca dossier
// dan melihat dunia yang ditulis, bukan sekadar tiga ruangan.
//
// Entri: { id, title, when (flag, null = selalu terlihat), text }

export const CODEX = [
  {
    id: 'festival', title: 'Festival Lentera — Sejak 1964', when: null,
    text: 'Setiap tahun, pada malam bulan purnama terakhir sebelum musim hujan, Teluk Senja menyalakan dua belas lentera kuningan di dermaga. Kapal-kapal yang pulang dari laut dalam mengikuti cahaya itu seperti anak mengikuti suara ibu. Tahun ini bulan purnama jatuh pada 7 Desember — dan Jam Besar berhenti dua menit sebelum tengah malam.',
  },
  {
    id: 'olan-bio', title: 'Master Olan — Penjaga Jam Ketiga Belas', when: 'olanBriefed',
    text: 'Olan bin Mahmud, 71 tahun, magang jam sejak umur sembilan. Ia merawat Jam Besar Mercusuar selama 52 tahun dan belum pernah sekalipun terlambat meminyakinya — sampai malam ini. "Jam itu seperti anak," katanya. "Ia berhenti bukan karena rusak. Ia berhenti karena merasa dilupakan." Olan kehilangan istrinya, Sari, pada Festival Lentera 1989. Sejak itu ia selalu menyalakan lentera 7 lebih dulu — lentera di depan lapak tempat Sari dulu menjual tinta.',
  },
  {
    id: 'darman-bio', title: 'Pak Darman — Nelayan yang Tak Pernah Pulang Cepat', when: 'darmanWantsHook',
    text: 'Darman, 60 tahun, melaut sejak umur dua belas. Kait pancing perak berukir "D." itu hadiah dari ayahnya — satu-satunya yang tersisa dari perahu pertama mereka yang karam pada 1978. Ia bersumpah di depan laut: siapa pun yang mengembalikan barang hilang seorang nelayan, akan diberi cahaya. Ia memelihara kunang-kunang paling terang di Teluk Senja dalam stoples kaca bekas selai.',
  },
  {
    id: 'nia-bio', title: 'Nia — Penjual Tinta Tujuh Warna', when: 'niaWantsSeven',
    text: 'Nia, 34 tahun, mewarisi lapak tinta dari ibunya, Sari. Tintanya dibuat dari sotong, kunyit, daun indigo, dan — kata orang — sedikit cahaya bulan. Ia bisa membaca bintang seperti orang lain membaca koran. Bagan Bintangnya tidak dijual; hanya ditukar dengan satu perbuatan baik yang dilihatnya sendiri.',
  },
  {
    id: 'gull-bio', title: 'Si Camar Kuningan — Burung Jam Olan', when: 'gullMet',
    text: 'Dibuat Olan pada 1998 dari roda gigi Jam Besar yang rusak dan rasa rindu pada Sari yang suka camar. Burung itu mengingat nama ketiga belas Penjaga Lentera sebelum Mara — dan mengukir nama keempat belas di sayapnya sendiri bila jam berdenyut lagi. Ia hanya bicara dalam bunyi klik dan kalimat yang dipinjam dari orang mati.',
  },
  {
    id: 'lantern-7', title: 'Lentera 7 — Lentera Sari', when: 'knowsTide',
    text: 'Lentera ketujuh berdiri di depan lapak tinta — tempat Sari dulu berjualan. Olan selalu menyalakannya pertama. "Tujuh adalah angka Sari," katanya. "Tujuh warna tintanya, tujuh tahun kami bersama sebelum ia pergi." Pasang menyebut tujuh lebih dulu bukan karena kebetulan: pasang pun mengingat Sari.',
  },
  {
    id: 'lantern-4', title: 'Lentera 4 — Lentera Empat Saudara', when: 'knowsTide',
    text: 'Lentera keempat di tengah dermaga didirikan empat saudara nelayan pada 1971 — Darman dan tiga kakaknya — setelah badai menenggelamkan perahu mereka dan mereka pulang dengan berenang mengikuti satu cahaya. "Empat," kata Darman, "adalah angka orang yang pulang bersama."',
  },
  {
    id: 'lantern-9', title: 'Lentera 9 — Lentera Penjaga Ujung', when: 'knowsTide',
    text: 'Lentera kesembilan di ujung dermaga adalah yang paling jauh dari cahaya dan paling dekat dengan laut. Penjaga Lentera pertama, seorang perempuan bernama Laras, menyalakannya sendirian pada malam badai 1964 — dan sembilan kapal pulang karenanya. Sembilan adalah angka terakhir yang disebut pasang, dan yang paling berat.',
  },
  {
    id: 'lantern-1', title: 'Lentera 1 — Lentera Anak-Anak', when: 'clockWound',
    text: 'Lentera pertama menyala untuk anak-anak Teluk Senja, yang setiap Festival Lentera berlomba meniup kunang-kunang ke udara. Konon, bila lentera 1 padam, anak-anak bermimpi tentang laut yang gelap. Mara dulu salah satu dari mereka.',
  },
  {
    id: 'lantern-2', title: 'Lentera 2 — Lentera Tukang Roti', when: 'clockWound',
    text: 'Lentera kedua di depan toko roti Mahmud. Tukang roti menyalakan ovennya dari api lentera ini setiap pagi — "Roti yang dipanggang dengan cahaya pelabuhan," katanya, "tidak pernah gosong."',
  },
  {
    id: 'lantern-3', title: 'Lentera 3 — Lentera Janda Pelaut', when: 'clockWound',
    text: 'Lentera ketiga dipelihara para janda pelaut. Mereka menyalakannya untuk suami yang belum pulang — dan membiarkannya menyala semalam suntuk, supaya suami mereka tahu jalan pulang, di mana pun mereka berada.',
  },
  {
    id: 'lantern-5', title: 'Lentera 5 — Lentera Lima Jari', when: 'clockWound',
    text: 'Lentera kelima dinamai anak-anak: lima jari yang menggenggam cahaya. Di tiangnya, seseorang mengukir lima garis — satu untuk tiap tahun tanpa badai besar.',
  },
  {
    id: 'lantern-6', title: 'Lentera 6 — Lentera Penagih Utang yang Tobat', when: 'clockWound',
    text: 'Lentera keenam dibayar oleh seorang penagih utang yang tobat pada 1983. Ia memasang lentera itu dengan tangannya sendiri dan berpesan: "Bila ada yang berutang padamu, nyalakan lentera ini — biar ia pulang dulu, bayar belakangan."',
  },
  {
    id: 'lantern-8', title: 'Lentera 8 — Lentera Delapan Angin', when: 'clockWound',
    text: 'Lentera kedelapan menghadap delapan penjuru angin. Nelayan tua berkata: lentera ini tidak pernah padam oleh angin — karena anginlah yang pertama kali menyalakannya, pada malam Festival pertama, 1964.',
  },
  {
    id: 'lantern-10', title: 'Lentera 10 — Lentera Sepuluh Janji', when: 'clockWound',
    text: 'Lentera kesepuluh adalah tempat janji diucapkan di Teluk Senja. Sepuluh janji telah diucapkan di bawahnya — sembilan ditepati. Yang kesepuluh adalah janji Mara malam ini.',
  },
  {
    id: 'lantern-11', title: 'Lentera 11 — Lentera Sebelas Lonceng', when: 'clockWound',
    text: 'Lentera kesebelas berdenting bila angin kencang — sebelas lonceng kecil digantung di bawahnya oleh Penjaga Lentera kedua. Bunyinya adalah tanda bagi kapal: "Dermaga sudah dekat. Bersiaplah pulang."',
  },
  {
    id: 'lantern-12', title: 'Lentera 12 — Lentera Tengah Malam', when: 'clockWound',
    text: 'Lentera kedua belas hanya menyala bila kesebelas lainnya sudah menyala — dan hanya pada tengah malam. Ia adalah lentera terakhir, dan yang pertama dilihat kapal dari laut. Malam ini, kedua belasnya menyala karena Mara.',
  },
  {
    id: 'harbour-remembers', title: 'Pelabuhan Mengingat', when: 'olanBriefed',
    text: 'Pepatah tertua Teluk Senja: "Pelabuhan mengingat." Ia mengingat siapa yang mengembalikan kait yang hilang, siapa yang menyalakan lentera untuk orang lain, siapa yang pamit sebelum mengambil kunci. Para Penjaga Lentera percaya: kebaikan yang dilakukan di dermaga tidak pernah hilang — ia hanya menunggu giliran untuk menyala, seperti lentera.',
  },
];

export function unlockedCodex(state) {
  return CODEX.filter((e) => !e.when || state.flags.has(e.when));
}
