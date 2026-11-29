"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { dashboardService } from "@/services/dashboard.service";

export default function NasabahBaruChart() {
  const [data, setData] = useState<{ bulan: string; jumlah: number }[]>([]);

  useEffect(() => {
    dashboardService.getNasabahTrend().then(({ data: result }) => {
      const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
      setData(result.data.map((jumlah, index) => ({ bulan: months[index], jumlah })));
    }).catch(() => setData([]));
  }, []);

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold">Statistik Nasabah Baru</h2>
      <div className="h-[240px] pt-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis dataKey="bulan" tick={{ fontSize: 10 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
            <Tooltip formatter={(value) => [value, "Nasabah baru"]} />
            <Bar dataKey="jumlah" fill="#2563EB" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
