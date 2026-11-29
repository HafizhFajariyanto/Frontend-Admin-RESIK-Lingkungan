import { api } from "@/lib/api";

export type NasabahStatus = "aktif" | "nonaktif";

export type NasabahCreated = {
  id: number;
  kode: string;
  nama: string;
  telepon: string;
  status: NasabahStatus;
  saldo: number;
  foto_url: string | null;
  created_at: string;
};

export type NasabahDetail = NasabahCreated & {
  nik: string | null;
  email: string | null;
  jenis_kelamin: "laki-laki" | "perempuan" | null;
  tanggal_lahir: string | null;
  alamat: string | null;
  kota: string | null;
  kecamatan: string | null;
  kode_pos: string | null;
  catatan: string | null;
  tier: "reguler" | "platinum";
  poin: number;
  updated_at: string;
};

export const nasabahApi = {
  // form: FormData (mendukung upload foto)
  create: (form: FormData) => api<NasabahCreated>("/nasabah", { method: "POST", body: form }),

  // id angka (15) maupun kode (NSB-0015) sama-sama diterima backend
  detail: (id: string | number) =>
    api<NasabahDetail>(`/nasabah/${encodeURIComponent(String(id))}`),
};