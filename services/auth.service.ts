import { api } from "@/lib/api";
import type { User } from "@/types/user";

export const authService = {
  login: (p: { email: string; password: string; remember: boolean }) =>
    api<{ user: User }>("/auth/login", { method: "POST", body: p }),

  forgotPassword: (p: { email: string }) =>
    api<null>("/auth/forgot-password", { method: "POST", body: p }),

  resetPassword: (p: { token: string; password: string; confirm: string }) =>
    api<null>("/auth/reset-password", {
      method: "POST",
      body: { token: p.token, password: p.password, konfirmasi_password: p.confirm },
    }),

  logout: () => api<null>("/auth/logout", { method: "POST" }),
  me: () => api<User>("/auth/me"),
};