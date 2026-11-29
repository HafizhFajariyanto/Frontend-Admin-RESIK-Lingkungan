"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Mail,
  MapPin,
  Phone,
  Printer,
} from "lucide-react";
import { api } from "@/lib/api";
import {
  formatBerat,
  formatNumberID,
  formatPoin,
  formatRupiah,
  formatTanggal,
  fotoNasabahUrl,
} from "@/lib/utils";
import type { NasabahDetail } from "@/services/nasabah-api.service";

type RiwayatSetoran = {
  id?: number | string;
  id_setoran?: string;
  kode?: string;
  tanggal?: string;
  created_at?: string;
  berat?: number | string;
  total_berat?: number | string;
  poin?: number | string;
  total_poin?: number | string;
  status?: string;
};

type DetailNasabah = NasabahDetail & {
  total_saldo?: number | string | null;
  total_poin?: number | string | null;
  total_berat?: number | string | null;
  alamat_lengkap?: string | null;
  riwayat_setoran?: RiwayatSetoran[];
};

export default function DetailNasabahPage() {
  const params = useParams();
  const idNasabah = params.id as string;
  const [data, setData] = useState<DetailNasabah | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadNasabah() {
      setIsLoading(true);
      setError("");
      try {
        const result = await api<DetailNasabah>(
          `/nasabah/${encodeURIComponent(idNasabah)}`,
        );
        if (active) setData(result.data);
      } catch (cause) {
        if (active) {
          setError((cause as Error).message || "Gagal memuat data nasabah.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    if (idNasabah) void loadNasabah();

    return () => {
      active = false;
    };
  }, [idNasabah]);

  if (!idNasabah) {
    return (
      <div className="p-6 text-sm text-red-600">ID nasabah tidak valid.</div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm font-semibold text-emerald-800">
        Memuat detail nasabah...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-2 p-6">
        <p className="text-sm text-red-600">
          {error || "Data nasabah tidak ditemukan."}
        </p>
        <Link href="/nasabah" className="text-sm text-emerald-800 underline">
          Kembali ke Data Nasabah
        </Link>
      </div>
    );
  }

  const statusAktif = data.status.toLowerCase() === "aktif";
  const initials = data.nama
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
  const fotoUrl = fotoNasabahUrl(data.foto_url);
  const riwayatSetoran = data.riwayat_setoran ?? [];
  const saldo = data.total_saldo ?? data.saldo;
  const poin = data.total_poin ?? data.poin;
  const beratRiwayat = riwayatSetoran
    .map((item) => item.berat ?? item.total_berat)
    .filter((berat): berat is number | string => berat != null && berat !== "");
  const totalBerat =
    data.total_berat ??
    (beratRiwayat.length > 0
      ? beratRiwayat.reduce<number>(
          (total, berat) => total + Number(berat),
          0,
        )
      : null);
  const alamat =
    data.alamat_lengkap ??
    [data.alamat, data.kecamatan, data.kota, data.kode_pos]
      .filter(Boolean)
      .join(", ");

  return (
    <div className="space-y-6 pb-12 text-gray-800">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-xs text-gray-500">
            <Link href="/nasabah" className="hover:underline">
              Data Nasabah
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
            <span className="font-medium text-gray-700">Detail</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/nasabah"
              aria-label="Kembali ke data nasabah"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
            >
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-900">{data.kode}</h1>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                    statusAktif
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {statusAktif ? "Aktif" : "Nonaktif"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-gray-500">
                Terdaftar sejak: {formatTanggal(data.created_at)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 shadow-sm hover:bg-gray-50"
          >
            <Printer className="h-4 w-4 text-gray-600" />
            <span>Cetak Kartu</span>
          </button>
          <Link
            href={`/nasabah/edit/${data.id}`}
            className="flex items-center gap-1.5 rounded-xl bg-[#064e3b] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#04382a]"
          >
            <Edit3 className="h-4 w-4" />
            <span>Edit Nasabah</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="space-y-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-bold text-gray-900">
              Informasi Diri Nasabah
            </h2>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-emerald-100 bg-emerald-50 text-xl font-bold text-emerald-800">
                  {fotoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={fotoUrl}
                      alt={data.nama}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials || "-"
                  )}
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    Nama Lengkap
                  </span>
                  <h3 className="text-lg font-bold text-gray-900">{data.nama}</h3>
                  <p className="mt-0.5 text-xs text-gray-500">
                    NIK: {data.nik || "-"}
                  </p>
                </div>
              </div>
              <div className="space-y-1.5 text-xs text-gray-600">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-gray-400" />
                  <span>{data.telepon || "-"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-gray-400" />
                  <span>{data.email || "-"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-gray-400" />
                  <span>{alamat || "-"}</span>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-gray-900">
                Riwayat Setoran Terbaru
              </h2>
              <Link
                href="/setoran"
                className="text-xs font-semibold text-[#064e3b] hover:underline"
              >
                Lihat Semua
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-[10px] font-bold uppercase text-gray-400">
                    <th className="pb-3">ID Setoran</th>
                    <th className="pb-3">Tanggal</th>
                    <th className="pb-3 text-center">Berat</th>
                    <th className="pb-3 text-right">Poin</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {riwayatSetoran.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-8 text-center italic text-gray-400"
                      >
                        Belum ada riwayat setoran.
                      </td>
                    </tr>
                  ) : (
                    riwayatSetoran.map((item, index) => (
                      <tr key={item.id ?? item.id_setoran ?? index}>
                        <td className="py-3.5 font-bold text-[#064e3b]">
                          {item.id_setoran ?? item.kode ?? item.id ?? "-"}
                        </td>
                        <td className="py-3.5 text-gray-500">
                          {formatTanggal(item.tanggal ?? item.created_at, true)}
                        </td>
                        <td className="py-3.5 text-center font-bold text-gray-800">
                          {formatBerat(item.berat ?? item.total_berat)}
                        </td>
                        <td className="py-3.5 text-right font-bold text-emerald-700">
                          {formatPoin(item.poin ?? item.total_poin)}
                        </td>
                        <td className="py-3.5 text-right">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              item.status?.toLowerCase() === "berhasil"
                                ? "bg-emerald-100 text-emerald-800"
                                : item.status?.toLowerCase() === "ditolak"
                                  ? "bg-red-100 text-red-800"
                                  : item.status?.toLowerCase() === "verifikasi"
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {item.status ?? "-"}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="space-y-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Ringkasan Saldo
            </h2>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between text-gray-600">
                <span>Total Saldo</span>
                <span className="text-xl font-extrabold text-[#064e3b]">
                  {formatRupiah(saldo)}
                </span>
              </div>
              <div className="flex items-center justify-between text-gray-600">
                <span>Total Poin Aktif</span>
                <span className="text-sm font-bold text-emerald-700">
                  {formatNumberID(poin)} PTS
                </span>
              </div>
              <div className="flex justify-between border-t border-gray-50 pt-2 text-gray-600">
                <span>Total Sampah Disetor</span>
                <span className="font-bold text-gray-900">
                  {formatBerat(totalBerat)}
                </span>
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Status Akun
            </h2>
            <div className="relative pl-6">
              <div
                className={`absolute -left-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full text-white ring-4 ring-white ${
                  statusAktif ? "bg-emerald-600" : "bg-gray-300"
                }`}
              >
                <CheckCircle2 className="h-3 w-3" />
              </div>
              <p className="text-xs font-bold text-gray-900">
                {statusAktif ? "Akun Aktif" : "Akun Nonaktif"}
              </p>
              <p className="text-[10px] text-gray-400">
                Terdaftar sejak {formatTanggal(data.created_at)}
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
