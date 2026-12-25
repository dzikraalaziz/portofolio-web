// ============================================================
// LATAR DETAK JANTUNG (hanya di bagian atas halaman)
// Garis EKG dari rekaman asli (MIT-BIH, rekaman 100) menyapu layar dari kiri ke kanan
// seperti monitor pasien, diputar 0,6× supaya tenang. Cahaya di ujung garis terang tiap detak.
// Makin ke bawah halaman, garisnya makin pudar lalu hilang (dan berhenti digambar, supaya hemat).
// ============================================================
import { warnaKanvas } from "./tema.js";
const KURANGI_GERAK = matchMedia("(prefers-reduced-motion: reduce)").matches;
const LAMBAT = 0.6;          // 0,6× kecepatan asli: 74 detak/menit jadi ±44
const LEBAR_DETIK = 6;       // satu layar = 6 detik rekaman
const PANJANG_JEJAK = 0.75;  // bagian layar yang masih berpendar di belakang ujung garis

const ekg = await (await fetch("data/cor_ekg.json")).json();
const turun = ekg.fs / 120, nilai = [];
for (let i = 0; i < ekg.nilai.length; i += turun) nilai.push(ekg.nilai[Math.floor(i)]);
const fs = 120, durasi = nilai.length / fs;
const urut = [...nilai].sort((a, b) => a - b);
const tengahNilai = urut[Math.floor(urut.length / 2)], puncak = urut[Math.floor(urut.length * 0.995)];
const nilaiPada = (t) => nilai[Math.floor((((t % durasi) + durasi) % durasi) * fs)];
const normal = (v) => (v - tengahNilai) / (puncak - tengahNilai);    // 0 = garis dasar, 1 = puncak R

const kanvas = document.getElementById("latar");
const g = kanvas.getContext("2d");
let W, H;
function ukur() {
  const rasio = Math.min(devicePixelRatio, 1.5);
  W = innerWidth; H = innerHeight;
  kanvas.width = W * rasio; kanvas.height = H * rasio;
  g.setTransform(rasio, 0, 0, rasio, 0, 0);
}
ukur();
addEventListener("resize", ukur);

const hp = () => innerWidth <= 900;
const tinggiPuncak = () => H * (hp() ? 0.055 : 0.13);

// Di HP, tinggi layar yang terpakai beda-beda (bilah alamat, browser dalam WhatsApp/Instagram,
// ukuran huruf), jadi 63% tinggi layar bisa jatuh tepat di tombol hero. Garis dasar didorong ke
// bawah tombol, dengan jarak setinggi puncak R supaya puncaknya pun tidak menabrak tombol.
const tombolHero = document.querySelector(".hero .tombol-tombol");
let bawahTombol = 0;
let gambarUlang = () => {};                                  // diisi mode diam (kurangi gerak)
function ukurTombol() {
  if (!tombolHero) return;
  const r = tombolHero.getBoundingClientRect();
  bawahTombol = r.bottom + scrollY;
  gambarUlang();
}
const yDasar = () => {
  if (!hp()) return H * 0.8;                                 // di bawah teks hero
  const aman = bawahTombol ? bawahTombol + tinggiPuncak() + 14 : 0;
  return Math.min(Math.max(H * 0.63, aman), H - 10);
};
const yDari = (v) => yDasar() - normal(v) * tinggiPuncak();

function jejak(xUjung, t, geserX, a) {
  const w = warnaKanvas();
  const panjang = W * PANJANG_JEJAK;
  const grad = g.createLinearGradient(xUjung - panjang + geserX, 0, xUjung + geserX, 0);
  grad.addColorStop(0, `rgba(${w.garis}, 0)`);
  grad.addColorStop(0.8, `rgba(${w.garis}, ${0.4 * a})`);
  grad.addColorStop(1, `rgba(${w.garis}, ${0.9 * a})`);
  g.beginPath();
  for (let dx = 0; dx <= panjang; dx += 3) {
    const x = xUjung - dx + geserX, y = yDari(nilaiPada(t - (dx / W) * LEBAR_DETIK));
    dx === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
  }
  g.strokeStyle = grad; g.lineWidth = 1.6; g.lineJoin = "round"; g.stroke();
}

// a = seberapa terlihat: 1 di paling atas, 0 setelah ±80% layar discroll
function gambar(t, a) {
  const w = warnaKanvas();
  g.clearRect(0, 0, W, H);
  if (a <= 0.01) return;
  const xUjung = ((t % LEBAR_DETIK) / LEBAR_DETIK) * W;
  const kuat = Math.max(0, Math.min(1, normal(nilaiPada(t))));
  const yU = yDari(nilaiPada(t));
  const cahaya = g.createRadialGradient(xUjung, yU, 0, xUjung, yU, Math.max(W, H) * 0.45);
  cahaya.addColorStop(0, `rgba(${w.garis}, ${(0.1 + kuat * 0.22) * a * w.kuatCahaya})`);
  cahaya.addColorStop(0.5, `rgba(${w.cahaya}, ${(0.04 + kuat * 0.08) * a * w.kuatCahaya})`);
  cahaya.addColorStop(1, `rgba(${w.cahaya}, 0)`);
  g.fillStyle = cahaya; g.fillRect(0, 0, W, H);
  jejak(xUjung, t, 0, a);
  if (xUjung < W * PANJANG_JEJAK) jejak(xUjung, t, W, a);    // sisa jejak yang lewat tepi kanan
  g.beginPath(); g.arc(xUjung, yU, 2.2 + kuat * 1.5, 0, Math.PI * 2);
  g.fillStyle = `rgba(${w.ujung}, ${0.9 * a})`; g.fill();
}
const terlihat = () => Math.max(0, 1 - scrollY / (innerHeight * 0.8));

if (KURANGI_GERAK) {
  const diam = () => gambar(2.2 + LEBAR_DETIK * 0.6, terlihat());
  diam();
  gambarUlang = diam;
  addEventListener("scroll", diam, { passive: true });
  addEventListener("resize", diam);
  addEventListener("gantitema", diam);
} else {
  const mulai = performance.now();
  let sudahBersih = false;
  (function putar() {
    const a = terlihat();
    if (a > 0.01) { gambar(((performance.now() - mulai) / 1000) * LAMBAT, a); sudahBersih = false; }
    else if (!sudahBersih) { g.clearRect(0, 0, W, H); sudahBersih = true; }
    requestAnimationFrame(putar);
  })();
}

// Posisi tombol berubah saat huruf selesai dimuat, bahasa diganti, layar diputar, atau animasi
// muncul selesai, jadi diukur ulang di saat-saat itu.
ukurTombol();
addEventListener("resize", ukurTombol);
addEventListener("load", ukurTombol);
addEventListener("gantibahasa", () => requestAnimationFrame(ukurTombol));
document.fonts?.ready.then(ukurTombol);
setTimeout(ukurTombol, 1500);
setTimeout(ukurTombol, 4000);
