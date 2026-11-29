import type { StatusApi } from "@/types/setoran-api";

const STYLE: Record<StatusApi, { label: string; cls: string }> = {
  verifikasi: { label: "Verifikasi", cls: "bg-amber-100 text-amber-700" },
  berhasil: { label: "Berhasil", cls: "bg-green-100 text-green-700" },
  ditolak: { label: "Ditolak", cls: "bg-red-100 text-red-700" },
};

export default function StatusBadgeApi({ status }: { status: StatusApi }) {
  const s = STYLE[status];
  return (
    <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${s.cls}`}>
      {s.label}
    </span>
  );
}