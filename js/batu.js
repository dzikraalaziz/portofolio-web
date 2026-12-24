// batu.js — "mesin" pembuat keenam batu Atlas Sinyal Tubuh.
//
// Isi file ini:
//   1. alat bantu (angka acak tetap, tekstur data, bahan urat)
//   2. penumbuh urat (pohon bercabang, garis lurus, cincin)
//   3. resep bentuk tiap batu (Cor, Lumen, Tonus, Alfa, Spira, Sonus)
//
// Semua warna diambil dari ATURAN-DESAIN.md.

import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

export const WARNA = {
  cairanDalam: 0x060C16,
  teal:        0x5FE3CF,
  periwinkle:  0x8E9CFF,
  tembaga:     0xE8A08E,   // hanya boleh di dalam batu
  teks:        0xE6EEF5,
};

// ============================================================
// 1. ALAT BANTU
// ============================================================

// Angka acak yang selalu sama setiap halaman dibuka (supaya bentuk batu tidak berubah-ubah).
export function acakTetap(benih) {
  return function () {
    benih |= 0; benih = (benih + 0x6D2B79F5) | 0;
    let t = Math.imul(benih ^ (benih >>> 15), 1 | benih);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Menyimpan deret intensitas (0..1) ke tekstur supaya bisa dibaca kartu grafis.
const LEBAR_TEKSTUR = 64;
function teksturDari(intensitas) {
  const tinggi = Math.ceil(intensitas.length / LEBAR_TEKSTUR);
  const isi = new Float32Array(LEBAR_TEKSTUR * tinggi);
  isi.set(intensitas);
  const tekstur = new THREE.DataTexture(isi, LEBAR_TEKSTUR, tinggi, THREE.RedFormat, THREE.FloatType);
  tekstur.needsUpdate = true;
  return tekstur;
}

// Bahan urat: terangnya dibaca dari data sinyal asli.
// Titik yang jauh dari akar (aJarak besar) membaca data sedikit lebih lampau,
// sehingga cahaya terlihat MERAMBAT dari akar ke ujung.
// kedip = true untuk EMG: tiap serat berkedip sendiri-sendiri seperti unit motorik.
function buatBahanUrat({ data, warna, jeda, kedip = false }) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uData:   { value: teksturDari(data.intensitas) },
      uLebar:  { value: LEBAR_TEKSTUR },
      uWaktu:  { value: 0 },
      uFS:     { value: data.fs },
      uDurasi: { value: data.intensitas.length / data.fs },
      uJeda:   { value: jeda },
      uKedip:  { value: kedip ? 1 : 0 },
      uWarna:  { value: new THREE.Color(warna) },
    },
    vertexShader: /* glsl */`
      attribute float aJarak;
      attribute float aAcak;
      varying float vJarak;
      varying float vAcak;
      void main() {
        vJarak = aJarak;
        vAcak = aAcak;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */`
      uniform sampler2D uData;
      uniform int uLebar;
      uniform float uWaktu, uFS, uDurasi, uJeda, uKedip;
      uniform vec3 uWarna;
      varying float vJarak;
      varying float vAcak;

      float data(float t) {
        t = mod(t, uDurasi);
        int i = int(t * uFS);
        return texelFetch(uData, ivec2(i % uLebar, i / uLebar), 0).r;
      }

      void main() {
        float b = data(uWaktu - vJarak * uJeda);
        float k = 1.0;
        if (uKedip > 0.5) {
          // tiap serat punya "dadu" sendiri yang dikocok 24x per detik
          float dadu = fract(sin(vAcak * 91.7 + floor(uWaktu * 24.0) * 13.1) * 43758.5);
          k = mix(0.3, 1.0, step(0.4, dadu));
        }
        float terang = 0.10 + pow(b, 0.7) * 2.2 * k;
        gl_FragColor = vec4(uWarna * terang, 1.0);
      }
    `,
    // Urat sengaja TIDAK transparan: bahan kaca (transmission) hanya "melihat" benda padat.
    transparent: false,
  });
}

// Bahan kaca batu. Tiap batu boleh mengatur sedikit (warna, kekasaran, faset).
function buatBahanKaca(atur = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: 0xEAF6FF,
    transmission: 1,
    thickness: 0.8,
    roughness: 0.0,
    ior: 1.5,
    iridescence: 1,
    iridescenceIOR: 1.3,
    iridescenceThicknessRange: [120, 700],
    attenuationColor: new THREE.Color(WARNA.periwinkle),
    attenuationDistance: 3.5,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    emissive: new THREE.Color(WARNA.teal),
    emissiveIntensity: 0.025,
    ...atur,
  });
}

// ============================================================
// 2. PENUMBUH URAT
// ============================================================
// Setiap urat = deret titik + "jarak dari akar". Nanti diubah jadi tabung tipis.

// Membelokkan arah d sebesar sudut (radian) ke sisi acak.
function belokkan(d, sudut, acak) {
  const acuan = Math.abs(d.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const sumbu = new THREE.Vector3().crossVectors(d, acuan).normalize();
  sumbu.applyAxisAngle(d, acak() * Math.PI * 2);
  return d.clone().applyAxisAngle(sumbu, sudut).normalize();
}

// Pohon bercabang dua-dua (dipakai Cor, Lumen, Spira).
function tumbuhkanPohon({ akar, arahArah, panjang, tingkatMaks, sudut, condongAtas = 0.04, dalam, acak }) {
  const cabang = [];
  function tumbuh(awal, arah, pjg, jarakAwal, tingkat) {
    const RUAS = 8;
    const titik = [awal.clone()];
    let p = awal.clone(), d = arah.clone(), jarak = jarakAwal, nabrak = false;
    for (let i = 0; i < RUAS; i++) {
      d = belokkan(d, 0.06, acak);
      d.y += condongAtas; d.normalize();
      const berikut = p.clone().addScaledVector(d, pjg / RUAS);
      if (!dalam(berikut)) { nabrak = true; break; }
      p = berikut; jarak += pjg / RUAS; titik.push(p.clone());
    }
    if (titik.length >= 3) cabang.push({ titik, jarakAwal, tingkat });
    if (!nabrak && tingkat < tingkatMaks) {
      for (let k = 0; k < 2; k++) {
        tumbuh(p, belokkan(d, sudut[0] + acak() * (sudut[1] - sudut[0]), acak), pjg * 0.74, jarak, tingkat + 1);
      }
    }
  }
  for (const arah of arahArah) tumbuh(akar, arah.clone().normalize(), panjang, 0, 0);
  return cabang;
}

// Mengubah daftar cabang jadi SATU benda tabung (ringan untuk kartu grafis).
function jadikanTabung(cabang, tebalAwal, tebalMin = 0.004) {
  let jarakMaks = 0;
  for (const c of cabang) {
    let j = c.jarakAwal;
    for (let i = 1; i < c.titik.length; i++) j += c.titik[i].distanceTo(c.titik[i - 1]);
    c.jarakAkhir = j;
    jarakMaks = Math.max(jarakMaks, j);
  }
  const bentuk = cabang.map((c, n) => {
    const ruas = c.titik.length * 2;
    const tebal = Math.max(tebalMin, tebalAwal * Math.pow(0.75, c.tingkat ?? 0));
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c.titik, !!c.tertutup), ruas, tebal, 6, !!c.tertutup);
    const jumlah = g.attributes.position.count;
    const aJarak = new Float32Array(jumlah);
    const aAcak = new Float32Array(jumlah).fill(n * 0.618 % 1);
    for (let i = 0; i < jumlah; i++) {
      const u = Math.floor(i / 7) / ruas;   // 7 = 6 sisi + 1
      aJarak[i] = c.jarakTetap ?? (c.jarakAwal + u * (c.jarakAkhir - c.jarakAwal)) / jarakMaks;
    }
    g.setAttribute("aJarak", new THREE.BufferAttribute(aJarak, 1));
    g.setAttribute("aAcak", new THREE.BufferAttribute(aAcak, 1));
    g.deleteAttribute("uv");
    return g;
  });
  return mergeGeometries(bentuk);
}

// Titik akar yang menyala (misalnya nodus SA pada Cor).
function titikAkar(posisi, jari, bahan) {
  const g = new THREE.SphereGeometry(jari, 16, 12);
  const n = g.attributes.position.count;
  g.setAttribute("aJarak", new THREE.BufferAttribute(new Float32Array(n), 1));
  g.setAttribute("aAcak", new THREE.BufferAttribute(new Float32Array(n), 1));
  const m = new THREE.Mesh(g, bahan);
  m.position.copy(posisi);
  return m;
}

// Kristal heksagonal: batang segi-6 + ujung runcing (dipakai Tonus dan Sonus).
function kristalHeksa(jari, panjang, ujung) {
  const batang = new THREE.CylinderGeometry(jari, jari * 1.08, panjang, 6, 1);
  const puncak = new THREE.ConeGeometry(jari, ujung, 6, 1);
  puncak.translate(0, panjang / 2 + ujung / 2, 0);
  return mergeGeometries([batang.toNonIndexed(), puncak.toNonIndexed()]);
}

// ============================================================
// 3. RESEP BENTUK TIAP BATU
// ============================================================
// Setiap resep mengembalikan:
//   kelompok : semua benda 3D batu itu
//   perbarui(t, b) : dipanggil tiap gambar; b = intensitas sinyal saat ini (0..1)

const RESEP = {

  // ---------- COR · tetesan berurat (EKG) ----------
  cor(data) {
    const acak = acakTetap(74);
    const BAWAH = -1.1, ATAS = 1.5;
    const jariJari = (y) => {
      const u = (y - BAWAH) / (ATAS - BAWAH);
      if (u <= 0 || u >= 1) return 0;
      return Math.pow(Math.sin(Math.PI * u), 0.75) * (1 - 0.55 * u);
    };
    const tepi = [];
    for (let i = 0; i <= 80; i++) {
      const y = BAWAH + (ATAS - BAWAH) * (i / 80);
      tepi.push(new THREE.Vector2(jariJari(y), y));
    }
    const kelompok = new THREE.Group();
    kelompok.add(new THREE.Mesh(new THREE.LatheGeometry(tepi, 96), buatBahanKaca()));

    // Urat: pohon dari nodus SA di dasar; listrik jantung merambat ~0,16 detik (interval PR)
    const bahan = buatBahanUrat({ data, warna: WARNA.tembaga, jeda: 0.16 });
    const akar = new THREE.Vector3(0, BAWAH + 0.12, 0);
    const arahArah = [0, 1, 2].map((k) => {
      const s = (k / 3) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(s) * 0.25, 1, Math.sin(s) * 0.25);
    });
    const cabang = tumbuhkanPohon({
      akar, arahArah, panjang: 0.55, tingkatMaks: 5, sudut: [0.35, 0.65], acak,
      dalam: (p) => p.y > BAWAH + 0.05 && p.y < ATAS - 0.1 && Math.hypot(p.x, p.z) < jariJari(p.y) * 0.82,
    });
    kelompok.add(new THREE.Mesh(jadikanTabung(cabang, 0.02), bahan));
    kelompok.add(titikAkar(akar, 0.045, bahan));
    return { kelompok, bahan, cahaya: WARNA.teal, kekuatanCahaya: 6, jarakKamera: 7 };
  },

  // ---------- LUMEN · permata oval berfaset (PPG) ----------
  // PPG = cahaya merah yang menembus jari; jadi batunya paling "menyala dari dalam".
  lumen(data) {
    const acak = acakTetap(90);
    let g = new THREE.IcosahedronGeometry(1, 1);
    g.deleteAttribute("normal"); g.deleteAttribute("uv");
    g = mergeVertices(g);                          // sambungkan sudut-sudut supaya bisa digeser tanpa retak
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const s = 1 + (acak() - 0.5) * 0.14;          // faset tidak beraturan, seperti batu asli
      pos.setXYZ(i, pos.getX(i) * 0.82 * s, pos.getY(i) * 1.25 * s, pos.getZ(i) * 0.78 * s);
    }
    g = g.toNonIndexed();
    g.computeVertexNormals();
    const kelompok = new THREE.Group();
    kelompok.add(new THREE.Mesh(g, buatBahanKaca({
      flatShading: true,
      attenuationColor: new THREE.Color(WARNA.tembaga),
      attenuationDistance: 1.6,
      emissive: new THREE.Color(WARNA.tembaga),
      emissiveIntensity: 0.03,
    })));

    // Urat: jaringan halus yang menyebar dari pusat ke segala arah, seperti pembuluh kapiler
    const bahan = buatBahanUrat({ data, warna: WARNA.tembaga, jeda: 0.06 });
    const akar = new THREE.Vector3(0, -0.1, 0);
    const arahArah = [];
    for (let k = 0; k < 7; k++) {
      const y = 1 - 2 * (k + 0.5) / 7, r = Math.sqrt(1 - y * y), s = k * 2.4;
      arahArah.push(new THREE.Vector3(Math.cos(s) * r, y, Math.sin(s) * r));
    }
    const cabang = tumbuhkanPohon({
      akar, arahArah, panjang: 0.42, tingkatMaks: 4, sudut: [0.45, 0.85], condongAtas: 0, acak,
      dalam: (p) => (p.x / 0.62) ** 2 + (p.y / 1.0) ** 2 + (p.z / 0.58) ** 2 < 1,
    });
    kelompok.add(new THREE.Mesh(jadikanTabung(cabang, 0.016), bahan));
    kelompok.add(titikAkar(akar, 0.05, bahan));
    return { kelompok, bahan, cahaya: WARNA.tembaga, kekuatanCahaya: 9, jarakKamera: 7 };
  },

  // ---------- TONUS · kristal kuarsa segi-6 dengan gugusan kecil (EMG) ----------
  // Serat-serat lurus di dalamnya = serat otot. Tiap serat berkedip sendiri (unit motorik).
  tonus(data) {
    const acak = acakTetap(44);
    const bahanKaca = buatBahanKaca({ flatShading: true, attenuationColor: new THREE.Color(WARNA.teal), attenuationDistance: 4 });
    const kelompok = new THREE.Group();

    const utama = new THREE.Mesh(kristalHeksa(0.42, 2.0, 0.6), bahanKaca);
    utama.position.y = -0.2;
    kelompok.add(utama);

    // gugusan kristal kecil di kaki (referensi kuarsa)
    for (let k = 0; k < 11; k++) {
      const jari = 0.06 + acak() * 0.09, pjg = 0.25 + acak() * 0.45;
      const m = new THREE.Mesh(kristalHeksa(jari, pjg, jari * 2.2), bahanKaca);
      const s = (k / 11) * Math.PI * 2 + acak() * 0.4;
      m.position.set(Math.cos(s) * 0.45, -1.05 + pjg * 0.3, Math.sin(s) * 0.45);
      m.rotation.set(Math.sin(s) * (0.4 + acak() * 0.5), 0, -Math.cos(s) * (0.4 + acak() * 0.5));
      kelompok.add(m);
    }

    // Serat otot: garis hampir lurus dari bawah ke atas
    const bahan = buatBahanUrat({ data, warna: WARNA.teal, jeda: 0.05, kedip: true });
    const serat = [];
    for (let k = 0; k < 9; k++) {
      const s = acak() * Math.PI * 2, r = 0.08 + Math.sqrt(acak()) * 0.2;
      const fase = acak() * 6;
      const titik = [];
      for (let i = 0; i <= 12; i++) {
        const y = -1.1 + (i / 12) * 2.0;
        titik.push(new THREE.Vector3(Math.cos(s) * r + Math.sin(y * 3 + fase) * 0.02, y, Math.sin(s) * r));
      }
      serat.push({ titik, jarakAwal: 0, tingkat: 1 });
    }
    kelompok.add(new THREE.Mesh(jadikanTabung(serat, 0.007), bahan));
    return { kelompok, bahan, cahaya: WARNA.teal, kekuatanCahaya: 3, jarakKamera: 7.5 };
  },

  // ---------- ALFA · cincin geode berlapis (EEG) ----------
  // Pita-pita agate = gelombang otak; cahaya beriak dari pita dalam ke pita luar.
  alfa(data) {
    let g = new THREE.TorusGeometry(0.95, 0.4, 48, 180);
    const pos = g.attributes.position, nor = g.attributes.normal;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const sudut = Math.atan2(y, x);
      // permukaan bergelombang tidak rata, seperti batu geode
      const geser = 0.022 * Math.sin(sudut * 5 + z * 3) + 0.014 * Math.sin(sudut * 11 + 1.7) + 0.008 * Math.sin(sudut * 23);
      pos.setXYZ(i, x + nor.getX(i) * geser, y + nor.getY(i) * geser, (z + nor.getZ(i) * geser) * 0.6);
    }
    g.computeVertexNormals();
    const kelompok = new THREE.Group();
    kelompok.add(new THREE.Mesh(g, buatBahanKaca({ attenuationColor: new THREE.Color(WARNA.periwinkle), attenuationDistance: 2 })));

    // Pita: 6 cincin bergelombang. jeda 0,6 s = riak dibuat agak lambat supaya terlihat
    // (ini pilihan artistik; isi sinyalnya tetap selubung alfa asli).
    const bahan = buatBahanUrat({ data, warna: WARNA.periwinkle, jeda: 0.6 });
    const pita = [];
    for (let k = 0; k < 6; k++) {
      const r0 = 0.68 + k * 0.11, fase = k * 1.3;
      const titik = [];
      for (let i = 0; i < 160; i++) {
        const s = (i / 160) * Math.PI * 2;
        const r = r0 * (1 + 0.05 * Math.sin(5 * s + fase) + 0.025 * Math.sin(11 * s + fase * 2));
        titik.push(new THREE.Vector3(Math.cos(s) * r, Math.sin(s) * r, 0));
      }
      pita.push({ titik, jarakAwal: 0, tingkat: 1, tertutup: true, jarakTetap: k / 5 });
    }
    kelompok.add(new THREE.Mesh(jadikanTabung(pita, 0.01), bahan));
    return { kelompok, bahan, cahaya: WARNA.periwinkle, kekuatanCahaya: 5, jarakKamera: 7 };
  },

  // ---------- SPIRA · tumpukan kerikil kaca laut (napas) ----------
  // Urat di dalamnya = saluran napas (trakea bercabang jadi bronkus). Tumpukan ikut mengembang-mengempis.
  spira(data) {
    const acak = acakTetap(22);
    const bahanKaca = buatBahanKaca({
      roughness: 0.35, transmission: 0.9, iridescence: 0.35,
      attenuationColor: new THREE.Color(WARNA.teal), attenuationDistance: 1.5,
    });
    const kelompok = new THREE.Group();
    // ukuran tiap kerikil: [lebar, tinggi, tebal], dari bawah ke atas
    const ukuran = [[0.78, 0.3, 0.66], [0.6, 0.24, 0.56], [0.66, 0.22, 0.5], [0.52, 0.25, 0.47], [0.58, 0.2, 0.44], [0.46, 0.22, 0.4]];
    const kerikil = [];
    let y = -1.15;
    for (const [rx, ry, rz] of ukuran) {
      y += ry;
      const g = new THREE.SphereGeometry(1, 48, 24);
      // ubah bola jadi kerikil: dipipihkan, lalu digeser sedikit tidak rata seperti batu laut asli
      const pos = g.attributes.position;
      const f1 = acak() * 6, f2 = acak() * 6;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), yy = pos.getY(i), z = pos.getZ(i);
        const benjol = 1 + 0.07 * Math.sin(x * 2.3 + f1) * Math.cos(z * 1.9 + f2) + 0.05 * Math.sin(yy * 3 + f1);
        pos.setXYZ(i, x * rx * benjol, yy * ry * (yy > 0 ? 1.1 : 0.9), z * rz * benjol);
      }
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, bahanKaca);
      m.position.set((acak() - 0.5) * 0.12, y, (acak() - 0.5) * 0.08);
      m.rotation.set((acak() - 0.5) * 0.12, acak() * Math.PI, (acak() - 0.5) * 0.12);
      kelompok.add(m);
      kerikil.push({ c: m.position.clone(), rx, ry, rz });
      y += ry - 0.05;                      // sedikit tumpang-tindih
    }

    // Saluran napas: satu "trakea" tegak di tengah, dan di tiap kerikil bercabang ke samping
    // seperti bronkus. Napas merambat dari bawah ke atas (jeda 0,3 s, pilihan artistik).
    const bahan = buatBahanUrat({ data, warna: WARNA.teal, jeda: 0.3 });
    const bawah = kerikil[0].c.y - kerikil[0].ry * 0.6;
    const atas = kerikil.at(-1).c.y + kerikil.at(-1).ry * 0.3;
    const tinggiKe = (yy) => (yy - bawah) / (atas - bawah);   // jarak dari akar = tinggi relatif
    const saluran = [{
      titik: [0, 0.33, 0.66, 1].map((u) => new THREE.Vector3(0, bawah + u * (atas - bawah), 0)),
      jarakAwal: 0, tingkat: 0,
    }];
    for (const { c, rx, rz } of kerikil) {
      const banyak = 3;
      for (let k = 0; k < banyak; k++) {
        const s = (k / banyak) * Math.PI * 2 + acak();
        const ujung = new THREE.Vector3(Math.cos(s) * rx * 0.7, c.y + 0.03, Math.sin(s) * rz * 0.7);
        const tengah = new THREE.Vector3(Math.cos(s) * rx * 0.35, c.y + 0.05, Math.sin(s) * rz * 0.35);
        // cabang menyala sedikit setelah trakea di ketinggian yang sama
        saluran.push({ titik: [new THREE.Vector3(0, c.y, 0), tengah, ujung], jarakAwal: 0, jarakTetap: Math.min(1, tinggiKe(c.y) + 0.1), tingkat: 2 });
      }
    }
    kelompok.add(new THREE.Mesh(jadikanTabung(saluran, 0.02), bahan));

    // Bernapas: tumpukan mengembang saat menarik napas (data asli), maksimal 5%
    const perbarui = (t, b) => { kelompok.scale.setScalar(1 + 0.05 * (b - 0.5)); };
    return { kelompok, bahan, cahaya: WARNA.teal, kekuatanCahaya: 4, jarakKamera: 6.5, perbarui };
  },

  // ---------- SONUS · gugusan kristal memancar (suara jantung) ----------
  // Bunyi "lub-dub" merambat dari pusat ke ujung setiap kristal, dan gugusan ikut bergetar.
  sonus(data) {
    const acak = acakTetap(2016);
    const bahanKaca = buatBahanKaca({
      flatShading: true,
      color: 0xF2EEFF,
      attenuationColor: new THREE.Color(WARNA.periwinkle), attenuationDistance: 0.6,
      emissive: new THREE.Color(WARNA.periwinkle), emissiveIntensity: 0.06,
    });
    const kelompok = new THREE.Group();
    const bentuk = [];
    const garis = [];
    const N = 30;
    for (let i = 0; i < N; i++) {
      const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), s = i * 2.39996;
      const arah = new THREE.Vector3(Math.cos(s) * r, y, Math.sin(s) * r * 0.8)
        .add(new THREE.Vector3(acak() - 0.5, acak() - 0.5, acak() - 0.5).multiplyScalar(0.25)).normalize();
      const pjg = 0.45 + acak() * 0.6, jari = 0.08 + acak() * 0.06;
      const g = kristalHeksa(jari, pjg, jari * 2.4);
      g.translate(0, pjg / 2 + 0.12, 0);                       // pangkal kristal di dekat pusat
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), arah));
      bentuk.push(g);
      garis.push({ titik: [0, 0.35, 0.7, 1].map((u) => arah.clone().multiplyScalar(0.08 + u * (pjg + 0.05))), jarakAwal: 0, tingkat: 1 });
    }
    kelompok.add(new THREE.Mesh(mergeGeometries(bentuk), bahanKaca));
    const bahan = buatBahanUrat({ data, warna: WARNA.periwinkle, jeda: 0.04 });
    kelompok.add(new THREE.Mesh(jadikanTabung(garis, 0.012), bahan));
    kelompok.add(titikAkar(new THREE.Vector3(), 0.09, bahan));

    // Bergetar mengikuti kerasnya bunyi (maksimal 3%)
    const perbarui = (t, b) => { kelompok.scale.setScalar(1 + 0.03 * b); };
    return { kelompok, bahan, cahaya: WARNA.periwinkle, kekuatanCahaya: 5, jarakKamera: 7, perbarui };
  },
};

// ============================================================
// Pintu masuk: buat batu dari nama + data JSON-nya
// ============================================================
export function buatBatu(nama, data) {
  const hasil = RESEP[nama](data);
  const cahayaDalam = new THREE.PointLight(hasil.cahaya, 0, 4, 1.5);
  hasil.kelompok.add(cahayaDalam);

  const n = data.intensitas.length, durasi = n / data.fs;
  const intensitasPada = (t) => data.intensitas[Math.floor((((t % durasi) + durasi) % durasi) * data.fs)];

  return {
    kelompok: hasil.kelompok,
    jarakKamera: hasil.jarakKamera,
    intensitasPada,
    perbarui(t) {
      const b = intensitasPada(t);
      hasil.bahan.uniforms.uWaktu.value = t;
      cahayaDalam.intensity = 0.3 + Math.pow(b, 0.7) * hasil.kekuatanCahaya;
      hasil.perbarui?.(t, b);
    },
    buang() {
      hasil.kelompok.traverse((o) => {
        o.geometry?.dispose();
        if (o.material && o.material !== hasil.bahan) o.material.dispose?.();
      });
      hasil.bahan.uniforms.uData.value.dispose();
      hasil.bahan.dispose();
    },
  };
}

// Urutan dan teks tiap batu (teks dari ATURAN-DESAIN.md)
export const DAFTAR_BATU = [
  { id: "cor",   nama: "Cor",   kalimat: "Listrik kecil yang tak pernah libur." },
  { id: "lumen", nama: "Lumen", kalimat: "Darah yang terbaca lewat cahaya." },
  { id: "tonus", nama: "Tonus", kalimat: "Setiap gerak dimulai dari percikan." },
  { id: "alfa",  nama: "Alfa",  kalimat: "Pikiran yang tenang punya irama." },
  { id: "spira", nama: "Spira", kalimat: "Ritme paling tua di tubuhmu." },
  { id: "sonus", nama: "Sonus", kalimat: "Dengarkan apa yang dikatakan dada." },
];
