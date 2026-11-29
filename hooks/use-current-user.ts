"use client";

import { useEffect, useState } from "react";
import { authService } from "@/services/auth.service";
import { api } from "@/lib/api";
import type { User } from "@/types/user";

let cache: User | null = null;
let inflight: Promise<User> | null = null;

function normalizePhotoUrl(photo: string | null | undefined) {
  if (!photo) return null;
  if (/^(https?:|data:|blob:)/i.test(photo) || photo.startsWith("/")) return photo;
  return `/uploads/${photo}`;
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(cache);

  useEffect(() => {
    if (cache) return;
    let active = true;

    inflight ??= authService.me().then(async (r) => {
      const photo = normalizePhotoUrl(r.data.foto_url || r.data.foto);
      if (photo) return { ...r.data, foto: photo };

      try {
        const profile = await api<{ foto_url?: string | null; foto?: string | null }>(
          "/admin/profile",
        );
        return {
          ...r.data,
          foto: normalizePhotoUrl(profile.data.foto_url || profile.data.foto),
        };
      } catch (error) {
        console.error("Gagal memuat foto profil:", error);
        return { ...r.data, foto: null };
      }
    });
    inflight
      .then((u) => {
        cache = u;
        if (active) setUser(u);
      })
      .catch(() => {}) // kalau 401, api.ts sudah mengarahkan ke /login
      .finally(() => {
        inflight = null;
      });

    return () => {
      active = false;
    };
  }, []);

  return user;
}