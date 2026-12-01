"use client";

import React, { useCallback, useMemo, useState } from "react";
import clsx from "clsx";
import {
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  GraduationCap,
  HelpCircle,
  LayoutGrid,
  Lock,
  LogOut,
  Music2,
  PlayCircle,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  Unlock,
  UserPlus,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  INITIAL_LESSONS,
  INITIAL_SESSIONS,
  INITIAL_STUDENTS,
} from "@/lib/seed-data";
import {
  evaluateStudentFinancialAccess,
  formatBRL,
  formatDateBR,
  isMinorAge,
} from "@/lib/domain-rules";
import {
  ClassSession,
  LessonItem,
  QuizQuestion,
  StudentProfile,
  UserRole,
} from "@/types/platform";
import {
  Badge,
  Button,
  Field,
  GlassCard,
  GroupedList,
  IconTile,
  ProgressRing,
  Row,
  Sheet,
  Segmented,
  SectionTitle,
  StatCard,
  Switch,
  Toast,
  type Tone,
} from "@/components/ui/kit";

type AdminTab = "dashboard" | "students" | "courses" | "schedule" | "finance";
type StudentTab = "dashboard" | "courses" | "schedule" | "profile";
type AuthMode = "login" | "register";

interface SimulatedAccount {
  email: string;
  password: string;
  role: UserRole;
  studentId?: string;
}

interface TutorialStep {
  id: string;
  title: string;
  moduleLabel: string;
  description: string;
  tip: string;
  targetTab: StudentTab;
  icon: LucideIcon;
  tone: Tone;
}

interface NavItem<T extends string> {
  id: T;
  label: string;
  short: string;
  icon: LucideIcon;
  tone: Tone;
}

const ADMIN_EMAIL = "professor@contrabaixo.studio";
const ADMIN_PASS = "admin123";
const DEFAULT_STUDENT_PASS = "aluno123";

const ADMIN_NAV: NavItem<AdminTab>[] = [
  { id: "dashboard", label: "Dashboard", short: "Início", icon: LayoutGrid, tone: "blue" },
  { id: "students", label: "Alunos & LGPD", short: "Alunos", icon: Users, tone: "indigo" },
  { id: "courses", label: "Cursos & Avaliações", short: "Cursos", icon: GraduationCap, tone: "purple" },
  { id: "schedule", label: "Aulas & Reagendamento", short: "Agenda", icon: CalendarDays, tone: "orange" },
  { id: "finance", label: "Financeiro (7d)", short: "Financeiro", icon: Wallet, tone: "green" },
];

const STUDENT_NAV: NavItem<StudentTab>[] = [
  { id: "dashboard", label: "Meu Dashboard", short: "Início", icon: LayoutGrid, tone: "blue" },
  { id: "courses", label: "Aulas & Avaliações", short: "Aulas", icon: PlayCircle, tone: "purple" },
  { id: "schedule", label: "Calendário", short: "Agenda", icon: CalendarDays, tone: "orange" },
  { id: "profile", label: "Perfil & LGPD", short: "Perfil", icon: UserRound, tone: "teal" },
];

const STUDENT_TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: "step-dashboard",
    moduleLabel: "Módulo 1 de 4 • Início",
    title: "Acompanhe seu progresso e mensalidade",
    description:
      "Aqui você vê quantas aulas já concluiu, o status da sua mensalidade e as notas das avaliações feitas até agora.",
    tip: "A tolerância de pagamento é de até 7 dias após o vencimento.",
    targetTab: "dashboard",
    icon: LayoutGrid,
    tone: "blue",
  },
  {
    id: "step-courses",
    moduleLabel: "Módulo 2 de 4 • Aulas & Avaliações",
    title: "Assista às aulas, baixe materiais e faça o quiz",
    description:
      "Navegue pelas aulas liberadas, confira o resumo e os exercícios práticos, envie a avaliação objetiva e conclua a aula para liberar a próxima.",
    tip: "Você pode refazer o teste sempre que quiser para melhorar sua nota.",
    targetTab: "courses",
    icon: PlayCircle,
    tone: "purple",
  },
  {
    id: "step-schedule",
    moduleLabel: "Módulo 3 de 4 • Calendário",
    title: "Consulte suas aulas e reagendamentos",
    description:
      "Acompanhe datas, horários e status de cada encontro (concluída, reagendada ou aguardando reagendamento).",
    tip: "Qualquer alteração feita pelo professor aparece refletida aqui.",
    targetTab: "schedule",
    icon: CalendarDays,
    tone: "orange",
  },
  {
    id: "step-profile",
    moduleLabel: "Módulo 4 de 4 • Perfil & LGPD",
    title: "Revise seus dados e consentimento LGPD",
    description:
      "Confira seu e-mail, telefone, registro de consentimento LGPD e, se aplicável, os dados do responsável legal.",
    tip: "Precisar rever este tour? Clique no botão Tutorial no topo do portal.",
    targetTab: "profile",
    icon: ShieldCheck,
    tone: "teal",
  },
];

const ADMIN_TITLES: Record<AdminTab, [string, string]> = {
  dashboard: ["Dashboard", "Visão geral da sua escola de contrabaixo."],
  students: ["Alunos", "Cadastro com proteção LGPD para menores de 18 anos."],
  courses: ["Cursos", "Aulas e avaliações de múltipla escolha com correção automática."],
  schedule: ["Agenda", "Aulas já vêm concluídas. Desmarque para reagendar."],
  finance: ["Financeiro", "Tolerância de 7 dias e bloqueio automático a partir do 8º dia."],
};

const STUDENT_TITLES: Record<StudentTab, [string, string]> = {
  dashboard: ["Início", "Seu progresso e a situação da mensalidade."],
  courses: ["Aulas", "Vídeo, material, exercícios e avaliação."],
  schedule: ["Calendário", "Suas aulas e reagendamentos."],
  profile: ["Perfil", "Dados pessoais e consentimento LGPD."],
};

const TONE_MAP = { ok: "green", warn: "orange", danger: "red" } as const;

function sessionBadge(status: ClassSession["status"]) {
  if (status === "pending_reschedule")
    return { label: "Aguardando reagendamento", tone: "orange" as const };
  if (status === "rescheduled") return { label: "Reagendada", tone: "blue" as const };
  return { label: "Concluída", tone: "green" as const };
}

export function BassPlatformApp() {
  const [students, setStudents] = useState<StudentProfile[]>(INITIAL_STUDENTS);
  const [lessons, setLessons] = useState<LessonItem[]>(INITIAL_LESSONS);
  const [sessions, setSessions] = useState<ClassSession[]>(INITIAL_SESSIONS);

  // Contas simuladas (Admin + alunos iniciais)
  const [accounts, setAccounts] = useState<SimulatedAccount[]>(() => [
    { email: ADMIN_EMAIL, password: ADMIN_PASS, role: "admin" },
    ...INITIAL_STUDENTS.map((s, index) => ({
      email: s.email.toLowerCase(),
      password: index === 0 ? DEFAULT_STUDENT_PASS : DEFAULT_STUDENT_PASS,
      role: "student" as UserRole,
      studentId: s.id,
    })),
  ]);

  // Sessão ativa simulada (null = tela de login/cadastro)
  const [sessionUser, setSessionUser] = useState<{
    email: string;
    role: UserRole;
    studentId?: string;
  } | null>(null);

  // Estado da tela de login / cadastro
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  // Cadastro público de aluno na tela inicial
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regBirthDate, setRegBirthDate] = useState("2001-05-10");
  const [regGuardianName, setRegGuardianName] = useState("");
  const [regGuardianRel, setRegGuardianRel] = useState("Mãe");
  const [regGuardianCpf, setRegGuardianCpf] = useState("");
  const [regGuardianPhone, setRegGuardianPhone] = useState("");
  const [regGuardianEmail, setRegGuardianEmail] = useState("");
  const [regGuardianConsent, setRegGuardianConsent] = useState(false);

  // Tutorial guiado no primeiro acesso do aluno
  const [completedTutorialIds, setCompletedTutorialIds] = useState<string[]>([]);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [tutorialStepIndex, setTutorialStepIndex] = useState(0);

  const [adminTab, setAdminTab] = useState<AdminTab>("dashboard");
  const [studentTab, setStudentTab] = useState<StudentTab>("dashboard");

  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    INITIAL_STUDENTS[0].id
  );
  const [activeLessonId, setActiveLessonId] = useState<string>(
    INITIAL_LESSONS[0].id
  );

  // Estado de reagendamento de aula ao desmarcar
  const [rescheduleTargetSession, setRescheduleTargetSession] =
    useState<ClassSession | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("2026-12-08");
  const [rescheduleTime, setRescheduleTime] = useState("19:00");
  const [rescheduleNote, setRescheduleNote] = useState("");

  // Estado de cadastro de aluno pelo admin + responsável LGPD
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newBirthDate, setNewBirthDate] = useState("2000-01-15");
  const [newTuitionAmount, setNewTuitionAmount] = useState("420");
  const [newDueDate, setNewDueDate] = useState("2026-12-10");
  const [guardianName, setGuardianName] = useState("");
  const [guardianRelationship, setGuardianRelationship] = useState("Mãe");
  const [guardianCpf, setGuardianCpf] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [guardianEmail, setGuardianEmail] = useState("");
  const [guardianConsent, setGuardianConsent] = useState(false);

  // Estado de criação de aula e avaliação de múltipla escolha
  const [newLessonTitle, setNewLessonTitle] = useState("");
  const [newLessonModule, setNewLessonModule] = useState(
    "Módulo 2 • Harmonia e Escalas"
  );
  const [newLessonSummary, setNewLessonSummary] = useState("");
  const [newLessonExercises, setNewLessonExercises] = useState("");
  const [newLessonVideo, setNewLessonVideo] = useState(
    "https://www.youtube.com/embed/dQw4w9WgXcQ"
  );
  const [newLessonPdf, setNewLessonPdf] = useState("04-material-complementar.pdf");

  const [quizLessonId, setQuizLessonId] = useState<string>(INITIAL_LESSONS[0].id);
  const [questionPrompt, setQuestionPrompt] = useState("");
  const [opt0, setOpt0] = useState("");
  const [opt1, setOpt1] = useState("");
  const [opt2, setOpt2] = useState("");
  const [opt3, setOpt3] = useState("");
  const [correctOptionIndex, setCorrectOptionIndex] = useState<number>(0);

  // Respostas do aluno na avaliação atual
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>(
    {}
  );
  const [quizResult, setQuizResult] = useState<{
    lessonId: string;
    score: number;
    total: number;
    percentage: number;
  } | null>(null);

  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const role: UserRole | null = sessionUser?.role ?? null;

  const activeStudent = useMemo(() => {
    if (role === "student" && sessionUser?.studentId) {
      return (
        students.find((s) => s.id === sessionUser.studentId) ?? students[0]
      );
    }
    return students.find((s) => s.id === selectedStudentId) ?? students[0];
  }, [role, sessionUser, students, selectedStudentId]);

  const activeLesson = useMemo(
    () => lessons.find((l) => l.id === activeLessonId) ?? lessons[0],
    [lessons, activeLessonId]
  );

  const quizTargetLesson = useMemo(
    () => lessons.find((l) => l.id === quizLessonId) ?? lessons[0],
    [lessons, quizLessonId]
  );

  const pendingReschedules = useMemo(
    () => sessions.filter((s) => s.status === "pending_reschedule"),
    [sessions]
  );

  const studentAccess = useMemo(
    () => evaluateStudentFinancialAccess(activeStudent),
    [activeStudent]
  );

  const isNewStudentMinor = isMinorAge(newBirthDate);
  const isRegStudentMinor = isMinorAge(regBirthDate);

  function notify(msg: string) {
    setFeedbackBanner(msg);
  }

  function openStudentTutorial(studentId: string) {
    setStudentTab("dashboard");
    setTutorialStepIndex(0);
    setTutorialOpen(true);
    void studentId;
  }

  function handleFinishTutorial() {
    if (activeStudent) {
      setCompletedTutorialIds((prev) =>
        prev.includes(activeStudent.id) ? prev : [...prev, activeStudent.id]
      );
    }
    setTutorialOpen(false);
    notify("Tutorial concluído! Explore os módulos do portal à vontade.");
  }

  function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);

    const normalizedEmail = loginEmail.trim().toLowerCase();
    const found = accounts.find(
      (acc) =>
        acc.email.toLowerCase() === normalizedEmail &&
        acc.password === loginPassword
    );

    if (!found) {
      setAuthError("E-mail ou senha inválidos. Confira os dados ou cadastre-se.");
      return;
    }

    setSessionUser({
      email: found.email,
      role: found.role,
      studentId: found.studentId,
    });

    if (found.role === "admin") {
      setAdminTab("dashboard");
      notify("Bem-vindo, Professor! Painel administrativo carregado.");
    } else if (found.studentId) {
      setSelectedStudentId(found.studentId);
      setStudentTab("dashboard");
      setSelectedAnswers({});
      setQuizResult(null);

      const hasSeen = completedTutorialIds.includes(found.studentId);
      if (!hasSeen) {
        openStudentTutorial(found.studentId);
      } else {
        notify("Login realizado com sucesso no Portal do Aluno.");
      }
    }
  }

  function handleStudentRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);

    if (!regName.trim() || !regEmail.trim() || regPassword.length < 4) {
      setAuthError(
        "Preencha nome completo, e-mail e uma senha com pelo menos 4 caracteres."
      );
      return;
    }

    const normalizedEmail = regEmail.trim().toLowerCase();
    if (accounts.some((acc) => acc.email.toLowerCase() === normalizedEmail)) {
      setAuthError("Este e-mail já possui conta cadastrada. Faça login.");
      return;
    }

    if (isRegStudentMinor) {
      if (
        !regGuardianName.trim() ||
        !regGuardianCpf.trim() ||
        !regGuardianPhone.trim() ||
        !regGuardianConsent
      ) {
        setAuthError(
          "Para menores de 18 anos, informe os dados do responsável legal e aceite a LGPD."
        );
        return;
      }
    }

    const createdStudentId = `stu-${Date.now()}`;
    const nowIso = new Date().toISOString();
    const futureDueDate = "2026-12-20";

    const createdStudent: StudentProfile = {
      id: createdStudentId,
      fullName: regName.trim(),
      email: regEmail.trim(),
      phone: regPhone.trim() || "(11) 99999-0000",
      birthDate: regBirthDate,
      active: true,
      manualUnlock: false,
      lgpdConsentAt: nowIso,
      guardian: isRegStudentMinor
        ? {
            fullName: regGuardianName.trim(),
            relationship: regGuardianRel,
            cpf: regGuardianCpf.trim(),
            phone: regGuardianPhone.trim(),
            email: regGuardianEmail.trim() || regEmail.trim(),
            consentAccepted: true,
            consentAt: nowIso,
          }
        : undefined,
      tuitionAmount: 420,
      dueDate: futureDueDate,
      paid: false,
      unlockedLessonIds: [lessons[0]?.id ?? "lesson-1"],
      completedLessonIds: [],
      lastQuizScores: {},
    };

    setStudents((prev) => [...prev, createdStudent]);
    setAccounts((prev) => [
      ...prev,
      {
        email: normalizedEmail,
        password: regPassword,
        role: "student",
        studentId: createdStudentId,
      },
    ]);

    setSelectedStudentId(createdStudentId);
    setSessionUser({
      email: normalizedEmail,
      role: "student",
      studentId: createdStudentId,
    });
    setStudentTab("dashboard");
    setSelectedAnswers({});
    setQuizResult(null);

    setRegName("");
    setRegEmail("");
    setRegPassword("");
    setRegPhone("");
    setRegGuardianName("");
    setRegGuardianCpf("");
    setRegGuardianPhone("");
    setRegGuardianEmail("");
    setRegGuardianConsent(false);

    openStudentTutorial(createdStudentId);
  }

  function handleLogout() {
    setSessionUser(null);
    setTutorialOpen(false);
    setRescheduleTargetSession(null);
    setLoginPassword("");
    setAuthError(null);
    notify("Você saiu da sessão.");
  }

  // 1) Aulas concluídas por padrão -> ao desmarcar, exige reagendamento
  function handleUnmarkLessonSession(session: ClassSession) {
    setSessions((prev) =>
      prev.map((item) =>
        item.id === session.id
          ? { ...item, status: "pending_reschedule" }
          : item
      )
    );
    setRescheduleTargetSession({ ...session, status: "pending_reschedule" });
    setRescheduleDate("2026-12-08");
    setRescheduleTime(session.time || "19:00");
    setRescheduleNote("");
    notify(
      `Aula "${session.title}" desmarcada. Escolha uma data para reagendar ou ela ficará pendente no aviso de reagendamento.`
    );
  }

  function handleConfirmReschedule(e: React.FormEvent) {
    e.preventDefault();
    if (!rescheduleTargetSession) return;

    setSessions((prev) =>
      prev.map((item) =>
        item.id === rescheduleTargetSession.id
          ? {
              ...item,
              date: rescheduleDate,
              time: rescheduleTime,
              status: "rescheduled",
              rescheduleNote:
                rescheduleNote.trim() ||
                `Reagendada para ${formatDateBR(rescheduleDate)} às ${rescheduleTime}`,
            }
          : item
      )
    );
    const title = rescheduleTargetSession.title;
    setRescheduleTargetSession(null);
    notify(
      `Aula "${title}" reagendada para ${formatDateBR(rescheduleDate)} às ${rescheduleTime}.`
    );
  }

  // 2) Cadastro de aluno pelo professor com validação LGPD para menores de 18 anos
  function handleCreateStudent(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) {
      notify("Preencha nome completo e e-mail do aluno.");
      return;
    }

    if (isNewStudentMinor) {
      if (
        !guardianName.trim() ||
        !guardianCpf.trim() ||
        !guardianPhone.trim() ||
        !guardianConsent
      ) {
        notify(
          "Aluno menor de 18 anos: preencha os dados do responsável legal e marque o aceite LGPD."
        );
        return;
      }
    }

    const createdId = `stu-${Date.now()}`;
    const nowIso = new Date().toISOString();

    const newStudent: StudentProfile = {
      id: createdId,
      fullName: newName.trim(),
      email: newEmail.trim(),
      phone: newPhone.trim() || "(11) 99999-0000",
      birthDate: newBirthDate,
      active: true,
      manualUnlock: false,
      lgpdConsentAt: nowIso,
      guardian: isNewStudentMinor
        ? {
            fullName: guardianName.trim(),
            relationship: guardianRelationship,
            cpf: guardianCpf.trim(),
            phone: guardianPhone.trim(),
            email: guardianEmail.trim() || newEmail.trim(),
            consentAccepted: true,
            consentAt: nowIso,
          }
        : undefined,
      tuitionAmount: Number(newTuitionAmount) || 400,
      dueDate: newDueDate,
      paid: false,
      unlockedLessonIds: [lessons[0]?.id ?? "lesson-1"],
      completedLessonIds: [],
      lastQuizScores: {},
    };

    setStudents((prev) => [...prev, newStudent]);
    setAccounts((prev) => [
      ...prev,
      {
        email: newEmail.trim().toLowerCase(),
        password: DEFAULT_STUDENT_PASS,
        role: "student",
        studentId: createdId,
      },
    ]);
    setSelectedStudentId(createdId);

    setNewName("");
    setNewEmail("");
    setNewPhone("");
    setGuardianName("");
    setGuardianCpf("");
    setGuardianPhone("");
    setGuardianEmail("");
    setGuardianConsent(false);

    notify(
      `Aluno ${newStudent.fullName} cadastrado (senha padrão: ${DEFAULT_STUDENT_PASS})${isNewStudentMinor ? " com responsável legal e consentimento LGPD" : ""}.`
    );
  }

  // 3) Criação de aula e perguntas objetivas com gabarito
  function handleCreateLesson(e: React.FormEvent) {
    e.preventDefault();
    if (!newLessonTitle.trim()) return;

    const newLesson: LessonItem = {
      id: `lesson-${Date.now()}`,
      moduleTitle: newLessonModule.trim() || "Módulo Extra",
      title: newLessonTitle.trim(),
      orderIndex: lessons.length + 1,
      summary:
        newLessonSummary.trim() ||
        "Resumo técnico da aula de contrabaixo e aplicação prática.",
      exercises:
        newLessonExercises.trim() ||
        "Pratique o exercício principal com metrônomo por 15 minutos.",
      videoUrl: newLessonVideo.trim() || "https://www.youtube.com/embed/dQw4w9WgXcQ",
      pdfName: newLessonPdf.trim() || "material-aula.pdf",
      questions: [],
    };

    setLessons((prev) => [...prev, newLesson]);
    setQuizLessonId(newLesson.id);
    setNewLessonTitle("");
    setNewLessonSummary("");
    setNewLessonExercises("");
    notify(`Aula "${newLesson.title}" adicionada ao curso.`);
  }

  function handleAddQuizQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (
      !questionPrompt.trim() ||
      !opt0.trim() ||
      !opt1.trim() ||
      !opt2.trim() ||
      !opt3.trim()
    ) {
      notify("Preencha o enunciado e as 4 alternativas da questão.");
      return;
    }

    const question: QuizQuestion = {
      id: `q-${Date.now()}`,
      prompt: questionPrompt.trim(),
      options: [opt0.trim(), opt1.trim(), opt2.trim(), opt3.trim()],
      correctIndex: correctOptionIndex,
    };

    setLessons((prev) =>
      prev.map((l) =>
        l.id === quizLessonId
          ? { ...l, questions: [...l.questions, question] }
          : l
      )
    );

    setQuestionPrompt("");
    setOpt0("");
    setOpt1("");
    setOpt2("");
    setOpt3("");
    setCorrectOptionIndex(0);
    notify(`Questão adicionada à avaliação da aula "${quizTargetLesson.title}".`);
  }

  // 4) Correção automática no Portal do Aluno + botão de refazer teste
  function handleGradeQuiz(lesson: LessonItem) {
    if (lesson.questions.length === 0) return;

    let score = 0;
    for (const q of lesson.questions) {
      if (selectedAnswers[q.id] === q.correctIndex) {
        score += 1;
      }
    }

    const total = lesson.questions.length;
    const percentage = Math.round((score / total) * 100);

    setQuizResult({
      lessonId: lesson.id,
      score,
      total,
      percentage,
    });

    setStudents((prev) =>
      prev.map((s) =>
        s.id === activeStudent.id
          ? {
              ...s,
              lastQuizScores: {
                ...s.lastQuizScores,
                [lesson.id]: { score, total, percentage },
              },
            }
          : s
      )
    );
  }

  function handleRetakeQuiz() {
    setSelectedAnswers({});
    setQuizResult(null);
  }

  function handleCompleteAndUnlockNext(currentIndex: number) {
    const currentLesson = lessons[currentIndex];
    const nextLesson = lessons[currentIndex + 1];
    if (!currentLesson) return;

    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== activeStudent.id) return s;
        const completedSet = new Set([
          ...s.completedLessonIds,
          currentLesson.id,
        ]);
        const unlockedSet = new Set([
          ...s.unlockedLessonIds,
          currentLesson.id,
          ...(nextLesson ? [nextLesson.id] : []),
        ]);
        return {
          ...s,
          completedLessonIds: Array.from(completedSet),
          unlockedLessonIds: Array.from(unlockedSet),
        };
      })
    );

    if (nextLesson) {
      setActiveLessonId(nextLesson.id);
      setSelectedAnswers({});
      setQuizResult(null);
      notify(
        `"${currentLesson.title}" concluída! Próxima aula "${nextLesson.title}" liberada.`
      );
    } else {
      notify(`"${currentLesson.title}" concluída!`);
    }
  }

  // 5) Financeiro: valor, vencimento, baixa manual, bloqueio após 7 dias e liberação manual
  function handleUpdateTuition(
    studentId: string,
    amount: number,
    dueDate: string
  ) {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              tuitionAmount: amount,
              dueDate,
              paid: false,
              manualUnlock: false,
            }
          : s
      )
    );
    notify("Valor e data de vencimento atualizados para o aluno.");
  }

  function handleMarkPaid(studentId: string) {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              paid: true,
              paidAt: new Date().toISOString(),
              manualUnlock: false,
            }
          : s
      )
    );
    notify("Pagamento registrado manualmente. Acesso do aluno regularizado.");
  }

  function handleManualUnlock(studentId: string) {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId ? { ...s, manualUnlock: true } : s
      )
    );
    notify("Acesso do aluno liberado manualmente pelo professor.");
  }

  const totalReceivable = students.reduce((acc, s) => acc + s.tuitionAmount, 0);
  const totalReceived = students
    .filter((s) => s.paid)
    .reduce((acc, s) => acc + s.tuitionAmount, 0);
  const blockedCount = students.filter(
    (s) => evaluateStudentFinancialAccess(s).isBlocked
  ).length;

  const closeToast = useCallback(() => setFeedbackBanner(null), []);

  const isBlockedStudentView = role === "student" && studentAccess.isBlocked;
  const navItems: NavItem<string>[] =
    role === "admin"
      ? ADMIN_NAV
      : role === "student" && !isBlockedStudentView
        ? STUDENT_NAV
        : [];
  const activeNavId = role === "admin" ? adminTab : studentTab;
  const [pageTitle, pageSubtitle] =
    role === "admin"
      ? ADMIN_TITLES[adminTab]
      : role === "student"
        ? isBlockedStudentView
          ? ["Acesso bloqueado", "Regularize a mensalidade para voltar às aulas."]
          : studentTab === "dashboard"
            ? [
                `Olá, ${activeStudent.fullName.split(" ")[0]}`,
                STUDENT_TITLES.dashboard[1],
              ]
            : STUDENT_TITLES[studentTab]
        : ["Entrar ou criar conta", "Acesse como Professor ou crie sua conta de Aluno."];

  function selectNav(id: string) {
    if (role === "admin") setAdminTab(id as AdminTab);
    else setStudentTab(id as StudentTab);
  }

  const receivedRatio = totalReceivable > 0 ? totalReceived / totalReceivable : 0;
  const lessonRatio =
    lessons.length > 0 ? activeStudent.completedLessonIds.length / lessons.length : 0;

  const currentTutorialStep =
    STUDENT_TUTORIAL_STEPS[tutorialStepIndex] ?? STUDENT_TUTORIAL_STEPS[0];

  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* Fundo com cores suaves — é o que o vidro desfoca */}
      <div aria-hidden>
        <div className="orb orb-a" />
        <div className="orb orb-b" />
        <div className="orb orb-c" />
      </div>

      <Toast
        message={feedbackBanner}
        onClose={closeToast}
        tone={
          feedbackBanner && /^(Preencha|Aluno menor de 18)|desmarcada\./.test(feedbackBanner)
            ? "warning"
            : "success"
        }
      />

      {/* ============ Barra superior flutuante de vidro ============ */}
      <header className="sticky top-3 z-40 mx-auto max-w-[1280px] px-3 pt-[max(0px,env(safe-area-inset-top))] sm:px-6">
        <div className="glass flex h-14 items-center justify-between gap-3 rounded-[22px] pl-3 pr-2.5">
          <div className="flex min-w-0 items-center gap-3">
            <IconTile icon={Music2} tone="indigo" size="md" />
            <div className="min-w-0 leading-tight">
              <h1 className="truncate text-[15px] font-semibold tracking-apple">
                Contrabaixo Studio
              </h1>
              <p className="hidden truncate text-[12px] text-label-2 sm:block">
                {!sessionUser
                  ? "Autenticação simulada • Admin e Aluno"
                  : role === "admin"
                    ? `Painel do Professor (Admin) • ${sessionUser.email}`
                    : `Portal do Aluno • ${activeStudent.fullName}`}
              </p>
            </div>
          </div>

          {sessionUser ? (
            <div className="flex items-center gap-2">
              {role === "student" && !isBlockedStudentView && (
                <Button
                  size="sm"
                  variant="gray"
                  icon={HelpCircle}
                  onClick={() => openStudentTutorial(activeStudent.id)}
                >
                  Tutorial
                </Button>
              )}
              <Button
                size="sm"
                variant="gray"
                icon={LogOut}
                onClick={handleLogout}
              >
                Sair
              </Button>
            </div>
          ) : (
            <Badge tone="blue">Modo Simulado</Badge>
          )}
        </div>
      </header>

      <div className="relative z-10 mx-auto flex max-w-[1280px] gap-6 px-3 pb-32 pt-5 sm:px-6 lg:pb-12">
        {/* ============ Sidebar (desktop) ============ */}
        {sessionUser && navItems.length > 0 && (
          <aside className="hidden w-[284px] shrink-0 lg:block">
            <nav
              aria-label="Navegação principal"
              className="glass sticky top-[88px] rounded-[26px] p-2.5"
            >
              <p className="eyebrow px-3 pb-2 pt-2">
                {role === "admin" ? "Professor" : "Aluno"}
              </p>
              <ul className="space-y-1">
                {navItems.map((item) => {
                  const active = activeNavId === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => selectNav(item.id)}
                        aria-current={active ? "page" : undefined}
                        className={clsx(
                          "flex w-full items-center gap-3 rounded-[16px] px-2.5 py-2 text-left text-[14.5px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/50",
                          active
                            ? "bg-fill/15 text-label"
                            : "text-label-2 hover:bg-fill/10 hover:text-label"
                        )}
                      >
                        <IconTile icon={item.icon} tone={item.tone} size="md" />
                        <span className="flex-1">{item.label}</span>
                        {active && (
                          <ChevronRight className="h-4 w-4 text-label-3" strokeWidth={2.2} />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>
        )}

        {/* ============ Conteúdo ============ */}
        <main className="min-w-0 flex-1 space-y-5">
          {sessionUser && (
            <div className="flex flex-wrap items-end justify-between gap-3 px-1">
              <div>
                <h2 className="title-large">{pageTitle}</h2>
                <p className="mt-1.5 text-[15px] text-label-2">{pageSubtitle}</p>
              </div>
            </div>
          )}

          {/* ==================== TELA DE LOGIN & CADASTRO ==================== */}
          {!sessionUser && (
            <div className="mx-auto max-w-xl space-y-5 pt-2">
              <div className="px-1 text-center sm:text-left">
                <h2 className="title-large">{pageTitle}</h2>
                <p className="mt-1.5 text-[15px] text-label-2">{pageSubtitle}</p>
              </div>

              <GlassCard className="space-y-5">
                <Segmented<AuthMode>
                  ariaLabel="Modo de autenticação"
                  value={authMode}
                  onChange={(mode) => {
                    setAuthMode(mode);
                    setAuthError(null);
                  }}
                  options={[
                    { value: "login", label: "Entrar" },
                    { value: "register", label: "Cadastrar aluno" },
                  ]}
                />

                {authError && (
                  <div className="animate-rise flex items-start gap-3 rounded-[20px] bg-ios-red/12 p-3.5 text-[13.5px] text-ink-red ring-1 ring-ios-red/25">
                    <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>{authError}</p>
                  </div>
                )}

                {authMode === "login" ? (
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <Field label="E-mail">
                      <input
                        type="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="seu@email.com"
                        className="field"
                        required
                      />
                    </Field>
                    <Field label="Senha">
                      <input
                        type="password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="field"
                        required
                      />
                    </Field>

                    <Button type="submit" block>
                      Acessar plataforma
                    </Button>

                    <div className="space-y-2.5 border-t border-sep pt-4">
                      <p className="text-[12px] font-medium text-label-2">
                        Atalhos de teste (autenticação simulada):
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="gray"
                          onClick={() => {
                            setLoginEmail(ADMIN_EMAIL);
                            setLoginPassword(ADMIN_PASS);
                            setAuthError(null);
                          }}
                        >
                          Preencher Admin ({ADMIN_PASS})
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="gray"
                          onClick={() => {
                            setLoginEmail(students[0].email);
                            setLoginPassword(DEFAULT_STUDENT_PASS);
                            setAuthError(null);
                          }}
                        >
                          Preencher Aluno ({DEFAULT_STUDENT_PASS})
                        </Button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleStudentRegisterSubmit} className="space-y-4">
                    <SectionTitle hint="Novos cadastros entram como Aluno e abrem o tutorial no 1º acesso.">
                      Criar conta de aluno
                    </SectionTitle>

                    <Field label="Nome completo">
                      <input
                        type="text"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Ex.: Lucas Ferreira"
                        className="field"
                        required
                      />
                    </Field>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="E-mail">
                        <input
                          type="email"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="lucas@email.com"
                          className="field"
                          required
                        />
                      </Field>
                      <Field label="Senha">
                        <input
                          type="password"
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="Mínimo 4 caracteres"
                          className="field"
                          required
                        />
                      </Field>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Data de nascimento">
                        <input
                          type="date"
                          value={regBirthDate}
                          onChange={(e) => setRegBirthDate(e.target.value)}
                          className="field"
                          required
                        />
                      </Field>
                      <Field label="Telefone">
                        <input
                          type="text"
                          value={regPhone}
                          onChange={(e) => setRegPhone(e.target.value)}
                          placeholder="(11) 99999-0000"
                          className="field"
                        />
                      </Field>
                    </div>

                    {isRegStudentMinor && (
                      <div className="animate-rise space-y-3 rounded-[22px] bg-ios-orange/10 p-4 ring-1 ring-ios-orange/25">
                        <div className="flex items-center gap-2.5">
                          <IconTile icon={ShieldCheck} tone="orange" size="sm" />
                          <p className="text-[13px] font-semibold text-ink-orange">
                            Menor de 18 anos — Responsável Legal (LGPD)
                          </p>
                        </div>
                        <input
                          type="text"
                          placeholder="Nome do responsável legal"
                          aria-label="Nome do responsável legal"
                          value={regGuardianName}
                          onChange={(e) => setRegGuardianName(e.target.value)}
                          className="field"
                        />
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          <input
                            type="text"
                            placeholder="Parentesco (Ex.: Mãe, Pai)"
                            aria-label="Parentesco"
                            value={regGuardianRel}
                            onChange={(e) => setRegGuardianRel(e.target.value)}
                            className="field"
                          />
                          <input
                            type="text"
                            placeholder="CPF do responsável"
                            aria-label="CPF do responsável"
                            value={regGuardianCpf}
                            onChange={(e) => setRegGuardianCpf(e.target.value)}
                            className="field"
                          />
                        </div>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          <input
                            type="text"
                            placeholder="Telefone do responsável"
                            aria-label="Telefone do responsável"
                            value={regGuardianPhone}
                            onChange={(e) => setRegGuardianPhone(e.target.value)}
                            className="field"
                          />
                          <input
                            type="email"
                            placeholder="E-mail do responsável"
                            aria-label="E-mail do responsável"
                            value={regGuardianEmail}
                            onChange={(e) => setRegGuardianEmail(e.target.value)}
                            className="field"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-4 rounded-[16px] bg-fill/10 px-3.5 py-3">
                          <span className="text-[13px] leading-snug">
                            Confirmo o consentimento do responsável legal para
                            tratamento de dados do menor nos termos da LGPD.
                          </span>
                          <Switch
                            checked={regGuardianConsent}
                            onChange={setRegGuardianConsent}
                            label="Consentimento LGPD do responsável"
                          />
                        </div>
                      </div>
                    )}

                    <Button type="submit" variant="success" block icon={UserPlus}>
                      Cadastrar e iniciar tutorial
                    </Button>
                  </form>
                )}
              </GlassCard>
            </div>
          )}

          {/* ==================== TUTORIAL RÁPIDO DO ALUNO (1º ACESSO) ==================== */}
          <Sheet
            open={role === "student" && tutorialOpen}
            onClose={handleFinishTutorial}
            title={currentTutorialStep.title}
            subtitle={currentTutorialStep.moduleLabel}
          >
            <div className="space-y-5">
              <div className="flex items-start gap-3.5 rounded-[22px] bg-fill/10 p-4">
                <IconTile
                  icon={currentTutorialStep.icon}
                  tone={currentTutorialStep.tone}
                  size="lg"
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <p className="text-[14.5px] leading-relaxed">
                    {currentTutorialStep.description}
                  </p>
                  <p className="text-[12.5px] font-medium text-label-2">
                    Dica: {currentTutorialStep.tip}
                  </p>
                </div>
              </div>

              {/* Indicador de etapas */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {STUDENT_TUTORIAL_STEPS.map((st, idx) => (
                    <button
                      key={st.id}
                      type="button"
                      aria-label={`Ir para passo ${idx + 1}: ${st.title}`}
                      onClick={() => {
                        setTutorialStepIndex(idx);
                        if (!isBlockedStudentView) {
                          setStudentTab(st.targetTab);
                        }
                      }}
                      className={clsx(
                        "h-2 rounded-full transition-all",
                        idx === tutorialStepIndex
                          ? "w-6 bg-ios-blue"
                          : "w-2 bg-fill/25 hover:bg-fill/40"
                      )}
                    />
                  ))}
                </div>
                <span className="text-[12px] font-medium text-label-2 tabular-nums">
                  {tutorialStepIndex + 1} / {STUDENT_TUTORIAL_STEPS.length}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <Button
                  type="button"
                  size="sm"
                  variant="gray"
                  onClick={handleFinishTutorial}
                >
                  Pular tutorial
                </Button>

                <div className="flex items-center gap-2">
                  {tutorialStepIndex > 0 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="gray"
                      onClick={() => {
                        const prevIdx = tutorialStepIndex - 1;
                        setTutorialStepIndex(prevIdx);
                        if (!isBlockedStudentView) {
                          setStudentTab(STUDENT_TUTORIAL_STEPS[prevIdx].targetTab);
                        }
                      }}
                    >
                      Anterior
                    </Button>
                  )}

                  {tutorialStepIndex < STUDENT_TUTORIAL_STEPS.length - 1 ? (
                    <Button
                      type="button"
                      size="sm"
                      icon={Sparkles}
                      onClick={() => {
                        const nextIdx = tutorialStepIndex + 1;
                        setTutorialStepIndex(nextIdx);
                        if (!isBlockedStudentView) {
                          setStudentTab(STUDENT_TUTORIAL_STEPS[nextIdx].targetTab);
                        }
                      }}
                    >
                      Próximo módulo
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant="success"
                      icon={Check}
                      onClick={handleFinishTutorial}
                    >
                      Concluir tutorial
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </Sheet>

          {/* Aviso persistente de reagendamento pendente (apenas para Admin) */}
          {role === "admin" && pendingReschedules.length > 0 && (
            <div className="glass animate-rise flex flex-wrap items-center gap-3.5 rounded-[24px] p-4 pr-4">
              <IconTile icon={TriangleAlert} tone="orange" size="md" />
              <p className="min-w-0 flex-1 basis-56 text-[14px] leading-snug">
                <strong className="font-semibold">Atenção:</strong> você possui{" "}
                <strong className="font-semibold">{pendingReschedules.length}</strong>{" "}
                {pendingReschedules.length === 1
                  ? "aula desmarcada aguardando reagendamento"
                  : "aulas desmarcadas aguardando reagendamento"}
                .
              </p>
              <Button
                size="sm"
                onClick={() => {
                  setAdminTab("schedule");
                  setRescheduleTargetSession(pendingReschedules[0]);
                }}
              >
                Reagendar agora
              </Button>
            </div>
          )}

          {/* Sheet de reagendamento imediato ao desmarcar aula */}
          <Sheet
            open={!!rescheduleTargetSession}
            onClose={() => setRescheduleTargetSession(null)}
            title="Reagendar aula"
            subtitle={rescheduleTargetSession?.title}
          >
            <form onSubmit={handleConfirmReschedule} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Nova data">
                  <input
                    type="date"
                    value={rescheduleDate}
                    onChange={(e) => setRescheduleDate(e.target.value)}
                    className="field"
                    required
                  />
                </Field>
                <Field label="Horário">
                  <input
                    type="time"
                    value={rescheduleTime}
                    onChange={(e) => setRescheduleTime(e.target.value)}
                    className="field"
                    required
                  />
                </Field>
              </div>
              <Field label="Observação">
                <input
                  type="text"
                  placeholder="Ex.: Ajuste de agenda"
                  value={rescheduleNote}
                  onChange={(e) => setRescheduleNote(e.target.value)}
                  className="field"
                />
              </Field>
              <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
                <Button
                  variant="gray"
                  onClick={() => setRescheduleTargetSession(null)}
                >
                  Reagendar depois
                </Button>
                <Button type="submit" icon={Check}>
                  Confirmar reagendamento
                </Button>
              </div>
            </form>
          </Sheet>

          {/* ==================== VISÃO DO PROFESSOR ==================== */}
          {role === "admin" && (
            <div className="space-y-5">
              {adminTab === "dashboard" && (
                <>
                  <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                    <StatCard
                      icon={Users}
                      tone="indigo"
                      label="Alunos ativos"
                      value={students.filter((s) => s.active).length}
                    />
                    <StatCard
                      icon={Wallet}
                      tone="green"
                      label="Recebido no mês"
                      value={formatBRL(totalReceived)}
                      valueClassName="!text-[28px] text-ink-green"
                      hint={`de ${formatBRL(totalReceivable)} previstos`}
                    />
                    <StatCard
                      icon={Clock}
                      tone="orange"
                      label="Reagendamentos pendentes"
                      value={pendingReschedules.length}
                      valueClassName="text-ink-orange"
                    />
                    <StatCard
                      icon={Lock}
                      tone="red"
                      label="Bloqueados (> 7d atraso)"
                      value={blockedCount}
                      valueClassName="text-ink-red"
                    />
                  </div>

                  <div className="grid gap-4 lg:grid-cols-3">
                    <GroupedList className="lg:col-span-2">
                      <div className="px-5 pb-3 pt-5">
                        <h3 className="text-[17px] font-semibold tracking-apple">
                          Situação dos alunos
                        </h3>
                      </div>
                      {students.map((s) => {
                        const fin = evaluateStudentFinancialAccess(s);
                        return (
                          <Row
                            key={s.id}
                            icon={UserRound}
                            tone={TONE_MAP[fin.tone]}
                            title={s.fullName}
                            subtitle={`${formatBRL(s.tuitionAmount)} • vence ${formatDateBR(s.dueDate)}`}
                            trailing={<Badge tone={TONE_MAP[fin.tone]}>{fin.label}</Badge>}
                          />
                        );
                      })}
                    </GroupedList>

                    <GlassCard className="flex flex-col items-center justify-center gap-4 text-center">
                      <ProgressRing value={receivedRatio} tone="green" size={148} stroke={16}>
                        <div>
                          <p className="text-[30px] font-bold leading-none tracking-[-0.03em] tabular-nums">
                            {Math.round(receivedRatio * 100)}%
                          </p>
                          <p className="mt-1 text-[11px] font-medium text-label-2">recebido</p>
                        </div>
                      </ProgressRing>
                      <p className="text-[13px] leading-snug text-label-2">
                        {formatBRL(totalReceived)} de {formatBRL(totalReceivable)} previstos
                        este mês.
                      </p>
                    </GlassCard>
                  </div>
                </>
              )}

              {adminTab === "students" && (
                <div className="grid gap-5 lg:grid-cols-12">
                  <GlassCard className="lg:col-span-5">
                    <form onSubmit={handleCreateStudent} className="space-y-4">
                      <SectionTitle hint="Menores de 18 anos exigem responsável legal e aceite LGPD.">
                        Cadastrar aluno
                      </SectionTitle>
                      <Field label="Nome completo">
                        <input
                          type="text"
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          className="field"
                          placeholder="Ex.: Pedro Almeida"
                          required
                        />
                      </Field>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Field label="E-mail">
                          <input
                            type="email"
                            value={newEmail}
                            onChange={(e) => setNewEmail(e.target.value)}
                            className="field"
                            placeholder="aluno@email.com"
                            required
                          />
                        </Field>
                        <Field label="Data de nascimento">
                          <input
                            type="date"
                            value={newBirthDate}
                            onChange={(e) => setNewBirthDate(e.target.value)}
                            className="field"
                            required
                          />
                        </Field>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="Telefone" className="col-span-2">
                          <input
                            type="text"
                            value={newPhone}
                            onChange={(e) => setNewPhone(e.target.value)}
                            className="field"
                            placeholder="(11) 9..."
                          />
                        </Field>
                        <Field label="Mensalidade (R$)">
                          <input
                            type="number"
                            value={newTuitionAmount}
                            onChange={(e) => setNewTuitionAmount(e.target.value)}
                            className="field"
                          />
                        </Field>
                        <Field label="Vencimento">
                          <input
                            type="date"
                            value={newDueDate}
                            onChange={(e) => setNewDueDate(e.target.value)}
                            className="field"
                          />
                        </Field>
                      </div>

                      {isNewStudentMinor && (
                        <div className="animate-rise space-y-3 rounded-[22px] bg-ios-orange/10 p-4 ring-1 ring-ios-orange/25">
                          <div className="flex items-center gap-2.5">
                            <IconTile icon={ShieldCheck} tone="orange" size="sm" />
                            <p className="text-[13px] font-semibold text-ink-orange">
                              Menor de 18 anos detectado — Responsável Legal (LGPD)
                            </p>
                          </div>
                          <input
                            type="text"
                            placeholder="Nome do responsável legal"
                            aria-label="Nome do responsável legal"
                            value={guardianName}
                            onChange={(e) => setGuardianName(e.target.value)}
                            className="field"
                          />
                          <div className="grid gap-2.5 sm:grid-cols-2">
                            <input
                              type="text"
                              placeholder="Parentesco"
                              aria-label="Parentesco (Ex.: Mãe, Pai)"
                              value={guardianRelationship}
                              onChange={(e) => setGuardianRelationship(e.target.value)}
                              className="field"
                            />
                            <input
                              type="text"
                              placeholder="CPF"
                              aria-label="CPF do responsável"
                              value={guardianCpf}
                              onChange={(e) => setGuardianCpf(e.target.value)}
                              className="field"
                            />
                          </div>
                          <div className="grid gap-2.5 sm:grid-cols-2">
                            <input
                              type="text"
                              placeholder="Telefone"
                              aria-label="Telefone do responsável"
                              value={guardianPhone}
                              onChange={(e) => setGuardianPhone(e.target.value)}
                              className="field"
                            />
                            <input
                              type="email"
                              placeholder="E-mail"
                              aria-label="E-mail do responsável"
                              value={guardianEmail}
                              onChange={(e) => setGuardianEmail(e.target.value)}
                              className="field"
                            />
                          </div>
                          <div className="flex items-center justify-between gap-4 rounded-[16px] bg-fill/10 px-3.5 py-3">
                            <span className="text-[13px] leading-snug">
                              Confirmo o consentimento do responsável legal para
                              tratamento de dados do menor nos termos da LGPD.
                            </span>
                            <Switch
                              checked={guardianConsent}
                              onChange={setGuardianConsent}
                              label="Consentimento LGPD do responsável"
                            />
                          </div>
                        </div>
                      )}

                      <Button type="submit" block icon={Plus}>
                        Salvar aluno
                      </Button>
                    </form>
                  </GlassCard>

                  <div className="space-y-3 lg:col-span-7">
                    {students.map((s) => {
                      const minor = isMinorAge(s.birthDate);
                      const fin = evaluateStudentFinancialAccess(s);
                      return (
                        <GlassCard key={s.id} className="!p-5">
                          <div className="flex flex-wrap items-start gap-3.5">
                            <IconTile icon={UserRound} tone={minor ? "orange" : "indigo"} size="lg" />
                            <div className="min-w-0 flex-1 basis-48">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-[16px] font-semibold tracking-apple">
                                  {s.fullName}
                                </h3>
                                {minor && <Badge tone="orange">Menor • LGPD</Badge>}
                              </div>
                              <p className="mt-0.5 text-[13px] text-label-2">
                                {s.email} • Nasc.: {formatDateBR(s.birthDate)}
                              </p>
                            </div>
                            <Badge tone={TONE_MAP[fin.tone]}>{fin.label}</Badge>
                          </div>

                          {s.guardian && (
                            <div className="mt-4 flex items-start gap-3 rounded-[18px] bg-fill/10 p-3.5">
                              <IconTile icon={ShieldCheck} tone="green" size="sm" />
                              <p className="text-[13px] leading-snug text-label-2">
                                <strong className="font-semibold text-label">Responsável:</strong>{" "}
                                {s.guardian.fullName} ({s.guardian.relationship}) • CPF{" "}
                                {s.guardian.cpf} • {s.guardian.phone}
                              </p>
                            </div>
                          )}
                        </GlassCard>
                      );
                    })}
                  </div>
                </div>
              )}

              {adminTab === "courses" && (
                <div className="grid gap-5 lg:grid-cols-12">
                  <GlassCard className="lg:col-span-6">
                    <form onSubmit={handleCreateLesson} className="space-y-3.5">
                      <SectionTitle>Nova aula</SectionTitle>
                      <Field label="Módulo">
                        <input
                          type="text"
                          value={newLessonModule}
                          onChange={(e) => setNewLessonModule(e.target.value)}
                          placeholder="Módulo"
                          className="field"
                        />
                      </Field>
                      <Field label="Título da aula">
                        <input
                          type="text"
                          value={newLessonTitle}
                          onChange={(e) => setNewLessonTitle(e.target.value)}
                          placeholder="Ex.: Aula 04 — Slap Básico"
                          className="field"
                          required
                        />
                      </Field>
                      <Field label="Resumo do conteúdo">
                        <textarea
                          rows={2}
                          value={newLessonSummary}
                          onChange={(e) => setNewLessonSummary(e.target.value)}
                          placeholder="Resumo do conteúdo"
                          className="field"
                        />
                      </Field>
                      <Field label="Exercícios práticos">
                        <textarea
                          rows={2}
                          value={newLessonExercises}
                          onChange={(e) => setNewLessonExercises(e.target.value)}
                          placeholder="Exercícios práticos"
                          className="field"
                        />
                      </Field>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Field label="Link do vídeo">
                          <input
                            type="text"
                            value={newLessonVideo}
                            onChange={(e) => setNewLessonVideo(e.target.value)}
                            placeholder="Link do vídeo"
                            className="field"
                          />
                        </Field>
                        <Field label="Arquivo PDF">
                          <input
                            type="text"
                            value={newLessonPdf}
                            onChange={(e) => setNewLessonPdf(e.target.value)}
                            placeholder="Arquivo PDF"
                            className="field"
                          />
                        </Field>
                      </div>
                      <Button type="submit" block icon={Plus}>
                        Criar aula
                      </Button>
                    </form>
                  </GlassCard>

                  <GlassCard className="lg:col-span-6">
                    <form onSubmit={handleAddQuizQuestion} className="space-y-3.5">
                      <SectionTitle hint="A correção do aluno é automática a partir do gabarito.">
                        Avaliação de múltipla escolha
                      </SectionTitle>
                      <Field label="Aula vinculada">
                        <select
                          value={quizLessonId}
                          onChange={(e) => setQuizLessonId(e.target.value)}
                          className="field"
                        >
                          {lessons.map((l) => (
                            <option key={l.id} value={l.id}>
                              {l.title} ({l.questions.length} questões)
                            </option>
                          ))}
                        </select>
                      </Field>

                      <Field label="Pergunta">
                        <input
                          type="text"
                          value={questionPrompt}
                          onChange={(e) => setQuestionPrompt(e.target.value)}
                          placeholder="Pergunta de múltipla escolha"
                          className="field"
                          required
                        />
                      </Field>

                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {[
                          { idx: 0, val: opt0, set: setOpt0, label: "Opção A" },
                          { idx: 1, val: opt1, set: setOpt1, label: "Opção B" },
                          { idx: 2, val: opt2, set: setOpt2, label: "Opção C" },
                          { idx: 3, val: opt3, set: setOpt3, label: "Opção D" },
                        ].map((opt) => (
                          <input
                            key={opt.idx}
                            type="text"
                            value={opt.val}
                            onChange={(e) => opt.set(e.target.value)}
                            placeholder={opt.label}
                            aria-label={opt.label}
                            className="field"
                            required
                          />
                        ))}
                      </div>

                      <div>
                        <p className="mb-1.5 px-1 text-[12px] font-medium text-label-2">
                          Alternativa correta (gabarito)
                        </p>
                        <Segmented<number>
                          ariaLabel="Alternativa correta"
                          value={correctOptionIndex}
                          onChange={setCorrectOptionIndex}
                          options={[
                            { value: 0, label: "A" },
                            { value: 1, label: "B" },
                            { value: 2, label: "C" },
                            { value: 3, label: "D" },
                          ]}
                        />
                      </div>

                      <Button type="submit" variant="success" block icon={Plus}>
                        Adicionar questão ao gabarito
                      </Button>
                    </form>
                  </GlassCard>

                  <GroupedList className="lg:col-span-12">
                    <div className="px-5 pb-3 pt-5">
                      <h3 className="text-[17px] font-semibold tracking-apple">
                        Aulas do curso
                      </h3>
                    </div>
                    {lessons.map((l) => (
                      <Row
                        key={l.id}
                        icon={PlayCircle}
                        tone="purple"
                        title={l.title}
                        subtitle={l.moduleTitle}
                        trailing={
                          <Badge tone={l.questions.length > 0 ? "blue" : "gray"}>
                            {l.questions.length}{" "}
                            {l.questions.length === 1 ? "questão" : "questões"}
                          </Badge>
                        }
                      />
                    ))}
                  </GroupedList>
                </div>
              )}

              {adminTab === "schedule" && (
                <GroupedList>
                  {sessions.map((sess) => {
                    const stu = students.find((s) => s.id === sess.studentId);
                    const isPending = sess.status === "pending_reschedule";
                    const b = sessionBadge(sess.status);
                    return (
                      <Row
                        key={sess.id}
                        icon={isPending ? Clock : Check}
                        tone={isPending ? "orange" : sess.status === "rescheduled" ? "blue" : "green"}
                        title={sess.title}
                        subtitle={`Aluno: ${stu?.fullName ?? sess.studentId} • Data: ${formatDateBR(sess.date)} às ${sess.time}${sess.rescheduleNote ? ` • ${sess.rescheduleNote}` : ""}`}
                        trailing={
                          <>
                            <Badge tone={b.tone}>{b.label}</Badge>
                            {!isPending ? (
                              <Button
                                size="sm"
                                variant="gray"
                                onClick={() => handleUnmarkLessonSession(sess)}
                              >
                                Desmarcar aula
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                onClick={() => {
                                  setRescheduleTargetSession(sess);
                                  setRescheduleDate(sess.date);
                                  setRescheduleTime(sess.time);
                                }}
                              >
                                Escolher data
                              </Button>
                            )}
                          </>
                        }
                      />
                    );
                  })}
                </GroupedList>
              )}

              {adminTab === "finance" && (
                <div className="space-y-3">
                  {students.map((s) => {
                    const fin = evaluateStudentFinancialAccess(s);
                    return (
                      <FinanceStudentRow
                        key={s.id}
                        student={s}
                        statusLabel={fin.label}
                        tone={fin.tone}
                        isBlocked={fin.isBlocked}
                        onSaveTuition={(amount, due) =>
                          handleUpdateTuition(s.id, amount, due)
                        }
                        onMarkPaid={() => handleMarkPaid(s.id)}
                        onManualUnlock={() => handleManualUnlock(s.id)}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ==================== PORTAL DO ALUNO ==================== */}
          {role === "student" && (
            <div className="space-y-5">
              {studentAccess.isBlocked ? (
                <GlassCard className="ring-1 ring-ios-red/30">
                  <div className="flex items-start gap-4">
                    <IconTile icon={Lock} tone="red" size="lg" />
                    <div>
                      <h2 className="text-[19px] font-semibold tracking-apple text-ink-red">
                        Acesso temporariamente bloqueado por atraso superior a 7 dias
                      </h2>
                      <p className="mt-2 text-[14.5px] leading-relaxed text-label-2">
                        Vencimento em {formatDateBR(activeStudent.dueDate)} (
                        {studentAccess.daysOverdue} dias de atraso). O prazo de
                        tolerância é de até 7 dias; após esse período, a liberação
                        é feita manualmente pelo professor após confirmação do
                        pagamento.
                      </p>
                    </div>
                  </div>
                </GlassCard>
              ) : (
                <>
                  {studentAccess.tone === "warn" && !activeStudent.paid && (
                    <div className="glass animate-rise flex items-start gap-3.5 rounded-[24px] p-4">
                      <IconTile icon={TriangleAlert} tone="orange" size="md" />
                      <p className="pt-0.5 text-[14px] leading-snug">
                        <strong className="font-semibold">{studentAccess.label}</strong>{" "}
                        — Vencimento em {formatDateBR(activeStudent.dueDate)}. Regularize
                        até o 7º dia para evitar bloqueio automático.
                      </p>
                    </div>
                  )}

                  {studentTab === "dashboard" && (
                    <>
                      <div className="grid gap-4 sm:grid-cols-3">
                        <GlassCard className="flex items-center gap-5">
                          <ProgressRing value={lessonRatio} tone="green" size={96} stroke={11}>
                            <span className="text-[17px] font-bold tabular-nums">
                              {Math.round(lessonRatio * 100)}%
                            </span>
                          </ProgressRing>
                          <div>
                            <p className="text-[13px] font-medium text-label-2">
                              Aulas concluídas
                            </p>
                            <p className="mt-1 text-[28px] font-bold leading-none tracking-[-0.03em] tabular-nums text-ink-green">
                              {activeStudent.completedLessonIds.length} / {lessons.length}
                            </p>
                          </div>
                        </GlassCard>
                        <StatCard
                          icon={Wallet}
                          tone={TONE_MAP[studentAccess.tone]}
                          label={`Mensalidade (${formatDateBR(activeStudent.dueDate)})`}
                          value={formatBRL(activeStudent.tuitionAmount)}
                          valueClassName="!text-[28px]"
                          hint={studentAccess.label}
                        />
                        <StatCard
                          icon={Check}
                          tone="indigo"
                          label="Avaliações realizadas"
                          value={Object.keys(activeStudent.lastQuizScores).length}
                        />
                      </div>

                      {Object.keys(activeStudent.lastQuizScores).length > 0 && (
                        <GroupedList>
                          <div className="px-5 pb-3 pt-5">
                            <h3 className="text-[17px] font-semibold tracking-apple">
                              Últimas notas
                            </h3>
                          </div>
                          {Object.entries(activeStudent.lastQuizScores).map(([lessonId, r]) => {
                            const l = lessons.find((x) => x.id === lessonId);
                            return (
                              <Row
                                key={lessonId}
                                icon={Check}
                                tone={r.percentage >= 70 ? "green" : "orange"}
                                title={l?.title ?? lessonId}
                                subtitle={`${r.score} de ${r.total} corretas`}
                                trailing={
                                  <Badge tone={r.percentage >= 70 ? "green" : "orange"}>
                                    {r.percentage}%
                                  </Badge>
                                }
                              />
                            );
                          })}
                        </GroupedList>
                      )}
                    </>
                  )}

                  {studentTab === "courses" && (
                    <div className="grid gap-5 lg:grid-cols-12">
                      <GroupedList className="self-start lg:col-span-4">
                        {lessons.map((lesson, idx) => {
                          const unlocked =
                            activeStudent.unlockedLessonIds.includes(lesson.id) ||
                            idx === 0;
                          const completed =
                            activeStudent.completedLessonIds.includes(lesson.id);
                          const isActive = activeLesson.id === lesson.id;

                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              disabled={!unlocked}
                              onClick={() => {
                                setActiveLessonId(lesson.id);
                                setSelectedAnswers({});
                                setQuizResult(null);
                              }}
                              className={clsx(
                                "flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ios-blue/50",
                                !unlocked
                                  ? "cursor-not-allowed opacity-55"
                                  : isActive
                                    ? "bg-ios-blue/10"
                                    : "hover:bg-fill/10"
                              )}
                            >
                              <IconTile
                                icon={!unlocked ? Lock : completed ? Check : PlayCircle}
                                tone={!unlocked ? "gray" : completed ? "green" : "purple"}
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[11.5px] font-medium text-label-2">
                                  {lesson.moduleTitle}
                                </p>
                                <p
                                  className={clsx(
                                    "mt-0.5 text-[14.5px] leading-snug",
                                    isActive ? "font-semibold" : "font-medium"
                                  )}
                                >
                                  {lesson.title}
                                </p>
                              </div>
                              {unlocked && (
                                <ChevronRight
                                  className="h-4 w-4 shrink-0 text-label-3"
                                  strokeWidth={2.2}
                                />
                              )}
                            </button>
                          );
                        })}
                      </GroupedList>

                      <GlassCard className="space-y-5 lg:col-span-8">
                        <div>
                          <p className="eyebrow">{activeLesson.moduleTitle}</p>
                          <h2 className="mt-1.5 text-[22px] font-bold leading-tight tracking-apple">
                            {activeLesson.title}
                          </h2>
                        </div>

                        <div className="aspect-video w-full overflow-hidden rounded-[22px] bg-black shadow-[0_12px_40px_rgba(0,0,0,0.25)] ring-1 ring-black/10">
                          <iframe
                            src={activeLesson.videoUrl}
                            title={activeLesson.title}
                            className="h-full w-full"
                            loading="lazy"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                          />
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="rounded-[22px] bg-ios-blue/10 p-4">
                            <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-blue">
                              Resumo da aula
                            </h3>
                            <p className="mt-2 text-[14.5px] leading-relaxed">
                              {activeLesson.summary}
                            </p>
                          </div>
                          <div className="rounded-[22px] bg-ios-purple/10 p-4">
                            <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ios-purple">
                              Exercícios práticos
                            </h3>
                            <p className="mt-2 text-[14.5px] leading-relaxed">
                              {activeLesson.exercises}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-fill/10 p-3 pl-4">
                          <div className="flex min-w-0 items-center gap-3">
                            <IconTile icon={FileText} tone="red" size="md" />
                            <div className="min-w-0">
                              <p className="text-[11.5px] font-medium text-label-2">
                                Material PDF
                              </p>
                              <p className="truncate text-[13.5px] font-semibold">
                                {activeLesson.pdfName}
                              </p>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="success"
                            icon={CheckCircle2}
                            onClick={() =>
                              handleCompleteAndUnlockNext(
                                lessons.findIndex((l) => l.id === activeLesson.id)
                              )
                            }
                          >
                            Concluir aula e liberar próxima
                          </Button>
                        </div>

                        {/* Avaliação objetiva com nota automática e opção de refazer */}
                        <div className="space-y-4 border-t border-sep pt-5">
                          <h3 className="text-[18px] font-semibold tracking-apple">
                            Avaliação da aula
                          </h3>

                          {activeLesson.questions.length === 0 ? (
                            <p className="text-[13px] text-label-2">
                              Nenhuma questão cadastrada para esta aula ainda.
                            </p>
                          ) : (
                            <>
                              {activeLesson.questions.map((q, qIdx) => (
                                <fieldset
                                  key={q.id}
                                  className="space-y-2.5 rounded-[22px] bg-fill/[0.07] p-4"
                                >
                                  <legend className="sr-only">Questão {qIdx + 1}</legend>
                                  <p className="text-[15px] font-semibold leading-snug">
                                    {qIdx + 1}. {q.prompt}
                                  </p>
                                  <div className="space-y-2">
                                    {q.options.map((opt, oIdx) => {
                                      const selected = selectedAnswers[q.id] === oIdx;
                                      return (
                                        <label
                                          key={oIdx}
                                          className={clsx(
                                            "flex cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-3 text-[14px] leading-snug transition focus-within:ring-2 focus-within:ring-ios-blue/50",
                                            selected
                                              ? "bg-ios-blue/10 ring-1 ring-ios-blue/40"
                                              : "bg-fill/10 hover:bg-fill/15"
                                          )}
                                        >
                                          <input
                                            type="radio"
                                            name={q.id}
                                            className="sr-only"
                                            checked={selected}
                                            onChange={() =>
                                              setSelectedAnswers((prev) => ({
                                                ...prev,
                                                [q.id]: oIdx,
                                              }))
                                            }
                                          />
                                          <span
                                            aria-hidden
                                            className={clsx(
                                              "grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full border-[1.5px] transition",
                                              selected
                                                ? "border-ios-blue bg-ios-blue text-white"
                                                : "border-label-3"
                                            )}
                                          >
                                            {selected && (
                                              <Check className="h-3 w-3" strokeWidth={3.5} />
                                            )}
                                          </span>
                                          <span>{opt}</span>
                                        </label>
                                      );
                                    })}
                                  </div>
                                </fieldset>
                              ))}

                              {!quizResult || quizResult.lessonId !== activeLesson.id ? (
                                <Button
                                  block
                                  onClick={() => handleGradeQuiz(activeLesson)}
                                >
                                  Enviar avaliação e ver nota
                                </Button>
                              ) : (
                                <div className="animate-rise flex flex-wrap items-center gap-4 rounded-[24px] bg-ios-green/12 p-4 ring-1 ring-ios-green/30">
                                  <ProgressRing
                                    value={quizResult.percentage / 100}
                                    tone="green"
                                    size={64}
                                    stroke={8}
                                  >
                                    <span className="text-[13px] font-bold tabular-nums">
                                      {quizResult.percentage}%
                                    </span>
                                  </ProgressRing>
                                  <div className="min-w-0 flex-1 basis-44">
                                    <p className="text-[16px] font-semibold text-ink-green">
                                      Sua nota: {quizResult.score}/{quizResult.total} (
                                      {quizResult.percentage}%)
                                    </p>
                                    <p className="mt-0.5 text-[13px] leading-snug text-label-2">
                                      Correção automática concluída. Deseja refazer o
                                      teste para melhorar sua nota?
                                    </p>
                                  </div>
                                  <Button
                                    size="sm"
                                    variant="dark"
                                    icon={RotateCcw}
                                    onClick={handleRetakeQuiz}
                                  >
                                    Refazer teste
                                  </Button>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </GlassCard>
                    </div>
                  )}

                  {studentTab === "schedule" && (
                    <GroupedList>
                      {sessions.filter((s) => s.studentId === activeStudent.id).length === 0 && (
                        <p className="px-5 py-6 text-[14px] text-label-2">
                          Nenhuma aula agendada ainda.
                        </p>
                      )}
                      {sessions
                        .filter((s) => s.studentId === activeStudent.id)
                        .map((s) => {
                          const b = sessionBadge(s.status);
                          return (
                            <Row
                              key={s.id}
                              icon={s.status === "pending_reschedule" ? Clock : CalendarDays}
                              tone={b.tone}
                              title={s.title}
                              subtitle={`${formatDateBR(s.date)} às ${s.time}`}
                              trailing={<Badge tone={b.tone}>{b.label}</Badge>}
                            />
                          );
                        })}
                    </GroupedList>
                  )}

                  {studentTab === "profile" && (
                    <div className="space-y-5">
                      <GroupedList>
                        <div className="flex items-center gap-4 px-5 py-5">
                          <IconTile icon={UserRound} tone="indigo" size="lg" />
                          <div>
                            <p className="text-[18px] font-semibold tracking-apple">
                              {activeStudent.fullName}
                            </p>
                            <p className="text-[13px] text-label-2">{activeStudent.email}</p>
                          </div>
                        </div>
                        <ProfileLine label="Nascimento" value={formatDateBR(activeStudent.birthDate)} />
                        <ProfileLine label="Telefone" value={activeStudent.phone} />
                        <ProfileLine
                          label="Consentimento LGPD"
                          value={
                            <Badge tone="green">
                              Registrado em {formatDateBR(activeStudent.lgpdConsentAt.slice(0, 10))}
                            </Badge>
                          }
                        />
                      </GroupedList>

                      {activeStudent.guardian && (
                        <GroupedList>
                          <div className="flex items-center gap-3 px-5 pb-2 pt-5">
                            <IconTile icon={ShieldCheck} tone="green" size="sm" />
                            <h3 className="text-[17px] font-semibold tracking-apple">
                              Responsável legal
                            </h3>
                          </div>
                          <ProfileLine
                            label="Nome"
                            value={`${activeStudent.guardian.fullName} (${activeStudent.guardian.relationship})`}
                          />
                          <ProfileLine label="Telefone" value={activeStudent.guardian.phone} />
                          <ProfileLine
                            label="Consentimento"
                            value={<Badge tone="green">Registrado</Badge>}
                          />
                        </GroupedList>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ============ Tab bar flutuante (mobile) ============ */}
      {sessionUser && navItems.length > 0 && (
        <nav
          aria-label="Navegação principal"
          className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
        >
          <ul
            className="glass-strong mx-auto flex max-w-md items-stretch justify-between rounded-[28px] p-1.5"
          >
            {navItems.map((item) => {
              const active = activeNavId === item.id;
              const Icon = item.icon;
              return (
                <li key={item.id} className="flex-1">
                  <button
                    type="button"
                    onClick={() => selectNav(item.id)}
                    aria-current={active ? "page" : undefined}
                    className={clsx(
                      "flex w-full flex-col items-center gap-0.5 rounded-[22px] px-1 py-2 text-[10.5px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/50",
                      active ? "bg-fill/15 text-ios-blue" : "text-label-2"
                    )}
                  >
                    <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.2 : 1.8} />
                    {item.short}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}

function ProfileLine({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-3.5 text-[14.5px]">
      <span className="text-label-2">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

function FinanceStudentRow({
  student,
  statusLabel,
  tone,
  isBlocked,
  onSaveTuition,
  onMarkPaid,
  onManualUnlock,
}: {
  student: StudentProfile;
  statusLabel: string;
  tone: "ok" | "warn" | "danger";
  isBlocked: boolean;
  onSaveTuition: (amount: number, dueDate: string) => void;
  onMarkPaid: () => void;
  onManualUnlock: () => void;
}) {
  const [amountInput, setAmountInput] = useState(String(student.tuitionAmount));
  const [dueInput, setDueInput] = useState(student.dueDate);

  return (
    <GlassCard className="!p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <IconTile icon={UserRound} tone={TONE_MAP[tone]} size="lg" />
          <div>
            <p className="text-[16px] font-semibold tracking-apple">{student.fullName}</p>
            <Badge tone={TONE_MAP[tone]} className="mt-1.5">
              {statusLabel}
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="number"
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            className="field field-sm w-28"
            aria-label={`Valor da mensalidade de ${student.fullName}`}
          />
          <input
            type="date"
            value={dueInput}
            onChange={(e) => setDueInput(e.target.value)}
            className="field field-sm w-auto"
            aria-label={`Data de vencimento de ${student.fullName}`}
          />
          <Button
            size="sm"
            variant="gray"
            onClick={() => onSaveTuition(Number(amountInput) || 0, dueInput)}
          >
            Salvar cobrança
          </Button>

          {!student.paid && (
            <Button size="sm" variant="success" icon={Check} onClick={onMarkPaid}>
              Marcar como pago
            </Button>
          )}

          {isBlocked && (
            <Button size="sm" variant="dark" icon={Unlock} onClick={onManualUnlock}>
              Liberar acesso manualmente
            </Button>
          )}
        </div>
      </div>
    </GlassCard>
  );
}