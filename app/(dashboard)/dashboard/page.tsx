"use client";

import { useEffect, useState } from "react";
import { Target, Users, Wallet, ShoppingBag } from "lucide-react";
import StatCard from "@/components/dashboard/stat-card";
import SetoranTerbaru from "@/components/dashboard/setoran-terbaru";
import SetoranChart from "@/components/charts/setoran-chart";
import NasabahBaruChart from "@/components/charts/nasabah-baru-chart";
import { formatNumberID, formatRupiah } from "@/lib/utils";
import { dashboardService } from "@/services/dashboard.service";
import type { DashboardSummary } from "@/types/dashboard";

export default function DashboardPage() {
  const [r, setR] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState("");
  const targetPersen = r ? formatNumberID(r.target_persen) : "-";

  useEffect(() => {
    let active = true;
    dashboardService
      .getSummary()
      .then(({ data }) => {
        if (active) setR(data);
      })
      .catch((cause) => {
        if (active) {
          setError(cause.message || "Gagal memuat ringkasan dashboard.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <p className="text-sm text-gray-500">
        Pantau aktivitas dan kinerja Bank Sampah RESIK secara real-time.
      </p>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Users}
          iconClass="bg-blue-50 text-blue-600"
          label="Total Nasabah"
          value={formatNumberID(r?.total_nasabah)}
        />
        <StatCard
          icon={ShoppingBag}
          iconClass="bg-emerald-50 text-emerald-700"
          label="Total Setoran"
          value={formatNumberID(r?.total_setoran_kg, 2)}
          unit="kg"
        />
        <StatCard
          icon={Wallet}
          iconClass="bg-teal-50 text-teal-600"
          label="Total Saldo"
          value={formatRupiah(r?.total_saldo)}
        />
        <StatCard
          icon={Target}
          iconClass="bg-orange-50 text-orange-500"
          label="Target Bulan Ini"
          value={targetPersen === "-" ? "-" : `${targetPersen}%`}
          progress={
            targetPersen === "-"
              ? undefined
              : Math.max(0, Math.min(100, Number(r?.target_persen) || 0))
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <SetoranChart />
        <NasabahBaruChart />
      </div>

      <SetoranTerbaru />
    </div>
  );
}