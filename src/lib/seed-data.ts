import { ClassSession, LessonItem, StudentProfile } from "@/types/platform";

export const INITIAL_LESSONS: LessonItem[] = [
  {
    id: "lesson-1",
    moduleTitle: "Módulo 1 • Fundamentos & Groove",
    title: "Aula 01 — Postura, Mão Direita e Pulsação em Semínimas",
    orderIndex: 1,
    summary:
      "Alinhamento do instrumento, alternância de indicador e médio sem tensionar o pulso e estabilidade rítmica sobre metrônomo em 70 BPM.",
    exercises:
      "Pratique 10 minutos diários alternando dedos na corda Mi (E) e Lá (A) em semínimas, mantendo o som limpo e abafando cordas soltas com a mão direita.",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    pdfName: "01-fundamentos-groove-seminimas.pdf",
    questions: [
      {
        id: "q1-1",
        prompt: "Qual é a principal função do apoio ou abafamento com a mão direita no contrabaixo?",
        options: [
          "Aumentar o ganho do amplificador",
          "Evitar sobras e ressonâncias indesejadas de cordas soltas",
          "Trocar a afinação da corda Sol (G)",
          "Substituir o uso do metrônomo",
        ],
        correctIndex: 1,
      },
      {
        id: "q1-2",
        prompt: "Ao estudar pulsação em semínimas a 70 BPM, qual deve ser o foco principal?",
        options: [
          "Tocar o mais rápido possível",
          "Tocar apenas no tempo 4",
          "Regularidade de ataque, timbre homogêneo e precisão no tempo",
          "Usar apenas o dedo polegar",
        ],
        correctIndex: 2,
      },
    ],
  },
  {
    id: "lesson-2",
    moduleTitle: "Módulo 1 • Fundamentos & Groove",
    title: "Aula 02 — Oitavas, Colcheias e Condução de Baixo",
    orderIndex: 2,
    summary:
      "Construção de linhas simples com tônica e oitava, divisão rítmica em colcheias e conexão com o bumbo da bateria.",
    exercises:
      "Monte grooves de 2 compassos em Lá menor e Sol maior alternando tônica e oitava em colcheias, gravando em áudio para autoavaliação.",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    pdfName: "02-oitavas-e-colcheias.pdf",
    questions: [
      {
        id: "q2-1",
        prompt: "Quantas colcheias cabem em um compasso quaternário simples (4/4)?",
        options: ["4 colcheias", "6 colcheias", "8 colcheias", "12 colcheias"],
        correctIndex: 2,
      },
      {
        id: "q2-2",
        prompt: "Em relação à tônica, onde fica a oitava justa no braço do contrabaixo?",
        options: [
          "Duas casas atrás e uma corda acima",
          "Duas casas à frente e duas cordas abaixo (mais agudas)",
          "Na mesma casa da corda mais grave",
          "Apenas na 12ª casa",
        ],
        correctIndex: 1,
      },
    ],
  },
  {
    id: "lesson-3",
    moduleTitle: "Módulo 2 • Harmonia e Escalas",
    title: "Aula 03 — Pentatônica Menor e Tríades no Groove",
    orderIndex: 3,
    summary:
      "Aplicação da escala pentatônica menor para preenchimentos (turnarounds) e uso de terças e quintas em progressões I - IV - V.",
    exercises:
      "Aplique a pentatônica menor nos últimos dois tempos de cada quarto compasso sem perder a tônica no tempo 1 do compasso seguinte.",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    pdfName: "03-pentatonica-e-triades.pdf",
    questions: [
      {
        id: "q3-1",
        prompt: "Quantas notas formam a escala pentatônica?",
        options: ["5 notas", "6 notas", "7 notas", "8 notas"],
        correctIndex: 0,
      },
      {
        id: "q3-2",
        prompt: "Ao fazer um preenchimento no final do compasso, qual é a prioridade ao chegar no compasso seguinte?",
        options: [
          "Chegar fora do tempo para criar suspense",
          "Aterrisar com clareza e firmeza na tônica do novo acorde",
          "Parar de tocar por dois tempos",
          "Tocar sempre na corda mais aguda",
        ],
        correctIndex: 1,
      },
    ],
  },
];

export const INITIAL_STUDENTS: StudentProfile[] = [
  {
    id: "stu-lucas",
    fullName: "Lucas Mendes",
    email: "lucas.mendes@email.com",
    phone: "(11) 98888-1111",
    birthDate: "1998-05-14",
    active: true,
    manualUnlock: false,
    lgpdConsentAt: "2026-02-10T14:00:00Z",
    tuitionAmount: 420,
    dueDate: "2026-12-10",
    paid: true,
    paidAt: "2026-12-01T08:00:00Z",
    unlockedLessonIds: ["lesson-1", "lesson-2"],
    completedLessonIds: ["lesson-1"],
    lastQuizScores: {
      "lesson-1": { score: 2, total: 2, percentage: 100 },
    },
  },
  {
    id: "stu-mariana",
    fullName: "Mariana Costa",
    email: "mariana.costa@email.com",
    phone: "(11) 97777-2222",
    birthDate: "2012-09-20", // Menor de 18 anos -> exige responsável LGPD
    active: true,
    manualUnlock: false,
    lgpdConsentAt: "2026-03-04T16:30:00Z",
    guardian: {
      fullName: "Patrícia Costa",
      relationship: "Mãe",
      cpf: "321.654.987-00",
      phone: "(11) 96666-3333",
      email: "patricia.costa@email.com",
      consentAccepted: true,
      consentAt: "2026-03-04T16:30:00Z",
    },
    tuitionAmount: 380,
    dueDate: "2026-11-27", // 4 dias de atraso em 01/12/2026 -> dentro da tolerância de 7 dias
    paid: false,
    unlockedLessonIds: ["lesson-1"],
    completedLessonIds: [],
    lastQuizScores: {},
  },
  {
    id: "stu-rafael",
    fullName: "Rafael Oliveira",
    email: "rafael.oliveira@email.com",
    phone: "(11) 95555-4444",
    birthDate: "2001-11-02",
    active: true,
    manualUnlock: false,
    lgpdConsentAt: "2026-01-18T10:15:00Z",
    tuitionAmount: 420,
    dueDate: "2026-11-15", // 16 dias de atraso em 01/12/2026 -> bloqueio automático (> 7 dias)
    paid: false,
    unlockedLessonIds: ["lesson-1", "lesson-2"],
    completedLessonIds: ["lesson-1"],
    lastQuizScores: {
      "lesson-1": { score: 1, total: 2, percentage: 50 },
    },
  },
];

export const INITIAL_SESSIONS: ClassSession[] = [
  {
    id: "sess-1",
    studentId: "stu-lucas",
    lessonId: "lesson-1",
    title: "Aula 01 — Postura, Mão Direita e Pulsação",
    date: "2026-11-24",
    time: "19:00",
    status: "completed",
  },
  {
    id: "sess-2",
    studentId: "stu-lucas",
    lessonId: "lesson-2",
    title: "Aula 02 — Oitavas, Colcheias e Condução",
    date: "2026-12-01",
    time: "19:00",
    status: "completed",
  },
  {
    id: "sess-3",
    studentId: "stu-mariana",
    lessonId: "lesson-1",
    title: "Aula 01 — Postura, Mão Direita e Pulsação",
    date: "2026-11-26",
    time: "19:00",
    status: "completed",
  },
  {
    id: "sess-4",
    studentId: "stu-rafael",
    lessonId: "lesson-1",
    title: "Aula 01 — Postura, Mão Direita e Pulsação",
    date: "2026-11-25",
    time: "19:00",
    status: "completed",
  },
];
