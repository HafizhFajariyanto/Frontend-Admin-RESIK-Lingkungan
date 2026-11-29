export type StatusApi = "verifikasi" | "berhasil" | "ditolak";

export type SetoranRow = {
  id: number;
  kode: string;
  status: StatusApi;
  total_berat: number | string;
  total_nilai: number | string;
  total_poin: number;
  created_at: string;
  nasabah_id: number;
  nasabah: string;
  nasabah_kode: string;
  nasabah_foto: string | null;
  jenis: string | null;
};

export type SetoranItem = {
  id: number;
  jenis: string;
  berat: number | string;
  harga_per_kg: number | string;
  poin_per_kg: number;
  subtotal: number | string;
  poin: number;
};

export type SetoranDetail = Omit<SetoranRow, "jenis"> & {
  nasabah_telepon: string;
  bukti_timbangan: string | null;
  catatan: string | null;
  alasan_tolak: string | null;
  diverifikasi_at: string | null;
  items: SetoranItem[];
};