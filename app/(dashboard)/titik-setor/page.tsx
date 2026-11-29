"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Clock3, ExternalLink, MapPin, Pencil, Plus, X } from "lucide-react";
import {
  titikSetorService,
  type TitikSetor,
  type TitikSetorInput,
} from "@/services/titik-setor.service";

type FormValue = {
  nama: string;
  alamat: string;
  maps_url: string;
  latitude: string;
  longitude: string;
  jam_buka: string;
  jam_tutup: string;
  aktif: boolean;
};

const EMPTY_FORM: FormValue = {
  nama: "",
  alamat: "",
  maps_url: "",
  latitude: "",
  longitude: "",
  jam_buka: "",
  jam_tutup: "",
  aktif: true,
};

const isActive = (point: TitikSetor) => point.aktif === true || point.aktif === 1;
const timeLabel = (time: string | null) => time?.slice(0, 5) || "--:--";

const toFormValue = (point: TitikSetor): FormValue => ({
  nama: point.nama,
  alamat: point.alamat,
  maps_url: point.maps_url ?? "",
  latitude: point.latitude === null ? "" : String(point.latitude),
  longitude: point.longitude === null ? "" : String(point.longitude),
  jam_buka: point.jam_buka?.slice(0, 5) ?? "",
  jam_tutup: point.jam_tutup?.slice(0, 5) ?? "",
  aktif: isActive(point),
});

export default function TitikSetorPage() {
  const [points, setPoints] = useState<TitikSetor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<TitikSetor | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FormValue>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadPoints = useCallback(async () => {
    try {
      const { data } = await titikSetorService.list();
      setPoints(data);
      setError("");
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Gagal memuat titik setor.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    titikSetorService
      .list()
      .then(({ data }) => {
        if (!cancelled) {
          setPoints(data);
          setError("");
        }
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Gagal memuat titik setor.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const startCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError("");
    setNotice("");
    setFormOpen(true);
  };

  const startEdit = (point: TitikSetor) => {
    setEditing(point);
    setForm(toFormValue(point));
    setError("");
    setNotice("");
    setFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormOpen(false);
  };

  const savePoint = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");

    const latitude = form.latitude.trim() ? Number(form.latitude) : null;
    const longitude = form.longitude.trim() ? Number(form.longitude) : null;
    if ((latitude === null) !== (longitude === null)) {
      setError("Isi latitude dan longitude bersama-sama, atau biarkan keduanya kosong.");
      return;
    }
    if ((form.jam_buka === "") !== (form.jam_tutup === "")) {
      setError("Isi jam buka dan jam tutup bersama-sama, atau kosongkan keduanya.");
      return;
    }

    const input: TitikSetorInput = {
      nama: form.nama.trim(),
      alamat: form.alamat.trim(),
      maps_url: form.maps_url.trim() || null,
      latitude,
      longitude,
      jam_buka: form.jam_buka || null,
      jam_tutup: form.jam_tutup || null,
      aktif: form.aktif,
    };

    setSaving(true);
    try {
      const { data, message } = editing
        ? await titikSetorService.update(editing.id, input)
        : await titikSetorService.create(input);
      setPoints((current) =>
        editing
          ? current.map((point) => (point.id === data.id ? data : point))
          : [...current, data],
      );
      setNotice(message || "Titik setor berhasil disimpan.");
      setEditing(null);
      setForm(EMPTY_FORM);
      setFormOpen(false);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Gagal menyimpan titik setor.",
      );
    } finally {
      setSaving(false);
    }
  };

  const togglePoint = async (point: TitikSetor) => {
    const nextActive = !isActive(point);
    setBusyId(point.id);
    setError("");
    setNotice("");
    try {
      const { data, message } = await titikSetorService.setActive(
        point.id,
        nextActive,
      );
      setPoints((current) =>
        current.map((item) => (item.id === data.id ? data : item)),
      );
      setNotice(message);
    } catch (toggleError) {
      setError(
        toggleError instanceof Error
          ? toggleError.message
          : "Gagal mengubah status titik setor.",
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-medium text-gray-500">
            <span>Pengaturan</span>
            <span>&gt;</span>
            <span className="font-bold text-emerald-800">Titik Setor</span>
          </div>
          <h1 className="mt-1 text-xl font-bold text-gray-900">Titik Setor</h1>
          <p className="mt-1 text-xs text-gray-500">
            Atur lokasi yang ditampilkan kepada nasabah di aplikasi.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#21472D] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#183A24]"
        >
          <Plus className="h-4 w-4" />
          Tambah Titik
        </button>
      </header>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
          {!editing && (
            <button type="button" onClick={loadPoints} className="ml-2 font-bold underline">
              Coba lagi
            </button>
          )}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          {notice}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-[#E5D7B3] bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-xs text-gray-500">Memuat titik setor...</div>
        ) : points.length === 0 ? (
          <div className="p-8 text-center text-xs text-gray-500">
            Belum ada titik setor. Tambahkan lokasi pertama untuk ditampilkan di aplikasi.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="bg-[#F7F2E6] text-[10px] uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-3">Lokasi</th>
                  <th className="px-5 py-3">Koordinat</th>
                  <th className="px-5 py-3">Jam Operasional</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {points.map((point) => {
                  const active = isActive(point);
                  return (
                    <tr key={point.id} className="align-top">
                      <td className="max-w-[360px] px-5 py-4">
                        <div className="flex gap-2">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-800" />
                          <div>
                            <p className="font-bold text-gray-900">{point.nama}</p>
                            <p className="mt-1 text-gray-500">{point.alamat}</p>
                            {point.maps_url && (
                              <a
                                href={point.maps_url}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-1 inline-flex items-center gap-1 font-semibold text-emerald-800 hover:underline"
                              >
                                Buka Google Maps
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {point.latitude !== null && point.longitude !== null
                          ? `${point.latitude}, ${point.longitude}`
                          : "Belum diisi"}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        <span className="inline-flex items-center gap-1">
                          <Clock3 className="h-3.5 w-3.5" />
                          {timeLabel(point.jam_buka)}–{timeLabel(point.jam_tutup)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                            active
                              ? "bg-emerald-50 text-emerald-800"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {active ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(point)}
                            aria-label={`Edit ${point.nama}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 font-semibold text-gray-700 hover:bg-gray-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={busyId === point.id}
                            onClick={() => togglePoint(point)}
                            className={`rounded-lg px-2.5 py-1.5 font-semibold disabled:opacity-50 ${
                              active
                                ? "bg-rose-50 text-rose-700 hover:bg-rose-100"
                                : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                            }`}
                          >
                            {busyId === point.id
                              ? "Menyimpan..."
                              : active
                                ? "Nonaktifkan"
                                : "Aktifkan"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {formOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-gray-900">
                  {editing ? "Edit Titik Setor" : "Tambah Titik Setor"}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Lokasi aktif akan muncul di aplikasi nasabah.
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup form"
                onClick={closeForm}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={savePoint} className="space-y-3">
              {error && (
                <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">
                  {error}
                </p>
              )}
              <label className="block space-y-1 text-xs font-semibold text-gray-700">
                Nama titik setor *
                <input
                  required
                  maxLength={150}
                  value={form.nama}
                  onChange={(event) => setForm({ ...form, nama: event.target.value })}
                  placeholder="Contoh: Universitas Brawijaya"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 font-normal"
                />
              </label>
              <label className="block space-y-1 text-xs font-semibold text-gray-700">
                Alamat lengkap *
                <textarea
                  required
                  maxLength={500}
                  rows={2}
                  value={form.alamat}
                  onChange={(event) => setForm({ ...form, alamat: event.target.value })}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 font-normal"
                />
              </label>
              <label className="block space-y-1 text-xs font-semibold text-gray-700">
                Link Google Maps
                <input
                  type="url"
                  value={form.maps_url}
                  onChange={(event) => setForm({ ...form, maps_url: event.target.value })}
                  placeholder="https://maps.app.goo.gl/..."
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 font-normal"
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1 text-xs font-semibold text-gray-700">
                  Latitude (opsional)
                  <input
                    type="number"
                    step="any"
                    min="-90"
                    max="90"
                    value={form.latitude}
                    onChange={(event) => setForm({ ...form, latitude: event.target.value })}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 font-normal"
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-gray-700">
                  Longitude (opsional)
                  <input
                    type="number"
                    step="any"
                    min="-180"
                    max="180"
                    value={form.longitude}
                    onChange={(event) => setForm({ ...form, longitude: event.target.value })}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 font-normal"
                  />
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1 text-xs font-semibold text-gray-700">
                  Jam buka
                  <input
                    type="time"
                    value={form.jam_buka}
                    onChange={(event) => setForm({ ...form, jam_buka: event.target.value })}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 font-normal"
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-gray-700">
                  Jam tutup
                  <input
                    type="time"
                    value={form.jam_tutup}
                    onChange={(event) => setForm({ ...form, jam_tutup: event.target.value })}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 font-normal"
                  />
                </label>
              </div>
              <label className="flex items-center gap-2 py-1 text-xs font-semibold text-gray-700">
                <input
                  type="checkbox"
                  checked={form.aktif}
                  onChange={(event) => setForm({ ...form, aktif: event.target.checked })}
                  className="h-4 w-4 accent-emerald-800"
                />
                Tampilkan sebagai titik aktif di aplikasi nasabah
              </label>
              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  disabled={saving}
                  onClick={closeForm}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-bold text-gray-700 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#21472D] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : "Simpan Titik"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
