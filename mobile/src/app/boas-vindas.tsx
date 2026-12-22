import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';

import { useRepo } from '@/data/contexto';
import { pedirPermissao, reagendarLembrete } from '@/servicos/lembrete';
import { BarraDeProgresso, Botao, Campo, Icone, Texto, vibrar } from '@/ui/componentes';
import { FalaDoMascote, Mascote } from '@/ui/mascote';
import { Tela } from '@/ui/tela';
import { cores, espaco, fontes, raio } from '@/ui/tema';

type Sexo = 'masculino' | 'feminino';
const HORARIOS = ['06:00', '07:00', '12:00', '17:00', '18:00', '19:00', '20:00', '21:00'];

function Opcao({ titulo, icone, selecionada, aoTocar }: { titulo: string; icone: 'gender-male' | 'gender-female'; selecionada: boolean; aoTocar: () => void }) {
  return (
    <Pressable
      onPress={() => {
        vibrar('leve');
        aoTocar();
      }}
      style={{
        flex: 1,
        alignItems: 'center',
        gap: espaco.s,
        paddingVertical: espaco.xl,
        borderRadius: raio.g,
        borderWidth: 2,
        borderBottomWidth: 5,
        borderColor: selecionada ? cores.primaria : cores.borda,
        backgroundColor: selecionada ? cores.primariaSuave : cores.superficie,
      }}>
      <Icone nome={icone} tamanho={44} cor={selecionada ? cores.primariaTexto : cores.textoSecundario} />
      <Texto v="subtitulo" cor={selecionada ? cores.primariaTexto : cores.texto}>
        {titulo}
      </Texto>
    </Pressable>
  );
}

export default function BoasVindas() {
  const { repo, mudou } = useRepo();
  const [passo, setPasso] = useState(0);
  const [nome, setNome] = useState('');
  const [sexo, setSexo] = useState<Sexo | null>(null);
  const [hora, setHora] = useState('18:00');
  const [salvando, setSalvando] = useState(false);

  const concluir = async () => {
    setSalvando(true);
    await repo.definirConfig('sexo', sexo ?? 'masculino');
    await repo.definirConfig('lembrete_hora', hora);
    await repo.definirConfig('lembrete_ativo', '1');
    await repo.definirConfig('nome', nome.trim());
    await pedirPermissao().catch(() => false);
    await reagendarLembrete(repo).catch(() => null);
    vibrar('sucesso');
    mudou();
    router.replace('/treinos');
  };

  const passos = [
    {
      pode: true,
      botao: 'Começar',
      conteudo: (
        <View style={{ alignItems: 'center', gap: espaco.xl, paddingTop: espaco.xxl }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
            <Mascote personagem="franco" humor="feliz" tamanho={105} />
            <Mascote personagem="shake" humor="feliz" tamanho={170} />
            <Mascote personagem="tata" humor="feliz" tamanho={105} />
          </View>
          <Texto v="display" centro>
            Bora treinar?
          </Texto>
          <Texto v="corpo" cor={cores.textoSecundario} centro>
            Registre cada série em segundos, acompanhe a evolução de cada músculo e mantenha sua ofensiva de semanas acesa.
          </Texto>
        </View>
      ),
    },
    {
      pode: nome.trim().length >= 2,
      botao: 'Continuar',
      conteudo: (
        <View style={{ gap: espaco.xl }}>
          <FalaDoMascote personagem="shake" humor="feliz" texto="E aí! Eu sou o Shake. A cada treino da semana eu encho um pouco. Como posso te chamar?" />
          <Campo autoFocus value={nome} onChangeText={setNome} placeholder="Seu nome" maxLength={30} returnKeyType="next" onSubmitEditing={() => nome.trim().length >= 2 && setPasso(2)} />
        </View>
      ),
    },
    {
      pode: sexo !== null,
      botao: 'Continuar',
      conteudo: (
        <View style={{ gap: espaco.xl }}>
          <FalaDoMascote personagem="shake" humor="neutro" texto={`Prazer, ${nome.trim()}! Para montar seu avatar de progresso muscular, você é:`} />
          <View style={{ flexDirection: 'row', gap: espaco.m }}>
            <Opcao titulo="Homem" icone="gender-male" selecionada={sexo === 'masculino'} aoTocar={() => setSexo('masculino')} />
            <Opcao titulo="Mulher" icone="gender-female" selecionada={sexo === 'feminino'} aoTocar={() => setSexo('feminino')} />
          </View>
        </View>
      ),
    },
    {
      pode: true,
      botao: 'Tudo pronto',
      conteudo: (
        <View style={{ gap: espaco.xl }}>
          <FalaDoMascote personagem="franco" humor="cobrando" texto="Eu te aviso quando sua semana estiver em risco. Qual o melhor horário?" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.s }}>
            {HORARIOS.map((h) => (
              <Pressable
                key={h}
                onPress={() => {
                  vibrar('leve');
                  setHora(h);
                }}
                style={{
                  width: '23%',
                  paddingVertical: espaco.m,
                  borderRadius: raio.m,
                  borderWidth: 2,
                  borderBottomWidth: 4,
                  alignItems: 'center',
                  borderColor: hora === h ? cores.primaria : cores.borda,
                  backgroundColor: hora === h ? cores.primariaSuave : cores.superficie,
                }}>
                <Texto v="forte" cor={hora === h ? cores.primariaTexto : cores.texto} style={{ fontFamily: fontes.numero, fontSize: 20 }}>
                  {h}
                </Texto>
              </Pressable>
            ))}
          </View>
          <Texto v="legenda">Você pode mudar isso depois no Perfil.</Texto>
        </View>
      ),
    },
  ];
  const atual = passos[passo];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Tela
        bordas={['top', 'bottom']}
        rodape={
          <Botao
            grande
            titulo={atual.botao}
            desabilitado={!atual.pode}
            carregando={salvando}
            aoTocar={() => (passo < passos.length - 1 ? setPasso(passo + 1) : concluir())}
          />
        }>
        {passo > 0 ? <BarraDeProgresso valor={passo / (passos.length - 1)} cor={cores.primaria} /> : null}
        {atual.conteudo}
      </Tela>
    </KeyboardAvoidingView>
  );
}
