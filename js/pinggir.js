// ============================================================
// PINGGIR LAYAR
// 1. Sinyal tubuh asli mengalir pelan (vertikal) di ruang kosong kiri-kanan.
//    Tiap bagian punya sinyal sendiri, bercampur halus saat pindah bagian.
// 2. Jalur saraf: navigasi titik di kiri + keterangan sinyal di kanan.
// ============================================================
import { SUASANA, SUASANA_TERANG } from "./isi.js";
import { tema } from "./tema.js";
import { t } from "./bahasa.js";

const KURANGI_GERAK = matchMedia("(prefers-reduced-motion: reduce)").matches;
const batas = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// sinyal tiap bagian (data asli dari PhysioNet, lihat folder data/)
const SINYAL = {
  hero:       { berkas: null,    teks: { id: "EKG · MIT-BIH rekaman 100 · 360 Hz", en: "ECG · MIT-BIH record 100 · 360 Hz" } },
  sekilas:    { berkas: "sonus", teks: { id: "Suara jantung · CinC 2016 a0007 · selubung", en: "Heart sound · CinC 2016 a0007 · envelope" } },
  proyek:     { berkas: "lumen", teks: { id: "PPG · BIDMC 01 · 125 Hz", en: "PPG · BIDMC 01 · 125 Hz" } },
  tentang:    { berkas: "alfa",  teks: { id: "EEG alfa · S001R02 mata tertutup · selubung", en: "EEG alpha · S001R02 eyes closed · envelope" } },
  pengalaman: { berkas: "tonus", teks: { id: "EMG · otot sehat · selubung", en: "EMG · healthy muscle · envelope" } },
  kontak:     { berkas: "spira", teks: { id: "Napas · BIDMC 01 · 125 Hz", en: "Respiration · BIDMC 01 · 125 Hz" } },
};
const DETIK_LAYAR = 5;          // satu tinggi layar = 5 detik rekaman
const LEBAR_ISI = 1320;         // lebar maksimal isi (sama dengan .bagian di CSS)

const bagian = [...document.querySelectorAll("[data-suasana]")];
const DATA = {};
await Promise.all(Object.values(SINYAL).filter((s) => s.berkas).map(async (s) => {
  const d = await (await fetch(`data/${s.berkas}.json`)).json();
  DATA[s.berkas] = { nilai: Float32Array.from(d.intensitas), fs: d.fs };
}));

// ---------- kanvas ----------
const kanvas = document.getElementById("pinggir");
const ctx = kanvas.getContext("2d");
let W = 0, H = 0, dpr = 1, celah = 0;
function ukur() {
  dpr = Math.min(devicePixelRatio, 1.5);
  W = innerWidth; H = innerHeight;
  kanvas.width = Math.round(W * dpr); kanvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // ruang kosong di tiap sisi = sisa di luar lebar isi + padding 8vw milik .bagian
  celah = Math.max(0, (W - LEBAR_ISI) / 2) + W * 0.08;
}
ukur();
addEventListener("resize", ukur);

// seberapa besar tiap bagian mengisi layar (0..1), untuk mencampur sinyal
function bobot() {
  const hasil = {};
  for (const b of bagian) {
    const r = b.getBoundingClientRect();
    const isi = Math.max(0, Math.min(r.bottom, H) - Math.max(r.top, 0)) / H;
    hasil[b.dataset.suasana] = (hasil[b.dataset.suasana] ?? 0) + isi;
  }
  return hasil;
}

function garis(d, xTengah, amp, geser, warna, alfa, cermin) {
  const n = d.nilai.length, pxPerSampel = H / (DETIK_LAYAR * d.fs);
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, `rgba(${warna}, 0)`);
  grad.addColorStop(0.2, `rgba(${warna}, ${alfa})`);
  grad.addColorStop(0.8, `rgba(${warna}, ${alfa})`);
  grad.addColorStop(1, `rgba(${warna}, 0)`);
  ctx.strokeStyle = grad;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let y = 0; y <= H; y += 2) {
    let i = Math.floor(geser + y / pxPerSampel) % n;
    if (i < 0) i += n;
    const v = d.nilai[i] - 0.5;                   // data sudah dinormalkan 0..1
    const x = xTengah + (cermin ? -v : v) * amp * 2;
    y === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
}

let kosongTadi = false;
function gambar(waktu) {
  const kiriMin = 56;                               // ruang untuk jalur saraf di kiri
  const cukup = celah - kiriMin >= 40;
  const b = cukup ? bobot() : {};
  const aktif = Object.entries(b).filter(([k, w]) => w > 0.01 && SINYAL[k]?.berkas);
  if (!aktif.length) {
    if (!kosongTadi) { ctx.clearRect(0, 0, W, H); kosongTadi = true; }
    return;
  }
  kosongTadi = false;
  ctx.clearRect(0, 0, W, H);
  const xKiri = kiriMin + (celah - kiriMin) / 2;
  const xKanan = W - 40 - (celah - 40) / 2;         // sisakan 40px untuk keterangan di kanan
  const amp = Math.min((celah - kiriMin) * 0.32, 46);
  for (const [nama, w] of aktif) {
    const d = DATA[SINYAL[nama].berkas];
    // sinyal mengalir pelan menurut waktu (kecepatan asli) dan ikut bergeser sedikit saat scroll
    const geser = (KURANGI_GERAK ? 0 : waktu / 1000) * d.fs + (scrollY / H) * d.fs * 1.5;
    const terang = tema() === "terang";
    const warna = (terang ? SUASANA_TERANG : SUASANA)[nama].c1.join(", ");
    const alfa = ((terang ? 0.5 : 0.38) * Math.min(1, w * 1.4)).toFixed(3);
    garis(d, xKiri, amp, geser, warna, alfa, false);
    garis(d, xKanan, amp, geser + d.nilai.length / 2, warna, alfa, true);  // sisi kanan: bagian rekaman lain
  }
}

if (KURANGI_GERAK) {
  const diam = () => gambar(0);
  addEventListener("scroll", diam, { passive: true });
  addEventListener("resize", diam);
  addEventListener("gantitema", diam);
  diam();
} else {
  const putar = (t) => { gambar(t); requestAnimationFrame(putar); };
  requestAnimationFrame(putar);
}

// ---------- jalur saraf (navigasi kiri) + keterangan sinyal (kanan) ----------
const jalur = document.getElementById("jalur");
const isiGaris = jalur.querySelector(".isi");
const titik = [...jalur.querySelectorAll("a")];
const bacaan = document.getElementById("bacaan");
let namaTadi = null;
function aturJalur() {
  // bagian yang sedang menutupi tengah layar
  const tengah = H / 2;
  let skr = bagian[0];
  for (const b of bagian) if (b.getBoundingClientRect().top <= tengah) skr = b;
  const nama = skr.dataset.suasana;
  titik.forEach((a) => a.classList.toggle("aktif", a.dataset.ke === nama));
  // garis saraf "menyala" sampai titik bagian yang sedang dibaca, ditambah sisa jalan di dalam bagian itu
  const idx = titik.findIndex((a) => a.dataset.ke === nama);
  const r = skr.getBoundingClientRect();
  const dalam = batas((tengah - r.top) / r.height);
  isiGaris.style.transform = `scaleY(${batas((idx + dalam) / (titik.length - 1)).toFixed(4)})`;
  if (nama !== namaTadi) {
    namaTadi = nama;
    bacaan.style.opacity = 0;
    setTimeout(() => { bacaan.textContent = t(SINYAL[nama].teks); bacaan.style.opacity = ""; }, KURANGI_GERAK ? 0 : 250);
  }
}
let tunggu = false;
addEventListener("scroll", () => {
  if (tunggu) return;
  tunggu = true;
  requestAnimationFrame(() => { aturJalur(); tunggu = false; });
}, { passive: true });
addEventListener("resize", aturJalur);
addEventListener("gantibahasa", () => { if (namaTadi) bacaan.textContent = t(SINYAL[namaTadi].teks); });
aturJalur();
