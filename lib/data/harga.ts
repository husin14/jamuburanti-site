/**
 * Daftar harga resmi Jamu Bu Ranti (sumber: menu cetak dari pemilik).
 * Harga dalam ribu rupiah. Ubah di sini bila menu berganti.
 */

export type Ukuran = "250 ml" | "500 ml" | "1 liter";
export const ukuran: Ukuran[] = ["250 ml", "500 ml", "1 liter"];

/** Harga 250 ml, 500 ml, 1 liter (ribu rupiah). */
export type HargaUkuran = [number, number, number];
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
