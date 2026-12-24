// ============================================================
// ISI PORTOFOLIO: satu sumber untuk kartu di hero, daftar proyek, dan foto.
// Semua fakta diambil dari CV dan portofolio Canva milik Dzikra. Jangan menambah fakta di sini.
// ============================================================

// Dua bahasa: tiap teks berupa { id: "...", en: "..." }. Teks Indonesia = sumber asli dari CV/Canva.

// keterangan tiap foto di folder foto/ (nama file tanpa .webp)
export const FOTO = {
  "line-follower":          { id: "Rakitan mobil line follower untuk lomba", en: "Line follower car built for a competition" },
  "sensor-line-follower":   { id: "Sensor line follower yang dipasang di mobilnya", en: "Line follower sensor mounted on the car" },
  "transporter":            { id: "Rakitan mobil transporter untuk lomba", en: "Transporter car built for a competition" },
  "oled-mata":              { id: "Animasi mata dan ekspresi di layar OLED", en: "Animated eyes and expressions on an OLED screen" },
  "lambung-kapal":          { id: "Desain 3D lambung kapal (masih mentah)", en: "3D design of a ship hull (early draft)" },
  "onshape-gelas":          { id: "Latihan model 3D di Onshape", en: "3D modeling practice in Onshape" },
  "rangkaian-sensor-esp32": { id: "Rangkaian uji sensor di ESP32", en: "Sensor test circuit on an ESP32" },
  "ui-aplikasi":            { id: "Desain UI aplikasi layanan kesehatan", en: "UI design for a healthcare service app" },
  "ui-alur":                { id: "Alur layar aplikasi", en: "App screen flow" },
  "logo-technofest":        { id: "Logo Technofest", en: "Technofest logo" },
  "poster-aksara-lansia":   { id: "Poster Aksara Lansia 2026", en: "Aksara Lansia 2026 poster" },
  "ecobrik":                { id: "Kepanitiaan ECOBRIK", en: "ECOBRIK committee" },
  "pengmas-lansia":         { id: "Pengabdian masyarakat untuk lansia", en: "Community service for the elderly" },
  "profil":                 { id: "Dzikra Al Aziz", en: "Dzikra Al Aziz" },
  "buku":                   { id: "Buku Bekal Orang-Orang Shalih, UMSU Press (2025)", en: "The book Bekal Orang-Orang Shalih, UMSU Press (2025)" },
  "asisten-lab":            { id: "Bersama asisten praktikum Laboratorium Dasar Komputer", en: "With the Basic Computing Lab teaching assistants" },
  "lab-daskom":             { id: "Keluarga besar Laboratorium Dasar Komputer", en: "The Basic Computing Laboratory family" },
  "prada":                  { id: "Panitia PRADA (Pejuang Ramadan & Iduladha)", en: "PRADA committee (Ramadan & Eid al-Adha)" },
  "ldk":                    { id: "Lembaga Dakwah Kampus Al-Fath, staf media", en: "LDK Al-Fath campus da'wah organization, media staff" },
  "dkm":                    { id: "Pengurus DKM Masjid Syamsul Ulum", en: "DKM Masjid Syamsul Ulum mosque board" },
  "mtq":                    { id: "Panitia MTQ Tel-U 2026, divisi media", en: "MTQ Tel-U 2026 committee, media division" },
  "pengmas-pesantren":      { id: "Pengabdian masyarakat di pondok pesantren: edukasi makanan sehat", en: "Community service at an Islamic boarding school: healthy food education" },
  "tpa":                    { id: "Mengajar baca-tulis Al-Qur'an di TPA (2025)", en: "Teaching Qur'an reading & writing at a TPA (2025)" },
};

// proyek dengan "batu" ikut tampil di tumpukan kartu hero
export const PROYEK = [
  { id: "ppg", batu: "lumen", meta: { id: "PPG · 2026 · MATLAB", en: "PPG · 2026 · MATLAB" },
    judulKartu: { id: "Tekanan Darah", en: "Blood Pressure" }, subKartu: { id: "Dibaca dari sinyal PPG.", en: "Read from the PPG signal." },
    judul: { id: "Tekanan darah dari sinyal PPG", en: "Blood pressure from PPG signals" },
    isi: { id: "Mereplikasi paper benchmark PPG-BP (Scientific Data) di MATLAB, lalu bersama kelompok mengklasifikasi tekanan darah jadi tiga kelas, yaitu normal, prehipertensi, dan hipertensi, dari 619 potongan sinyal PPG (125 Hz).",
           en: "Replicated the PPG-BP benchmark paper (Scientific Data) in MATLAB, then with my group classified blood pressure into three classes (normal, prehypertension, hypertension) from 619 PPG segments (125 Hz)." },
    tag: { id: ["MATLAB", "pengolahan sinyal", "kNN · SVM · Random Forest"], en: ["MATLAB", "signal processing", "kNN · SVM · Random Forest"] },
    status: { id: "Mata kuliah Pengolahan Data Biomedis · masih dikerjakan", en: "Biomedical Data Processing course · in progress" } },
  { id: "tensimeter", batu: "sonus", meta: { id: "Fisika Biomedis · 2026 · tim 4 orang", en: "Biomedical Physics · 2026 · team of 4" },
    judulKartu: { id: "Tensimeter", en: "BP Monitors" }, subKartu: { id: "Digital vs manual, dicek di rumah sakit.", en: "Digital vs manual, checked at a hospital." },
    judul: { id: "Tensimeter & stetoskop: dari rumah sakit ke makalah", en: "Blood pressure monitors & stethoscopes: from hospital to paper" },
    isi: { id: "Kami mengunjungi RSUD Welas Asih, mewawancarai perawat, dan membandingkan tensimeter digital (osilometri, Omron HBP-1120) dengan tensimeter aneroid + stetoskop (metode Korotkoff) dari sudut pandang fisika.",
           en: "We visited RSUD Welas Asih hospital, interviewed nurses, and compared a digital monitor (oscillometric, Omron HBP-1120) with an aneroid monitor + stethoscope (Korotkoff method) from a physics perspective." },
    tag: { id: ["fisika biomedis", "kunjungan rumah sakit", "kerja tim"], en: ["biomedical physics", "hospital visit", "teamwork"] },
    status: { id: "Tugas besar Fisika Biomedis · 2026", en: "Biomedical Physics major assignment · 2026" } },
  { id: "robot", batu: "tonus", meta: { id: "Robotika · Ichibot · ITS 2026", en: "Robotics · Ichibot · ITS 2026" },
    judulKartu: { id: "Robot Beroda", en: "Wheeled Robots" }, subKartu: { id: "Line follower dan transporter.", en: "Line follower and transporter." },
    judul: { id: "Robot beroda: line follower, transporter, ESP32", en: "Wheeled robots: line follower, transporter, ESP32" },
    isi: { id: "Merakit mobil line follower beserta sensornya dan mobil transporter untuk lomba Ichibot di ITS. Sekarang sedang merakit robot 4 motor berbasis ESP32 dengan driver L293D, dikendalikan langsung dari gamepad.",
           en: "Built a line follower car with its sensors and a transporter car for the Ichibot contest at ITS. Now building a 4-motor ESP32 robot with an L293D driver, controlled directly from a gamepad." },
    tag: { id: ["Ichibot", "ESP32", "Arduino", "motor DC"], en: ["Ichibot", "ESP32", "Arduino", "DC motors"] },
    status: { id: "Peserta lomba Ichibot ITS 2026 · robot ESP32 masih dirakit", en: "Ichibot ITS 2026 competitor · ESP32 robot in progress" },
    foto: ["line-follower", "sensor-line-follower", "transporter"] },
  { id: "sensor", meta: { id: "Elektronika · ESP32", en: "Electronics · ESP32" },
    judul: { id: "Rangkaian uji sensor di ESP32", en: "Sensor test circuit on ESP32" },
    isi: { id: "Merangkai dan mencoba beberapa sensor sekaligus di ESP32, misalnya sensor suhu-kelembapan, sensor kualitas udara, dan mikrofon digital, sebagai bekal untuk alat kesehatan berikutnya.",
           en: "Wired up and tested several sensors at once on an ESP32, such as temperature-humidity, air quality, and a digital microphone, as groundwork for future health devices." },
    tag: { id: ["ESP32", "sensor", "breadboard"], en: ["ESP32", "sensors", "breadboard"] },
    status: { id: "Eksplorasi pribadi", en: "Personal exploration" },
    foto: ["rangkaian-sensor-esp32"] },
  { id: "oled", batu: "alfa", meta: { id: "Elektronika · iseng", en: "Electronics · for fun" },
    judulKartu: { id: "Mata OLED", en: "OLED Eyes" }, subKartu: { id: "Layar kecil yang berekspresi.", en: "A tiny screen with expressions." },
    judul: { id: "Mata animasi di OLED", en: "Animated eyes on an OLED" },
    isi: { id: "Layar OLED kecil yang menampilkan mata beranimasi lengkap dengan ekspresinya, dirangkai di breadboard bersama mikrokontroler.",
           en: "A small OLED screen showing animated eyes with expressions, wired on a breadboard with a microcontroller." },
    tag: { id: ["OLED", "mikrokontroler", "breadboard"], en: ["OLED", "microcontroller", "breadboard"] },
    status: { id: "Proyek iseng", en: "Side project" },
    foto: ["oled-mata"] },
  { id: "desain-3d", batu: "spira", meta: { id: "Desain 3D · Onshape", en: "3D Design · Onshape" },
    judulKartu: { id: "Desain 3D", en: "3D Design" }, subKartu: { id: "Lambung kapal di Onshape.", en: "A ship hull in Onshape." },
    judul: { id: "Desain 3D di Onshape", en: "3D design in Onshape" },
    isi: { id: "Membuat model 3D di Onshape, mulai dari latihan bentuk sederhana sampai rancangan lambung kapal yang masih tahap awal.",
           en: "Creating 3D models in Onshape, from simple shape exercises to an early-stage ship hull design." },
    tag: { id: ["Onshape", "desain 3D"], en: ["Onshape", "3D design"] },
    status: { id: "Masih tahap awal", en: "Early stage" },
    foto: ["lambung-kapal", "onshape-gelas"] },
  { id: "desain", meta: { id: "UI/UX · media", en: "UI/UX · media" },
    judul: { id: "Desain UI dan media", en: "UI and media design" },
    isi: { id: "Merancang tampilan aplikasi layanan kesehatan, serta membuat logo dan poster untuk kepanitiaan, salah satunya sebagai ketua divisi media Technofest Al-Fath FTE 2026.",
           en: "Designing a healthcare service app interface, and making logos and posters for committees, including as head of the media division at Technofest Al-Fath FTE 2026." },
    tag: { id: ["UI/UX", "Figma", "Canva"], en: ["UI/UX", "Figma", "Canva"] },
    status: { id: "Desain aplikasi dan kepanitiaan", en: "App design and committee work" },
    foto: ["ui-aplikasi", "ui-alur", "logo-technofest", "poster-aksara-lansia"] },
  { id: "atlas", batu: "cor", meta: { id: "Web · Three.js · PhysioNet", en: "Web · Three.js · PhysioNet" },
    judulKartu: { id: "Atlas Sinyal", en: "Signal Atlas" }, subKartu: { id: "Enam sinyal tubuh asli jadi batu.", en: "Six real body signals turned into stones." },
    judul: { id: "Atlas Sinyal Tubuh", en: "Body Signal Atlas" },
    isi: { id: "Situs ini sendiri. Enam rekaman sinyal tubuh asli dari PhysioNet (EKG, PPG, EMG, EEG, napas, suara jantung) diolah dengan Python, lalu diwujudkan jadi batu 3D yang berdenyut mengikuti datanya.",
           en: "This site itself. Six real body-signal recordings from PhysioNet (ECG, PPG, EMG, EEG, respiration, heart sound) processed in Python, then turned into 3D stones that pulse with their data." },
    tag: { id: ["Three.js", "Python", "PhysioNet"], en: ["Three.js", "Python", "PhysioNet"] },
    status: { id: "Lihat semua batunya di halaman atlas", en: "See all the stones on the atlas page" }, tautan: "atlas.html" },
];

// foto yang bermunculan di bagian "Sekilas": [nama, kiri %, atas %, lebar px, kecepatan parallax]
// foto bagian "Sekilas", urut sesuai giliran muncul: [nama foto, lebar di laptop (px)]
export const SEKILAS = [
  ["line-follower", 260], ["lab-daskom", 340], ["oled-mata", 220], ["prada", 320],
  ["buku", 200], ["asisten-lab", 230], ["transporter", 250], ["ldk", 230],
  ["ecobrik", 230], ["dkm", 300], ["ui-aplikasi", 180], ["mtq", 210],
  ["pengmas-lansia", 220], ["pengmas-pesantren", 300], ["tpa", 300],
];

// warna tiap bagian: dasar gelap + dua cahaya lembut. Saat scroll, warnanya bercampur halus.
// Semua tetap gelap (aturan desain: teal/periwinkle tidak boleh jadi latar besar).
export const SUASANA = {
  // dipertegas 2026-12-24: tiap bagian beda jelas (tetap gelap), cahaya lebih terasa
  hero:       { dasar: [20, 58, 78],  c1: [95, 227, 207],  c1a: 0.16, c2: [142, 156, 255], c2a: 0.12 },
  sekilas:    { dasar: [14, 28, 64],  c1: [142, 156, 255], c1a: 0.24, c2: [95, 227, 207],  c2a: 0.08 },
  proyek:     { dasar: [8, 30, 46],   c1: [95, 227, 207],  c1a: 0.14, c2: [70, 90, 200],   c2a: 0.18 },
  tentang:    { dasar: [34, 22, 66],  c1: [170, 140, 255], c1a: 0.24, c2: [150, 36, 64], c2a: 0.08 },
  pengalaman: { dasar: [10, 46, 44],  c1: [95, 227, 180],  c1a: 0.20, c2: [142, 156, 255], c2a: 0.08 },
  kontak:     { dasar: [5, 10, 20],   c1: [95, 227, 207],  c1a: 0.10, c2: [150, 36, 64], c2a: 0.07 },
};

// suasana tema terang: dasar putih kebiruan yang beda tipis tiap bagian, cahaya memakai warna aksen versi gelap
export const SUASANA_TERANG = {
  hero:       { dasar: [232, 244, 246], c1: [14, 148, 136],  c1a: 0.10, c2: [76, 89, 209],  c2a: 0.08 },
  sekilas:    { dasar: [232, 236, 250], c1: [76, 89, 209],   c1a: 0.14, c2: [14, 148, 136], c2a: 0.05 },
  proyek:     { dasar: [238, 245, 247], c1: [14, 148, 136],  c1a: 0.09, c2: [70, 90, 200],  c2a: 0.10 },
  tentang:    { dasar: [240, 235, 250], c1: [120, 90, 220],  c1a: 0.14, c2: [158, 47, 74],  c2a: 0.07 },
  pengalaman: { dasar: [233, 245, 240], c1: [14, 148, 110],  c1a: 0.12, c2: [76, 89, 209],  c2a: 0.06 },
  kontak:     { dasar: [245, 246, 249], c1: [14, 148, 136],  c1a: 0.07, c2: [158, 47, 74],  c2a: 0.06 },
};
