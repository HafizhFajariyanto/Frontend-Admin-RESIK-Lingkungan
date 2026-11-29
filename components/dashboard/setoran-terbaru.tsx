"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { formatBerat, formatPoin, formatTanggal } from "@/lib/utils";
import StatusBadgeApi from "@/components/features/setoran/status-badge-api";
import type { StatusApi } from "@/types/setoran-api";

type SetoranRow = {
  id: number;
  kode: string;
  nasabah: string;
  nasabah_kode: string;
  total_berat: number | string;
  total_poin: number | string;
  created_at: string;
  status: StatusApi;
};

export default function SetoranTerbaru() {
  const [items, setItems] = useState<SetoranRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api<{ items: SetoranRow[]; total: number }>("/setoran?page=1&limit=5")
      .then(({ data }) => {
        if (active) setItems(data.items ?? []);
      })
      .catch((cause) => {
        if (active) setError(cause.message || "Gagal memuat setoran terbaru.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Setoran Terbaru</h2>
        <Link
          href="/setoran"
          className="text-xs font-semibold text-forest hover:underline"
        >
          Lihat Semua
        </Link>
      </div>

      <div className="overflow-x-auto">
        {loading ? (
          <p className="py-6 text-center text-xs text-gray-500">
            Memuat setoran terbaru...
          </p>
        ) : error ? (
          <p role="alert" className="py-6 text-center text-xs text-red-600">
            {error}
          </p>
        ) : items.length === 0 ? (
          <p className="py-6 text-center text-xs text-gray-500">
            Belum ada data setoran.
          </p>
        ) : (
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="text-[10px] uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-3 py-2">ID Setoran</th>
                <th className="px-3 py-2">Nasabah</th>
                <th className="px-3 py-2">Berat</th>
                <th className="px-3 py-2">Poin</th>
                <th className="px-3 py-2">Tanggal</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="px-3 py-3 font-semibold text-forest">
                    <Link href={`/setoran/detail/${item.id}`} className="hover:underline">
                      {item.kode}
                    </Link>
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-semibold text-gray-900">{item.nasabah}</p>
                    <p className="text-[10px] text-gray-500">{item.nasabah_kode}</p>
                  </td>
                  <td className="px-3 py-3">{formatBerat(item.total_berat)}</td>
                  <td className="px-3 py-3">{formatPoin(item.total_poin)}</td>
                  <td className="px-3 py-3 text-gray-600">
                    {formatTanggal(item.created_at, true)}
                  </td>
                  <td className="px-3 py-3">
                    <StatusBadgeApi status={item.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
