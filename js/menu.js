// ============================================================
// MENU: pil putih yang bergeser
// - di hero & sekilas belum ada pil (pengguna minta 2026-12-24); pil muncul saat masuk bagian Proyek
// - saat menggulir, pil pindah ke menu bagian yang sedang dibaca
// - saat diarahkan kursor, pil mengintip ke menu itu, lalu kembali
// - saat diklik, pil langsung ke tujuan dan "dikunci" sampai gulir selesai,
//   supaya tidak melompat-lompat melewati bagian di tengah jalan
// ============================================================
const menu = document.querySelector(".menu");
const pil = menu.querySelector(".penanda");
const tautan = [...menu.querySelectorAll("a[href^='#']")];
const bawaan = menu.querySelector("a.ajak");
const tentang = menu.querySelector("a[href='#tentang']");
const bagian = [...document.querySelectorAll("main [data-suasana]")];

let sasaranGulir = null;   // menu milik bagian yang sedang dibaca (null = belum masuk menu mana pun)
let kunci = null, lepasKunci = 0;

function geserKe(a, langsung = false) {
  if (!a) { pil.style.opacity = 0; tautan.forEach((x) => x.classList.remove("aktif")); return; }
  // menu yang disembunyikan (mis. "Pengalaman" di HP) tidak punya kotak: pil diam di "Tentang" (permintaan pengguna)
  if (!a.offsetParent) a = tentang;
  // pil sedang tersembunyi: langsung taruh di tujuan lalu muncul, jangan meluncur dari tempat lama
  if (pil.style.opacity !== "1") langsung = true;
  if (!a || !a.offsetParent) { pil.style.opacity = 0; tautan.forEach((x) => x.classList.remove("aktif")); return; }
  if (langsung) pil.classList.add("tanpa-geser");
  pil.style.opacity = 1;
  pil.style.width = `${a.offsetWidth}px`;
  pil.style.transform = `translateX(${a.parentElement.offsetLeft}px)`;
  tautan.forEach((x) => x.classList.toggle("aktif", x === a));
  if (langsung) { pil.offsetWidth; pil.classList.remove("tanpa-geser"); }
}

function bacaBagian() {
  const tengah = innerHeight / 2;
  let skr = bagian[0];
  for (const b of bagian) if (b.getBoundingClientRect().top <= tengah) skr = b;
  return tautan.find((a) => a.getAttribute("href") === `#${skr.id}`) ?? null;
}

let sedangHover = null;
function perbarui(langsung = false) {
  sasaranGulir = bacaBagian();
  geserKe(sedangHover ?? kunci ?? sasaranGulir, langsung);
}

let tunggu = false;
addEventListener("scroll", () => {
  if (kunci) { clearTimeout(lepasKunci); lepasKunci = setTimeout(() => { kunci = null; perbarui(); }, 160); }
  if (tunggu) return;
  tunggu = true;
  requestAnimationFrame(() => { perbarui(); tunggu = false; });
}, { passive: true });

for (const a of tautan) {
  a.addEventListener("click", () => {
    kunci = a;
    clearTimeout(lepasKunci);
    lepasKunci = setTimeout(() => { kunci = null; perbarui(); }, 1500);   // cadangan kalau halaman tidak bergulir
    geserKe(a);
  });
  a.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { sedangHover = a; geserKe(a); } });
}
menu.addEventListener("pointerleave", () => { sedangHover = null; geserKe(kunci ?? sasaranGulir); });

// lebar menu berubah saat ganti bahasa, ukuran layar, atau huruf selesai dimuat
const ukurUlang = () => perbarui(true);
addEventListener("resize", ukurUlang);
addEventListener("gantibahasa", ukurUlang);
document.fonts?.ready.then(ukurUlang);
perbarui(true);

// ============================================================
// TOMBOL KONTAK: isian bergeser, sama seperti pil menu
// - bawaan di tombol email; diarahkan kursor / difokus = isian mengintip ke tombol itu
// - diklik = tombol itu jadi pilihan, isian tetap di sana
// Tombol bisa terbagi beberapa baris, jadi isian bergeser ke samping dan ke bawah.
// ============================================================
const wadah = document.querySelector(".tombol-tombol.geser");
if (wadah) {
  const isian = wadah.querySelector(".isian");
  const tombol = [...wadah.querySelectorAll(".tombol")];
  let pilihan = wadah.querySelector(".tombol.utama") ?? tombol[0];
  let intip = null;

  const isiKe = (b, langsung = false) => {
    if (langsung) isian.classList.add("tanpa-geser");
    isian.style.width = `${b.offsetWidth}px`;
    isian.style.height = `${b.offsetHeight}px`;
    isian.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop}px)`;
    tombol.forEach((x) => x.classList.toggle("aktif", x === b));
    if (langsung) { isian.offsetWidth; isian.classList.remove("tanpa-geser"); }
  };
  const segarkan = (langsung) => isiKe(intip ?? pilihan, langsung);

  for (const b of tombol) {
    b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { intip = b; isiKe(b); } });
    b.addEventListener("focus", () => { intip = b; isiKe(b); });
    b.addEventListener("blur", () => { intip = null; segarkan(); });
    b.addEventListener("click", () => { pilihan = b; isiKe(b); });
  }
  wadah.addEventListener("pointerleave", () => { intip = null; segarkan(); });

  addEventListener("resize", () => segarkan(true));
  addEventListener("gantibahasa", () => segarkan(true));
  document.fonts?.ready.then(() => segarkan(true));
  segarkan(true);
}
