export type AttendanceStatus = "hadir" | "izin" | "sakit" | "alpa" | "belum";

export type CorrectableStatus = "hadir" | "izin" | "sakit" | "alpa";

export interface LecturerScheduleItem {
  id: number;
  code: string;
  title: string;
  sks: number;
  prodi: string;
  semester: number;
  room: string;
  schedule: string;
  enrolled_count: number;
  is_session_open: boolean;
  active_pertemuan: number | null;
  present_count: number;
  duration_minutes?: number | null;
  expires_at?: string | null;
}

export interface AttendanceSessionInfo {
  pertemuan: number;
  is_open: boolean;
  opened_at: string | null;
  closed_at: string | null;
  duration_minutes?: number | null;
  expires_at?: string | null;
  date: string;
}

export interface AttendanceStats {
  total: number;
  hadir: number;
  izin: number;
  sakit: number;
  alpa: number;
  belum: number;
}

export interface StudentAttendanceRow {
  student_id: number;
  nim: string;
  name: string;
  email: string;
  prodi: string;
  attendance_id: number | null;
  status: AttendanceStatus;
  notes: string;
  attachment_url: string;
  alasan_koreksi: string;
  audit_dosen: boolean;
  date: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface ClassAttendanceDetailResponse {
  class: {
    id: number;
    code: string;
    title: string;
    sks: number;
    prodi: string;
    semester: number;
    room: string;
    schedule: string;
    enrolled_count: number;
  };
  session: AttendanceSessionInfo;
  stats: AttendanceStats;
  students: StudentAttendanceRow[];
}

export interface ClassAssignmentItem {
  id: number;
  class_id: number;
  title: string;
  description: string;
  deadline: string;
  created_at: string;
  submitted_count: number;
  total_students: number;
}

export interface AssignmentSubmissionRow {
  student_id: number;
  nim: string;
  name: string;
  email: string;
  prodi: string;
  submission_id: number | null;
  file_url: string | null;
  notes: string | null;
  submitted_at: string | null;
  score: number | null;
  submission_status: "Terkumpul" | "Terlambat" | "Dinilai" | "Belum Mengumpulkan" | "Terlewat";
}

export interface CreateAssignmentPayload {
  title: string;
  description?: string;
  deadline: string;
}

