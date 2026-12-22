import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Repositorio } from '@/data/repositorio';
import { mensagemDoLembrete, proximoLembrete } from '@/domain/lembrete';
import { statusDaSemana } from '@/domain/progresso';
import { fimDaSemana, inicioDaSemana } from '@/domain/semana';

/**
 * Adaptador do lembrete inteligente (substitui o AlarmManager da ADR 10: o expo-notifications
 * usa o AlarmManager por baixo no Android e reagenda sozinho quando o celular reinicia).
 * Há sempre no máximo um lembrete agendado; ele é recalculado ao abrir o app,
 * ao finalizar uma sessão e ao mudar os treinos.
 */

const CANAL = 'lembretes';
const ID_DO_LEMBRETE = 'lembrete-semana';
export const HORA_PADRAO = '18:00';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
}

export async function pedirPermissao(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: 'Lembretes de treino',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const atual = await Notifications.getPermissionsAsync();
  if (atual.granted) return true;
  const pedido = await Notifications.requestPermissionsAsync();
  return pedido.granted;
}

export async function configuracaoDoLembrete(repo: Repositorio) {
  const ativo = (await repo.config('lembrete_ativo')) !== '0';
  const hora = (await repo.config('lembrete_hora')) ?? HORA_PADRAO;
  return { ativo, hora };
}

export async function reagendarLembrete(repo: Repositorio, agora = Date.now()): Promise<number | null> {
  if (Platform.OS === 'web') return null;
  await Notifications.cancelScheduledNotificationAsync(ID_DO_LEMBRETE).catch(() => undefined);
  const { ativo, hora } = await configuracaoDoLembrete(repo);
  if (!ativo) return null;
  const permissao = await Notifications.getPermissionsAsync();
  if (!permissao.granted) return null;

  const treinos = await repo.treinos();
  const sessoes = await repo.sessoesEntre(inicioDaSemana(agora), fimDaSemana(agora));
  const status = statusDaSemana(treinos, sessoes, agora);
  const [h, m] = hora.split(':').map(Number);
  const quando = proximoLembrete(agora, status.meta, status.concluidos, h, m);
  if (quando === null) return null;

  const pendentes = inicioDaSemana(quando) === inicioDaSemana(agora) ? status.meta - status.concluidos : status.meta;
  const { titulo, corpo } = mensagemDoLembrete(pendentes, quando);
  await Notifications.scheduleNotificationAsync({
    identifier: ID_DO_LEMBRETE,
    content: { title: titulo, body: corpo },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: quando, channelId: CANAL },
  });
  return quando;
}
