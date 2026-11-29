"use client";

import Link from "next/link";
import { Bell, Menu, Search } from "lucide-react";
import Avatar from "@/components/ui/avatar";
import { useCurrentUser } from "@/hooks/use-current-user";

export default function Topbar({
  isMenuOpen,
  onOpenMenu,
}: {
  isMenuOpen: boolean;
  onOpenMenu: () => void;
}) {
  const user = useCurrentUser();

  return (
    <header className="sticky top-0 z-30 flex h-16 min-w-0 items-center justify-between gap-2 border-b border-gray-100 bg-[#f4ecd8]/80 px-3 backdrop-blur-md sm:px-4 md:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Buka menu navigasi"
          aria-expanded={isMenuOpen}
          aria-controls="main-navigation"
          className="shrink-0 rounded-xl p-2 text-gray-600 hover:bg-black/5 md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        {/* Search Bar */}
        <div className="relative hidden w-full max-w-72 md:block">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Cari sesuatu..."
            className="w-full rounded-xl border border-gray-200/80 bg-white/80 py-1.5 pl-9 pr-4 text-xs focus:border-[#025E43] focus:outline-none"
          />
        </div>
      </div>

      {/* Right Action Bar */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-3">
        {/* Notification Bell - Menuju ke /notifikasi saat diklik */}
        <Link
          href="/notifikasi"
          className="relative p-2 text-gray-600 hover:text-gray-900 rounded-xl hover:bg-black/5 transition-colors cursor-pointer"
          title="Lihat Notifikasi"
        >
          <Bell className="h-5 w-5" />
        </Link>

        {/* PROFILE BUTTON - Menuju ke /profil saat diklik */}
        <Link
          href="/profil"
          className="flex items-center gap-2 rounded-xl p-1.5 transition-colors hover:bg-black/5"
        >
          <div className="hidden text-right sm:block">
            <p className="text-xs font-bold text-gray-800">
              {user?.nama ?? "Memuat..."}
            </p>
            <p className="text-[10px] text-gray-500 capitalize">
              {user?.role ?? "\u00A0"}
            </p>
          </div>
          <Avatar name={user?.nama ?? "··"} src={user?.foto} />
        </Link>
      </div>
    </header>
  );
}