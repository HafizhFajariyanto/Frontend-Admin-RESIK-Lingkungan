export type User = {
  id: number;
  nama: string;
  email: string;
  telepon: string;
  role: "admin" | "nasabah";
  status: "pending" | "aktif" | "nonaktif";
  foto: string | null;
  foto_url?: string | null;
};