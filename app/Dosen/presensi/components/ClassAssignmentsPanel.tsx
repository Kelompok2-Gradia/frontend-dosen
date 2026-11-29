"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  FileText,
  Plus,
  Calendar,
  Users,
  ExternalLink,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  RefreshCw,
} from "lucide-react";
import { attendanceService } from "@/services/attendanceService";
import {
  AssignmentSubmissionRow,
  ClassAssignmentItem,
} from "@/types/attendance";

interface ClassAssignmentsPanelProps {
  classId: number;
  refreshTrigger?: number;
  onNotify: (msg: string) => void;
}

export function ClassAssignmentsPanel({
  classId,
  refreshTrigger = 0,
  onNotify,
}: ClassAssignmentsPanelProps) {
  const [assignments, setAssignments] = useState<ClassAssignmentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Create Assignment Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // Submissions Modal
  const [selectedAssignment, setSelectedAssignment] = useState<ClassAssignmentItem | null>(null);
  const [submissions, setSubmissions] = useState<AssignmentSubmissionRow[]>([]);
  const [isLoadingSubmissions, setIsLoadingSubmissions] = useState(false);

  const loadAssignments = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await attendanceService.getClassAssignments(classId);
      setAssignments(res.assignments || []);
    } catch (err: any) {
      onNotify(err?.message || "Gagal memuat daftar tugas kelas.");
    } finally {
      setIsLoading(false);
    }
  }, [classId, onNotify]);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments, refreshTrigger]);

  const loadSubmissions = useCallback(
    async (assignment: ClassAssignmentItem) => {
      setSelectedAssignment(assignment);
      try {
        setIsLoadingSubmissions(true);
        const res = await attendanceService.getAssignmentSubmissions(classId, assignment.id);
        setSubmissions(res.submissions || []);
      } catch (err: any) {
        onNotify(err?.message || "Gagal memuat daftar pengumpulan tugas.");
      } finally {
        setIsLoadingSubmissions(false);
      }
    },
    [classId, onNotify]
  );

  // Refresh open submissions modal when realtime event arrives
  useEffect(() => {
    if (selectedAssignment && refreshTrigger > 0) {
      loadSubmissions(selectedAssignment);
    }
  }, [refreshTrigger, selectedAssignment, loadSubmissions]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !deadline) return;
    try {
      setIsCreating(true);
      // Format datetime-local (YYYY-MM-DDTHH:mm) into SQLite-friendly YYYY-MM-DD HH:mm:ss
      const formattedDeadline = deadline.includes("T")
        ? `${deadline.replace("T", " ")}:00`
        : deadline;
      const res = await attendanceService.createAssignment(classId, {
        title: title.trim(),
        description: description.trim(),
        deadline: formattedDeadline,
      });
      onNotify(res.message);
      setTitle("");
      setDescription("");
      setDeadline("");
      setShowCreateModal(false);
      await loadAssignments();
    } catch (err: any) {
      onNotify(err?.message || "Gagal membuat tugas baru.");
    } finally {
      setIsCreating(false);
    }
  };

  const formatDate = (val?: string | null) => {
    if (!val) return "-";
    const normalized = val.includes("T") ? val : val.replace(" ", "T");
    const d = new Date(normalized);
    if (isNaN(d.getTime())) return val;
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  };

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Tugas Kelas & Pengumpulan Mahasiswa
            </h2>
            <p className="text-[11px] text-slate-500">
              Tugas yang dibuat langsung tersinkron ke aplikasi mobile mahasiswa
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadAssignments}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-indigo-600" : ""}`} />
            <span>Segarkan</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-2xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Buat Tugas Baru</span>
          </button>
        </div>
      </div>

      {/* Assignments Grid / List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-28 bg-white rounded-xl border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : assignments.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-2">
          <FileText className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-xs font-bold text-slate-700">Belum Ada Tugas di Kelas Ini</p>
          <p className="text-[11px] text-slate-500">
            Klik tombol &ldquo;Buat Tugas Baru&rdquo; untuk memberikan tugas kepada mahasiswa.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assignments.map((item) => {
            const pct =
              item.total_students > 0
                ? Math.round((item.submitted_count / item.total_students) * 100)
                : 0;
            return (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between gap-4 hover:border-indigo-200 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">
                      {item.title}
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold shrink-0">
                      <Users className="w-3 h-3" />
                      {item.submitted_count}/{item.total_students}
                    </span>
                  </div>
                  {item.description && (
                    <p className="text-xs text-slate-600 line-clamp-2">{item.description}</p>
                  )}
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-100 px-2.5 py-1 rounded-lg">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Tenggat: {formatDate(item.deadline)}</span>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 font-medium">Progres Pengumpulan</span>
                    <span className="font-bold text-slate-800">{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => loadSubmissions(item)}
                    className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 text-xs font-semibold transition-all cursor-pointer"
                  >
                    Lihat Daftar Pengumpulan Mahasiswa
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Assignment Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Buat Tugas Baru</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Judul Tugas <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Laporan Praktikum Pertemuan 5"
                  required
                  minLength={3}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Deskripsi / Instruksi
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Tuliskan instruksi pengerjaan atau format file yang diharapkan..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Tenggat Pengumpulan <span className="text-rose-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-2xs cursor-pointer disabled:opacity-60"
                >
                  {isCreating ? "Menyimpan..." : "Terbitkan Tugas"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submissions Modal */}
      {selectedAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4">
          <div className="bg-white w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Pengumpulan: {selectedAssignment.title}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Tenggat: {formatDate(selectedAssignment.deadline)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAssignment(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {isLoadingSubmissions ? (
                <div className="space-y-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-12 bg-slate-100 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : submissions.length === 0 ? (
                <p className="text-center py-8 text-xs text-slate-500">
                  Belum ada mahasiswa terdaftar di kelas ini.
                </p>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                        <th className="py-3 px-4">Mahasiswa</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Waktu Kumpul</th>
                        <th className="py-3 px-4">Catatan</th>
                        <th className="py-3 px-4 text-right">Lampiran</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {submissions.map((sub) => {
                        const isSubmitted =
                          sub.submission_status === "Terkumpul" ||
                          sub.submission_status === "Dinilai" ||
                          sub.submission_status === "Terlambat";
                        return (
                          <tr key={sub.student_id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4">
                              <p className="font-bold text-slate-900">{sub.name}</p>
                              <p className="text-[11px] text-slate-500">{sub.nim}</p>
                            </td>
                            <td className="py-3 px-4">
                              {isSubmitted ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                                  <CheckCircle2 className="w-3 h-3" />
                                  {sub.submission_status}
                                </span>
                              ) : sub.submission_status === "Terlewat" ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-semibold">
                                  <AlertCircle className="w-3 h-3" />
                                  Terlewat
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-semibold">
                                  <Clock className="w-3 h-3" />
                                  Belum Mengumpulkan
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-[11px] text-slate-600">
                              {formatDate(sub.submitted_at)}
                            </td>
                            <td className="py-3 px-4 text-[11px] text-slate-600 max-w-[180px] truncate">
                              {sub.notes || "-"}
                            </td>
                            <td className="py-3 px-4 text-right">
                              {sub.file_url ? (
                                <a
                                  href={sub.file_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-semibold transition-colors"
                                >
                                  <span>Buka File</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              ) : (
                                <span className="text-[11px] text-slate-400">-</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

