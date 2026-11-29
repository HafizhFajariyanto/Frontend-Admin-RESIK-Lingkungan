"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Search,
  SlidersHorizontal,
  Download,
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  Truck,
  UserPlus,
  AlertTriangle,
  Coins,
  X,
  FileText,
  FileSpreadsheet,
  Filter,
} from "lucide-react";
import { aktivitasService } from "@/services/aktivitas.service";
import type {
  AktivitasFilters,
  AktivitasItem,
  AktivitasResponse,
  PeriodeAktivitas,
  StatusAktivitas,
  TierNasabah,
} from "@/types/aktivitas";

const PERIODE_BY_TAB: Record<string, PeriodeAktivitas> = {
  "Hari Ini": "hari",
  "Minggu Ini": "minggu",
  "Bulan Ini": "bulan",
};

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char] as string);

const spreadsheetValue = (value: string) =>
  /^[\s]*[=+\-@]/.test(value) ? `'${value}` : value;

const csvValue = (value: string) => {
  const safeValue = spreadsheetValue(value);
  return `"${safeValue.replace(/"/g, '""')}"`;
};

const formatTimestamp = (value: string) => {
  const date = new Date(value.replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return { date: "-", time: "-" };
  return {
    date: date.toLocaleDateString("id-ID"),
    time: date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
  };
};

export default function AktivitasNasabahPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "Hari Ini" | "Minggu Ini" | "Bulan Ini"
  >("Bulan Ini");
  const [currentPage, setCurrentPage] = useState(1);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [requestResult, setRequestResult] = useState<{
    key: string;
    data: AktivitasResponse;
  } | null>(null);
  const [requestFailure, setRequestFailure] = useState<{
    key: string;
    message: string;
  } | null>(null);
  const [exportError, setExportError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Pick<AktivitasFilters, "status" | "tier">>({
    status: "",
    tier: "",
  });
  const [draftFilters, setDraftFilters] = useState(filters);
  const [selectedFormat, setSelectedFormat] = useState<"CSV" | "Excel" | "PDF">(
    "CSV",
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setCurrentPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const requestFilters = useMemo<AktivitasFilters>(() => ({
    periode: PERIODE_BY_TAB[activeTab],
    page: currentPage,
    limit: 10,
    search,
    status: filters.status,
    tier: filters.tier,
  }), [activeTab, currentPage, search, filters]);

  const requestKey = `${JSON.stringify(requestFilters)}:${retryKey}`;
  const activityData = requestResult?.key === requestKey ? requestResult.data : null;
  const requestError = requestFailure?.key === requestKey ? requestFailure.message : "";
  const error = requestError;
  const isLoading = !activityData && !requestError;

  useEffect(() => {
    let active = true;

    aktivitasService.get(requestFilters)
      .then(({ data }) => {
        if (active) {
          setRequestResult({ key: requestKey, data });
          setRequestFailure(null);
        }
      })
      .catch((cause: Error) => {
        if (active) {
          setRequestFailure({
            key: requestKey,
            message: cause.message || "Gagal memuat aktivitas nasabah.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [requestFilters, requestKey]);

  const currentActivities = useMemo(() => (activityData?.items ?? []).map((item: AktivitasItem) => {
    const timestamp = formatTimestamp(item.occurred_at);
    const description = item.status === "verifikasi"
      ? "menunggu verifikasi"
      : item.status === "berhasil"
        ? `berhasil diverifikasi, ${item.total_poin} poin diberikan`
        : "ditolak";
    return {
      id: item.setoran_id,
      nasabahId: item.nasabah_id,
      nama: item.nama,
      level: item.tier === "platinum" ? "Platinum" : "Reguler",
      levelColor: item.tier === "platinum"
        ? "bg-violet-100 text-violet-700"
        : "bg-gray-100 text-gray-600",
      avatar: item.foto_url,
      deskripsiPref: "Setoran ",
      boldText: item.kode,
      deskripsiSuf: ` ${description} (${item.total_berat} kg).`,
      tanggal: timestamp.date,
      waktu: timestamp.time,
      status: item.status.toUpperCase(),
      statusColor: item.status === "berhasil"
        ? "bg-emerald-100 text-emerald-700"
        : item.status === "ditolak"
          ? "bg-red-100 text-red-700"
          : "bg-amber-100 text-amber-700",
      actionText: "Lihat setoran",
    };
  }), [activityData]);

  const totalPages = activityData?.total_pages ?? 1;
  const summary = activityData?.summary;

  const handleDownload = async () => {
    if (!activityData?.total || isExporting) return;
    setIsExporting(true);
    setExportError("");
    try {
      const rows = await aktivitasService.getAll(requestFilters);
      if (rows.length === 0) {
        setIsExportOpen(false);
        return;
      }
      const dataToExport: Array<Record<string, string>> = rows.map((item) => {
        const timestamp = formatTimestamp(item.occurred_at);
        return {
          Nama: item.nama,
          Tier: item.tier.toUpperCase(),
          Aktivitas: `Setoran ${item.kode} ${item.status === "verifikasi" ? "menunggu verifikasi" : item.status === "berhasil" ? `berhasil diverifikasi, ${item.total_poin} poin diberikan` : "ditolak"} (${item.total_berat} kg)`,
          Tanggal: timestamp.date,
          Waktu: timestamp.time,
          Status: item.status.toUpperCase(),
        };
      });
      const filename = `log-aktivitas-${Date.now()}`;
      const headers = Object.keys(dataToExport[0]);
      let blob: Blob;
      let extension: string;

      if (selectedFormat === "CSV") {
        const csv = [
          headers.map(csvValue).join(","),
          ...dataToExport.map((row) => headers.map((header) => csvValue(String(row[header]))).join(",")),
        ].join("\r\n");
        blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
        extension = "csv";
      } else {
        const table = `<table><thead><tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr></thead><tbody>${dataToExport.map((row) => `<tr>${headers.map((header) => `<td>${escapeHtml(spreadsheetValue(String(row[header])))}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
        if (selectedFormat === "Excel") {
          blob = new Blob([`<html><meta charset="utf-8">${table}</html>`], { type: "application/vnd.ms-excel" });
          extension = "xls";
        } else {
          const printWindow = window.open("", "_blank");
          if (!printWindow) throw new Error("Izinkan pop-up browser untuk mencetak PDF.");
          printWindow.document.write(`<html><head><title>${filename}</title><style>body{font-family:Arial,sans-serif;padding:24px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ccc;padding:8px;text-align:left}th{background:#eee}</style></head><body><h1>Log Aktivitas Nasabah</h1>${table}</body></html>`);
          printWindow.document.close();
          printWindow.focus();
          printWindow.print();
          setIsExportOpen(false);
          return;
        }
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${filename}.${extension}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setIsExportOpen(false);
    } catch (cause) {
      setExportError(cause instanceof Error ? cause.message : "Gagal mengekspor aktivitas.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6 relative">
      {/* 1. MAIN CARD CONTAINER */}
      <div className="bg-white rounded-2xl shadow-xs border border-gray-100 p-6 space-y-6">
        {/* Filter & Action Toolbar */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
          {/* Left: Search Input */}
          <div className="relative w-full lg:w-96">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Cari nasabah atau aktivitas..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              className="w-full bg-gray-50 border border-gray-200 text-xs pl-9 pr-4 py-2.5 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#064e3b]/20"
            />
          </div>

          {/* Right: Date Tabs, Filter Button, Export Button */}
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-end">
            {/* Filter Time Tabs */}
            <div className="flex items-center bg-gray-100 p-1 rounded-xl text-xs font-semibold text-gray-500">
              {(["Hari Ini", "Minggu Ini", "Bulan Ini"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    activeTab === tab
                      ? "bg-white text-[#064e3b] font-bold shadow-xs"
                      : "hover:text-gray-900"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tombol Filter Lanjutan */}
            <button
              onClick={() => {
                setDraftFilters(filters);
                setIsFilterOpen(true);
              }}
              className="flex items-center gap-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-semibold px-3 py-2 rounded-xl transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter Lanjutan</span>
            </button>

            {/* Tombol Ekspor Log */}
            <button
              onClick={() => setIsExportOpen(true)}
              disabled={isLoading || !activityData?.total || isExporting}
              title={!activityData?.total ? "Data aktivitas belum tersedia" : undefined}
              className="flex items-center gap-1.5 bg-emerald-100/80 hover:bg-emerald-100 text-[#064e3b] text-xs font-bold px-3.5 py-2 rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor Log</span>
            </button>
          </div>
        </div>

        {error && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setRetryKey((key) => key + 1)}
              className="font-bold underline"
            >
              Coba lagi
            </button>
          </div>
        )}

        {/* Activity List Timeline Container */}
        <div className="bg-[#F8F4E8] rounded-xl border border-[#EBE3D0] divide-y divide-[#EBE3D0] transition-all">
          {isLoading ? (
            <div className="p-8 text-center text-xs font-medium text-gray-500">
              Memuat aktivitas nasabah...
            </div>
          ) : error ? (
            <div className="p-8 text-center text-xs font-medium text-gray-500">
              Aktivitas belum dapat dimuat.
            </div>
          ) : currentActivities.length === 0 ? (
            <div className="p-8 text-center text-xs font-medium text-gray-500">
              Tidak ada aktivitas setoran pada periode dan filter ini.
            </div>
          ) : (
            currentActivities.map((item) => (
              <div
                key={item.id}
                className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative hover:bg-[#f4efe0]/60 transition-colors"
              >
                <div className="flex items-start gap-4">
                  {item.avatar ? (
                    <Image
                      src={item.avatar}
                      alt={item.nama}
                      width={44}
                      height={44}
                      className="w-11 h-11 rounded-full object-cover shrink-0 ring-2 ring-white"
                      unoptimized
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold shrink-0 ring-2 ring-white">
                      {item.nama.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-gray-900">
                        {item.nama}
                      </h3>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.levelColor}`}
                      >
                        {item.level}
                      </span>
                    </div>

                    <p className="text-xs text-gray-600 font-medium">
                      {item.deskripsiPref}
                      <span className="font-bold text-gray-900">
                        {item.boldText}
                      </span>
                      {item.deskripsiSuf}
                    </p>

                    <div className="flex items-center gap-4 text-[11px] text-gray-400 font-medium pt-0.5">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {item.tanggal}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {item.waktu}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-2">
                  <span
                    className={`text-[10px] font-extrabold tracking-wider px-2.5 py-1 rounded-md uppercase ${item.statusColor}`}
                  >
                    • {item.status}
                  </span>

                  <button
                    onClick={() => router.push(`/setoran/detail/${item.id}`)}
                    className="text-xs font-bold text-[#064e3b] hover:underline cursor-pointer"
                  >
                    {item.actionText}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Interactive Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 text-xs font-medium text-gray-500">
          <span>
            Menampilkan halaman{" "}
            <strong className="text-gray-900">{currentPage}</strong> dari {totalPages}
            {activityData ? ` · ${activityData.total} aktivitas` : ""}
          </span>

          <div className="flex items-center gap-1.5">
            {/* Prev Button */}
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="w-8 h-8 rounded-xl border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed text-gray-600 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Next Button */}
            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="w-8 h-8 rounded-xl border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed text-gray-600 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Ringkasan aktivitas berdasarkan periode yang dipilih */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-xs border border-gray-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-gray-400 font-semibold">
              Total Setoran {activeTab}
            </p>
            <h4 className="text-base font-black text-gray-900">
              {isLoading ? "…" : activityData ? (summary?.total_setoran ?? 0) : "-"}
            </h4>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-xs border border-gray-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-gray-400 font-semibold">
              Nasabah Baru {activeTab}
            </p>
            <h4 className="text-base font-black text-gray-900">
              {isLoading ? "…" : activityData ? (summary?.nasabah_baru ?? 0) : "-"}
            </h4>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-xs border border-gray-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-gray-400 font-semibold">
              Butuh Verifikasi
            </p>
            <h4 className="text-base font-black text-gray-900">
              {isLoading ? "…" : activityData ? (summary?.butuh_verifikasi ?? 0) : "-"}
            </h4>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-xs border border-gray-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-gray-400 font-semibold">
              Poin Terdistribusi {activeTab}
            </p>
            <h4 className="text-base font-black text-gray-900">
              {isLoading ? "…" : activityData ? (summary?.poin_terdistribusi ?? 0) : "-"}
            </h4>
          </div>
        </div>
      </div>

      {/* MODAL 1: EKSPOR LOG AKTIVITAS */}
      {isExportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative space-y-6 animate-in fade-in zoom-in duration-150">
            {/* Header Modal */}
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">
                Ekspor Log Aktivitas
              </h3>
              <button
                onClick={() => setIsExportOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {exportError && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {exportError}
              </p>
            )}

            {/* Label Subtitle */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-gray-600">
                Pilih Format Berkas:
              </label>

              {/* Option Grid (3 Kotak) */}
              <div className="grid grid-cols-3 gap-3">
                {/* Opsi CSV */}
                <button
                  type="button"
                  onClick={() => setSelectedFormat("CSV")}
                  className={`flex flex-col items-center justify-center py-5 px-3 rounded-2xl border-2 transition-all cursor-pointer ${
                    selectedFormat === "CSV"
                      ? "border-emerald-600 bg-emerald-50/50 text-[#064e3b]"
                      : "border-gray-200 hover:border-gray-300 text-gray-600 bg-white"
                  }`}
                >
                  <FileText
                    className={`w-7 h-7 mb-2 ${
                      selectedFormat === "CSV"
                        ? "text-emerald-600"
                        : "text-emerald-700"
                    }`}
                  />
                  <span className="text-xs font-bold">CSV</span>
                </button>

                {/* Opsi Excel */}
                <button
                  type="button"
                  onClick={() => setSelectedFormat("Excel")}
                  className={`flex flex-col items-center justify-center py-5 px-3 rounded-2xl border-2 transition-all cursor-pointer ${
                    selectedFormat === "Excel"
                      ? "border-emerald-600 bg-emerald-50/50 text-[#064e3b]"
                      : "border-gray-200 hover:border-gray-300 text-gray-600 bg-white"
                  }`}
                >
                  <FileSpreadsheet
                    className={`w-7 h-7 mb-2 ${
                      selectedFormat === "Excel"
                        ? "text-emerald-600"
                        : "text-emerald-700"
                    }`}
                  />
                  <span className="text-xs font-bold">Excel (.xls)</span>
                </button>

                {/* Opsi PDF */}
                <button
                  type="button"
                  onClick={() => setSelectedFormat("PDF")}
                  className={`flex flex-col items-center justify-center py-5 px-3 rounded-2xl border-2 transition-all cursor-pointer ${
                    selectedFormat === "PDF"
                      ? "border-emerald-600 bg-emerald-50/50 text-[#064e3b]"
                      : "border-gray-200 hover:border-gray-300 text-gray-600 bg-white"
                  }`}
                >
                  <FileText
                    className={`w-7 h-7 mb-2 ${
                      selectedFormat === "PDF"
                        ? "text-emerald-600"
                        : "text-emerald-700"
                    }`}
                  />
                  <span className="text-xs font-bold">PDF</span>
                </button>
              </div>
            </div>

            {/* Action Buttons (Batal & Unduh Berkas) */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => setIsExportOpen(false)}
                className="w-full py-3 rounded-xl border border-gray-200 text-gray-600 font-bold text-xs hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleDownload}
                disabled={isExporting}
                className="w-full py-3 rounded-xl bg-[#064e3b] hover:bg-[#04382a] text-white font-bold text-xs shadow-md transition-colors cursor-pointer disabled:opacity-50"
              >
                {isExporting ? "Memproses..." : "Unduh Berkas"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: FILTER LANJUTAN */}
      {isFilterOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 relative animate-in fade-in zoom-in duration-150">
            <button
              onClick={() => setIsFilterOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#064e3b] flex items-center justify-center">
                <Filter className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900">
                  Filter Lanjutan
                </h3>
                <p className="text-xs text-gray-500">
                  Saring data berdasarkan parameter tertentu.
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-2 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Status Aktivitas
                </label>
                <select
                  value={draftFilters.status ?? ""}
                  onChange={(event) => setDraftFilters((current) => ({
                    ...current,
                    status: event.target.value as StatusAktivitas | "",
                  }))}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#064e3b]/20"
                >
                  <option value="">Semua Status</option>
                  <option value="verifikasi">Menunggu verifikasi</option>
                  <option value="berhasil">Berhasil</option>
                  <option value="ditolak">Ditolak</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Kategori Nasabah
                </label>
                <select
                  value={draftFilters.tier ?? ""}
                  onChange={(event) => setDraftFilters((current) => ({
                    ...current,
                    tier: event.target.value as TierNasabah | "",
                  }))}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#064e3b]/20"
                >
                  <option value="">Semua Kategori</option>
                  <option value="platinum">Nasabah Platinum</option>
                  <option value="reguler">Nasabah Reguler</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => {
                    const cleared = { status: "", tier: "" } as const;
                    setDraftFilters(cleared);
                    setFilters(cleared);
                    setCurrentPage(1);
                    setIsFilterOpen(false);
                  }}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  Reset
                </button>
                <button
                  onClick={() => {
                    setFilters(draftFilters);
                    setCurrentPage(1);
                    setIsFilterOpen(false);
                  }}
                  className="flex-1 bg-[#064e3b] hover:bg-[#04382a] text-white font-bold py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  Terapkan Filter
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}