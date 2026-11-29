import Link from "next/link";
import { ChevronRight } from "lucide-react";
import NasabahStats from "@/components/features/nasabah/nasabah-stats";
import NasabahTable from "@/components/features/nasabah/nasabah-table";

export default function NasabahPage() {
  return (
    <div className="space-y-6">
      {/* Breadcrumb & Header */}
      <div>
        <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
          <span className="hover:underline">Data Nasabah</span>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="font-medium text-emerald-800">Daftar</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Data Nasabah</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Kelola data nasabah Bank Sampah RESIK.
        </p>
      </div>

      <NasabahStats />
      <NasabahTable />
    </div>
  );
}