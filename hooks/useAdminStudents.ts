"use client";

import { useEffect, useState, useActionState } from "react";
import { apiFetch } from "@/lib/api";
import { createStudentByAdminAction } from "@/app/actions/admin-actions";
import { StudentData, StudentFormData, PRODI_OPTIONS } from "@/types/student";

const INITIAL_FORM: StudentFormData = {
  nim: "",
  name: "",
  email: "",
  prodi: "Teknik Informatika",
  status: "Aktif",
};

export function useAdminStudents() {
  const [students, setStudents] = useState<StudentData[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProdi, setSelectedProdi] = useState("Semua Prodi");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<StudentData | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [resetTarget, setResetTarget] = useState<StudentData | null>(null);
  const [resetPasswordVal, setResetPasswordVal] = useState("");
  const [isResetting, setIsResetting] = useState(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [formData, setFormData] = useState<StudentFormData>(INITIAL_FORM);

  // Server Action untuk Tambah Mahasiswa
  const [actionState, formDispatch, isPending] = useActionState(createStudentByAdminAction, {});

  // Helper pesan error per field
  const getFieldError = (fieldName: string): string | undefined => {
    if (!actionState?.validationErrors) return undefined;
    const errs = actionState.validationErrors as any;
    if (errs[fieldName]?._errors?.length) return errs[fieldName]._errors[0];
    if (Array.isArray(errs[fieldName]) && errs[fieldName].length > 0) return errs[fieldName][0];
    if (errs.fieldErrors?.[fieldName]?.length) return errs.fieldErrors[fieldName][0];
    return undefined;
  };

  const fetchStudents = async () => {
    setIsLoading(true);
    try {
      const res = await apiFetch("/admin/students");
      if (res.students) setStudents(res.students);
    } catch (err: any) {
      console.warn("Gagal mengambil data mahasiswa:", err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const searchParam = params.get("search");
      const prodiParam = params.get("prodi");
      if (searchParam) {
        setSearchQuery(searchParam);
      }
      if (prodiParam) {
        setSelectedProdi(prodiParam);
      }
    }
  }, []);

  // Efek ketika mutasi server action berhasil
  useEffect(() => {
    if (actionState?.data?.success && actionState.data.newStudent) {
      setStudents((prev) => [actionState.data!.newStudent as any, ...prev]);
      setIsModalOpen(false);
      setFormData(INITIAL_FORM);
      setNotification({
        type: "success",
        message: actionState.data.message || "Data mahasiswa berhasil ditambahkan!",
      });
      fetchStudents();
    }
  }, [actionState]);

  // Hapus Mahasiswa
  const handleDeleteStudent = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await apiFetch(`/admin/students/${deleteTarget.id}`, { method: "DELETE" });
      setStudents((prev) => prev.filter((std) => std.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err: any) {
      alert("Gagal menghapus mahasiswa: " + err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  // Reset Kata Sandi Mahasiswa
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setIsResetting(true);
    try {
      const res = await apiFetch(`/admin/students/${resetTarget.id}/reset-password`, {
        method: "PUT",
        body: JSON.stringify({}),
      });
      setNotification({
        type: "success",
        message: res.message || `Kata sandi mahasiswa ${resetTarget.name} berhasil direset.`,
      });
      setResetTarget(null);
      setResetPasswordVal("");
    } catch (err: any) {
      setNotification({
        type: "error",
        message: "Gagal mereset kata sandi: " + err.message,
      });
    } finally {
      setIsResetting(false);
    }
  };

  // Opsi Program Studi Dinamis & Terstandarisasi
  const prodiOptions = Array.from(
    new Set([
      "Semua Prodi",
      ...PRODI_OPTIONS.filter((p) => p !== "Semua Prodi"),
      ...students.map((s) => s.prodi?.trim()).filter(Boolean),
    ])
  );

  // Filter Mahasiswa
  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nim.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase());

    const normSelected = selectedProdi.trim().toLowerCase();
    const normStudentProdi = (s.prodi || "").trim().toLowerCase();

    const matchesProdi =
      selectedProdi === "Semua Prodi" ||
      normStudentProdi === normSelected ||
      (normSelected === "teknik informatika" &&
        (normStudentProdi === "s1 informatika" ||
          normStudentProdi === "informatika" ||
          normStudentProdi === "s1 teknik informatika")) ||
      (normStudentProdi === "teknik informatika" &&
        (normSelected === "s1 informatika" ||
          normSelected === "informatika" ||
          normSelected === "s1 teknik informatika")) ||
      (normSelected === "sistem informasi" && normStudentProdi === "s1 sistem informasi") ||
      (normStudentProdi === "sistem informasi" && normSelected === "s1 sistem informasi") ||
      (normSelected === "teknologi informasi" && normStudentProdi === "s1 teknologi informasi") ||
      (normStudentProdi === "teknologi informasi" && normSelected === "s1 teknologi informasi") ||
      (normSelected === "manajemen informatika" && normStudentProdi === "d3 manajemen informatika") ||
      (normStudentProdi === "manajemen informatika" && normSelected === "d3 manajemen informatika");

    return matchesSearch && matchesProdi;
  });

  return {
    students,
    filteredStudents,
    prodiOptions,
    searchQuery,
    setSearchQuery,
    selectedProdi,
    setSelectedProdi,
    isModalOpen,
    setIsModalOpen,
    isLoading,
    deleteTarget,
    setDeleteTarget,
    isDeleting,
    formData,
    setFormData,
    actionState,
    formDispatch,
    isPending,
    getFieldError,
    fetchStudents,
    handleDeleteStudent,
    resetTarget,
    setResetTarget,
    resetPasswordVal,
    setResetPasswordVal,
    isResetting,
    handleResetPassword,
    notification,
    setNotification,
  };
}

