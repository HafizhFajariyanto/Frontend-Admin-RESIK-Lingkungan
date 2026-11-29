export type NumericValue = number | string | null | undefined;

export function formatNumberID(value: NumericValue, maximumFractionDigits = 0) {
  if (value === null || value === undefined || value === "") return "-";
  const number = Number(value);
  if (!Number.isFinite(number)) return "-";
  return number.toLocaleString("id-ID", { maximumFractionDigits });
}

export function formatRupiah(value: NumericValue) {
  const formatted = formatNumberID(value);
  return formatted === "-" ? formatted : `Rp ${formatted}`;
}

export function formatBerat(value: NumericValue) {
  const formatted = formatNumberID(value, 2);
  return formatted === "-" ? formatted : `${formatted} kg`;
}

export function formatPoin(value: NumericValue) {
  const formatted = formatNumberID(value);
  return formatted === "-" ? formatted : `${formatted} pts`;
}

export function formatTanggal(
  value: string | null | undefined,
  includeTime = false,
) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export function fotoNasabahUrl(foto: string | null | undefined) {
  if (!foto) return null;
  if (foto.startsWith("/") || /^https?:\/\//i.test(foto)) return foto;
  return `/uploads/${foto}`;
}
const BULAN: Record<string, string> = {
  Jan: "01", Feb: "02", Mar: "03", Apr: "04", Mei: "05", Jun: "06",
  Jul: "07", Agu: "08", Sep: "09", Okt: "10", Nov: "11", Des: "12",
};

// "24 Okt 2024" -> "2024-10-24" (untuk filter tanggal)
export function tanggalToISO(t: string) {
  const [d, m, y] = t.split(" ");
  return `${y}-${BULAN[m]}-${d.padStart(2, "0")}`;
}