import { ExternalLink } from "lucide-react";
import { wajibAdmin } from "@/lib/admin/auth";
import { KepalaAdmin } from "@/components/admin/Kepala";
import { FormHarga } from "@/components/admin/FormHarga";
import { kelasTombol } from "@/components/admin/UI";
import { KUNCI_DAFTAR_HARGA, parseDaftarHarga } from "@/lib/data/harga";

export const metadata = { title: "Daftar Harga" };

export default async function HargaAdmin() {
  const { db } = await wajibAdmin();
  const { data } = await db
    .from("site_settings")
    .select("value")
    .eq("key", KUNCI_DAFTAR_HARGA)
    .maybeSingle();

  const awal = parseDaftarHarga(data?.value);

  return (
    <>
      <KepalaAdmin
        judul="Daftar Harga"
        deskripsi="Tambah, ubah, urutkan, atau hapus harga jamu dan hampers. Perubahan langsung tampil di website utama."
      >
        <a
          href="/harga"
          target="_blank"
          rel="noopener noreferrer"
          className={kelasTombol.kedua}
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          Lihat di website
        </a>
      </KepalaAdmin>

      <FormHarga awal={awal} sudahDiDb={Boolean(data?.value)} />
    </>
  );
}
