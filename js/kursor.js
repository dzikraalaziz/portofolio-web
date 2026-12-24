// ============================================================
// KURSOR KRISTAL: panah low-poly dari pecahan segitiga teal + titik sudut bercahaya
// Gambar sendiri (bukan salinan aset orang lain), terinspirasi gaya "abstract space cursor"
// yang dipilih pengguna 2026-12-24; nyambung dengan batu kristal 3D di hero.
// - ujung panah = posisi mouse persis (tanpa jeda, supaya klik tetap tepat)
// - titik-titik sudut berkelip bergantian
// - di atas tautan / tombol / foto: panah sedikit miring, membesar, dan lebih terang
// - saat ditekan: denyut kecil
// Hanya untuk mouse; mati di layar sentuh dan saat pengguna memilih kurangi gerak.
// ============================================================
const bisa = matchMedia("(hover: hover) and (pointer: fine)").matches
  && !matchMedia("(prefers-reduced-motion: reduce)").matches;

// titik-titik panah (viewBox 32 x 36); ujung panah di A (2, 2)
const P = {
  A: [2, 2], B: [31, 17], C: [17.5, 19.5], D: [13, 33.5],
  E: [10, 10.5], F: [19, 13], G: [12.5, 22],
};
// segitiga + tingkat terang (0 = teal tua, 1 = teal muda), seperti sisi kristal yang kena cahaya beda-beda
const SEGITIGA = [
  ["A", "E", "F", 0.85], ["A", "F", "B", 0.55], ["E", "F", "G", 0.35], ["F", "B", "C", 0.15],
  ["F", "C", "G", 0.6], ["A", "E", "G", 0.95], ["A", "G", "D", 0.45], ["G", "C", "D", 0.25],
];
const campur = (k) => {
  const tua = [14, 104, 100], muda = [130, 240, 222];
  return `rgb(${tua.map((t, i) => Math.round(t + (muda[i] - t) * k)).join(",")})`;
};

// TANGAN KRISTAL (telunjuk menunjuk) untuk tautan; ujung telunjuk di (12, 1.5).
// Titik & segitiga dibuat sekali dengan triangulasi Delaunay (scipy) lalu disalin ke sini.
const TANGAN = {
  titik: [[10.5, 1.5], [13.5, 1.5], [15.2, 3.5], [15.6, 13.2], [18.2, 12.2], [20.6, 13.6], [22.6, 13.0], [25.0, 14.4], [26.8, 15.4], [28.4, 17.6], [28.6, 25.0], [26.4, 31.0], [22.5, 34.6], [13.5, 34.6], [9.2, 30.4], [4.4, 24.2], [2.4, 20.4], [4.0, 18.4], [8.2, 21.0], [8.6, 13.0], [8.8, 3.5], [12.0, 8.0], [12.2, 15.0], [17.0, 18.0], [22.0, 18.5], [26.0, 20.5], [12.0, 24.0], [18.0, 25.0], [24.0, 26.0], [16.0, 30.5], [22.0, 30.5], [9.0, 26.0]],
  luar: 21,   // titik ke-0..luar-1 = garis tepi, sisanya titik dalam
  segitiga: [[29, 12, 13], [18, 15, 16], [20, 21, 19], [20, 2, 21], [30, 11, 12], [29, 30, 12], [30, 29, 27], [23, 24, 27], [9, 25, 8], [25, 24, 8], [25, 9, 10], [17, 18, 16], [18, 31, 15], [21, 4, 3], [4, 23, 3], [28, 30, 27], [28, 25, 10], [11, 28, 10], [30, 28, 11], [24, 28, 27], [25, 28, 24], [26, 23, 27], [26, 31, 18], [29, 26, 27], [22, 18, 19], [23, 22, 3], [22, 26, 18], [26, 22, 23], [22, 21, 3], [21, 22, 19], [14, 29, 13], [31, 14, 15], [14, 26, 29], [26, 14, 31], [24, 7, 8], [6, 7, 24], [5, 6, 24], [23, 5, 24], [4, 5, 23], [1, 2, 20], [1, 20, 0]],
  terang: [0.19, 0.32, 0.79, 0.6, 0.2, 0.48, 0.52, 0.25, 0.73, 0.21, 0.44, 0.55, 0.48, 0.61, 0.73, 0.91, 0.36, 0.66, 0.7, 0.36, 0.12, 0.93, 0.37, 0.38, 0.86, 0.61, 0.51, 0.76, 0.15, 0.71, 0.43, 0.2, 0.67, 0.89, 0.29, 0.64, 0.37, 0.74, 0.72, 0.3, 0.81],
};

function gambarTangan() {
  const T = TANGAN.titik;
  const sisi = TANGAN.segitiga.map((s, i) =>
    `<polygon points="${s.map((j) => T[j].join(",")).join(" ")}" fill="${campur(TANGAN.terang[i])}" />`).join("");
  const tepi = T.slice(0, TANGAN.luar).map((p) => p.join(",")).join(" ");
  const titik = T.filter((_, i) => i >= TANGAN.luar || i % 3 === 0).map(([x, y], i) =>
    `<circle class="simpul" cx="${x}" cy="${y}" r="0.85" style="animation-delay:${(i * 0.23).toFixed(2)}s" />`).join("");
  return `<svg class="tangan" viewBox="0 0 32 36" width="38" height="43" aria-hidden="true">
    <g stroke="rgba(200,255,248,0.6)" stroke-width="0.4" stroke-linejoin="round">${sisi}</g>
    <polygon class="garis-luar" points="${tepi}" fill="none" stroke-linejoin="round" />
    <g>${titik}</g>
  </svg>`;
}

// TANGAN MENGGENGGAM (kepalan) untuk benda yang bisa diseret, mis. batu di atlas.
// Titik tengah kepalan (16, 18) = posisi mouse. Dibuat dengan cara yang sama (Delaunay).
const GENGGAM = {
  titik: [[7.0, 10.0], [8.0, 6.5], [10.5, 5.4], [12.6, 6.6], [14.0, 5.2], [16.6, 4.7], [18.6, 6.0], [20.0, 5.5], [22.5, 5.4], [24.1, 7.0], [25.6, 7.4], [27.6, 8.4], [28.6, 11.0], [28.6, 17.0], [27.6, 23.0], [25.2, 28.0], [23.4, 34.4], [12.2, 34.4], [10.6, 28.4], [7.0, 25.2], [4.0, 20.5], [3.4, 15.5], [4.8, 12.0], [12.8, 11.2], [18.8, 11.4], [24.4, 12.0], [9.0, 9.5], [15.8, 8.6], [21.6, 8.8], [26.4, 10.4], [7.2, 15.2], [9.5, 20.5], [13.8, 17.6], [18.6, 16.5], [23.6, 17.8], [15.0, 23.5], [21.0, 24.0], [16.0, 29.5], [21.2, 30.5], [26.0, 15.0]],
  luar: 23,
  segitiga: [[29, 11, 12], [30, 20, 21], [19, 31, 35], [31, 20, 30], [20, 31, 19], [36, 37, 35], [18, 37, 17], [18, 19, 35], [37, 18, 35], [22, 30, 21], [22, 0, 30], [0, 26, 30], [26, 1, 2], [26, 0, 1], [36, 34, 14], [29, 10, 11], [9, 10, 29], [6, 28, 24], [9, 28, 8], [32, 31, 30], [31, 32, 35], [36, 38, 37], [17, 38, 16], [37, 38, 17], [3, 26, 2], [28, 25, 24], [25, 9, 29], [25, 28, 9], [28, 7, 8], [7, 28, 6], [26, 23, 30], [23, 32, 30], [3, 23, 26], [25, 33, 24], [33, 25, 34], [33, 23, 24], [23, 33, 32], [33, 34, 36], [33, 36, 35], [32, 33, 35], [15, 36, 14], [15, 38, 36], [38, 15, 16], [25, 39, 34], [39, 29, 12], [39, 25, 29], [27, 6, 24], [23, 27, 24], [27, 23, 3], [4, 27, 3], [6, 27, 5], [27, 4, 5], [34, 13, 14], [39, 13, 34], [13, 39, 12]],
  terang: [0.64, 0.86, 0.76, 0.31, 0.37, 0.85, 0.12, 0.8, 0.78, 0.51, 0.37, 0.35, 0.33, 0.49, 0.54, 0.58, 0.95, 0.78, 0.64, 0.94, 0.3, 0.25, 0.63, 0.16, 0.15, 0.55, 0.51, 0.88, 0.64, 0.55, 0.53, 0.33, 0.13, 0.28, 0.69, 0.29, 0.43, 0.12, 0.81, 0.25, 0.34, 0.85, 0.54, 0.82, 0.65, 0.74, 0.2, 0.57, 0.54, 0.84, 0.42, 0.62, 0.17, 0.44, 0.39],
  // garis lipatan: celah antar jari dan buku-buku jari, supaya terbaca sebagai kepalan
  lipatan: [[[12.6, 6.6], [12.8, 11.2]], [[18.6, 6], [18.8, 11.4]], [[24.1, 7], [24.4, 12]],
    [[7, 10], [12.8, 11.2], [18.8, 11.4], [24.4, 12], [28.6, 11]], [[7.2, 15.2], [9.5, 20.5], [13.8, 17.6], [18.6, 16.5]]],
};

function gambarGenggam() {
  const T = GENGGAM.titik;
  const sisi = GENGGAM.segitiga.map((s, i) =>
    `<polygon points="${s.map((j) => T[j].join(",")).join(" ")}" fill="${campur(GENGGAM.terang[i])}" />`).join("");
  const tepi = T.slice(0, GENGGAM.luar).map((p) => p.join(",")).join(" ");
  const lipat = GENGGAM.lipatan.map((g) => `<polyline points="${g.map((p) => p.join(",")).join(" ")}" />`).join("");
  const titik = T.filter((_, i) => i >= GENGGAM.luar || i % 3 === 0).map(([x, y], i) =>
    `<circle class="simpul" cx="${x}" cy="${y}" r="0.8" style="animation-delay:${(i * 0.21).toFixed(2)}s" />`).join("");
  return `<svg class="genggam" viewBox="0 0 32 36" width="38" height="43" aria-hidden="true">
    <g stroke="rgba(200,255,248,0.5)" stroke-width="0.35" stroke-linejoin="round">${sisi}</g>
    <g class="lipatan" fill="none" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round">${lipat}</g>
    <polygon class="garis-luar" points="${tepi}" fill="none" stroke-linejoin="round" />
    <g>${titik}</g>
  </svg>`;
}

function gambarSVG() {
  const sisi = SEGITIGA.map(([a, b, c, k]) =>
    `<polygon points="${[P[a], P[b], P[c]].map((p) => p.join(",")).join(" ")}" fill="${campur(k)}" />`).join("");
  const titik = Object.values(P).map(([x, y], i) =>
    `<circle class="simpul" cx="${x}" cy="${y}" r="${i < 4 ? 1.3 : 1}" style="animation-delay:${(i * 0.37).toFixed(2)}s" />`).join("");
  return `<svg class="panah" viewBox="0 0 32 36" width="38" height="43" aria-hidden="true">
    <g class="sisi" stroke="rgba(200,255,248,0.6)" stroke-width="0.45" stroke-linejoin="round">${sisi}</g>
    <polygon class="garis-luar" points="${[P.A, P.B, P.C, P.D].map((p) => p.join(",")).join(" ")}" fill="none" stroke-linejoin="round" />
    <g class="simpul-simpul">${titik}</g>
  </svg>`;
}

// gaya kursor ditaruh di sini (bukan di CSS halaman) supaya cukup memuat skrip ini di halaman mana pun
const GAYA = `
  html.kursor-khusus, html.kursor-khusus * { cursor: none !important; }
  .kursor-kristal { position: fixed; left: 0; top: 0; z-index: 300; pointer-events: none; opacity: 0; transition: opacity 0.3s; will-change: transform; }
  html.kursor-khusus .kursor-kristal { opacity: 1; }
  html.kursor-pergi .kursor-kristal, html.kursor-seret-asli .kursor-kristal { opacity: 0; transition-duration: 0.1s; }
  /* ujung panah (2,2 di viewBox) tepat di titik mouse */
  .kristal-isi { margin: -2.4px 0 0 -2.4px; transform-origin: 2.4px 2.4px; transition: transform 0.35s cubic-bezier(0.22, 0.61, 0.36, 1), filter 0.35s;
    filter: drop-shadow(0 0 3px rgba(95, 227, 207, 0.55)) drop-shadow(0 2px 4px rgba(0, 0, 0, 0.35)); }
  .kristal-isi svg { display: block; overflow: visible; }
  .kursor-kristal .garis-luar { stroke: rgba(200, 255, 248, 0.85); stroke-width: 0.8; }
  [data-tema="terang"] .kursor-kristal .garis-luar { stroke: #0B4F4A; }
  .kursor-kristal .simpul { fill: #E9FFFB; animation: kelip 2.6s ease-in-out infinite; filter: drop-shadow(0 0 1.5px #9FFFF0); }
  @keyframes kelip { 0%, 100% { opacity: 0.45; } 50% { opacity: 1; } }
  /* titik klik tiap gambar tepat di titik mouse: ujung panah (2,2) dan ujung telunjuk (12,1.5); 1 satuan = 38/32 px */
  .kristal-isi .panah, .kristal-isi .tangan { position: absolute; left: 0; top: 0;
    transition: opacity 0.22s, transform 0.35s cubic-bezier(0.22, 0.61, 0.36, 1); }
  .kristal-isi .panah { margin: 0; transform-origin: 2.4px 2.4px; }
  .kristal-isi .tangan { margin: 0.62px 0 0 -11.85px; transform-origin: 14.25px 1.8px; opacity: 0; transform: scale(0.6) rotate(-10deg); }
  html.kursor-di-tautan .kristal-isi .panah { opacity: 0; transform: scale(0.6) rotate(12deg); }
  html.kursor-di-tautan .kristal-isi .tangan { opacity: 1; transform: none; }
  html.kursor-di-tautan .kristal-isi { filter: drop-shadow(0 0 7px rgba(95, 227, 207, 0.9)) drop-shadow(0 2px 4px rgba(0, 0, 0, 0.35)); }
  html.kursor-di-tautan .kursor-kristal .simpul { animation-duration: 0.9s; }
  html.kursor-tekan .kristal-isi { transform: scale(0.85); transition-duration: 0.1s; }
  /* kepalan: titik tengah (16,18) -> 19px, 21.4px; dikurangi geser .kristal-isi (2.4px) */
  .kristal-isi .genggam { position: absolute; left: 0; top: 0; margin: -19px 0 0 -16.6px; transform-origin: 19px 21.4px;
    opacity: 0; transform: scale(0.6); transition: opacity 0.22s, transform 0.35s cubic-bezier(0.22, 0.61, 0.36, 1); }
  .kursor-kristal .lipatan polyline { stroke: rgba(4, 40, 40, 0.75); }
  html.kursor-genggam .kristal-isi .panah { opacity: 0; transform: scale(0.6); }
  html.kursor-genggam .kristal-isi .genggam { opacity: 1; transform: none; }
  /* saat menyeret: kepalan mengencang (mengecil + sedikit miring), dengan titik tengah tetap di mouse */
  html.kursor-genggam.kursor-tekan .kristal-isi { transform: none; }
  html.kursor-genggam.kursor-tekan .kristal-isi .genggam { transform: scale(0.82) rotate(-8deg); transition-duration: 0.12s; }
`;

if (bisa) {
  const html = document.documentElement;
  const gaya = document.createElement("style");
  gaya.textContent = GAYA;
  document.head.append(gaya);
  const k = document.createElement("div");
  k.className = "kursor-kristal";
  k.setAttribute("aria-hidden", "true");
  k.innerHTML = `<div class="kristal-isi">${gambarSVG()}${gambarTangan()}${gambarGenggam()}</div>`;
  document.body.append(k);

  // data-kursor="tangan" = paksa tangan, mis. kanvas batu di atlas yang bisa diseret
  const BISA_DIKLIK = "a, button, [data-foto], .kartu, [role='button'], label, summary, [data-kursor='tangan']";
  const BISA_DISERET = "[data-kursor='genggam']";
  let mulai = false;

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    if (!mulai) { mulai = true; html.classList.add("kursor-khusus"); }
    k.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    html.classList.remove("kursor-pergi", "kursor-seret-asli");
    const seret = !!e.target.closest?.(BISA_DISERET);
    html.classList.toggle("kursor-genggam", seret);
    html.classList.toggle("kursor-di-tautan", !seret && !!e.target.closest?.(BISA_DIKLIK));
  }, { passive: true });

  addEventListener("pointerdown", () => html.classList.add("kursor-tekan"));
  addEventListener("pointerup", () => html.classList.remove("kursor-tekan"));
  addEventListener("pointercancel", () => html.classList.remove("kursor-tekan"));

  // Teks/gambar yang diseret (mis. teks yang sudah diblok): browser memulai seret-lepas bawaannya,
  // lalu berhenti mengirim pointermove dan memakai kursor seretnya sendiri. Kristal disembunyikan dulu
  // supaya tidak membeku di tempat lama, lalu muncul lagi begitu seretan selesai.
  addEventListener("dragstart", () => html.classList.add("kursor-seret-asli"));
  const selesaiSeret = (e) => {
    html.classList.remove("kursor-seret-asli", "kursor-tekan");
    if (e?.clientX) k.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
  };
  addEventListener("dragend", selesaiSeret);
  addEventListener("drop", selesaiSeret);
  addEventListener("dragover", (e) => { k.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`; });
  document.addEventListener("pointerleave", () => html.classList.add("kursor-pergi"));
  addEventListener("blur", () => html.classList.add("kursor-pergi"));
}
