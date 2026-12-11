"use server";

import { revalidatePath } from "next/cache";
import { berhasil, gagal, pesanGalat, segarkan, wajibAdmin, type HasilAdmin } from "@/lib/admin/auth";
import {
  hargaTersedia,
  KUNCI_DAFTAR_HARGA,
  kunciNamaJamu,
  ukuran,
  type BarisHarga,
  type DaftarHarga,
  type Hampers,
  type HargaUkuran,
} from "@/lib/data/harga";

function validasiAngkaRibu(nilai: unknown, konteks: string): number | string {
  const n = typeof nilai === "number" ? nilai : Number(String(nilai ?? "").trim());
  if (!Number.isFinite(n) || !Number.isInteger(n) || n <= 0) {
    return `Harga ${konteks} harus diisi angka bulat lebih dari 0 (dalam ribuan, misal 6 untuk Rp6.000).`;
  }
  if (n >= 1000) {
    return `Harga ${konteks} (${n}) terlalu besar. Tulis dalam ribuan rupiah, misal 6 untuk Rp6.000.`;
  }
  return n;
}

function validasiAngkaRibuOpsional(nilai: unknown, konteks: string): number | null | string {
  if (nilai === null || nilai === undefined || String(nilai).trim() === "") {
    return null;
  }
  return validasiAngkaRibu(nilai, konteks);
}

function validasiDaftarBaris(
  raw: unknown,
  labelKelompok: string,
  wajibMinimalSatu: boolean,
): BarisHarga[] | string {
  if (!Array.isArray(raw)) return `Format daftar ${labelKelompok} tidak valid.`;
  if (wajibMinimalSatu && raw.length === 0) {
    return `Minimal harus ada 1 item di daftar ${labelKelompok}.`;
  }

  const hasil: BarisHarga[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i] as { nama?: unknown; harga?: unknown } | null;
    const nama = String(item?.nama ?? "").trim();
    if (nama.length < 2) {
      return `Nama pada baris ke-${i + 1} (${labelKelompok}) wajib diisi minimal 2 huruf.`;
    }
    if (nama.length > 80) {
      return `Nama "${nama.slice(0, 30)}…" terlalu panjang (maksimal 80 huruf).`;
    }
    if (!Array.isArray(item?.harga) || item.harga.length !== 3) {
      return `Harga "${nama}" harus memiliki 3 ukuran (250 ml, 500 ml, 1 liter).`;
    }
    const hargaValid: (number | null)[] = [];
    for (let u = 0; u < 3; u++) {
      const h = validasiAngkaRibuOpsional(item.harga[u], `"${nama}" (${ukuran[u]})`);
      if (typeof h === "string") return h;
      hargaValid.push(h);
    }
    const tuple: HargaUkuran = [hargaValid[0], hargaValid[1], hargaValid[2]];
    if (hargaTersedia(tuple).length === 0) {
      return `Isi minimal satu ukuran harga untuk "${nama}".`;
    }
    hasil.push({ nama, harga: tuple });
  }
  return hasil;
}

function validasiHampers(raw: unknown): Hampers[] | string {
  if (!Array.isArray(raw)) return "Format daftar hampers tidak valid.";

  const hasil: Hampers[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i] as { nama?: unknown; harga?: unknown; isi?: unknown } | null;
    const nama = String(item?.nama ?? "").trim();
    if (nama.length < 2) {
      return `Nama paket hampers ke-${i + 1} wajib diisi minimal 2 huruf.`;
    }
    if (nama.length > 80) {
      return `Nama hampers "${nama.slice(0, 30)}…" terlalu panjang (maksimal 80 huruf).`;
    }
    const h = validasiAngkaRibu(item?.harga, `hampers "${nama}"`);
    if (typeof h === "string") return h;

    const isi = Array.isArray(item?.isi)
      ? item.isi.map((x) => String(x ?? "").trim()).filter(Boolean)
      : [];
    if (isi.length === 0) {
      return `Isi paket untuk "${nama}" wajib diisi minimal 1 baris.`;
    }
    hasil.push({ nama, harga: h, isi });
  }
  return hasil;
}

export async function simpanDaftarHarga(_awal: HasilAdmin | null, form: FormData): Promise<HasilAdmin> {
  const { db } = await wajibAdmin();

  const mentah = String(form.get("payload") ?? "");
  let parsed: Partial<DaftarHarga>;
  try {
    parsed = JSON.parse(mentah) as Partial<DaftarHarga>;
  } catch {
    return gagal("Data daftar harga tidak dapat dibaca. Coba muat ulang halaman.");
  }

  const jamu = validasiDaftarBaris(parsed.jamu, "Jamu", true);
  if (typeof jamu === "string") return gagal(jamu);

  const tambahan = validasiDaftarBaris(parsed.tambahan ?? [], "Tambahan", false);
  if (typeof tambahan === "string") return gagal(tambahan);

  const hampers = validasiHampers(parsed.hampers ?? []);
  if (typeof hampers === "string") return gagal(hampers);

  const botolSeliter = String(parsed.catatan?.botolSeliter ?? "").trim().slice(0, 200);
  const botolKeranjang = String(parsed.catatan?.botolKeranjang ?? "").trim().slice(0, 200);

  const dataBersih: DaftarHarga = {
    jamu,
    tambahan,
    hampers,
    catatan: { botolSeliter, botolKeranjang },
  };

  const { error } = await db
    .from("site_settings")
    .upsert({ key: KUNCI_DAFTAR_HARGA, value: JSON.stringify(dataBersih) }, { onConflict: "key" });
  if (error) return gagal(pesanGalat(error));

  // Sinkronkan rentang harga ke tabel products bila dicentang
  let jumlahSinkron = 0;
  const syncProduk = form.get("sync_produk") === "on";
  if (syncProduk) {
    const petaHarga = new Map<string, HargaUkuran>();
    for (const b of jamu) petaHarga.set(kunciNamaJamu(b.nama), b.harga);
    for (const b of tambahan) {
      const k = kunciNamaJamu(b.nama);
      if (!petaHarga.has(k)) petaHarga.set(k, b.harga);
    }

    const { data: produkDb } = await db
      .from("products")
      .select("id, name, price_min, price_max");

    if (produkDb && produkDb.length > 0) {
      const pembaruan = produkDb
        .map((p) => {
          const h = petaHarga.get(kunciNamaJamu(p.name));
          if (!h) return null;
          const terisi = hargaTersedia(h);
          if (terisi.length === 0) return null;
          const minRp = Math.min(...terisi) * 1000;
          const maxRp = Math.max(...terisi) * 1000;
          if (p.price_min === minRp && p.price_max === maxRp) return null;
          return { id: p.id, price_min: minRp, price_max: maxRp };
        })
        .filter((x): x is { id: string; price_min: number; price_max: number } => x !== null);

      const hasilUpdate = await Promise.all(
        pembaruan.map((u) =>
          db
            .from("products")
            .update({ price_min: u.price_min, price_max: u.price_max })
            .eq("id", u.id),
        ),
      );
      jumlahSinkron = hasilUpdate.filter((r) => !r.error).length;
    }
  }

  segarkan("harga", "produk");
  revalidatePath("/admin/harga");
  revalidatePath("/admin/produk");
  revalidatePath("/harga");
  revalidatePath("/produk");

  const infoSinkron =
    jumlahSinkron > 0 ? ` (${jumlahSinkron} produk ikut diperbarui rentang harganya)` : "";
  return berhasil(`Daftar harga tersimpan dan langsung tampil di website${infoSinkron}.`);
}
