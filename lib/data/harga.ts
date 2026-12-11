/**
 * Daftar harga resmi Jamu Bu Ranti (sumber awal: menu cetak dari pemilik).
 * Harga dalam ribu rupiah. Menjadi data bawaan sebelum diubah lewat panel admin.
 */

export const KUNCI_DAFTAR_HARGA = "daftar_harga";

export type Ukuran = "250 ml" | "500 ml" | "1 liter";
export const ukuran: Ukuran[] = ["250 ml", "500 ml", "1 liter"];

/** Harga 250 ml, 500 ml, 1 liter (ribu rupiah). `null` = ukuran tidak tersedia. */
export type HargaUkuran = [number | null, number | null, number | null];
export type BarisHarga = { nama: string; harga: HargaUkuran };

const A: HargaUkuran = [6, 10, 20];
const B: HargaUkuran = [10, 15, 30];

/** Urutan mengikuti menu cetak. */
export const hargaJamu: BarisHarga[] = [
  { nama: "Beras Kencur", harga: A },
  { nama: "Kunir Asem", harga: A },
  { nama: "Gula Asem", harga: A },
  { nama: "Jahe Merah", harga: A },
  { nama: "Sirih", harga: A },
  { nama: "Kunir Asem Sirih", harga: A },
  { nama: "Brotowali", harga: A },
  { nama: "Temulawak", harga: A },
  { nama: "Empu Kunir", harga: A },
  { nama: "Wejahan", harga: A },
  { nama: "Sawanan", harga: B },
  { nama: "Tolak Angin", harga: B },
  { nama: "Pegel Linu", harga: B },
  { nama: "Sereh Telang", harga: A },
  { nama: "Rosella", harga: A },
  { nama: "Sirih Manjakani", harga: B },
  { nama: "JKT (Jahe, Kunir Asem, Temulawak)", harga: A },
  { nama: "Gatal-Gatal", harga: B },
  { nama: "Kunyit Putih", harga: B },
  { nama: "Kumis Kucing", harga: A },
  { nama: "Daun Kelor", harga: A },
  { nama: "Lancar Haid", harga: B },
  { nama: "Bersih Jerawat", harga: B },
];

export const hargaTambahan: BarisHarga[] = [
  { nama: "Beras Kencur Madu", harga: B },
  { nama: "Beras Kencur Gula Batu", harga: B },
  { nama: "Jahe Madu", harga: B },
  { nama: "Jahe Gula Batu", harga: B },
  { nama: "Jahe Susu", harga: B },
  { nama: "Empu Kunir Madu", harga: B },
  { nama: "Empu Kunir Gula Batu", harga: B },
];

export type Hampers = { nama: string; harga: number; isi: string[] };

export const hampers: Hampers[] = [
  { nama: "Hampers isi 4", harga: 40, isi: ["4 botol ukuran 250 ml", "Bebas pilih varian jamu"] },
  {
    nama: "Hampers isi 1",
    harga: 40,
    isi: ["1 botol ukuran 1 liter", "Gratis tas kanvas", "Bebas pilih varian jamu"],
  },
  { nama: "Hampers isi 2", harga: 60, isi: ["2 botol ukuran 1 liter", "Bebas pilih varian jamu"] },
  {
    nama: "Hampers keranjang anyam",
    harga: 90,
    isi: [
      "2 pouch ukuran 1 liter**",
      "1 botol ukuran 500 ml",
      "1 botol ukuran 250 ml",
      "Gratis keranjang anyam",
    ],
  },
];

/** Catatan kaki menu. */
export const catatanHarga = {
  botolSeliter: "Ukuran 1 liter dengan kemasan botol: tambah 3K.",
  botolKeranjang: "Pouch 1 liter di hampers keranjang diganti botol: tambah 10K.",
};

export type DaftarHarga = {
  jamu: BarisHarga[];
  tambahan: BarisHarga[];
  hampers: Hampers[];
  catatan: {
    botolSeliter: string;
    botolKeranjang: string;
  };
};

export const daftarHargaBawaan: DaftarHarga = {
  jamu: hargaJamu,
  tambahan: hargaTambahan,
  hampers,
  catatan: { ...catatanHarga },
};

/** Kunci pencocokan nama di daftar harga dengan nama produk di website. */
export function kunciNamaJamu(nama: string): string {
  return nama
    .toLowerCase()
    .replace(/^jamu\s+/, "")
    .replace(/\s*\(.*\)$/, "")
    .trim();
}

const angkaPositif = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v) && Number.isInteger(v) && v >= 1 && v <= 999;

const angkaOpsional = (v: unknown): v is number | null => v === null || angkaPositif(v);

/** Ambil semua harga ukuran yang terisi (mengabaikan ukuran kosong/`null`). */
export function hargaTersedia(harga: HargaUkuran): number[] {
  return harga.filter((h): h is number => h !== null);
}

function parseBarisHarga(item: unknown): BarisHarga | null {
  if (!item || typeof item !== "object") return null;
  const { nama, harga } = item as { nama?: unknown; harga?: unknown };
  if (typeof nama !== "string" || !nama.trim()) return null;
  if (!Array.isArray(harga) || harga.length !== 3) return null;
  const normal = harga.map((h) => (h === "" || h === undefined ? null : h));
  if (!normal.every(angkaOpsional)) return null;
  const tuple: HargaUkuran = [normal[0], normal[1], normal[2]];
  if (hargaTersedia(tuple).length === 0) return null;
  return { nama: nama.trim(), harga: tuple };
}

function parseHampers(item: unknown): Hampers | null {
  if (!item || typeof item !== "object") return null;
  const { nama, harga, isi } = item as { nama?: unknown; harga?: unknown; isi?: unknown };
  if (typeof nama !== "string" || !nama.trim()) return null;
  if (!angkaPositif(harga)) return null;
  const daftarIsi = Array.isArray(isi)
    ? isi.filter((x): x is string => typeof x === "string" && x.trim().length > 0).map((x) => x.trim())
    : [];
  return { nama: nama.trim(), harga, isi: daftarIsi };
}

/** Baca JSON daftar harga dari Supabase dengan fallback aman ke data bawaan. */
export function parseDaftarHarga(raw: string | null | undefined): DaftarHarga {
  if (!raw) return daftarHargaBawaan;
  try {
    const parsed = JSON.parse(raw) as Partial<DaftarHarga>;
    if (!parsed || typeof parsed !== "object") return daftarHargaBawaan;
    const jamu = Array.isArray(parsed.jamu)
      ? parsed.jamu.map(parseBarisHarga).filter((x): x is BarisHarga => x !== null)
      : daftarHargaBawaan.jamu;
    const tambahan = Array.isArray(parsed.tambahan)
      ? parsed.tambahan.map(parseBarisHarga).filter((x): x is BarisHarga => x !== null)
      : daftarHargaBawaan.tambahan;
    const daftarHampers = Array.isArray(parsed.hampers)
      ? parsed.hampers.map(parseHampers).filter((x): x is Hampers => x !== null)
      : daftarHargaBawaan.hampers;
    const catatan = {
      botolSeliter:
        typeof parsed.catatan?.botolSeliter === "string"
          ? parsed.catatan.botolSeliter.trim()
          : catatanHarga.botolSeliter,
      botolKeranjang:
        typeof parsed.catatan?.botolKeranjang === "string"
          ? parsed.catatan.botolKeranjang.trim()
          : catatanHarga.botolKeranjang,
    };
    return {
      jamu: jamu.length > 0 ? jamu : daftarHargaBawaan.jamu,
      tambahan,
      hampers: daftarHampers,
      catatan,
    };
  } catch {
    return daftarHargaBawaan;
  }
}

/** Hitung rentang harga ringkasan untuk halaman Produk (dalam ribu rupiah). */
export function ringkasanInfoHarga(data: DaftarHarga) {
  const semuaJamu = [...data.jamu, ...data.tambahan].flatMap((b) => hargaTersedia(b.harga));
  const semuaHampers = data.hampers.map((h) => h.harga);
  return {
    satuanMulai: semuaJamu.length > 0 ? Math.min(...semuaJamu) : 6,
    besarHingga: semuaJamu.length > 0 ? Math.max(...semuaJamu) : 30,
    hampersMin: semuaHampers.length > 0 ? Math.min(...semuaHampers) : 40,
    hampersMaks: semuaHampers.length > 0 ? Math.max(...semuaHampers) : 90,
  };
}

/** Cari baris harga untuk satu produk berdasarkan nama. */
export function cariHargaProduk(data: DaftarHarga, namaProduk: string): BarisHarga | undefined {
  const target = kunciNamaJamu(namaProduk);
  return (
    data.jamu.find((b) => kunciNamaJamu(b.nama) === target) ??
    data.tambahan.find((b) => kunciNamaJamu(b.nama) === target)
  );
}
