"use client";

import { useEffect, useState } from "react";
import { Users, UserCheck, UserPlus, Repeat } from "lucide-react";
import { api } from "@/lib/api";
import { formatNumberID } from "@/lib/utils";

type Stats = {
  total: number | string;
  aktif: number | string;
  baru: number | string;
  total_transaksi: number | string;
};

const KARTU = [
  { key: "total", label: "Total Nasabah", icon: Users },
  { key: "aktif", label: "Nasabah Aktif", icon: UserCheck },
  { key: "baru", label: "Nasabah Baru", icon: UserPlus },
  { key: "total_transaksi", label: "Total Transaksi", icon: Repeat },
] as const;

export default function NasabahStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api<Stats>("/nasabah/stats")
      .then(({ data }) => {
        if (active) setStats(data);
      })
      .catch((cause) => {
        if (active) setError(cause.message || "Gagal memuat ringkasan nasabah.");
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-3">
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">
          {error}
        </p>
      )}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {KARTU.map(({ key, label, icon: Icon }) => (
          <div key={key} className="flex items-center gap-3 rounded-2xl bg-sand p-4 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-forest">
              <Icon size={20} />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">{label}</p>
              <p className="text-2xl font-bold text-forest">
                {formatNumberID(stats?.[key])}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}