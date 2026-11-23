import { supabasePublik } from "@/lib/supabase/server";

/**
 * Penjaga Supabase: dipanggil Vercel Cron sekali sehari (lihat vercel.json)
 * agar project Supabase paket gratis tidak di-pause karena "tidak aktif".
 *
 * Hanya Vercel Cron yang bisa memanggilnya: Vercel mengirim header
 * `Authorization: Bearer <CRON_SECRET>` (variabel CRON_SECRET di Vercel).
 * Isinya cuma membaca 1 baris pengaturan publik, tanpa menulis apa pun.
 */
export async function GET(request: Request) {
  const rahasia = process.env.CRON_SECRET;
  if (!rahasia || request.headers.get("authorization") !== `Bearer ${rahasia}`) {
    return Response.json({ ok: false }, { status: 401 });
  }

  const db = supabasePublik();
  if (!db) {
    return Response.json({ ok: false, galat: "Supabase belum dikonfigurasi" }, { status: 500 });
  }

  const { error } = await db.from("site_settings").select("key").limit(1);
  if (error) {
    console.error("Penjaga Supabase gagal:", error.message);
    return Response.json({ ok: false, galat: error.message }, { status: 502 });
  }
  return Response.json({ ok: true, waktu: new Date().toISOString() });
}
