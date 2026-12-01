export const BACKEND_ORIGIN =
  "https://be-admin-nasabah-resik-4922d.containers.snapdeploy.app";

export const API_BASE = `${BACKEND_ORIGIN}/api`;

export function backendAssetUrl(value: string | null | undefined) {
  if (!value) return null;
  if (/^(https?:|data:|blob:)/i.test(value)) return value;

  const path = value.startsWith("/") ? value : `/uploads/${value}`;
  return `${BACKEND_ORIGIN}${path}`;
}
