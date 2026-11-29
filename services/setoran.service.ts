import { api } from "@/lib/api";
import type { Setoran } from "@/types/setoran"; // Sesuaikan path type jika berbeda

export interface ItemSetoranPayload {
  jenis_sampah_id: number;
  berat: number;
}

export const setoranService = {
  // Mengambil semua riwayat/daftar setoran
  getAll: () => 
    api<Setoran[]>("/setoran"),

  // Mengambil detail setoran berdasarkan ID
  getById: (id: string | number) => 
    api<Setoran>(`/setoran/${id}`),

  // Membuat transaksi setoran sampah baru
  create: (p: { nasabah_id: number; items: ItemSetoranPayload[]; catatan?: string }) => 
    api<Setoran>("/setoran", { method: "POST", body: p }),

  // Memperbarui data setoran
  update: (id: string | number, p: Partial<Setoran>) => 
    api<Setoran>(`/setoran/${id}`, { method: "PUT", body: p }),

  // Menghapus/membatalkan data setoran
  delete: (id: string | number) => 
    api<null>(`/setoran/${id}`, { method: "DELETE" }),
};