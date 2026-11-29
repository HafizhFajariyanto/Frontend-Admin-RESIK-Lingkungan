"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Package,
  History,
  FileText,
  MapPin,
  LogOut,
  AlertTriangle,
  X,
} from "lucide-react";
import { authService } from "@/services/auth.service";

export default function Sidebar({
  isMobileOpen,
  onClose,
}: {
  isMobileOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const menuItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Data Nasabah", href: "/nasabah", icon: Users },
    { name: "Kelola Setoran", href: "/setoran", icon: Package },
    { name: "Titik Setor", href: "/titik-setor", icon: MapPin },
    { name: "Aktivitas Nasabah", href: "/aktivitas", icon: History },
    { name: "Laporan", href: "/laporan", icon: FileText },
  ];

  const closeModal = () => {
    if (loggingOut) return;
    setShowLogoutModal(false);
    setLogoutError(null);
  };

  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    setLogoutError(null);
    try {
      await authService.logout(); // backend menghapus cookie token
      // pindah halaman penuh supaya semua state dan cache di browser ikut bersih
      window.location.href = "/login";
    } catch {
      setLogoutError("Gagal keluar. Periksa koneksi lalu coba lagi.");
      setLoggingOut(false);
    }
  };

  return (
    <>
      {isMobileOpen && (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}
      <aside
        aria-label="Navigasi utama"
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-64 shrink-0 flex-col justify-between overflow-y-auto border-r border-gray-100 bg-[#f4ecd8] p-4 transition-transform duration-200 md:sticky md:inset-y-auto md:left-auto md:top-0 md:z-auto md:h-screen md:translate-x-0 ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="space-y-6">
          {/* Logo Menggunakan Overlay.png */}
          <div className="flex items-center gap-3 px-2">
            <div className="relative h-8 w-8 shrink-0">
              <Image
                src="/Overlay.png"
                alt="RESIK Logo"
                width={32}
                height={32}
                className="h-full w-full object-contain"
                priority
              />
            </div>
            <span className="whitespace-nowrap font-bold text-lg text-gray-900">RESIK Admin</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup menu navigasi"
              className="ml-auto rounded-lg p-2 text-gray-600 hover:bg-black/5 md:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Navigation Menu */}
          <nav id="main-navigation" className="space-y-1">
            {menuItems.map((item) => {
              const isActive = pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-black text-white"
                      : "text-gray-700 hover:bg-black/5"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Logout Button */}
        <div className="border-t border-gray-200/50 pt-4">
          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            className="flex w-full items-center gap-2 rounded-xl px-2 py-2 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Modal Konfirmasi Keluar (Enhanced UI Design) */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-gray-100 text-center space-y-5 animate-in zoom-in-95 duration-200">
            {/* Tombol Silang (Close Icon) */}
            <button
              type="button"
              onClick={closeModal}
              className="absolute top-4 right-4 p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Icon Warning Terpusat */}
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 border border-red-100 shadow-xs">
              <AlertTriangle className="h-7 w-7" />
            </div>

            {/* Judul & Deskripsi Teks */}
            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-gray-900">
                Konfirmasi Keluar
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed px-2">
                Apakah Anda yakin ingin keluar dari akun ini? Semua sesi pekerjaan Anda saat ini akan diakhiri.
              </p>
              {logoutError && (
                <p className="text-xs font-semibold text-red-600">{logoutError}</p>
              )}
            </div>

            {/* Action Buttons (Dual Column) */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={closeModal}
                disabled={loggingOut}
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-50 transition-all cursor-pointer disabled:opacity-60"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                disabled={loggingOut}
                className="w-full rounded-xl bg-red-600 py-2.5 text-xs font-bold text-white shadow-md shadow-red-500/20 hover:bg-red-700 transition-all cursor-pointer disabled:opacity-60"
              >
                {loggingOut ? "Keluar..." : "Ya, Keluar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}