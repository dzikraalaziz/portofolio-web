// ============================================================
// HALAMAN PORTOFOLIO
// 1. susun daftar proyek dan foto "Sekilas"
// 2. warna latar yang berganti halus tiap bagian
// 3. animasi masuk & keluar yang mengikuti scroll (maju-mundur sama halusnya)
// 4. pop up foto
// 5. tumpukan kartu di hero (satu batu 3D hidup, sisanya foto diam)
// ============================================================
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { buatBatu, WARNA } from "./batu.js";
import { PROYEK, FOTO, SEKILAS, SUASANA, SUASANA_TERANG } from "./isi.js";
import { tema } from "./tema.js";
import { t, kata } from "./bahasa.js";

// teks dua bahasa: <tag data-t="kunci">teks</tag>, ikut berganti saat tombol EN/ID ditekan
const teks = (obj, tag = "span", atribut = "") => `<${tag} ${atribut} data-t="${kata(obj)}">${t(obj)}</${tag}>`;
const peta = (obj, f) => ({ id: f(obj.id), en: f(obj.en) });
const perbesar = (nama) => ({ id: `Perbesar foto: ${FOTO[nama].id}`, en: `Enlarge photo: ${FOTO[nama].en}` });
const aria = (obj) => `aria-label="${t(obj)}" data-t-aria="${kata(obj)}"`;
const alt = (obj) => `alt="${t(obj)}" data-t-alt="${kata(obj)}"`;

const KURANGI_GERAK = matchMedia("(prefers-reduced-motion: reduce)").matches;
const hp = () => innerWidth <= 900;
const batas = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const halus = (x) => x * x * (3 - 2 * x);          // smoothstep: mulai dan berhenti pelan
// ?v= dinaikkan tiap kali foto diganti dengan nama file yang sama, supaya browser tidak memakai salinan lama
const VERSI_FOTO = { profil: 2, "logo-technofest": 2 };
const src = (nama) => `foto/${nama}.webp${VERSI_FOTO[nama] ? `?v=${VERSI_FOTO[nama]}` : ""}`;

// ============================================================
// 1. DAFTAR PROYEK + FOTO SEKILAS
// ============================================================
const daftar = document.getElementById("daftar-proyek");
const gambarBatuDaftar = {};       // id proyek -> <img> yang nanti diisi foto diam batu
PROYEK.forEach((p, i) => {
  const el = document.createElement("article");
  el.className = "proyek";
  el.id = p.id;
  el.dataset.gerak = "naik";
  const foto = p.foto ?? [];
  const kolom = foto.length >= 4 ? 2 : foto.length === 3 ? 3 : foto.length === 2 ? 2 : 1;
  const isiGaleri = foto.length
    ? foto.map((f) => `<button type="button" data-foto="${f}" ${aria(perbesar(f))}><img src="${src(f)}" ${alt(FOTO[f])} loading="lazy"></button>`).join("")
    : `<button type="button" tabindex="-1" aria-hidden="true" style="cursor:default"><img class="batu" alt=""></button>`;
  el.innerHTML = `
    <div class="galeri ${kolom === 1 ? "satu" : ""}" style="--kolom:${kolom}" data-gerak="pop">${isiGaleri}</div>
    <div>
      <p class="mono label"><span class="nomor">${String(i + 1).padStart(2, "0")}</span> · ${teks(p.meta)}</p>
      ${teks(p.judul, "h3")}
      ${teks(p.isi, "p", 'class="isi"')}
      ${teks(peta(p.tag, (d) => d.map((x) => `<li>${x}</li>`).join("")), "ul", 'class="tag"')}
      ${teks(p.tautan ? peta(p.status, (x) => `<a href="${p.tautan}">${x} →</a>`) : p.status, "p", 'class="status"')}
    </div>`;
  daftar.append(el);
  if (!foto.length) gambarBatuDaftar[p.id] = el.querySelector("img.batu");
});

const wadahMelayang = document.getElementById("foto-melayang");
const judulSekilas = document.querySelector("#sekilas .tengah h2");   // dipakai untuk memudarkan judul
const melayang = SEKILAS.map(([nama, lebar], i) => {
  const f = document.createElement("figure");
  f.className = "melayang";
  f.dataset.foto = nama;
  f.tabIndex = 0;
  f.setAttribute("role", "button");
  f.setAttribute("aria-label", t(perbesar(nama)));
  f.dataset.tAria = kata(perbesar(nama));
  f.innerHTML = `<img src="${src(nama)}" ${alt(FOTO[nama])} decoding="async">${teks(FOTO[nama], "figcaption")}`;
  wadahMelayang.append(f);
  // arah tiap foto disebar pakai sudut emas (137,5°) supaya tidak pernah menumpuk di arah yang sama
  const sudut = i * 2.39996 + 0.6;
  const jauh = 0.6 + ((i * 0.618) % 1) * 0.4;
  return { f, lebar, arahX: Math.cos(sudut) * jauh, arahY: Math.sin(sudut) * jauh, x: 0, y: 0 };
});
function aturMelayang() {
  const sempit = hp();
  melayang.forEach((m) => {
    m.f.style.setProperty("--w", `${sempit ? Math.round(m.lebar * 0.8) : m.lebar}px`);
    m.x = m.arahX * innerWidth * (sempit ? 0.3 : 0.34);
    m.y = m.arahY * innerHeight * (sempit ? 0.36 : 0.3);
  });
}
aturMelayang();

// ============================================================
// 2. WARNA PER BAGIAN: dasar gelap + dua cahaya lembut, dicampur halus saat scroll
// ============================================================
const lapisSuasana = document.getElementById("suasana");
const bagianBersuasana = [...document.querySelectorAll("[data-suasana]")];
const campur = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
function aturSuasana() {
  const tengahLayar = scrollY + innerHeight / 2;
  const titik = bagianBersuasana.map((b) => b.offsetTop + Math.min(b.offsetHeight, innerHeight) / 2);
  let i = 0;
  while (i < titik.length - 1 && tengahLayar > titik[i + 1]) i++;
  const j = Math.min(i + 1, titik.length - 1);
  const t = i === j ? 0 : halus(batas((tengahLayar - titik[i]) / (titik[j] - titik[i])));
  const tabel = tema() === "terang" ? SUASANA_TERANG : SUASANA;
  const A = tabel[bagianBersuasana[i].dataset.suasana], B = tabel[bagianBersuasana[j].dataset.suasana];
  const dasar = campur(A.dasar, B.dasar, t);
  const c1 = campur(A.c1, B.c1, t), c2 = campur(A.c2, B.c2, t);
  const a1 = A.c1a + (B.c1a - A.c1a) * t, a2 = A.c2a + (B.c2a - A.c2a) * t;
  // cahaya bergeser pelan mengikuti scroll, supaya latar terasa hidup tapi tidak mengganggu
  const geser = (scrollY / innerHeight) * 9;
  const x1 = 18 + Math.sin(geser * 0.3) * 8, y1 = 22 + Math.cos(geser * 0.25) * 10;
  const x2 = 84 + Math.cos(geser * 0.2) * 6, y2 = 76 + Math.sin(geser * 0.35) * 8;
  lapisSuasana.style.background =
    `radial-gradient(55% 50% at ${x1}% ${y1}%, rgba(${c1}, ${a1.toFixed(3)}), transparent 70%),` +
    `radial-gradient(50% 55% at ${x2}% ${y2}%, rgba(${c2}, ${a2.toFixed(3)}), transparent 70%),` +
    `rgb(${dasar})`;
}

// ============================================================
// 3. ANIMASI MASUK & KELUAR (mengikuti posisi scroll)
//    p = posisi elemen terhadap tengah layar: +1 di bawah layar, 0 di tengah, -1 di atas layar.
//    Masuk dari bawah, tampil penuh di tengah, lalu keluar ke atas.
// ============================================================
const bergerak = [...document.querySelectorAll("[data-gerak]")];
function aturGerak() {
  const H = innerHeight;
  for (const el of bergerak) {
    const r = el.getBoundingClientRect();
    if (r.bottom < -200 || r.top > H + 200) continue;          // jauh dari layar: lewati
    const p = (r.top + r.height / 2 - H / 2) / (H / 2 + r.height / 2);
    const masuk = halus(batas((p - 0.3) / 0.55));                // 0 = tampil, 1 = belum masuk
    const keluar = halus(batas((-p - 0.5) / 0.45));              // 0 = tampil, 1 = sudah keluar
    const sembunyi = Math.max(masuk, keluar);
    if (el.dataset.gerak === "pop") {
      const skala = 1 - masuk * 0.14 - keluar * 0.06;
      const putar = masuk * -3;
      el.style.transform = `translateY(${masuk * 30 - keluar * 20}px) scale(${skala}) rotate(${putar}deg)`;
    } else {
      el.style.transform = `translateY(${masuk * 46 - keluar * 34}px)`;
    }
    el.style.opacity = (1 - sembunyi).toFixed(3);
  }

  // SEKILAS: panggung terkunci selama bagian ini di-scroll.
  // maju = 0 saat panggung mulai terkunci, 1 saat lepas.
  const sek = document.getElementById("sekilas").getBoundingClientRect();
  const maju = batas(-sek.top / (sek.height - H));
  // judul memudar pelan-pelan dan sedikit mengecil begitu foto mulai datang
  const pudar = halus(batas(maju / 0.16));
  judulSekilas.parentElement.style.opacity = (1 - pudar).toFixed(3);
  judulSekilas.parentElement.style.transform = `scale(${1 - pudar * 0.08})`;
  // tiap foto lahir kecil di titik tengah (jauh di belakang), lalu mendekat dan melebar ke pinggir layar
  const n = melayang.length, lama = 0.26;
  melayang.forEach((m, i) => {
    const mulai = 0.03 + i * ((0.97 - lama - 0.03) / (n - 1));
    const u = (maju - mulai) / lama;
    if (u <= 0 || u >= 1) {
      m.f.style.opacity = 0;
      m.f.style.visibility = "hidden";
      return;
    }
    const z = -2400 + u * 2900;                                   // dari jauh (-2400px) sampai lewat di depan (+500px)
    const terang = halus(batas(u / 0.22)) * (1 - halus(batas((u - 0.82) / 0.18)));
    m.f.style.visibility = "visible";
    m.f.style.opacity = terang.toFixed(3);
    m.f.style.transform = `translate(-50%, -50%) translate3d(${m.x.toFixed(1)}px, ${m.y.toFixed(1)}px, ${z.toFixed(1)}px)`;
  });
}

let menunggu = false;
function saatScroll() {
  if (menunggu) return;
  menunggu = true;
  requestAnimationFrame(() => { aturSuasana(); if (!KURANGI_GERAK) aturGerak(); menunggu = false; });
}
addEventListener("scroll", saatScroll, { passive: true });
addEventListener("gantitema", aturSuasana);
addEventListener("resize", () => { aturMelayang(); saatScroll(); });
aturSuasana();
if (!KURANGI_GERAK) aturGerak();

// ============================================================
// 4. POP UP FOTO
// ============================================================
const popup = document.getElementById("popup");
const popupImg = popup.querySelector("img"), popupKet = popup.querySelector("figcaption");
let asalFokus = null;
function bukaFoto(nama, ket) {
  asalFokus = document.activeElement;
  popupImg.src = src(nama);
  popupImg.alt = ket;
  popupKet.textContent = ket;
  popup.classList.add("buka");
  popup.querySelector("button").focus();
}
function tutupFoto() {
  popup.classList.remove("buka");
  asalFokus?.focus();
}
document.addEventListener("click", (e) => {
  const sasaran = e.target.closest("[data-foto]");
  if (sasaran && !sasaran.closest(".kartu")) bukaFoto(sasaran.dataset.foto, t(FOTO[sasaran.dataset.foto]));
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && popup.classList.contains("buka")) tutupFoto();
  if ((e.key === "Enter" || e.key === " ") && e.target.matches?.("figure[data-foto]")) {
    e.preventDefault();
    bukaFoto(e.target.dataset.foto, t(FOTO[e.target.dataset.foto]));
  }
});
popup.addEventListener("click", (e) => { if (e.target === popup || e.target.closest("button")) tutupFoto(); });

// ============================================================
// 5. TUMPUKAN KARTU DI HERO
// ============================================================
const KARTU = PROYEK.filter((p) => p.batu);
const tumpukan = document.getElementById("tumpukan");
const titikKartu = document.getElementById("titik");
let aktif = 0;
const kartuKartu = KARTU.map((p, i) => {
  const k = document.createElement("article");
  k.className = "kartu";
  const label = { id: `${p.judulKartu.id}: ${p.subKartu.id}`, en: `${p.judulKartu.en}: ${p.subKartu.en}` };
  k.setAttribute("aria-label", t(label));
  k.dataset.tAria = kata(label);
  k.innerHTML = `<img alt="">${teks(p.meta, "p", 'class="meta"')}
    <div class="bawah">${teks(p.judulKartu, "h3")}${teks(p.subKartu, "p")}</div>`;
  k.addEventListener("click", () => {
    if (i === aktif) document.getElementById(p.id).scrollIntoView({ behavior: KURANGI_GERAK ? "instant" : "smooth" });
    else pilih(i);
  });
  tumpukan.prepend(k);
  titikKartu.append(document.createElement("span"));
  return k;
});

function aturKartu() {
  const n = KARTU.length, geser = hp() ? 46 : Math.min(90, innerWidth * 0.06);
  kartuKartu.forEach((k, i) => {
    let d = (i - aktif + n) % n;
    if (d > n / 2) d -= n;
    const jauh = Math.abs(d);
    k.style.transform = `translate(-50%, -54%) translateX(${d * geser}px) translateZ(${-jauh * 90}px) rotateY(${-d * 16}deg)`;
    k.style.zIndex = 10 - jauh;
    k.style.opacity = jauh > 2 ? 0 : 1;
    k.style.filter = jauh ? `brightness(${1 - jauh * 0.15})` : "none";
    k.style.pointerEvents = jauh > 2 ? "none" : "auto";
    k.classList.toggle("depan", d === 0);
  });
  [...titikKartu.children].forEach((s, i) => s.classList.toggle("aktif", i === aktif));
}

const DATA = {};
await Promise.all(KARTU.map(async (p) => { DATA[p.batu] = await (await fetch(`data/${p.batu}.json`)).json(); }));

const kanvas = document.createElement("canvas");
const renderer = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0E2233);
scene.fog = new THREE.FogExp2(0x0E2233, 0.06);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.35;
const cahayaTepi = new THREE.DirectionalLight(WARNA.periwinkle, 0.6);
cahayaTepi.position.set(-3, 4, 2);
scene.add(cahayaTepi);
const kamera = new THREE.PerspectiveCamera(35, 34 / 46, 0.1, 100);
const komposer = new EffectComposer(renderer);
komposer.addPass(new RenderPass(scene, kamera));
komposer.addPass(new UnrealBloomPass(new THREE.Vector2(340, 460), 0.7, 0.5, 0.2));
komposer.addPass(new OutputPass());

function ukurKanvas() {
  const k = kartuKartu[aktif], w = k.offsetWidth, h = k.offsetHeight;
  renderer.setSize(w, h, false);
  komposer.setSize(w, h);
  kamera.aspect = w / h;
  kamera.updateProjectionMatrix();
}
function pasangKamera(batu, sudut = 0) {
  const jarak = batu.jarakKamera * 1.08;
  kamera.position.set(Math.sin(sudut) * jarak, 0.5, Math.cos(sudut) * jarak);
  kamera.lookAt(0, -0.35, 0);     // batu agak ke atas supaya judul kartu tetap terbaca
}
function waktuTerang(data) {
  const n = Math.min(data.intensitas.length, Math.round(data.fs * 3));
  let iMaks = 0;
  for (let i = 1; i < n; i++) if (data.intensitas[i] > data.intensitas[iMaks]) iMaks = i;
  return iMaks / data.fs;
}

// foto diam tiap batu (dibuat sekali, satu batu per frame supaya tidak tersendat)
async function buatFotoDiam() {
  ukurKanvas();
  for (let i = 0; i < KARTU.length; i++) {
    await new Promise(requestAnimationFrame);
    const p = KARTU[i];
    const batu = buatBatu(p.batu, DATA[p.batu]);
    scene.add(batu.kelompok);
    batu.perbarui(waktuTerang(DATA[p.batu]));
    pasangKamera(batu, 0.5);
    komposer.render();
    const url = kanvas.toDataURL("image/webp", 0.85);
    scene.remove(batu.kelompok);
    batu.buang();
    const target = [kartuKartu[i].querySelector("img"), gambarBatuDaftar[p.id]].filter(Boolean);
    for (const img of target) { img.src = url; img.onload = () => img.classList.add("siap"); }
  }
}

let batuHidup = null, idHidup = null, mulaiHidup = 0;
function pasangBatuHidup() {
  const p = KARTU[aktif];
  if (idHidup === p.batu) return;
  if (batuHidup) { scene.remove(batuHidup.kelompok); batuHidup.buang(); }
  batuHidup = buatBatu(p.batu, DATA[p.batu]);
  idHidup = p.batu;
  scene.add(batuHidup.kelompok);
  mulaiHidup = performance.now();
  kartuKartu[aktif].append(kanvas);
  ukurKanvas();
}

let heroTerlihat = true;
new IntersectionObserver(([e]) => { heroTerlihat = e.isIntersecting; }).observe(tumpukan);
const jam = new THREE.Clock();
let waktu = 0;
function putar() {
  const dt = Math.min(jam.getDelta(), 0.1);
  if (heroTerlihat && batuHidup) {
    if (!KURANGI_GERAK) waktu += dt;
    batuHidup.perbarui(KURANGI_GERAK ? waktuTerang(DATA[idHidup]) : waktu);
    pasangKamera(batuHidup, KURANGI_GERAK ? 0.5 : 0.5 + ((performance.now() - mulaiHidup) / 1000) * 0.35);
    komposer.render();
  }
  requestAnimationFrame(putar);
}

function pilih(i) {
  aktif = (i + KARTU.length) % KARTU.length;
  aturKartu();
  pasangBatuHidup();
  aturOtomatis();
}
document.getElementById("maju").addEventListener("click", () => pilih(aktif + 1));
document.getElementById("mundur").addEventListener("click", () => pilih(aktif - 1));
tumpukan.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") pilih(aktif + 1);
  if (e.key === "ArrowLeft") pilih(aktif - 1);
});
let xAwal = null;
tumpukan.addEventListener("pointerdown", (e) => { xAwal = e.clientX; });
addEventListener("pointerup", (e) => {
  if (xAwal === null) return;
  const dx = e.clientX - xAwal;
  xAwal = null;
  if (Math.abs(dx) > 50) pilih(aktif + (dx < 0 ? 1 : -1));
});
let pewaktu;
function aturOtomatis() {
  clearInterval(pewaktu);
  if (!KURANGI_GERAK) pewaktu = setInterval(() => pilih(aktif + 1), 6000);
}
tumpukan.addEventListener("pointerenter", () => clearInterval(pewaktu));
tumpukan.addEventListener("pointerleave", aturOtomatis);

aturKartu();
await buatFotoDiam();
pasangBatuHidup();
aturOtomatis();
putar();
addEventListener("resize", () => { aturKartu(); ukurKanvas(); });

// ============================================================
// Lompat ke #tujuan yang dibuat JS (mis. index.html#atlas dari tombol "kembali" di atlas).
// Browser mencari #tujuan sebelum kartu proyek dibuat, jadi kita ulangi setelahnya.
// ============================================================
if (location.hash.length > 1) {
  const tujuan = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (tujuan && tujuan.closest("#daftar-proyek")) {
    requestAnimationFrame(() => tujuan.scrollIntoView({ block: "center", behavior: "instant" }));
  }
}
