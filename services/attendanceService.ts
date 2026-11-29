import { apiFetch } from "@/lib/api";
import {
  AssignmentSubmissionRow,
  AttendanceSessionInfo,
  ClassAssignmentItem,
  ClassAttendanceDetailResponse,
  CorrectableStatus,
  CreateAssignmentPayload,
  LecturerScheduleItem,
} from "@/types/attendance";

export const attendanceService = {
  /** GET Jadwal Mengajar Dosen beserta status sesi presensi */
  async getSchedule(): Promise<{ classes: LecturerScheduleItem[] }> {
    return apiFetch<{ classes: LecturerScheduleItem[] }>("/attendances/schedule");
  },

  /** POST Buka/Tutup Sesi Presensi Mobile */
  async toggleSession(
    classId: number,
    pertemuan: number,
    isOpen: boolean,
    options?: { durationMinutes?: number | null; expiresAt?: string | null }
  ): Promise<{ message: string; session: AttendanceSessionInfo }> {
    return apiFetch<{ message: string; session: AttendanceSessionInfo }>("/attendances/sessions", {
      method: "POST",
      body: JSON.stringify({
        classId,
        pertemuan,
        isOpen,
        ...(options?.durationMinutes !== undefined ? { durationMinutes: options.durationMinutes } : {}),
        ...(options?.expiresAt !== undefined ? { expiresAt: options.expiresAt } : {}),
      }),
    });
  },

  /** PATCH Atur Waktu / Durasi Sesi Presensi */
  async updateSessionTimer(payload: {
    classId: number;
    pertemuan: number;
    durationMinutes?: number | null;
    expiresAt?: string | null;
    isOpen?: boolean;
  }): Promise<{ message: string; session: AttendanceSessionInfo }> {
    return apiFetch<{ message: string; session: AttendanceSessionInfo }>(
      "/attendances/sessions/timer",
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  },

  /** GET Daftar Tugas Kelas */
  async getClassAssignments(classId: number): Promise<{ assignments: ClassAssignmentItem[] }> {
    return apiFetch<{ assignments: ClassAssignmentItem[] }>(`/classes/${classId}/assignments`);
  },

  /** POST Buat Tugas Baru untuk Kelas */
  async createAssignment(
    classId: number,
    payload: CreateAssignmentPayload
  ): Promise<{ message: string; assignment: ClassAssignmentItem }> {
    return apiFetch<{ message: string; assignment: ClassAssignmentItem }>(
      `/classes/${classId}/assignments`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  /** GET Daftar Pengumpulan Tugas Mahasiswa */
  async getAssignmentSubmissions(
    classId: number,
    assignmentId: number
  ): Promise<{ assignment: ClassAssignmentItem; submissions: AssignmentSubmissionRow[] }> {
    return apiFetch<{ assignment: ClassAssignmentItem; submissions: AssignmentSubmissionRow[] }>(
      `/classes/${classId}/assignments/${assignmentId}/submissions`
    );
  },

  /** GET Daftar Kehadiran Kelas per Pertemuan (sinkron mobile) */
  async getClassAttendance(
    classId: number,
    pertemuan?: number
  ): Promise<ClassAttendanceDetailResponse> {
    const query = pertemuan ? `?pertemuan=${pertemuan}` : "";
    return apiFetch<ClassAttendanceDetailResponse>(`/attendances/class/${classId}${query}`);
  },

  /** PATCH Koreksi Status Kehadiran Mahasiswa + Audit Log Dosen */
  async correctStatus(
    classId: number,
    studentId: number,
    payload: {
      pertemuan: number;
      status: CorrectableStatus;
      alasan_koreksi: string;
    }
  ): Promise<{ message: string; attendance: any }> {
    return apiFetch<{ message: string; attendance: any }>(
      `/attendances/class/${classId}/student/${studentId}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  },
};

