import { api } from "@/lib/api";
import type { DashboardSummary } from "@/types/dashboard";

export const dashboardService = {
  getSummary: () => api<DashboardSummary>("/dashboard/ringkasan"),
  getSetoranTrend: (tahun = new Date().getFullYear()) =>
    api<{ tahun: number; data: number[] }>(`/dashboard/grafik/setoran?tahun=${tahun}`),
  getNasabahTrend: (tahun = new Date().getFullYear()) =>
    api<{ tahun: number; data: number[] }>(`/dashboard/grafik/nasabah?tahun=${tahun}`),
};
