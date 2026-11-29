"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Edit, Eye, Plus, Search } from "lucide-react";
import Avatar from "@/components/ui/avatar";
import { api } from "@/lib/api";
import { fotoNasabahUrl, formatPoin, formatRupiah } from "@/lib/utils";

type Nasabah = {
  id: number;
  kode: string;
  nama: string;
  nik?: string | null;
  telepon: string;
  alamat: string | null;
  saldo: number | string;
  poin: number;
  status: "aktif" | "nonaktif";
  foto?: string | null;
  foto_url?: string | null;
};

type ListResponse = { items: Nasabah[]; total: number };

const LIMIT = 10;

export default function NasabahTable() {
  const [items, setItems] = useState<Nasabah[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState(""); // query yang sudah di-debounce
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // tunggu 400ms setelah berhenti mengetik
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(query);
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    let batal = false;
    setLoading(true);
    setError("");

    const qs = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
    if (search) qs.set("search", search);
    if (status) qs.set("status", status);

    api<ListResponse>(`/nasabah?${qs}`)
      .then(({ data }) => {
        if (batal) return;
        setItems(data.items ?? []);
        setTotal(data.total ?? 0);
      })
      .catch((e) => !batal && setError(e.message ?? "Gagal memuat data"))
      .finally(() => !batal && setLoading(false));

    return () => {
      batal = true;
    };
  }, [page, search, status]);

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));
  const start = total === 0 ? 0 : (page - 1) * LIMIT + 1;
  const end = (page - 1) * LIMIT + items.length;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-60 flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, ID, atau telepon nasabah..."
            className="w-full rounded-lg bg-white py-2.5 pl-9 pr-3 text-xs outline-none placeholder:text-gray-400"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg bg-white px-3 py-2.5 text-xs text-gray-700 outline-none"
        >
          <option value="">Semua Status</option>
          <option value="aktif">Aktif</option>
          <option value="nonaktif">Nonaktif</option>
        </select>
        <Link
          href="/nasabah/tambah"
          className="flex items-center gap-2 rounded-lg bg-forest px-4 py-2.5 text-xs font-semibold text-white hover:opacity-90"
        >
          <Plus size={14} />
          Tambah Nasabah
        </Link>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white">
        <table className="w-full min-w-[820px] text-left text-xs">
          <thead className="text-[11px] uppercase tracking-wide text-gray-500">
            <tr>
              {["Nasabah", "Telepon", "Alamat", "Saldo", "Poin", "Status", "Aksi"].map((h) => (
                <th key={h} className="px-4 py-4 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-gray-400">
                  Memuat data...
                </td>
              </tr>
            )}
            {!loading && error && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-red-600">
                  {error}
                </td>
              </tr>
            )}
            {!loading && !error && items.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                  Belum ada data nasabah yang ditemukan.
                </td>
              </tr>
            )}
            {!loading &&
              !error &&
              items.map((n) => (
                <tr key={n.id} className="border-t border-black/5">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {fotoNasabahUrl(n.foto_url ?? n.foto) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={fotoNasabahUrl(n.foto_url ?? n.foto) ?? ""}
                          alt={n.nama}
                          className="h-[30px] w-[30px] rounded-full object-cover"
                        />
                      ) : (
                        <Avatar name={n.nama} size={30} />
                      )}
                      <div className="leading-tight">
                        <p className="font-semibold text-gray-900">{n.nama}</p>
                        <p className="text-[10px] text-gray-400">{n.kode}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{n.telepon}</td>
                  <td className="max-w-[220px] truncate px-4 py-3 text-gray-600">{n.alamat ?? "-"}</td>
                  <td className="px-4 py-3 font-semibold text-gray-800">{formatRupiah(n.saldo)}</td>
                  <td className="px-4 py-3 font-bold text-forest">{formatPoin(n.poin)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                        n.status === "aktif" ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {n.status === "aktif" ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3 text-gray-600">
                      <Link href={`/nasabah/detail/${n.id}`} aria-label="Lihat detail" className="hover:text-forest">
                        <Eye size={15} />
                      </Link>
                      <Link href={`/nasabah/edit/${n.id}`} aria-label="Edit" className="hover:text-forest">
                        <Edit size={15} />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/5 px-4 py-4 text-xs text-gray-600">
          <p>
            Menampilkan {start} - {end} dari {total} nasabah
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="rounded-lg border p-2 disabled:opacity-40"
              aria-label="Sebelumnya"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="font-semibold">
              {page} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="rounded-lg border p-2 disabled:opacity-40"
              aria-label="Berikutnya"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}