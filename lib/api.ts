import { API_BASE } from "@/lib/backend";

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string>;

  constructor(message: string, status: number, errors?: Record<string, string>) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

type Options = { method?: string; body?: unknown };

export async function api<T = unknown>(
  path: string,
  { method = "GET", body }: Options = {}
): Promise<{ data: T; message: string }> {
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: "include",
      // untuk FormData, browser mengisi Content-Type (beserta boundary) sendiri
      headers: body !== undefined && !isForm ? { "Content-Type": "application/json" } : undefined,
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Tidak bisa terhubung ke server", 0);
  }

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    // sesi habis / token rusak: hapus cookie lalu balik ke login
    if (res.status === 401 && !path.startsWith("/auth/login") && typeof window !== "undefined") {
      await fetch(`${API_BASE}/auth/logout`, { method: "POST", credentials: "include" }).catch(() => {});
      window.location.href = "/login";
    }
    throw new ApiError(json?.message ?? "Terjadi kesalahan", res.status, json?.errors);
  }

  return { data: json.data as T, message: json.message as string };
}
