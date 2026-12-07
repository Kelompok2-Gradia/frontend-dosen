"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, X, ListChecks, Save } from "lucide-react";
import { GradeStudent, QuestionGradeItem, ScoreField } from "@/types/grade";

interface QuestionItemsModalProps {
  student: GradeStudent | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    enrollmentId: number,
    component: ScoreField,
    items: QuestionGradeItem[],
    syncComponentScore: boolean
  ) => Promise<any>;
}

const COMPONENT_LABELS: { key: ScoreField; label: string }[] = [
  { key: "tugas", label: "Tugas Terstruktur" },
  { key: "uts", label: "UTS" },
  { key: "uas", label: "UAS" },
];

export function QuestionItemsModal({
  student,
  isOpen,
  onClose,
  onSave,
}: QuestionItemsModalProps) {
  const [component, setComponent] = useState<ScoreField>("tugas");
  const [items, setItems] = useState<QuestionGradeItem[]>([]);
  const [syncScore, setSyncScore] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!student || !isOpen) return;
    const existing = student.questionItems?.[component] ?? [];
    if (existing.length > 0) {
      setItems(existing.map((it) => ({ ...it })));
    } else {
      setItems([
        {
          question_number: 1,
          question_title: "Soal 1",
          score: 0,
          max_score: 50,
          comment: "",
        },
      ]);
    }
  }, [student, component, isOpen]);

  if (!isOpen || !student) return null;

  const totalScore = items.reduce((sum, it) => sum + Number(it.score || 0), 0);
  const totalMax = items.reduce((sum, it) => sum + Number(it.max_score || 0), 0);
  const computedPercent =
    totalMax > 0 ? Math.min(100, Math.round((totalScore / totalMax) * 1000) / 10) : 0;

  const handleAddRow = () => {
    const nextNum = items.length + 1;
    setItems((prev) => [
      ...prev,
      {
        question_number: nextNum,
        question_title: `Soal ${nextNum}`,
        score: 0,
        max_score: 50,
        comment: "",
      },
    ]);
  };

  const handleRemoveRow = (index: number) => {
    setItems((prev) =>
      prev
        .filter((_, i) => i !== index)
        .map((it, idx) => ({ ...it, question_number: idx + 1 }))
    );
  };

  const handleFieldChange = (
    index: number,
    field: keyof QuestionGradeItem,
    value: string
  ) => {
    setItems((prev) =>
      prev.map((it, i) => {
        if (i !== index) return it;
        if (field === "score" || field === "max_score") {
          const num = value === "" ? 0 : Math.max(0, Number(value));
          return { ...it, [field]: isNaN(num) ? 0 : num };
        }
        return { ...it, [field]: value };
      })
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const normalized = items.map((it, idx) => ({
        question_number: idx + 1,
        question_title: it.question_title.trim() || `Soal ${idx + 1}`,
        score: Math.min(Number(it.score || 0), Number(it.max_score || 100)),
        max_score: Math.max(1, Number(it.max_score || 100)),
        comment: it.comment?.trim() || "",
      }));
      await onSave(student.id, component, normalized, syncScore);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <ListChecks className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Rincian Nilai Per Soal
              </h3>
              <p className="text-xs text-slate-500">
                {student.name} · NIM {student.nim}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Component Tabs */}
        <div className="px-6 pt-3 pb-2 border-b border-slate-100 flex gap-2 bg-slate-50/60">
          {COMPONENT_LABELS.map((tab) => {
            const count = student.questionItems?.[tab.key]?.length ?? 0;
            const active = component === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setComponent(tab.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span>{tab.label}</span>
                {count > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                      active
                        ? "bg-blue-500 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="space-y-3">
            {items.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5"
              >
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={item.question_title}
                    onChange={(e) =>
                      handleFieldChange(idx, "question_title", e.target.value)
                    }
                    placeholder={`Judul Soal ${idx + 1}`}
                    required
                    className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:border-blue-500 outline-none"
                  />
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min={0}
                      max={item.max_score}
                      step="any"
                      value={item.score}
                      onChange={(e) =>
                        handleFieldChange(idx, "score", e.target.value)
                      }
                      aria-label="Skor"
                      className="w-16 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-center text-slate-800 focus:border-blue-500 outline-none"
                    />
                    <span className="text-xs text-slate-400">/</span>
                    <input
                      type="number"
                      min={1}
                      step="any"
                      value={item.max_score}
                      onChange={(e) =>
                        handleFieldChange(idx, "max_score", e.target.value)
                      }
                      aria-label="Skor maksimal"
                      className="w-16 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-center text-slate-600 focus:border-blue-500 outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveRow(idx)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Hapus soal"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <input
                  type="text"
                  value={item.comment || ""}
                  onChange={(e) =>
                    handleFieldChange(idx, "comment", e.target.value)
                  }
                  placeholder="Catatan / komentar dosen untuk soal ini (opsional)..."
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 placeholder:text-slate-400 focus:border-blue-500 outline-none"
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddRow}
            className="w-full py-2 border border-dashed border-slate-300 rounded-xl text-xs font-semibold text-slate-600 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50/30 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Butir Soal</span>
          </button>

          {/* Summary & Sync */}
          <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={syncScore}
                onChange={(e) => setSyncScore(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Sinkronkan nilai komponen otomatis dari total soal</span>
            </label>
            <div className="text-xs font-bold text-blue-700">
              Total: {totalScore} / {totalMax} ({computedPercent} / 100)
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? "Menyimpan..." : "Simpan Rincian"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
