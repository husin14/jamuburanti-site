import type { Metadata } from "next";
import Link from "next/link";
import { KepalaHalaman } from "@/components/ui/Judul";
import { TombolWhatsApp } from "@/components/ui/Tombol";
import {
  kunciNamaJamu,
  ukuran,
  type BarisHarga,
  type Ukuran,
} from "@/lib/data/harga";
import { getDaftarHarga, getProduk } from "@/lib/data/repo";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = {
  title: "Daftar Harga",
  description:
    "Daftar harga Jamu Bu Ranti: jamu ukuran 250 ml mulai Rp6 ribu, 500 ml, dan 1 liter, racikan dengan madu atau gula batu, serta paket hampers Rp40–90 ribu.",
};

/** 6 -> "Rp6.000" untuk pembaca layar. */
const rupiah = (ribu: number) => `Rp${ribu}.000`;

/** Botol kecil di kepala kolom; tingginya mengikuti ukuran. */
const tinggiBotol: Record<Ukuran, string> = {
  "250 ml": "h-5",
  "500 ml": "h-7",
  "1 liter": "h-9",
};

function Botol({ ukuran: u }: { ukuran: Ukuran }) {
  return (
    <svg viewBox="0 0 24 52" aria-hidden="true" className={cn("w-auto text-kunyit", tinggiBotol[u])}>
      <rect x="8" y="0" width="8" height="6" rx="1.5" fill="currentColor" />
      <path
        d="M9 6h6v5c0 2 6 4 6 10v26a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V21c0-6 6-8 6-10Z"
        fill="currentColor"
      />
      <rect x="6" y="27" width="12" height="13" rx="2" fill="#fbf6ec" opacity=".85" />
    </svg>
  );
}

function Harga({ ribu }: { ribu: number | null }) {
  if (ribu == null) {
    return (
      <>
        <span aria-hidden="true" className="text-herbal/45">
          -
        </span>
        <span className="sr-only">Tidak tersedia</span>
      </>
    );
  }
  return (
    <>
      <span aria-hidden="true">{ribu}K</span>
      <span className="sr-only">{rupiah(ribu)}</span>
    </>
  );
}

const kotakTabel = "overflow-hidden rounded-[1.5rem] bg-white/80 ring-1 ring-herbal/10";
const kepalaTabel = "bg-herbal text-krem";

function TabelHarga({
  id,
  judul,
  baris,
  slugProduk,
  adaCatatanBotol,
}: {
  id: string;
  judul: string;
  baris: BarisHarga[];
  slugProduk: Map<string, string>;
  adaCatatanBotol: boolean;
}) {
  return (
    <section aria-labelledby={id} className="scroll-mt-24">
      <h2 id={id} className="mb-4 text-3xl font-semibold">
        {judul}
      </h2>
      <div className={kotakTabel}>
        <table className="w-full border-collapse text-left">
          <thead className={kepalaTabel}>
            <tr>
              <th scope="col" className="px-4 py-3 align-bottom text-sm font-semibold sm:px-5">
                Jamu
              </th>
              {ukuran.map((u) => (
                <th
                  key={u}
                  scope="col"
                  className="w-[4.25rem] px-1 py-3 text-center align-bottom text-xs font-semibold sm:w-24 sm:text-sm"
                >
                  <span className="flex flex-col items-center gap-1">
                    <Botol ukuran={u} />
                    <span className="whitespace-nowrap">
                      {u}
                      {u === "1 liter" && adaCatatanBotol && (
                        <a href="#catatan" aria-label="Lihat catatan kemasan botol" className="text-kunyit">
                          *
                        </a>
                      )}
                    </span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-herbal/10">
            {baris.map((b, idx) => {
              const slug = slugProduk.get(kunciNamaJamu(b.nama));
              return (
                <tr key={`${b.nama}-${idx}`} className="even:bg-jahe/30">
                  <th scope="row" className="px-4 py-3 font-medium sm:px-5">
                    {slug ? (
                      <Link
                        href={`/produk/${slug}`}
                        className="decoration-kunyit decoration-2 underline-offset-4 hover:underline"
                      >
                        {b.nama}
                      </Link>
                    ) : (
                      b.nama
                    )}
                  </th>
                  {b.harga.map((h, i) => (
                    <td key={i} className="px-1 py-3 text-center font-semibold tabular-nums">
                      <Harga ribu={h} />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function HalamanHarga() {
  const [produk, daftarHarga] = await Promise.all([getProduk(), getDaftarHarga()]);
  const slugProduk = new Map(produk.map((p) => [kunciNamaJamu(p.nama), p.slug]));
  const { jamu, tambahan, hampers, catatan } = daftarHarga;
  const adaCatatanBotol = Boolean(catatan.botolSeliter);
  const adaCatatan = Boolean(catatan.botolSeliter || catatan.botolKeranjang);

  return (
    <>
      <KepalaHalaman
        eyebrow="Daftar Harga"
        judul="Harga jamu per ukuran botol"
        deskripsi="Harga ditulis dalam ribuan rupiah: 6K berarti Rp6.000. Klik nama jamu untuk melihat khasiatnya."
      />

      <div className="wadah grid items-start gap-12 py-14 lg:grid-cols-2 lg:gap-10">
        <TabelHarga
          id="jamu"
          judul="Jamu"
          baris={jamu}
          slugProduk={slugProduk}
          adaCatatanBotol={adaCatatanBotol}
        />

        <div className="space-y-12">
          {tambahan.length > 0 && (
            <TabelHarga
              id="tambahan"
              judul="Dengan madu, gula batu, atau susu"
              baris={tambahan}
              slugProduk={slugProduk}
              adaCatatanBotol={adaCatatanBotol}
            />
          )}

          {hampers.length > 0 && (
            <section aria-labelledby="hampers" className="scroll-mt-24">
              <h2 id="hampers" className="mb-4 text-3xl font-semibold">
                Hampers
              </h2>
              <div className={kotakTabel}>
                <table className="w-full border-collapse text-left">
                  <thead className={kepalaTabel}>
                    <tr>
                      <th scope="col" className="px-4 py-3 text-sm font-semibold sm:px-5">
                        Paket
                      </th>
                      <th scope="col" className="px-2 py-3 text-sm font-semibold">
                        Isi
                      </th>
                      <th scope="col" className="w-20 px-4 py-3 text-center text-sm font-semibold">
                        Harga
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-herbal/10">
                    {hampers.map((h, idx) => (
                      <tr key={`${h.nama}-${idx}`} className="align-top even:bg-jahe/30">
                        <th scope="row" className="px-4 py-3 font-medium sm:px-5">
                          {h.nama}
                        </th>
                        <td className="px-2 py-3 text-sm text-herbal/80">
                          <ul className="space-y-0.5">
                            {h.isi.map((x, j) => (
                              <li key={`${x}-${j}`}>{x}</li>
                            ))}
                          </ul>
                        </td>
                        <td className="px-4 py-3 text-center font-semibold tabular-nums">
                          <Harga ribu={h.harga} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {adaCatatan && (
            <div id="catatan" className="scroll-mt-24 rounded-2xl bg-jahe/60 px-5 py-4 text-sm text-herbal/85">
              <p className="font-semibold text-herbal">Catatan kemasan</p>
              {catatan.botolSeliter && <p className="mt-1">* {catatan.botolSeliter}</p>}
              {catatan.botolKeranjang && <p>** {catatan.botolKeranjang}</p>}
            </div>
          )}
        </div>
      </div>

      <section className="bg-herbal py-14 text-krem">
        <div className="wadah flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-semibold text-krem">Sudah tahu mau pesan apa?</h2>
            <p className="mt-2 text-krem/80">
              Sebutkan jamu dan ukurannya lewat WhatsApp. Buka {site.jamBuka.teks.toLowerCase()}.
            </p>
          </div>
          <TombolWhatsApp varian="wa" className="shrink-0" />
        </div>
      </section>
    </>
  );
}
