"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from "lucide-react";
import { simpanDaftarHarga } from "@/app/admin/actions/harga";
import type { BarisHarga, DaftarHarga, Hampers } from "@/lib/data/harga";
import { ukuran } from "@/lib/data/harga";
import { cn } from "@/lib/utils/cn";
import { KartuAdmin } from "./Kepala";
import { PesanHasil, TombolSimpan, kelasIsian, kelasTombol } from "./UI";

type BarisEdit = {
  uid: number;
  nama: string;
  harga: [string, string, string];
};

type HampersEdit = {
  uid: number;
  nama: string;
  harga: string;
  isiTeks: string;
};

type StateEdit = {
  jamu: BarisEdit[];
  tambahan: BarisEdit[];
  hampers: HampersEdit[];
  catatan: {
    botolSeliter: string;
    botolKeranjang: string;
  };
};

const keTeksHarga = (v: number | null) => (v == null ? "" : String(v));

function keStateEdit(data: DaftarHarga, mulaiUid = 1): StateEdit {
  let n = mulaiUid;
  const nextUid = () => n++;
  return {
    jamu: data.jamu.map((b) => ({
      uid: nextUid(),
      nama: b.nama,
      harga: [keTeksHarga(b.harga[0]), keTeksHarga(b.harga[1]), keTeksHarga(b.harga[2])],
    })),
    tambahan: data.tambahan.map((b) => ({
      uid: nextUid(),
      nama: b.nama,
      harga: [keTeksHarga(b.harga[0]), keTeksHarga(b.harga[1]), keTeksHarga(b.harga[2])],
    })),
    hampers: data.hampers.map((h) => ({
      uid: nextUid(),
      nama: h.nama,
      harga: String(h.harga),
      isiTeks: h.isi.join("\n"),
    })),
    catatan: {
      botolSeliter: data.catatan.botolSeliter,
      botolKeranjang: data.catatan.botolKeranjang,
    },
  };
}

const keAngkaOpsional = (v: string): number | null => (v.trim() === "" ? null : Number(v));

function kePayload(state: StateEdit): DaftarHarga {
  const keBaris = (b: BarisEdit): BarisHarga => ({
    nama: b.nama,
    harga: [
      keAngkaOpsional(b.harga[0]),
      keAngkaOpsional(b.harga[1]),
      keAngkaOpsional(b.harga[2]),
    ],
  });
  const keHampers = (h: HampersEdit): Hampers => ({
    nama: h.nama,
    harga: Number(h.harga),
    isi: h.isiTeks
      .split(/\r?\n/)
      .map((x) => x.trim())
      .filter(Boolean),
  });
  return {
    jamu: state.jamu.map(keBaris),
    tambahan: state.tambahan.map(keBaris),
    hampers: state.hampers.map(keHampers),
    catatan: {
      botolSeliter: state.catatan.botolSeliter,
      botolKeranjang: state.catatan.botolKeranjang,
    },
  };
}

function pindahUrutan<T>(daftar: T[], indeks: number, arah: -1 | 1): T[] {
  const target = indeks + arah;
  if (target < 0 || target >= daftar.length) return daftar;
  const salinan = [...daftar];
  [salinan[indeks], salinan[target]] = [salinan[target], salinan[indeks]];
  return salinan;
}

const kelasInputHarga =
  "min-h-10 w-full rounded-xl border-2 border-herbal/15 bg-white pl-2.5 pr-7 py-1.5 text-center text-sm font-semibold tabular-nums text-herbal focus:border-daun";

function InputRibu({
  label,
  value,
  onChange,
  placeholder = "-",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const terisi = value.trim() !== "";
  return (
    <div className="relative">
      <input
        type="text"
        inputMode="numeric"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d]/g, "").slice(0, 4))}
        className={cn(kelasInputHarga, !terisi && "px-2.5")}
        placeholder={placeholder}
      />
      {terisi && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-herbal/55"
        >
          K
        </span>
      )}
    </div>
  );
}

function EditorTabelHarga({
  judul,
  deskripsi,
  baris,
  hargaDefault,
  labelTambah,
  onChange,
  nextUid,
}: {
  judul: string;
  deskripsi: string;
  baris: BarisEdit[];
  hargaDefault: [string, string, string];
  labelTambah: string;
  onChange: (baru: BarisEdit[]) => void;
  nextUid: () => number;
}) {
  const fokusUid = useRef<number | null>(null);
  const refs = useRef<Map<number, HTMLInputElement>>(new Map());

  useEffect(() => {
    if (fokusUid.current !== null) {
      refs.current.get(fokusUid.current)?.focus();
      fokusUid.current = null;
    }
  }, [baris.length]);

  const tambahBaris = () => {
    const uid = nextUid();
    fokusUid.current = uid;
    onChange([...baris, { uid, nama: "", harga: [...hargaDefault] as [string, string, string] }]);
  };

  const ubahNama = (uid: number, nama: string) => {
    onChange(baris.map((b) => (b.uid === uid ? { ...b, nama } : b)));
  };

  const ubahHarga = (uid: number, idxUkuran: 0 | 1 | 2, nilai: string) => {
    onChange(
      baris.map((b) => {
        if (b.uid !== uid) return b;
        const h: [string, string, string] = [...b.harga];
        h[idxUkuran] = nilai;
        return { ...b, harga: h };
      }),
    );
  };

  const hapusBaris = (uid: number, nama: string) => {
    if (nama.trim() && !window.confirm(`Hapus "${nama}" dari daftar harga?`)) return;
    onChange(baris.filter((b) => b.uid !== uid));
  };

  return (
    <KartuAdmin>
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-semibold">
            {judul}{" "}
            <span className="ml-1 rounded-full bg-jahe px-2.5 py-0.5 text-xs font-bold text-herbal/75">
              {baris.length} item
            </span>
          </h2>
          <p className="mt-0.5 text-sm text-herbal/70">{deskripsi}</p>
        </div>
        <button
          type="button"
          onClick={tambahBaris}
          className={cn(kelasTombol.kedua, "min-h-10 shrink-0 px-4")}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {labelTambah}
        </button>
      </div>

      {/* Kepala kolom desktop */}
      <div className="mb-2 hidden grid-cols-[1fr_5.25rem_5.25rem_5.25rem_6.5rem] items-center gap-2 px-2 text-xs font-bold uppercase tracking-wider text-herbal/60 md:grid">
        <span>Nama jamu</span>
        {ukuran.map((u) => (
          <span key={u} className="text-center">
            {u}
          </span>
        ))}
        <span className="text-right">Aksi</span>
      </div>

      {baris.length === 0 ? (
        <p className="rounded-xl border-2 border-dashed border-herbal/15 p-6 text-center text-sm text-herbal/65">
          Belum ada item. Klik &ldquo;{labelTambah}&rdquo; untuk menambahkan.
        </p>
      ) : (
        <ul className="space-y-2">
          {baris.map((b, i) => (
            <li
              key={b.uid}
              className="grid grid-cols-1 gap-2 rounded-xl bg-jahe/35 p-2.5 ring-1 ring-herbal/8 md:grid-cols-[1fr_5.25rem_5.25rem_5.25rem_6.5rem] md:items-center md:bg-transparent md:p-1.5 md:ring-0 md:odd:bg-jahe/25"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold text-herbal/65 md:hidden">
                  Nama jamu
                </label>
                <input
                  ref={(el) => {
                    if (el) refs.current.set(b.uid, el);
                    else refs.current.delete(b.uid);
                  }}
                  type="text"
                  aria-label={`Nama jamu baris ${i + 1}`}
                  value={b.nama}
                  onChange={(e) => ubahNama(b.uid, e.target.value)}
                  maxLength={80}
                  placeholder="mis. Beras Kencur"
                  className={cn(kelasIsian, "min-h-10 py-1.5 text-sm font-medium")}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 md:contents">
                {ukuran.map((u, idx) => (
                  <div key={u}>
                    <span className="mb-1 block text-center text-[11px] font-semibold text-herbal/65 md:hidden">
                      {u}
                    </span>
                    <InputRibu
                      label={`Harga ${b.nama || `baris ${i + 1}`} ukuran ${u} (ribu rupiah)`}
                      value={b.harga[idx as 0 | 1 | 2]}
                      onChange={(v) => ubahHarga(b.uid, idx as 0 | 1 | 2, v)}
                    />
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end gap-1 pt-1 md:pt-0">
                <button
                  type="button"
                  onClick={() => onChange(pindahUrutan(baris, i, -1))}
                  disabled={i === 0}
                  title="Geser ke atas"
                  aria-label={`Geser ${b.nama || `baris ${i + 1}`} ke atas`}
                  className="inline-flex h-9 w-8 items-center justify-center rounded-lg border border-herbal/15 bg-white text-herbal/80 hover:border-herbal disabled:opacity-35"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onChange(pindahUrutan(baris, i, 1))}
                  disabled={i === baris.length - 1}
                  title="Geser ke bawah"
                  aria-label={`Geser ${b.nama || `baris ${i + 1}`} ke bawah`}
                  className="inline-flex h-9 w-8 items-center justify-center rounded-lg border border-herbal/15 bg-white text-herbal/80 hover:border-herbal disabled:opacity-35"
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => hapusBaris(b.uid, b.nama)}
                  title="Hapus baris"
                  aria-label={`Hapus ${b.nama || `baris ${i + 1}`}`}
                  className="inline-flex h-9 w-8 items-center justify-center rounded-lg border border-rosella/25 bg-white text-rosella hover:bg-rosella hover:text-krem"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </KartuAdmin>
  );
}

export function FormHarga({ awal, sudahDiDb }: { awal: DaftarHarga; sudahDiDb: boolean }) {
  const uidCounter = useRef(
    awal.jamu.length + awal.tambahan.length + awal.hampers.length + 10,
  );
  const nextUid = () => uidCounter.current++;

  const [state, setState] = useState<StateEdit>(() => keStateEdit(awal, 1));
  const [syncProduk, setSyncProduk] = useState(true);
  const [hasil, jalankan] = useActionState(simpanDaftarHarga, null);

  const payloadObj = useMemo(() => kePayload(state), [state]);
  const payloadJson = useMemo(() => JSON.stringify(payloadObj), [payloadObj]);
  const awalJson = useMemo(() => JSON.stringify(awal), [awal]);
  const adaPerubahan = payloadJson !== awalJson;

  const batalPerubahan = () => {
    if (!window.confirm("Batalkan semua perubahan yang belum disimpan?")) return;
    const mulai = uidCounter.current;
    const baru = keStateEdit(awal, mulai);
    uidCounter.current = mulai + baru.jamu.length + baru.tambahan.length + baru.hampers.length + 10;
    setState(baru);
  };

  const tambahHampers = () => {
    setState((s) => ({
      ...s,
      hampers: [
        ...s.hampers,
        {
          uid: nextUid(),
          nama: "",
          harga: "40",
          isiTeks: "Bebas pilih varian jamu",
        },
      ],
    }));
  };

  return (
    <form action={jalankan} className="space-y-6 pb-20">
      <input type="hidden" name="payload" value={payloadJson} />

      {/* Info cara pengisian */}
      <div className="rounded-2xl bg-jahe/70 px-5 py-4 text-sm text-herbal/85 ring-1 ring-herbal/10">
        <p className="font-semibold text-herbal">Cara mengisi harga</p>
        <p className="mt-1">
          Tulis angka dalam <strong>ribuan rupiah</strong>: misalnya <strong>6</strong> berarti{" "}
          <strong>6K (Rp6.000)</strong>, <strong>15</strong> berarti <strong>15K (Rp15.000)</strong>.
          Kosongkan kolom ukuran bila tidak tersedia — di website otomatis tampil tanda{" "}
          <strong>-</strong>.
          {!sudahDiDb && (
            <>
              {" "}
              Data di bawah ini diambil otomatis dari daftar harga yang sudah tampil di website saat ini.
            </>
          )}
        </p>
      </div>

      {/* Bagian 1: Harga Jamu */}
      <EditorTabelHarga
        judul="Daftar Harga Jamu"
        deskripsi="Tabel utama di halaman Daftar Harga. Nama yang sama dengan halaman Produk otomatis menjadi tautan."
        baris={state.jamu}
        hargaDefault={["6", "10", "20"]}
        labelTambah="Tambah jamu"
        onChange={(jamu) => setState((s) => ({ ...s, jamu }))}
        nextUid={nextUid}
      />

      {/* Bagian 2: Jamu Tambahan */}
      <EditorTabelHarga
        judul="Dengan madu, gula batu, atau susu"
        deskripsi="Varian jamu dengan tambahan madu, gula batu, atau susu."
        baris={state.tambahan}
        hargaDefault={["10", "15", "30"]}
        labelTambah="Tambah varian"
        onChange={(tambahan) => setState((s) => ({ ...s, tambahan }))}
        nextUid={nextUid}
      />

      {/* Bagian 3: Hampers */}
      <KartuAdmin>
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-semibold">
              Paket Hampers{" "}
              <span className="ml-1 rounded-full bg-jahe px-2.5 py-0.5 text-xs font-bold text-herbal/75">
                {state.hampers.length} paket
              </span>
            </h2>
            <p className="mt-0.5 text-sm text-herbal/70">
              Tulis isi paket satu poin per baris.
            </p>
          </div>
          <button
            type="button"
            onClick={tambahHampers}
            className={cn(kelasTombol.kedua, "min-h-10 shrink-0 px-4")}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah hampers
          </button>
        </div>

        {state.hampers.length === 0 ? (
          <p className="rounded-xl border-2 border-dashed border-herbal/15 p-6 text-center text-sm text-herbal/65">
            Belum ada paket hampers.
          </p>
        ) : (
          <ul className="space-y-3">
            {state.hampers.map((h, i) => (
              <li
                key={h.uid}
                className="rounded-xl bg-jahe/30 p-4 ring-1 ring-herbal/10"
              >
                <div className="grid gap-3 sm:grid-cols-[1fr_7.5rem_auto] sm:items-end">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-herbal/75">
                      Nama paket
                    </label>
                    <input
                      type="text"
                      value={h.nama}
                      onChange={(e) =>
                        setState((s) => ({
                          ...s,
                          hampers: s.hampers.map((x) =>
                            x.uid === h.uid ? { ...x, nama: e.target.value } : x,
                          ),
                        }))
                      }
                      maxLength={80}
                      placeholder="mis. Hampers isi 4"
                      className={cn(kelasIsian, "min-h-10 py-1.5 text-sm font-medium")}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-herbal/75">
                      Harga (ribuan)
                    </label>
                    <InputRibu
                      label={`Harga ${h.nama || `hampers ${i + 1}`} (ribu rupiah)`}
                      value={h.harga}
                      placeholder="40"
                      onChange={(v) =>
                        setState((s) => ({
                          ...s,
                          hampers: s.hampers.map((x) =>
                            x.uid === h.uid ? { ...x, harga: v } : x,
                          ),
                        }))
                      }
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setState((s) => ({ ...s, hampers: pindahUrutan(s.hampers, i, -1) }))
                      }
                      disabled={i === 0}
                      title="Geser ke atas"
                      aria-label={`Geser ${h.nama || `hampers ${i + 1}`} ke atas`}
                      className="inline-flex h-10 w-9 items-center justify-center rounded-lg border border-herbal/15 bg-white text-herbal/80 hover:border-herbal disabled:opacity-35"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setState((s) => ({ ...s, hampers: pindahUrutan(s.hampers, i, 1) }))
                      }
                      disabled={i === state.hampers.length - 1}
                      title="Geser ke bawah"
                      aria-label={`Geser ${h.nama || `hampers ${i + 1}`} ke bawah`}
                      className="inline-flex h-10 w-9 items-center justify-center rounded-lg border border-herbal/15 bg-white text-herbal/80 hover:border-herbal disabled:opacity-35"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (h.nama.trim() && !window.confirm(`Hapus "${h.nama}"?`)) return;
                        setState((s) => ({
                          ...s,
                          hampers: s.hampers.filter((x) => x.uid !== h.uid),
                        }));
                      }}
                      title="Hapus paket"
                      aria-label={`Hapus ${h.nama || `hampers ${i + 1}`}`}
                      className="inline-flex h-10 w-9 items-center justify-center rounded-lg border border-rosella/25 bg-white text-rosella hover:bg-rosella hover:text-krem"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="mt-3">
                  <label className="mb-1 block text-xs font-semibold text-herbal/75">
                    Isi paket (satu baris = satu poin)
                  </label>
                  <textarea
                    rows={Math.max(2, h.isiTeks.split(/\r?\n/).length)}
                    value={h.isiTeks}
                    onChange={(e) =>
                      setState((s) => ({
                        ...s,
                        hampers: s.hampers.map((x) =>
                          x.uid === h.uid ? { ...x, isiTeks: e.target.value } : x,
                        ),
                      }))
                    }
                    placeholder={"4 botol ukuran 250 ml\nBebas pilih varian jamu"}
                    className={cn(kelasIsian, "min-h-16 py-2 text-sm")}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </KartuAdmin>

      {/* Bagian 4: Catatan Kemasan */}
      <KartuAdmin>
        <h2 className="mb-3 text-xl font-semibold">Catatan kemasan</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="catatan-1" className="mb-1 block text-sm font-semibold">
              Catatan (*)
            </label>
            <input
              id="catatan-1"
              type="text"
              maxLength={200}
              value={state.catatan.botolSeliter}
              onChange={(e) =>
                setState((s) => ({
                  ...s,
                  catatan: { ...s.catatan, botolSeliter: e.target.value },
                }))
              }
              className={kelasIsian}
            />
          </div>
          <div>
            <label htmlFor="catatan-2" className="mb-1 block text-sm font-semibold">
              Catatan (**)
            </label>
            <input
              id="catatan-2"
              type="text"
              maxLength={200}
              value={state.catatan.botolKeranjang}
              onChange={(e) =>
                setState((s) => ({
                  ...s,
                  catatan: { ...s.catatan, botolKeranjang: e.target.value },
                }))
              }
              className={kelasIsian}
            />
          </div>
        </div>
      </KartuAdmin>

      {/* Sinkronisasi produk */}
      <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-herbal/10">
        <input
          type="checkbox"
          name="sync_produk"
          checked={syncProduk}
          onChange={(e) => setSyncProduk(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-daun"
        />
        <span>
          <span className="block text-sm font-semibold">
            Perbarui juga rentang harga di halaman Produk & Beranda
          </span>
          <span className="block text-xs text-herbal/70">
            Otomatis menyamakan harga mulai–sampai pada produk yang namanya cocok dengan daftar harga ini.
          </span>
        </span>
      </label>

      <PesanHasil hasil={hasil} />

      {/* Bilah simpan */}
      <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-herbal px-5 py-3.5 text-krem shadow-lembut">
        <p className="text-sm">
          {adaPerubahan ? (
            <span className="font-semibold text-kunyit">Ada perubahan yang belum disimpan.</span>
          ) : (
            <span className="text-krem/80">Semua harga sesuai dengan yang tampil di website.</span>
          )}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {adaPerubahan && (
            <button
              type="button"
              onClick={batalPerubahan}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-krem/15 px-4 text-sm font-semibold text-krem hover:bg-krem/25"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Batalkan
            </button>
          )}
          <TombolSimpan className="bg-kunyit text-herbal hover:bg-kunyit/90">
            Simpan daftar harga
          </TombolSimpan>
        </div>
      </div>
    </form>
  );
}
