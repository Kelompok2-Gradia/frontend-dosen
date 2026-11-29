"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Clock, X, Timer, CheckCircle2, Infinity as InfinityIcon, CalendarClock } from "lucide-react";

interface AttendanceTimerModalProps {
  isOpen: boolean;
  pertemuan: number;
  isSessionOpen: boolean;
  currentDurationMinutes?: number | null;
  currentExpiresAt?: string | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSave: (payload: {
    durationMinutes: number | null;
    expiresAt: string | null;
    openSession: boolean;
  }) => Promise<void>;
}

const DURATION_PRESETS: { label: string; minutes: number | null; hint: string }[] = [
  { label: "15 Menit", minutes: 15, hint: "Cepat" },
  { label: "30 Menit", minutes: 30, hint: "Standar" },
  { label: "45 Menit", minutes: 45, hint: "Sedang" },
  { label: "60 Menit", minutes: 60, hint: "1 Jam" },
  { label: "90 Menit", minutes: 90, hint: "1.5 Jam" },
  { label: "Tanpa Batas", minutes: null, hint: "Manual" },
];

export function AttendanceTimerModal({
  isOpen,
  pertemuan,
  isSessionOpen,
  currentDurationMinutes,
  currentExpiresAt,
  isSubmitting,
  onClose,
  onSave,
}: AttendanceTimerModalProps) {
  const [mode, setMode] = useState<"preset" | "custom">("preset");
  const [selectedMinutes, setSelectedMinutes] = useState<number | null>(30);
  const [customTime, setCustomTime] = useState<string>("");
  const [openSession, setOpenSession] = useState<boolean>(true);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!isOpen) return;
    setOpenSession(true);
    if (currentExpiresAt) {
      const dt = new Date(currentExpiresAt);
      if (!isNaN(dt.getTime())) {
        const hh = String(dt.getHours()).padStart(2, "0");
        const mm = String(dt.getMinutes()).padStart(2, "0");
        setCustomTime(`${hh}:${mm}`);
      }
    } else {
      const future = new Date(Date.now() + 30 * 60000);
      const hh = String(future.getHours()).padStart(2, "0");
      const mm = String(future.getMinutes()).padStart(2, "0");
      setCustomTime(`${hh}:${mm}`);
    }

    if (currentDurationMinutes !== undefined) {
      setSelectedMinutes(currentDurationMinutes);
    } else {
      setSelectedMinutes(30);
    }
    setMode("preset");
  }, [isOpen, currentDurationMinutes, currentExpiresAt]);

  useEffect(() => {
    if (!isOpen || !currentExpiresAt) return;
    const timer = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [isOpen, currentExpiresAt]);

  const remainingText = useMemo(() => {
    if (!isSessionOpen || !currentExpiresAt) return null;
    const diff = new Date(currentExpiresAt).getTime() - nowTick;
    if (diff <= 0) return "Waktu habis";
    const totalSec = Math.floor(diff / 1000);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}m ${String(secs).padStart(2, "0")}d tersisa`;
  }, [isSessionOpen, currentExpiresAt, nowTick]);

  const previewClosingLabel = useMemo(() => {
    if (mode === "preset") {
      if (selectedMinutes === null) return "Ditutup manual oleh dosen";
      const target = new Date(Date.now() + selectedMinutes * 60000);
      return `Berakhir pukul ${target.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      })} WIB`;
    }
    if (!customTime) return "Pilih jam selesai presensi";
    return `Berakhir pukul ${customTime} WIB`;
  }, [mode, selectedMinutes, customTime]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "preset") {
      await onSave({
        durationMinutes: selectedMinutes,
        expiresAt: null,
        openSession,
      });
      return;
    }

    if (!customTime) return;
    const [hhStr, mmStr] = customTime.split(":");
    const target = new Date();
    target.setHours(Number(hhStr), Number(mmStr), 0, 0);
    if (target.getTime() <= Date.now()) {
      // Jika jam sudah lewat hari ini, set untuk besok
      target.setDate(target.getDate() + 1);
    }
    await onSave({
      durationMinutes: null,
      expiresAt: target.toISOString(),
      openSession,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4 animate-in fade-in">
      <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        {/* Card Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold leading-tight">Atur Waktu Presensi</h3>
              <p className="text-[11px] text-indigo-100">
                Pertemuan {pertemuan} • Sinkronisasi Otomatis ke Mobile
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Active Session Status Banner */}
          {isSessionOpen && (
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Timer className="w-4 h-4 text-emerald-600 animate-pulse" />
                <span>Sesi Sedang Berlangsung</span>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-white border border-emerald-200 text-emerald-700">
                {remainingText || "Tanpa Batas"}
              </span>
            </div>
          )}

          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setMode("preset")}
              className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mode === "preset"
                  ? "bg-white text-indigo-700 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Durasi Cepat
            </button>
            <button
              type="button"
              onClick={() => setMode("custom")}
              className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mode === "custom"
                  ? "bg-white text-indigo-700 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Jam Tutup Spesifik
            </button>
          </div>

          {mode === "preset" ? (
            <div className="grid grid-cols-3 gap-2">
              {DURATION_PRESETS.map((preset) => {
                const active = selectedMinutes === preset.minutes;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setSelectedMinutes(preset.minutes)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? "bg-indigo-50 border-indigo-500 ring-2 ring-indigo-500/20"
                        : "bg-slate-50/70 border-slate-200 hover:bg-slate-100/80"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold ${
                          active ? "text-indigo-700" : "text-slate-800"
                        }`}
                      >
                        {preset.label}
                      </span>
                      {preset.minutes === null && (
                        <InfinityIcon className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 mt-0.5">{preset.hint}</p>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2">
              <label
                htmlFor="custom-close-time"
                className="block text-xs font-semibold text-slate-700"
              >
                Jam Selesai Presensi (WIB)
              </label>
              <div className="relative">
                <CalendarClock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="custom-close-time"
                  type="time"
                  value={customTime}
                  onChange={(e) => setCustomTime(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                />
              </div>
              <p className="text-[11px] text-slate-500">
                Sesi presensi akan otomatis tertutup pada jam tersebut.
              </p>
            </div>
          )}

          {/* Preview Box */}
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <span className="text-slate-500 font-medium">Estimasi Penutupan:</span>
            <span className="font-bold text-slate-800">{previewClosingLabel}</span>
          </div>

          {/* Auto Open Toggle */}
          {!isSessionOpen && (
            <label className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-indigo-50/60 border border-indigo-100 cursor-pointer">
              <input
                type="checkbox"
                checked={openSession}
                onChange={(e) => setOpenSession(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-xs font-medium text-indigo-950">
                Langsung buka sesi presensi mobile sekarang
              </span>
            </label>
          )}

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-all cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-2xs transition-all cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isSubmitting ? "Menyimpan..." : "Terapkan Waktu Presensi"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

