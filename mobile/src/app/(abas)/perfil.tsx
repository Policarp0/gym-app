import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { useConsulta, useRepo } from '@/data/contexto';
import { reagendarLembrete, configuracaoDoLembrete, pedirPermissao } from '@/servicos/lembrete';
import { useConta } from '@/social/conta';
import { CalendarioDeSemanas } from '@/ui/calendario';
import { Botao, BotaoTexto, Campo, Cartao, Chama, Icone, Texto, vibrar, type NomeDoIcone } from '@/ui/componentes';
import { useModoDoTema, type PreferenciaDeTema } from '@/ui/modo';
import { Tela } from '@/ui/tela';
import { cores, espaco, fontes, raio } from '@/ui/tema';

import { Avatar } from './amigos';

const HORARIOS = ['06:00', '07:00', '12:00', '17:00', '18:00', '19:00', '20:00', '21:00'];

function Opcoes<T extends string>({ valor, opcoes, aoMudar }: { valor: T; opcoes: { valor: T; texto: string; icone?: NomeDoIcone }[]; aoMudar: (v: T) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.s }}>
      {opcoes.map((o) => {
        const ativo = o.valor === valor;
        return (
          <Pressable
            key={o.valor}
            accessibilityRole="button"
            accessibilityState={{ selected: ativo }}
            onPress={() => {
              vibrar();
              aoMudar(o.valor);
            }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: 14,
              paddingVertical: 10,
              borderRadius: raio.total,
              backgroundColor: ativo ? cores.primaria : cores.superficie2,
            }}>
            {o.icone ? <Icone nome={o.icone} tamanho={18} cor={ativo ? cores.textoInverso : cores.texto} /> : null}
            <Texto v="forte" cor={ativo ? cores.textoInverso : cores.texto}>
              {o.texto}
            </Texto>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function Perfil() {
  const { repo, mudou } = useRepo();
  const conta = useConta();
  const tema = useModoDoTema();
  const { dados } = useConsulta(async (r) => {
    const [nome, sexo, ofensiva, resultados, lembrete] = await Promise.all([
      r.config('nome'),
      r.config('sexo'),
      r.ofensiva(),
      r.resultadosDasSemanas(),
      configuracaoDoLembrete(r),
    ]);
    return { nome: nome ?? '', sexo: (sexo ?? 'masculino') as 'masculino' | 'feminino', ofensiva, resultados, lembrete };
  });
  const [editandoNome, setEditandoNome] = useState<string | null>(null);

  if (!dados) return <Tela>{null}</Tela>;

  const salvar = async (chave: string, valor: string) => {
    await repo.definirConfig(chave, valor);
    mudou();
  };

  const mudarLembrete = async (ativo: boolean, hora: string) => {
    if (ativo && !(await pedirPermissao())) {
      Alert.alert('Notificações bloqueadas', 'Libere as notificações do app nas configurações do celular para receber o lembrete.');
    }
    await repo.definirConfig('lembrete_ativo', ativo ? '1' : '0');
    await repo.definirConfig('lembrete_hora', hora);
    await reagendarLembrete(repo);
    mudou();
  };

  return (
    <Tela>
      <View style={{ alignItems: 'center', gap: espaco.s }}>
        <Avatar nome={dados.nome || '?'} tamanho={92} />
        {editandoNome === null ? (
          <Pressable onPress={() => setEditandoNome(dados.nome)} accessibilityRole="button" accessibilityLabel="Editar nome" style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Texto v="titulo">{dados.nome}</Texto>
            <Icone nome="pencil" tamanho={18} cor={cores.textoSecundario} />
          </Pressable>
        ) : (
          <View style={{ flexDirection: 'row', gap: espaco.s, alignItems: 'flex-end', alignSelf: 'stretch' }}>
            <View style={{ flex: 1 }}>
              <Campo value={editandoNome} onChangeText={setEditandoNome} maxLength={24} autoFocus />
            </View>
            <Botao
              titulo="Salvar"
              desabilitado={!editandoNome.trim()}
              aoTocar={async () => {
                await salvar('nome', editandoNome.trim());
                setEditandoNome(null);
              }}
            />
          </View>
        )}
        <Texto v="legenda">{conta.email ?? 'Sem conta (dados só neste celular)'}</Texto>
      </View>

      <View style={{ flexDirection: 'row', gap: espaco.m }}>
        <Cartao style={{ flex: 1, alignItems: 'center' }}>
          <Chama valor={dados.ofensiva.atual} apagada={dados.ofensiva.atual === 0} tamanho="g" />
          <Texto v="rotulo">Ofensiva</Texto>
        </Cartao>
        <Cartao style={{ flex: 1, alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Icone nome="trophy" cor={cores.primariaTexto} tamanho={30} />
            <Texto v="titulo" style={{ fontFamily: fontes.numero, fontSize: 34 }}>
              {dados.ofensiva.recorde}
            </Texto>
          </View>
          <Texto v="rotulo">Recorde</Texto>
        </Cartao>
      </View>

      <Cartao>
        <Texto v="rotulo">Suas semanas</Texto>
        <View style={{ height: espaco.m }} />
        <CalendarioDeSemanas resultados={dados.resultados} />
      </Cartao>

      <Texto v="subtitulo">Corpo</Texto>
      <Opcoes
        valor={dados.sexo}
        opcoes={[
          { valor: 'masculino', texto: 'Masculino', icone: 'human-male' },
          { valor: 'feminino', texto: 'Feminino', icone: 'human-female' },
        ]}
        aoMudar={(v) => salvar('sexo', v)}
      />
      <Texto v="legenda">Define o modelo do corpo mostrado na aba Progresso.</Texto>

      <Texto v="subtitulo">Aparência</Texto>
      <Opcoes<PreferenciaDeTema>
        valor={tema.preferencia}
        opcoes={[
          { valor: 'sistema', texto: 'Automático', icone: 'theme-light-dark' },
          { valor: 'escuro', texto: 'Noturno', icone: 'weather-night' },
          { valor: 'claro', texto: 'Claro', icone: 'white-balance-sunny' },
        ]}
        aoMudar={tema.definir}
      />

      <Texto v="subtitulo">Lembrete</Texto>
      <Opcoes
        valor={dados.lembrete.ativo ? 'sim' : 'nao'}
        opcoes={[
          { valor: 'sim', texto: 'Ligado', icone: 'bell-ring' },
          { valor: 'nao', texto: 'Desligado', icone: 'bell-off' },
        ]}
        aoMudar={(v) => mudarLembrete(v === 'sim', dados.lembrete.hora)}
      />
      {dados.lembrete.ativo ? (
        <>
          <Opcoes valor={dados.lembrete.hora} opcoes={HORARIOS.map((h) => ({ valor: h, texto: h }))} aoMudar={(h) => mudarLembrete(true, h)} />
          <Texto v="legenda">Só avisamos quando a semana está em risco: quando os dias que restam são poucos para os treinos que faltam.</Texto>
        </>
      ) : null}

      <Texto v="subtitulo">Conta</Texto>
      {conta.sessao ? (
        <Botao
          titulo="Sair da conta"
          tom="neutro"
          icone="logout"
          aoTocar={() =>
            Alert.alert('Sair da conta?', 'Seus treinos continuam neste celular.', [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Sair', style: 'destructive', onPress: () => conta.sair() },
            ])
          }
        />
      ) : (
        <Botao titulo="Criar conta ou entrar" icone="login" aoTocar={() => router.push('/entrar')} />
      )}
      <View style={{ alignItems: 'center' }}>
        <BotaoTexto titulo="Gym App · versão 1.0" aoTocar={() => undefined} />
      </View>
    </Tela>
  );
}
