-- =====================================================================
-- Contrabaixo Studio — Dados iniciais (aulas e avaliações)
-- Rode DEPOIS do schema.sql. Pode ser executado mais de uma vez
-- (ids fixos + on conflict do nothing => não duplica).
-- Alunos e professor NÃO entram aqui: eles dependem de usuários do
-- Supabase Auth (veja o LEIAME).
-- =====================================================================

insert into public.lessons (id, module_title, title, summary, exercises_text, video_url, pdf_label, order_index) values
(
  '00000000-0000-4000-8000-0000000000a1',
  'Módulo 1 • Fundamentos & Groove',
  'Aula 01 — Postura, Mão Direita e Pulsação em Semínimas',
  'Alinhamento do instrumento, alternância de indicador e médio sem tensionar o pulso e estabilidade rítmica sobre metrônomo em 70 BPM.',
  'Pratique 10 minutos diários alternando dedos na corda Mi (E) e Lá (A) em semínimas, mantendo o som limpo e abafando cordas soltas com a mão direita.',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  '01-fundamentos-groove-seminimas.pdf',
  1
),
(
  '00000000-0000-4000-8000-0000000000a2',
  'Módulo 1 • Fundamentos & Groove',
  'Aula 02 — Oitavas, Colcheias e Condução de Baixo',
  'Construção de linhas simples com tônica e oitava, divisão rítmica em colcheias e conexão com o bumbo da bateria.',
  'Monte grooves de 2 compassos em Lá menor e Sol maior alternando tônica e oitava em colcheias, gravando em áudio para autoavaliação.',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  '02-oitavas-e-colcheias.pdf',
  2
),
(
  '00000000-0000-4000-8000-0000000000a3',
  'Módulo 2 • Harmonia e Escalas',
  'Aula 03 — Pentatônica Menor e Tríades no Groove',
  'Aplicação da escala pentatônica menor para preenchimentos (turnarounds) e uso de terças e quintas em progressões I - IV - V.',
  'Aplique a pentatônica menor nos últimos dois tempos de cada quarto compasso sem perder a tônica no tempo 1 do compasso seguinte.',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  '03-pentatonica-e-triades.pdf',
  3
)
on conflict (id) do nothing;

insert into public.lesson_questions (id, lesson_id, prompt, options, correct_index) values
(
  '00000000-0000-4000-8000-0000000000b1',
  '00000000-0000-4000-8000-0000000000a1',
  'Qual é a principal função do apoio ou abafamento com a mão direita no contrabaixo?',
  '["Aumentar o ganho do amplificador","Evitar sobras e ressonâncias indesejadas de cordas soltas","Trocar a afinação da corda Sol (G)","Substituir o uso do metrônomo"]'::jsonb,
  1
),
(
  '00000000-0000-4000-8000-0000000000b2',
  '00000000-0000-4000-8000-0000000000a1',
  'Ao estudar pulsação em semínimas a 70 BPM, qual deve ser o foco principal?',
  '["Tocar o mais rápido possível","Tocar apenas no tempo 4","Regularidade de ataque, timbre homogêneo e precisão no tempo","Usar apenas o dedo polegar"]'::jsonb,
  2
),
(
  '00000000-0000-4000-8000-0000000000b3',
  '00000000-0000-4000-8000-0000000000a2',
  'Quantas colcheias cabem em um compasso quaternário simples (4/4)?',
  '["4 colcheias","6 colcheias","8 colcheias","12 colcheias"]'::jsonb,
  2
),
(
  '00000000-0000-4000-8000-0000000000b4',
  '00000000-0000-4000-8000-0000000000a2',
  'Em relação à tônica, onde fica a oitava justa no braço do contrabaixo?',
  '["Duas casas atrás e uma corda acima","Duas casas à frente e duas cordas abaixo (mais agudas)","Na mesma casa da corda mais grave","Apenas na 12ª casa"]'::jsonb,
  1
),
(
  '00000000-0000-4000-8000-0000000000b5',
  '00000000-0000-4000-8000-0000000000a3',
  'Quantas notas formam a escala pentatônica?',
  '["5 notas","6 notas","7 notas","8 notas"]'::jsonb,
  0
),
(
  '00000000-0000-4000-8000-0000000000b6',
  '00000000-0000-4000-8000-0000000000a3',
  'Ao fazer um preenchimento no final do compasso, qual é a prioridade ao chegar no compasso seguinte?',
  '["Chegar fora do tempo para criar suspense","Aterrisar com clareza e firmeza na tônica do novo acorde","Parar de tocar por dois tempos","Tocar sempre na corda mais aguda"]'::jsonb,
  1
)
on conflict (id) do nothing;
