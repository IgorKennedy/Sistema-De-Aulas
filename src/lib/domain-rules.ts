import { StudentProfile } from "@/types/platform";

export function isMinorAge(birthDateStr: string, referenceDate = new Date()): boolean {
  if (!birthDateStr) return false;
  const [year, month, day] = birthDateStr.split("-").map(Number);
  if (!year || !month || !day) return false;

  const birth = new Date(year, month - 1, day);
  let age = referenceDate.getFullYear() - birth.getFullYear();
  const monthDiff = referenceDate.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getDate() < birth.getDate())) {
    age--;
  }
  return age < 18;
}

export function getDaysOverdue(dueDateStr: string, paid: boolean, referenceDate = new Date()): number {
  if (paid || !dueDateStr) return 0;
  const [year, month, day] = dueDateStr.split("-").map(Number);
  if (!year || !month || !day) return 0;

  const due = new Date(year, month - 1, day, 0, 0, 0, 0);
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
    0,
    0,
    0,
    0
  );

  const diffMs = today.getTime() - due.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
}

export interface FinancialAccessStatus {
  daysOverdue: number;
  withinTolerance: boolean;
  isBlocked: boolean;
  label: string;
  tone: "ok" | "warn" | "danger";
}

export function evaluateStudentFinancialAccess(
  student: Pick<StudentProfile, "paid" | "dueDate" | "manualUnlock">,
  referenceDate = new Date()
): FinancialAccessStatus {
  if (student.paid) {
    return {
      daysOverdue: 0,
      withinTolerance: true,
      isBlocked: false,
      label: "Em dia",
      tone: "ok",
    };
  }

  const daysOverdue = getDaysOverdue(student.dueDate, student.paid, referenceDate);

  if (daysOverdue === 0) {
    return {
      daysOverdue: 0,
      withinTolerance: true,
      isBlocked: false,
      label: "Pendente (no prazo)",
      tone: "ok",
    };
  }

  if (daysOverdue <= 7) {
    return {
      daysOverdue,
      withinTolerance: true,
      isBlocked: false,
      label: `Atraso em tolerância (${daysOverdue}d de 7d)`,
      tone: "warn",
    };
  }

  if (student.manualUnlock) {
    return {
      daysOverdue,
      withinTolerance: false,
      isBlocked: false,
      label: `Atraso ${daysOverdue}d — Liberado manualmente`,
      tone: "warn",
    };
  }

  return {
    daysOverdue,
    withinTolerance: false,
    isBlocked: true,
    label: `Bloqueado (${daysOverdue} dias de atraso > 7d)`,
    tone: "danger",
  };
}

export function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function formatDateBR(dateStr: string): string {
  if (!dateStr) return "-";
  const [y, m, d] = dateStr.split("-");
  if (!y || !m || !d) return dateStr;
  return `${d}/${m}/${y}`;
}
