// ============================================================
// TEMA TERANG / GELAP
// Tema disimpan di <html data-tema="gelap|terang"> (dipasang skrip kecil di <head> sebelum halaman tampil,
// supaya tidak berkedip). Warna CSS diatur lewat variabel di index.html.
// Kanvas (EKG latar, sinyal pinggir, intro) membaca warna dari WARNA_KANVAS di bawah.
// Kartu batu 3D di hero sengaja tetap gelap di kedua tema: batunya bercahaya, butuh latar gelap.
// ============================================================
const SIMPAN = "tema";
const html = document.documentElement;

export const tema = () => (html.dataset.tema === "terang" ? "terang" : "gelap");

// warna "r, g, b" untuk kanvas
export const WARNA_KANVAS = {
  gelap:  { garis: "95, 227, 207", cahaya: "142, 156, 255", ujung: "230, 255, 250", kuatCahaya: 1 },
  terang: { garis: "14, 148, 136", cahaya: "76, 89, 209",   ujung: "14, 34, 51",    kuatCahaya: 0.55 },
};
export const warnaKanvas = () => WARNA_KANVAS[tema()];

function tandai() {
  for (const b of document.querySelectorAll("[data-tema-pilih]")) b.setAttribute("aria-pressed", String(b.dataset.temaPilih === tema()));
}

export function gantiTema(t) {
  if (t === tema()) return;
  html.classList.add("ganti-tema");                 // transisi warna halus, hanya saat berganti
  html.dataset.tema = t;
  try { localStorage.setItem(SIMPAN, t); } catch {}
  tandai();
  dispatchEvent(new CustomEvent("gantitema", { detail: t }));
  setTimeout(() => html.classList.remove("ganti-tema"), 600);
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-tema-pilih]");
  if (b) gantiTema(b.dataset.temaPilih);
});
tandai();
