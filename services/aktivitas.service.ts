import { api } from "@/lib/api";
import type { AktivitasFilters, AktivitasResponse } from "@/types/aktivitas";

const toQuery = (filters: AktivitasFilters) => {
  const query = new URLSearchParams();
  query.set("periode", filters.periode);
  query.set("page", String(filters.page ?? 1));
  query.set("limit", String(filters.limit ?? 10));
  if (filters.search) query.set("search", filters.search);
  if (filters.status) query.set("status", filters.status);
  if (filters.tier) query.set("tier", filters.tier);
  return query.toString();
};

export const aktivitasService = {
  get: (filters: AktivitasFilters) =>
    api<AktivitasResponse>(`/aktivitas?${toQuery(filters)}`),

  getAll: async (filters: AktivitasFilters) => {
    const first = await aktivitasService.get({ ...filters, page: 1, limit: 100 });
    const items = [...first.data.items];

    for (let page = 2; page <= first.data.total_pages; page += 1) {
      const result = await aktivitasService.get({ ...filters, page, limit: 100 });
      items.push(...result.data.items);
    }

    return items;
  },
};
