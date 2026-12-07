export type StudentStatus =
  | "Tersimpan"
  | "Perlu remedial"
  | "Belum lengkap";

export type ScoreField = "tugas" | "uts" | "uas";

export interface QuestionGradeItem {
  id?: number;
  enrollment_id?: number;
  component?: ScoreField;
  question_number: number;
  question_title: string;
  score: number;
  max_score: number;
  comment?: string;
}

export interface QuestionItemsByComponent {
  tugas: QuestionGradeItem[];
  uts: QuestionGradeItem[];
  uas: QuestionGradeItem[];
}

export interface GradeStudent {
  id: number;
  nim: string;
  name: string;
  type: string;
  avatar: string;
  tugas: number | null;
  uts: number | null;
  uas: number | null;
  aiFeedback: string;
  status: StudentStatus;
  questionItems?: QuestionItemsByComponent;
}

export interface GradeResult {
  score: string | null;
  grade: string;
}

export type FilterTab = "Semua" | "Lulus" | "Remedial";

export interface WeightConfig {
  tugas: number;
  uts: number;
  uas: number;
}

export interface GradeAppeal {
  id: number;
  student_id: number;
  class_id?: number | null;
  question_title: string;
  current_score: string;
  comment: string;
  status: "pending" | "approved" | "rejected";
  lecturer_response?: string | null;
  created_at: string;
  updated_at: string;
  student_name?: string;
  student_nim?: string;
  class_code?: string;
  class_title?: string;
}

