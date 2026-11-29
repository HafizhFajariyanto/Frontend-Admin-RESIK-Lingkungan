"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Box,
  Camera,
  ChevronLeft,
  Check,
  Pencil,
  Printer,
  ShieldAlert,
  X,
  User, 
} from "lucide-react";
// Jika Avatar Anda wajibkan "name", kita bisa ganti dengan icon
// import Avatar from "@/components/ui/avatar"; 
import { ModalTolak, ModalVerifikasi } from "./modal-setoran";

// Tipe Setoran & Nasabah yang diterima
import type { Nasabah } from "@/types/nasabah";
import type { Setoran, StatusSetoran } from "@/types/setoran";

const card = "rounded-2xl bg-white p-5 shadow-sm";
const btnBase =
  "flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition";

export default function SetoranDetail({
  setoran,
  nasabah,
}: {
  setoran?: Setoran; // Dibuat opsional agar tidak error saat kosong
  nasabah?: Nasabah;
}) {
  // Semua state dan variabel dimatikan / dipaksa kosong
  const [status, setStatus] = useState<StatusSetoran>("Verifikasi");
  const [alasan, setAlasan] = useState<string | null>(null);
  const [verifOpen, setVerifOpen] = useState(false);
  const [tolakOpen, setTolakOpen] = useState(false);

  // Jika Anda ingin men-disable review sementara sebelum ada API:
  const canReview = false; 

  // Hardcode nilai kosong untuk tampilan statis
  const idTampil = "-";
  const namaTampil = "-";
  const idNasabahTampil = "-";
  const telpTampil = "-";
  const alamatTampil = "-";
  const jenisTampil = "-";
  const beratTampil = 0;
  const hargaPerKgTampil = "Rp 0";
  const poinTampil = 0;
  const tanggalTampil = "-";
  const estimasiSaldo = "Rp 0";

  return (
    <div className="space-y-6 pb-10">
      {/* ---------- Header ---------- */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link
            href="/setoran"
            aria-label="Kembali"
            className="mt-1 flex h-8 w-8 items-center justify-center rounded-lg bg-white text-gray-600 shadow-sm hover:bg-gray-50"
          >
            <ChevronLeft size={16} />
          </Link>
          <div>
            <p className="text-xs text-gray-500">
              Kelola Setoran <span className="mx-1">&gt;</span>
              <span className="font-medium text-emerald-800">Detail</span>
            </p>
            <div className="mt-1 flex items-center gap-2">
              <h1 className="text-xl font-bold text-emerald-900">{idTampil}</h1>
              <span className={`rounded px-2 py-0.5 text-[10px] font-bold bg-gray-100 text-gray-500`}>
                KOSONG
              </span>
            </div>
            <p className="text-[11px] text-gray-500">Dibuat: {tanggalTampil}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <button
            type="button"
            className={`${btnBase} bg-white text-gray-700 shadow-sm hover:bg-gray-50 cursor-pointer`}
          >
            <Printer size={13} /> Cetak Bukti
          </button>
          <button
            type="button"
            className={`${btnBase} bg-white text-gray-700 shadow-sm hover:bg-gray-50 cursor-pointer opacity-50`}
          >
            <Pencil size={13} /> Edit
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_320px]">
        {/* ---------- Kolom kiri ---------- */}
        <div className="space-y-6">
          {/* Informasi Nasabah */}
          <section className={card}>
            <h3 className="mb-4 text-sm font-bold text-emerald-900">Informasi Nasabah</h3>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex w-16 h-16 rounded-full overflow-hidden bg-gray-100 items-center justify-center shrink-0 text-gray-400">
                <User size={28} />
              </div>
              <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-gray-400">Nama Lengkap</p>
                    <p className="text-sm font-bold text-gray-900">{namaTampil}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-gray-400">Nomor Telepon</p>
                    <p className="text-xs font-medium text-gray-800">{telpTampil}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-gray-400">ID Nasabah</p>
                    <p className="text-sm font-bold text-emerald-800">{idNasabahTampil}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-gray-400">Alamat</p>
                    <p className="text-xs font-medium text-gray-800">{alamatTampil}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Rincian Sampah */}
          <section className={card}>
            <h3 className="mb-4 text-sm font-bold text-emerald-900">Rincian Sampah</h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-xs">
                <thead className="text-[10px] uppercase tracking-wide text-gray-400">
                  <tr>
                    <th className="pb-3 font-semibold">Jenis Sampah</th>
                    <th className="pb-3 font-semibold">Berat</th>
                    <th className="pb-3 font-semibold">Harga/kg</th>
                    <th className="pb-3 text-right font-semibold">Poin</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-gray-100">
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <span className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gray-50 text-gray-400`}>
                          <Box size={15} />
                        </span>
                        <span className="font-semibold text-gray-900">{jenisTampil}</span>
                      </div>
                    </td>
                    <td className="py-3 font-semibold text-gray-800">
                      {beratTampil} kg
                    </td>
                    <td className="py-3 text-gray-500">{hargaPerKgTampil}</td>
                    <td className="py-3 text-right font-bold text-emerald-800">
                      {poinTampil} pts
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="mt-2 flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3">
              <p className="text-[10px] font-semibold uppercase text-gray-500">
                Total Berat <span className="ml-2 text-sm font-bold text-gray-900">{beratTampil} kg</span>
              </p>
              <p className="text-[10px] font-semibold uppercase text-gray-500">
                Total Poin{" "}
                <span className="ml-2 text-lg font-bold text-emerald-800">
                  {poinTampil}
                </span>{" "}
                <span className="text-[10px] text-emerald-800">PTS</span>
              </p>
            </div>
          </section>

          {/* Foto & Catatan */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <section className={card}>
              <h3 className="mb-3 text-sm font-bold text-emerald-900">Foto Bukti Timbangan</h3>
              <div className="flex h-44 flex-col items-center justify-center gap-2 rounded-xl bg-gray-100 text-gray-400">
                <Camera size={28} />
                <p className="text-[11px]">Foto belum tersedia</p>
              </div>
            </section>
            <section className={card}>
              <h3 className="mb-3 text-sm font-bold text-emerald-900">Catatan Petugas</h3>
              <div className="rounded-xl bg-gray-50 p-4 text-xs italic leading-relaxed text-gray-400 text-center h-[176px] flex items-center justify-center">
                - Belum ada catatan -
              </div>
            </section>
          </div>
        </div>

        {/* ---------- Kolom kanan ---------- */}
        <aside className="space-y-6">
          <section className={`${card} border-l-4 border-emerald-800`}>
            <p className="mb-4 text-[10px] font-bold uppercase tracking-wide text-gray-500">
              Ringkasan Setoran
            </p>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Total Berat</span>
                <span className="font-bold text-gray-900">{beratTampil} kg</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-gray-500">Total Poin</span>
                <span className="text-2xl font-bold text-emerald-800">
                  {poinTampil}
                  <span className="ml-1 text-[10px]">pts</span>
                </span>
              </div>
            </div>
            <div className="mt-4 space-y-2 border-t border-gray-100 pt-3 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Estimasi Nilai Saldo</span>
                <span className="font-bold text-gray-900">{estimasiSaldo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Tanggal Setoran</span>
                <span className="font-semibold text-gray-800">{tanggalTampil}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Petugas Lapangan</span>
                <span className="flex items-center gap-1.5 font-semibold text-gray-800">
                  -
                </span>
              </div>
            </div>
          </section>

          <section className={card}>
            <h3 className="mb-4 text-sm font-bold text-emerald-900">Riwayat Status</h3>
            <div className="text-center text-xs text-gray-400 py-4 italic">
              Belum ada riwayat
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}