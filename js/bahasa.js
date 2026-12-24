// ============================================================
// DUA BAHASA (EN / ID)
// - Teks bahasa Indonesia tetap ditulis di index.html. Elemen yang bisa diterjemahkan diberi
//   data-t="kunci" (isi), data-t-aria="kunci" (aria-label), atau data-t-alt="kunci" (alt gambar).
//   Saat pertama dimuat, teks Indonesia aslinya disimpan, jadi tidak perlu ditulis dua kali.
// - Terjemahan Inggris teks statis ada di EN di bawah.
// - Teks buatan JavaScript (proyek, keterangan foto) memakai objek { id, en } dari isi.js,
//   didaftarkan lewat kata(), lalu ikut berganti saat bahasa diganti.
// Bawaan: bahasa Inggris. Pilihan pengunjung disimpan di localStorage.
// ============================================================
const SIMPAN = "bahasa";
export let BAHASA = (() => { try { return localStorage.getItem(SIMPAN) || "en"; } catch { return "en"; } })();

// ambil teks sesuai bahasa: objek {id, en} (boleh berisi daftar) atau teks biasa
export const t = (x) => (x && typeof x === "object" && !Array.isArray(x) ? (x[BAHASA] ?? x.id) : x);

// daftarkan teks buatan JavaScript; hasilnya kunci untuk data-t / data-t-aria / data-t-alt
const TERDAFTAR = {};
let nomor = 0;
export function kata(obj) {
  const k = `_${nomor++}`;
  TERDAFTAR[k] = obj;
  return k;
}

const EN = {
  judul: "Dzikra Al Aziz · Biomedical Engineering",
  deskripsi: "Portfolio of Dzikra Al Aziz, Biomedical Engineering student at Telkom University. Body-signal projects, robots, electronics, and design.",
  "intro.sumber": "MIT-BIH · record 100 · 360 Hz",
  "intro.sub": "Biomedical Engineering · Telkom University",
  "intro.lewati": 'Skip intro <span aria-hidden="true">→</span>',
  "jalur.aria": "Position on page",
  "jalur.awal": "Start", "jalur.sekilas": "Glimpse", "jalur.proyek": "Projects",
  "jalur.tentang": "About", "jalur.pengalaman": "Experience", "jalur.kontak": "Contact",
  "menu.aria": "Main menu",
  "menu.proyek": "Projects", "menu.tentang": "About", "menu.pengalaman": "Experience", "menu.kontak": "Contact",
  "hero.judul": 'Reading body signals,<br><span class="redup">building small devices.</span>',
  "hero.sub": "<b>Biomedical Engineering student</b> at Telkom University, Bandung. I want to build health technology that people can actually use, from processing the signals to assembling the device.",
  "hero.lihat": "See projects", "hero.hubungi": "Get in touch",
  "hero.tumpukan": "Selected projects", "hero.mundur": "Previous project", "hero.maju": "Next project",
  "sekilas.label": "AT A GLANCE",
  "sekilas.judul": 'From the workbench to working with <em class="hangat">lots of people</em>.',
  "proyek.label": "PROJECTS",
  "proyek.judul": 'What I have built and am <em class="hangat">still</em> building',
  "tentang.label": "ABOUT",
  "tentang.judul": 'A little about <em class="hangat">me</em>',
  "tentang.fotoAria": "Enlarge photo of Dzikra Al Aziz",
  "tentang.fotoAlt": "Photo of Dzikra Al Aziz",
  "tentang.isi": "I'm Dzikra Al Aziz, an active Biomedical Engineering student at Telkom University with a strong drive to learn and grow. I believe education is the key to making a real difference for society. With organizational experience since school, I try to balance academic and social skills.",
  "tentang.s1": "Bachelor of Biomedical Engineering, Telkom University",
  "tentang.s1ket": "Biomedical systems analysis, medical device engineering, and the meeting point of engineering and medicine.",
  "tentang.ma": "MA Pondok Pesantren Muhammadiyah Kwala Madu (Islamic senior high school), science track",
  "tentang.maket": "Shaped a logical, analytical way of thinking and comfort with scientific challenges.",
  "pengalaman.label": "EXPERIENCE &amp; ACHIEVEMENTS",
  "pengalaman.judul": 'Learning, teaching, and <em class="hangat">getting involved</em>',
  "buku.aria": "Enlarge book cover",
  "buku.alt": "Cover of the book Bekal Orang-Orang Shalih",
  "buku.isi": "A book I co-authored, published by UMSU Press in 2025.",
  "prestasi.label": "ACHIEVEMENTS",
  "prestasi.daftar": `<li>Semifinalist, GDGoC ITB Hackathon<span class="tahun">2026</span></li>
          <li>Research published at the International Conference on Health Sciences (ICHS)<span class="tahun">2026</span></li>
          <li>Competitor, Ichibot line follower &amp; transporter contest, ITS<span class="tahun">2026</span></li>
          <li>Participant, Healthkathon by the Indonesian Ministry of Health<span class="tahun">2026</span></li>
          <li>1st place, MTQ Qur'anic scientific writing, sub-district level<span class="tahun">2025</span></li>
          <li>Honorable mention (3rd), MTQ Qur'anic scientific writing, regency/city level<span class="tahun">2025</span></li>
          <li>Certificate of appreciation for reciting the 1945 Constitution (MA)<span class="tahun">2024</span></li>`,
  "asisten.aria": "Enlarge photo of the Basic Computing Lab teaching assistants",
  "asisten.alt": "Group photo of the Basic Computing Lab teaching assistants",
  "asisten.judul": "Teaching Assistant, Basic Computing Lab",
  "asisten.isi": "With the assistant team that teaches C programming to students.",
  "organisasi.label": "ORGANIZATIONS &amp; WORK",
  "organisasi.daftar": `<li><span class="tahun">2026 – 2028</span><b>Teaching Assistant, Basic Computing Laboratory</b><span class="ket">Teaching C programming to students.</span></li>
          <li><span class="tahun">2024 – 2027</span><b>Vice Head of Household &amp; Worship Operations, DKM Masjid Syamsul Ulum (mosque board)</b><span class="ket">Maintaining and keeping records of mosque equipment.</span></li>
          <li><span class="tahun">2024 – 2025</span><b>Media Staff, LDK Al-Fath (campus Islamic student organization)</b></li>
          <li><span class="tahun">2024 – 2025</span><b>Member, Islamic Da'wah Studies, IPM</b></li>
          <li><span class="tahun">2025</span><b>Qur'an reading &amp; writing teacher at a TPA (Qur'an school for children)</b><span class="ket">Guiding children in Qur'an recitation, memorization, and basic character.</span></li>`,
  "panitia.label": "COMMITTEES",
  "panitia.daftar": `<li>Head of Media Division, Technofest Al-Fath FTE<span class="tahun">2026</span></li>
          <li>Head of the Eid al-Adha 2027 Department, PRADA<span class="tahun">2026</span></li>
          <li>Vice Head of Livestock Handling Division, Eid al-Adha committee<span class="tahun">2026</span></li>
          <li>Publication &amp; Documentation (PDD), MTQ Tel-U and community service for the elderly<span class="tahun">2026</span></li>
          <li>Logistics, community service for the elderly &amp; at Pesantren PERSIS Ciganitri<span class="tahun">2025</span></li>
          <li>Committee member, ECOBRIK, RABBANI (Syarhil Qur'an), and Teachers' Day</li>`,
  "galeri.label": "ACTIVITY GALLERY",
  "galeri.lab": "Basic Computing Lab",
  "galeri.pesantren": "Community service, pesantren",
  "galeri.tpa": "Teaching at TPA",
  "foto.perbesar": "Enlarge photo:",
  "galeri.lab.aria": "Enlarge photo: Basic Computing Lab",
  "galeri.pesantren.aria": "Enlarge photo: Community service, pesantren",
  "galeri.tpa.aria": "Enlarge photo: Teaching at TPA",
  "galeri.prada.aria": "Enlarge photo: PRADA",
  "galeri.ldk.aria": "Enlarge photo: LDK Al-Fath",
  "galeri.dkm.aria": "Enlarge photo: DKM Syamsul Ulum",
  "galeri.mtq.aria": "Enlarge photo: MTQ Tel-U 2026",
  "keahlian.label": "SKILLS",
  "keahlian.daftar": `<li>ESP32 / Arduino</li><li>hardware assembly</li><li>C programming</li><li>C++</li><li>MATLAB</li><li>HTML · JavaScript</li>
      <li>Onshape (3D)</li><li>LTspice</li><li>Quartus</li><li>UI/UX · Figma · Canva</li><li>photography</li><li>leadership</li><li>teamwork</li>`,
  "kontak.label": "CONTACT",
  "kontak.judul": 'Let’s <em class="hangat">talk</em>.',
  "kontak.isi": "Open to internships, competitions, and collaborations in health technology.",
  "kontak.atlas": "Body Signal Atlas →",
  "kontak.kaki": 'The heartbeat in the background and the stones on the cards come from real body-signal recordings (<a href="https://physionet.org/" target="_blank" rel="noopener">PhysioNet</a>, ODC-By v1.0 license). Details in the <a href="atlas.html">atlas</a>.',
  "popup.aria": "Photo", "popup.tutup": "Close photo",
  "bahasa.aria": "Language",
  "tema.aria": "Theme", "tema.gelap": "Dark mode", "tema.terang": "Light mode",
};

// [atribut data, cara menulis]
const JENIS = [
  ["t", (el, v) => { el.innerHTML = v; }, (el) => el.innerHTML],
  ["tAria", (el, v) => el.setAttribute("aria-label", v), (el) => el.getAttribute("aria-label")],
  ["tAlt", (el, v) => el.setAttribute("alt", v), (el) => el.getAttribute("alt")],
];
const ASAL = new WeakMap();      // elemen -> { t, tAria, tAlt } teks Indonesia aslinya
// judul & deskripsi di HTML berbahasa Inggris (yang dibaca Google/LinkedIn); versi Indonesia di sini
const asalJudul = "Dzikra Al Aziz · Teknik Biomedis";
const metaDesk = document.querySelector('meta[name="description"]');
const asalDesk = "Portofolio Dzikra Al Aziz, mahasiswa Teknik Biomedis Telkom University. Proyek sinyal tubuh, robot, elektronika, dan desain.";

function nilai(kunci, asli) {
  if (TERDAFTAR[kunci]) return t(TERDAFTAR[kunci]);
  if (BAHASA === "id") return asli;
  return EN[kunci] ?? asli;
}

export function terapkan(akar = document) {
  for (const [nama, tulis, baca] of JENIS) {
    const sel = `[data-${nama.replace(/[A-Z]/g, (h) => "-" + h.toLowerCase())}]`;
    for (const el of akar.querySelectorAll(sel)) {
      let simpan = ASAL.get(el);
      if (!simpan) { simpan = {}; ASAL.set(el, simpan); }
      if (!(nama in simpan)) simpan[nama] = baca(el);          // teks Indonesia asli, dicatat sekali
      const v = nilai(el.dataset[nama], simpan[nama]);
      if (baca(el) !== v) tulis(el, v);
    }
  }
  document.documentElement.lang = BAHASA;
  document.title = BAHASA === "id" ? asalJudul : EN.judul;
  if (metaDesk) metaDesk.content = BAHASA === "id" ? asalDesk : EN.deskripsi;
  for (const b of document.querySelectorAll("[data-bahasa]")) b.setAttribute("aria-pressed", String(b.dataset.bahasa === BAHASA));
  document.documentElement.classList.remove("belum-bahasa");
}

export function ganti(b) {
  if (b === BAHASA) return;
  BAHASA = b;
  try { localStorage.setItem(SIMPAN, b); } catch {}
  terapkan();
  dispatchEvent(new CustomEvent("gantibahasa", { detail: b }));
}

document.addEventListener("click", (e) => {
  const tombol = e.target.closest("[data-bahasa]");
  if (tombol) ganti(tombol.dataset.bahasa);
});
terapkan();
