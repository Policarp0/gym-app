import { EXERCICIOS_CATALOGO } from '@/catalogo/exercicios';

import type { Envolvimento, Exercicio, GrupoMuscular, Musculo } from './tipos';

/**
 * Catálogo fixo de músculos e exercícios (o app já vem com ele; o usuário só escolhe).
 * Os ids são estáveis e legíveis porque o catálogo é dado do app, igual em todos os aparelhos.
 * Os ids de músculo são os mesmos usados pelo avatar 3D da aba Progresso.
 */

export const MUSCULOS: Musculo[] = (
  [
    ['peito', 'Peito', 'superiores'],
    ['costas', 'Costas', 'superiores'],
    ['trapezio', 'Trapézio', 'superiores'],
    ['ombros', 'Ombros', 'superiores'],
    ['biceps', 'Bíceps', 'superiores'],
    ['triceps', 'Tríceps', 'superiores'],
    ['antebracos', 'Antebraços', 'superiores'],
    ['abdomen', 'Abdômen', 'core'],
    ['obliquos', 'Oblíquos', 'core'],
    ['lombar', 'Lombar', 'core'],
    ['gluteos', 'Glúteos', 'inferiores'],
    ['quadriceps', 'Quadríceps', 'inferiores'],
    ['posteriores', 'Posteriores de coxa', 'inferiores'],
    ['adutores', 'Adutores', 'inferiores'],
    ['panturrilhas', 'Panturrilhas', 'inferiores'],
  ] as [string, string, GrupoMuscular][]
).map(([id, nome, grupo]) => ({ id, nome, grupo }));

type Linha = [id: string, nome: string, equipamento: string, primarios: string[], secundarios: string[]];

const LINHAS: Linha[] = [
  // Peito
  ['supino-reto-barra', 'Supino reto com barra', 'Barra', ['peito'], ['triceps', 'ombros']],
  ['supino-reto-halteres', 'Supino reto com halteres', 'Halteres', ['peito'], ['triceps', 'ombros']],
  ['supino-inclinado-barra', 'Supino inclinado com barra', 'Barra', ['peito'], ['ombros', 'triceps']],
  ['supino-inclinado-halteres', 'Supino inclinado com halteres', 'Halteres', ['peito'], ['ombros', 'triceps']],
  ['supino-declinado', 'Supino declinado', 'Barra', ['peito'], ['triceps']],
  ['supino-maquina', 'Supino na máquina', 'Máquina', ['peito'], ['triceps', 'ombros']],
  ['crucifixo-halteres', 'Crucifixo com halteres', 'Halteres', ['peito'], ['ombros']],
  ['crossover', 'Crossover na polia', 'Polia', ['peito'], ['ombros']],
  ['peck-deck', 'Peck deck (voador)', 'Máquina', ['peito'], []],
  ['flexao', 'Flexão de braço', 'Peso do corpo', ['peito'], ['triceps', 'ombros', 'abdomen']],
  ['paralelas', 'Mergulho nas paralelas', 'Peso do corpo', ['peito', 'triceps'], ['ombros']],
  // Costas
  ['barra-fixa', 'Barra fixa', 'Peso do corpo', ['costas'], ['biceps', 'antebracos']],
  ['puxada-frontal', 'Puxada frontal', 'Polia', ['costas'], ['biceps']],
  ['puxada-triangulo', 'Puxada com triângulo', 'Polia', ['costas'], ['biceps']],
  ['remada-curvada', 'Remada curvada com barra', 'Barra', ['costas'], ['biceps', 'trapezio', 'lombar']],
  ['remada-unilateral', 'Remada unilateral com halter', 'Halteres', ['costas'], ['biceps', 'trapezio']],
  ['remada-baixa', 'Remada baixa na polia', 'Polia', ['costas'], ['biceps', 'trapezio']],
  ['remada-maquina', 'Remada na máquina', 'Máquina', ['costas'], ['biceps', 'trapezio']],
  ['pulldown', 'Pulldown com braços estendidos', 'Polia', ['costas'], ['triceps']],
  ['levantamento-terra', 'Levantamento terra', 'Barra', ['posteriores', 'gluteos', 'lombar'], ['costas', 'trapezio', 'quadriceps', 'antebracos']],
  ['encolhimento', 'Encolhimento com halteres', 'Halteres', ['trapezio'], ['antebracos']],
  ['hiperextensao', 'Hiperextensão lombar', 'Banco', ['lombar'], ['gluteos', 'posteriores']],
  // Ombros
  ['desenvolvimento-barra', 'Desenvolvimento com barra', 'Barra', ['ombros'], ['triceps', 'trapezio']],
  ['desenvolvimento-halteres', 'Desenvolvimento com halteres', 'Halteres', ['ombros'], ['triceps']],
  ['desenvolvimento-maquina', 'Desenvolvimento na máquina', 'Máquina', ['ombros'], ['triceps']],
  ['elevacao-lateral', 'Elevação lateral', 'Halteres', ['ombros'], ['trapezio']],
  ['elevacao-frontal', 'Elevação frontal', 'Halteres', ['ombros'], ['peito']],
  ['crucifixo-inverso', 'Crucifixo inverso', 'Halteres', ['ombros'], ['trapezio', 'costas']],
  ['face-pull', 'Face pull', 'Polia', ['ombros'], ['trapezio']],
  // Braços
  ['rosca-direta', 'Rosca direta com barra', 'Barra', ['biceps'], ['antebracos']],
  ['rosca-alternada', 'Rosca alternada com halteres', 'Halteres', ['biceps'], ['antebracos']],
  ['rosca-martelo', 'Rosca martelo', 'Halteres', ['biceps', 'antebracos'], []],
  ['rosca-scott', 'Rosca Scott', 'Barra', ['biceps'], []],
  ['rosca-polia', 'Rosca na polia', 'Polia', ['biceps'], ['antebracos']],
  ['triceps-polia', 'Tríceps na polia (pulley)', 'Polia', ['triceps'], []],
  ['triceps-corda', 'Tríceps corda', 'Polia', ['triceps'], []],
  ['triceps-testa', 'Tríceps testa', 'Barra', ['triceps'], []],
  ['triceps-frances', 'Tríceps francês', 'Halteres', ['triceps'], []],
  ['supino-fechado', 'Supino fechado', 'Barra', ['triceps'], ['peito', 'ombros']],
  ['rosca-punho', 'Rosca de punho', 'Barra', ['antebracos'], []],
  // Pernas
  ['agachamento-livre', 'Agachamento livre', 'Barra', ['quadriceps', 'gluteos'], ['adutores', 'posteriores', 'lombar']],
  ['agachamento-smith', 'Agachamento no Smith', 'Máquina', ['quadriceps', 'gluteos'], ['adutores']],
  ['agachamento-bulgaro', 'Agachamento búlgaro', 'Halteres', ['quadriceps', 'gluteos'], ['adutores']],
  ['leg-press', 'Leg press 45°', 'Máquina', ['quadriceps', 'gluteos'], ['adutores']],
  ['hack', 'Agachamento hack', 'Máquina', ['quadriceps'], ['gluteos']],
  ['cadeira-extensora', 'Cadeira extensora', 'Máquina', ['quadriceps'], []],
  ['afundo', 'Afundo (passada)', 'Halteres', ['quadriceps', 'gluteos'], ['posteriores']],
  ['stiff', 'Stiff', 'Barra', ['posteriores', 'gluteos'], ['lombar']],
  ['mesa-flexora', 'Mesa flexora', 'Máquina', ['posteriores'], []],
  ['cadeira-flexora', 'Cadeira flexora', 'Máquina', ['posteriores'], []],
  ['elevacao-pelvica', 'Elevação pélvica', 'Barra', ['gluteos'], ['posteriores']],
  ['abducao', 'Cadeira abdutora', 'Máquina', ['gluteos'], []],
  ['aducao', 'Cadeira adutora', 'Máquina', ['adutores'], []],
  ['panturrilha-pe', 'Panturrilha em pé', 'Máquina', ['panturrilhas'], []],
  ['panturrilha-sentado', 'Panturrilha sentado', 'Máquina', ['panturrilhas'], []],
  // Core
  ['abdominal-supra', 'Abdominal supra', 'Peso do corpo', ['abdomen'], []],
  ['abdominal-infra', 'Abdominal infra', 'Peso do corpo', ['abdomen'], ['obliquos']],
  ['prancha', 'Prancha (repetições = segundos ÷ 10)', 'Peso do corpo', ['abdomen'], ['obliquos', 'lombar']],
  ['abdominal-polia', 'Abdominal na polia', 'Polia', ['abdomen'], ['obliquos']],
  ['abdominal-obliquo', 'Abdominal oblíquo', 'Peso do corpo', ['obliquos'], ['abdomen']],
  ['russian-twist', 'Russian twist', 'Peso do corpo', ['obliquos'], ['abdomen']],
];

const PROVISORIO: Exercicio[] = LINHAS.map(([id, nome, equipamento, primarios, secundarios]) => ({
  id,
  nome,
  equipamento,
  envolvimentos: [
    ...primarios.map<Envolvimento>((musculoId) => ({ musculoId, papel: 'primario' })),
    ...secundarios.map<Envolvimento>((musculoId) => ({ musculoId, papel: 'secundario' })),
  ],
}));

/** Catálogo completo, com o provisório preenchendo o que faltar (mesmo id = mesmo exercício). */
export const EXERCICIOS: Exercicio[] = [
  ...EXERCICIOS_CATALOGO,
  ...PROVISORIO.filter((p) => !EXERCICIOS_CATALOGO.some((c) => c.id === p.id)),
].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

export const EQUIPAMENTOS = [...new Set(EXERCICIOS.map((e) => e.equipamento))].sort();

export const EXERCICIOS_POR_ID = new Map(EXERCICIOS.map((e) => [e.id, e]));
export const MUSCULOS_POR_ID = new Map(MUSCULOS.map((m) => [m.id, m]));

export function nomeDoExercicio(id: string): string {
  return EXERCICIOS_POR_ID.get(id)?.nome ?? 'Exercício removido';
}

export function musculosPrincipais(exercicioId: string): Musculo[] {
  const ex = EXERCICIOS_POR_ID.get(exercicioId);
  if (!ex) return [];
  return ex.envolvimentos
    .filter((e) => e.papel === 'primario')
    .map((e) => MUSCULOS_POR_ID.get(e.musculoId))
    .filter((m): m is Musculo => !!m);
}
