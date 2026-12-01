export type UserRole = "admin" | "student";

export interface GuardianInfo {
  fullName: string;
  relationship: string;
  cpf: string;
  phone: string;
  email: string;
  consentAccepted: boolean;
  consentAt?: string;
}

export interface StudentProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  birthDate: string; // YYYY-MM-DD
  active: boolean;
  manualUnlock: boolean;
  lgpdConsentAt: string;
  guardian?: GuardianInfo;
  tuitionAmount: number;
  dueDate: string; // YYYY-MM-DD
  paid: boolean;
  paidAt?: string;
  unlockedLessonIds: string[];
  completedLessonIds: string[];
  lastQuizScores: Record<string, { score: number; total: number; percentage: number }>;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
}

export interface LessonItem {
  id: string;
  moduleTitle: string;
  title: string;
  orderIndex: number;
  summary: string;
  exercises: string;
  videoUrl: string;
  pdfName: string;
  questions: QuizQuestion[];
}

export type ClassStatus =
  | "completed"
  | "pending_reschedule"
  | "rescheduled"
  | "canceled_credit"
  | "canceled_no_credit";

export interface ClassSession {
  id: string;
  studentId: string;
  lessonId: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  status: ClassStatus;
  rescheduleNote?: string;
  hasCredit?: boolean;
}
