import { api } from "@/lib/api";

export type TitikSetor = {
  id: number;
  nama: string;
  alamat: string;
  maps_url: string | null;
  latitude: number | null;
  longitude: number | null;
  jam_buka: string | null;
  jam_tutup: string | null;
  aktif: number | boolean;
  created_at: string;
  updated_at: string;
};

export type TitikSetorInput = Omit<
  TitikSetor,
  "id" | "created_at" | "updated_at"
>;

export const titikSetorService = {
  list: () => api<TitikSetor[]>("/titik-setor"),
  create: (input: TitikSetorInput) =>
    api<TitikSetor>("/titik-setor", { method: "POST", body: input }),
  update: (id: number, input: TitikSetorInput) =>
    api<TitikSetor>(`/titik-setor/${id}`, { method: "PUT", body: input }),
  setActive: (id: number, aktif: boolean) =>
    api<TitikSetor>(`/titik-setor/${id}/status`, {
      method: "PATCH",
      body: { aktif },
    }),
};
