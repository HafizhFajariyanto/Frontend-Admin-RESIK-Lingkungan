"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Plus, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import Avatar from "@/components/ui/avatar";
import { api } from "@/lib/api";
import {
  fotoNasabahUrl,
  formatBerat,
  formatPoin,
  formatTanggal,
} from "@/lib/utils";
import StatusBadgeApi from "@/components/features/setoran/status-badge-api";

type Row = {
  id: number;
  kode: string;
  status: "verifikasi" | "berhasil" | "ditolak";
  total_berat: number | string;
  total_poin: number;
  created_at: string;
  nasabah: string;
  nasabah_kode: string;
  nasabah_foto: string | null;
  jenis: string | null;
};

const ITEMS_PER_PAGE = 5;

export default function KelolaSetoranPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [search, setSearch] = useState(""); // sudah di-debounce
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [data, setData] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchQuery);
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    let batal = false;
    setLoading(true);
    setError("");

    const qs = new URLSearchParams({
      page: String(currentPage),
      limit: String(ITEMS_PER_PAGE),
    });
    if (search) qs.set("search", search);
    if (selectedStatus) qs.set("status", selectedStatus);
    if (selectedDate) qs.set("tanggal", selectedDate);

    api<{ items: Row[]; total: number }>(`/setoran?${qs}`)
      .then(({ data }) => {
        if (batal) return;
        setData(data.items ?? []);
        setTotal(data.total ?? 0);
      })
      .catch((e) => !batal && setError(e.message ?? "Gagal memuat data"))
      .finally(() => !batal && setLoading(false));

    return () => {
      batal = true;
    };
  }, [currentPage, search, selectedStatus, selectedDate]);

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE) || 1;

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  return (
    <div className="p-6 space-y-4">
      {/* Header Halaman */}
      <div>
        <div className="flex items-center gap-2 text-[11px] text-gray-500 font-medium">
          <span>Kelola Setoran</span>
          <span>&gt;</span>
          <span className="text-emerald-800 font-bold">Daftar</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900 leading-tight mt-1">
          Kelola Setoran
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Kelola data setoran sampah nasabah.
        </p>
      </div>

      {/* Card Table Container */}
      <div className="bg-[#EFE4C8] rounded-2xl p-4 border border-[#E5D7B3] space-y-4">
        {/* Filter & Tombol Tambah */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Cari nasabah atau ID setoran..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white text-xs pl-8 pr-3 py-2 rounded-xl border border-gray-200 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Pilih tanggal"
                className="px-3 py-2 bg-[#E5D7B3]/60 rounded-xl font-semibold text-gray-700 focus:outline-none cursor-pointer hover:bg-[#E5D7B3]"
              />
              {selectedDate && (
                <button
                  onClick={() => {
                    setSelectedDate("");
                    setCurrentPage(1);
                  }}
                  className="px-2 py-2 text-[11px] font-bold text-rose-600 hover:underline"
                >
                  Reset
                </button>
              )}
            </div>

            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 bg-[#E5D7B3]/60 rounded-xl font-semibold text-gray-700 border-none focus:outline-none cursor-pointer hover:bg-[#E5D7B3]"
            >
              <option value="">Status: Semua</option>
              <option value="berhasil">Status: Berhasil</option>
              <option value="verifikasi">Status: Verifikasi</option>
              <option value="ditolak">Status: Ditolak</option>
            </select>
          </div>

          <Link
            href="/setoran/tambah"
            className="px-4 py-2 bg-[#044E3A] hover:bg-[#033c2d] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Tambah Setoran
          </Link>
        </div>

        {/* Tabel Data */}
        <div className="bg-white/70 rounded-xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="text-[10px] font-bold text-gray-500 uppercase border-b border-[#E5D7B3]">
              <tr>
                <th className="p-3.5 pl-4">ID SETORAN</th>
                <th className="p-3.5">NASABAH</th>
                <th className="p-3.5">JENIS SAMPAH</th>
                <th className="p-3.5">BERAT (KG)</th>
                <th className="p-3.5">POIN</th>
                <th className="p-3.5">TANGGAL</th>
                <th className="p-3.5">STATUS</th>
                <th className="p-3.5 text-center">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5D7B3]/50 text-gray-700 font-medium">
              {loading && (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-gray-400">
                    Memuat data...
                  </td>
                </tr>
              )}
              {!loading && error && (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-red-600">
                    {error}
                  </td>
                </tr>
              )}
              {!loading && !error && data.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-gray-500 italic">
                    Tidak ada data setoran yang cocok.
                  </td>
                </tr>
              )}
              {!loading &&
                !error &&
                data.map((row) => (
                  <tr key={row.id} className="hover:bg-white/50">
                    <td className="p-3.5 pl-4 font-bold text-[#044E3A]">
                      {row.kode}
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-2.5">
                        <Avatar
                          name={row.nasabah}
                          src={fotoNasabahUrl(row.nasabah_foto)}
                          size={28}
                        />
                        <div>
                          <p className="font-bold text-gray-900 leading-tight">
                            {row.nasabah}
                          </p>
                          <p className="text-[10px] text-gray-400">
                            {row.nasabah_kode}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5">
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-800">
                         {row.jenis ?? "-"}
                      </span>
                    </td>
                    <td className="p-3.5 font-bold text-gray-900">
                      {formatBerat(row.total_berat)}
                    </td>
                    <td className="p-3.5 font-bold text-[#044E3A]">
                      {formatPoin(row.total_poin)}
                    </td>
                    <td className="p-3.5 text-gray-500">
                      {formatTanggal(row.created_at, true)}
                    </td>
                    <td className="p-3.5">
                      <StatusBadgeApi status={row.status} />
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center justify-center gap-1">
                        <Link
                          href={`/setoran/detail/${row.id}`}
                          aria-label="Lihat detail"
                          className="p-1 bg-white rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-[#044E3A]"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="flex items-center justify-between text-xs text-gray-500 pt-2">
          <span>
            Menampilkan {total > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0}{" "}
            hingga {(currentPage - 1) * ITEMS_PER_PAGE + data.length} dari {total}{" "}
            setoran
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-[#E5D7B3] bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`px-3 py-1 rounded-lg font-bold transition-colors ${
                  currentPage === page
                    ? "bg-[#044E3A] text-white"
                    : "bg-white/50 hover:bg-white text-gray-700"
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-[#E5D7B3] bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}