export type PeriodeAktivitas = "hari" | "minggu" | "bulan";
export type StatusAktivitas = "verifikasi" | "berhasil" | "ditolak";
export type TierNasabah = "reguler" | "platinum";

export type AktivitasItem = {
  setoran_id: number;
  kode: string;
  status: StatusAktivitas;
  total_berat: number;
  total_poin: number;
  occurred_at: string;
  nasabah_id: number;
  nama: string;
  tier: TierNasabah;
  foto_url: string | null;
};

export type AktivitasSummary = {
  total_setoran: number;
  nasabah_baru: number;
  butuh_verifikasi: number;
  poin_terdistribusi: number;
};

export type AktivitasResponse = {
  items: AktivitasItem[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
  summary: AktivitasSummary;
};

export type AktivitasFilters = {
  periode: PeriodeAktivitas;
  page?: number;
  limit?: number;
  search?: string;
  status?: StatusAktivitas | "";
  tier?: TierNasabah | "";
};
