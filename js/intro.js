// ============================================================
// INTRO
// Detak jantung asli (MIT-BIH rekaman 100, kecepatan asli) menyapu layar dari kiri ke kanan.
// Tiap huruf nama menyala saat ujung garis lewat di bawahnya, dan nama berpendar tiap detak.
// Setelah itu garis turun ke posisi latar hero dan layar intro memudar.
// Bisa dilewati: tombol "Lewati intro", klik di mana saja, atau tombol Esc.
// Tidak diputar bila pengguna memilih kurangi-gerak atau datang lewat tautan ke bagian tertentu (#...).
// ============================================================
import { warnaKanvas } from "./tema.js";
const layar = document.getElementById("intro");
const html = document.documentElement;

function tutup() {
  layar.remove();
  html.classList.remove("sedang-intro");
}

if (!layar || html.classList.contains("tanpa-intro")) {
  layar?.remove();
} else {
  html.classList.add("sedang-intro");          // kunci scroll selama intro
  const kanvas = layar.querySelector("canvas");
  const g = kanvas.getContext("2d");
  const huruf = [...layar.querySelectorAll(".nama span")];
  const sub = layar.querySelector(".sub");
  const lewati = document.getElementById("lewati");

  const MULAI = 0.35, SAPU = 3.2, JEDA = 0.9, KELUAR = 1.0;   // detik
  let W, H, rasio;
  function ukur() {
    rasio = Math.min(devicePixelRatio, 1.5);
    W = innerWidth; H = innerHeight;
    kanvas.width = W * rasio; kanvas.height = H * rasio;
    g.setTransform(rasio, 0, 0, rasio, 0, 0);
  }
  ukur();
  addEventListener("resize", ukur);

  const ekg = await (await fetch("data/cor_ekg.json")).json();
  const turun = ekg.fs / 120, nilai = [];
  for (let i = 0; i < ekg.nilai.length; i += turun) nilai.push(ekg.nilai[Math.floor(i)]);
  const fs = 120;
  const urut = [...nilai].sort((a, b) => a - b);
  const dasar = urut[Math.floor(urut.length / 2)], puncak = urut[Math.floor(urut.length * 0.995)];
  const normal = (t) => (nilai[Math.min(nilai.length - 1, Math.max(0, Math.floor(t * fs)))] - dasar) / (puncak - dasar);

  const hp = () => W <= 900;
  const xAwal = () => W * 0.06, xAkhir = () => W * 0.94;
  const yTengah = () => H * 0.6;
  const yLatar = () => H * (hp() ? 0.63 : 0.8);                 // sama dengan posisi garis di latar hero
  const halus = (x) => x * x * (3 - 2 * x);
  const batas = (x) => Math.min(1, Math.max(0, x));

  let selesai = false, mulaiKeluar = null;
  const t0 = performance.now();

  function gambar(sekarang) {
    if (selesai) return;
    const w = warnaKanvas();
    const t = (sekarang - t0) / 1000;
    const maju = batas((t - MULAI) / SAPU);                   // 0..1 posisi ujung garis
    const xU = xAwal() + (xAkhir() - xAwal()) * maju;
    const detikData = maju * SAPU;                            // kecepatan asli: 3,2 detik rekaman

    // tahap keluar: garis turun ke posisi latar, mengecil, lalu semuanya memudar
    if (mulaiKeluar === null && t > MULAI + SAPU + JEDA) mulaiKeluar = t;
    const k = mulaiKeluar === null ? 0 : halus(batas((t - mulaiKeluar) / KELUAR));
    const yD = yTengah() + (yLatar() - yTengah()) * k;
    const tinggi = H * (hp() ? 0.09 : 0.16) * (1 - k * 0.3);
    layar.style.setProperty("--keluar", k.toFixed(3));

    g.clearRect(0, 0, W, H);
    // cahaya di ujung garis, makin terang saat puncak detak
    const kuat = batas(normal(detikData));
    const yU = yD - kuat * tinggi;
    if (maju > 0) {
      const cahaya = g.createRadialGradient(xU, yU, 0, xU, yU, Math.max(W, H) * 0.4);
      cahaya.addColorStop(0, `rgba(${w.garis}, ${(0.08 + kuat * 0.25) * (1 - k) * w.kuatCahaya})`);
      cahaya.addColorStop(1, `rgba(${w.garis}, 0)`);
      g.fillStyle = cahaya; g.fillRect(0, 0, W, H);
    }
    // garis dari awal sampai ujung, makin terang mendekati ujung
    const grad = g.createLinearGradient(xAwal(), 0, xU, 0);
    grad.addColorStop(0, `rgba(${w.garis}, ${0.15 * (1 - k)})`);
    grad.addColorStop(1, `rgba(${w.garis}, ${0.95 * (1 - k)})`);
    g.beginPath();
    const n = Math.max(1, Math.round(detikData * fs));
    for (let i = 0; i <= n; i++) {
      const x = xAwal() + (xAkhir() - xAwal()) * (i / fs / SAPU);
      const y = yD - normal(i / fs) * tinggi;
      i === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.strokeStyle = grad; g.lineWidth = 2; g.lineJoin = "round"; g.stroke();
    if (maju > 0 && maju < 1) {
      g.beginPath(); g.arc(xU, yU, 3 + kuat * 2, 0, Math.PI * 2);
      g.fillStyle = `rgba(${w.ujung}, 0.95)`; g.fill();
    }

    // huruf menyala saat ujung garis sudah melewatinya
    for (const h of huruf) {
      if (!h.classList.contains("nyala")) {
        const r = h.getBoundingClientRect();
        if (xU >= r.left + r.width / 2) h.classList.add("nyala");
      }
    }
    layar.style.setProperty("--detak", (kuat * (1 - k)).toFixed(3));
    if (maju >= 1) sub.classList.add("nyala");

    if (k >= 1) return akhiri();
    requestAnimationFrame(gambar);
  }
  requestAnimationFrame(gambar);

  function akhiri(cepat = false) {
    if (selesai) return;
    selesai = true;
    if (cepat) {
      layar.classList.add("lewat");
      setTimeout(tutup, 450);
    } else tutup();
  }

  lewati.addEventListener("click", (e) => { e.stopPropagation(); akhiri(true); });
  layar.addEventListener("click", () => akhiri(true));
  addEventListener("keydown", function esc(e) {
    if (e.key === "Escape") { akhiri(true); removeEventListener("keydown", esc); }
  });
}
