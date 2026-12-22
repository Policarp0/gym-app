import { useFocusEffect, router } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Share, View } from 'react-native';

import { useRepo } from '@/data/contexto';
import { adicionarAmigo, listarAmigos, meuPerfil, type PerfilPublico } from '@/social/amigos';
import { useConta } from '@/social/conta';
import { publicarResumo } from '@/social/sincronizar';
import { BarraDeProgresso, Botao, BotaoIcone, Campo, Cartao, Chama, Icone, Texto, vibrar } from '@/ui/componentes';
import { FalaDoMascote } from '@/ui/mascote';
import { Tela } from '@/ui/tela';
import { cores, espaco, fontes, raio } from '@/ui/tema';

function Avatar({ nome, tamanho = 48 }: { nome: string; tamanho?: number }) {
  return (
    <View style={{ width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: cores.primaria, alignItems: 'center', justifyContent: 'center' }}>
      <Texto v="titulo" cor={cores.textoInverso} style={{ fontSize: tamanho * 0.45, lineHeight: tamanho * 0.5 }}>
        {nome.trim().charAt(0).toUpperCase()}
      </Texto>
    </View>
  );
}

export { Avatar };

export default function Amigos() {
  const { configurado, sessao } = useConta();
  const { repo } = useRepo();
  const [eu, setEu] = useState<PerfilPublico | null>(null);
  const [amigos, setAmigos] = useState<PerfilPublico[] | null>(null);
  const [codigo, setCodigo] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [adicionando, setAdicionando] = useState(false);

  const carregar = useCallback(() => {
    if (!sessao) return;
    setErro(null);
    (async () => {
      try {
        await publicarResumo(repo).catch(() => undefined);
        const [p, a] = await Promise.all([meuPerfil(), listarAmigos()]);
        setEu(p);
        setAmigos(a);
      } catch (e) {
        setErro(e instanceof Error ? e.message : 'Sem conexão. Tente de novo mais tarde.');
        setAmigos([]);
      }
    })();
  }, [sessao, repo]);

  useFocusEffect(carregar);

  if (!configurado || !sessao) {
    return (
      <Tela>
        <Texto v="titulo">Amigos</Texto>
        <FalaDoMascote personagem="tata" humor="feliz" texto="Treinar com amigos é mais fácil! Crie uma conta para adicionar amigos e acompanhar a ofensiva de cada um." />
        <Cartao>
          <View style={{ gap: espaco.m }}>
            {[
              ['account-plus', 'Adicione amigos pelo código'],
              ['calendar-check', 'Veja as semanas que cada um concluiu'],
              ['fire', 'Compare ofensivas e se motivem'],
            ].map(([icone, texto]) => (
              <View key={texto} style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.m }}>
                <Icone nome={icone as 'fire'} cor={cores.primariaTexto} tamanho={26} />
                <Texto v="forte">{texto}</Texto>
              </View>
            ))}
          </View>
        </Cartao>
        <Botao grande titulo="Criar conta ou entrar" icone="login" aoTocar={() => router.push('/entrar')} />
      </Tela>
    );
  }

  const adicionar = async () => {
    setAdicionando(true);
    setErro(null);
    try {
      const novo = await adicionarAmigo(codigo);
      vibrar('sucesso');
      setCodigo('');
      Alert.alert('Amigo adicionado!', `${novo.nome} agora está na sua lista.`);
      carregar();
    } catch (e) {
      vibrar('erro');
      setErro(e instanceof Error ? e.message : String(e));
    } finally {
      setAdicionando(false);
    }
  };

  return (
    <Tela>
      <Texto v="titulo">Amigos</Texto>

      {eu ? (
        <View style={{ backgroundColor: cores.inverso, borderRadius: raio.g, padding: espaco.l, gap: espaco.s, borderBottomWidth: 5, borderBottomColor: cores.inversoSombra }}>
          <Texto v="rotulo" cor={cores.inversoTextoSecundario}>Seu código de amigo</Texto>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Texto v="display" cor={cores.inversoTexto} style={{ fontFamily: fontes.numero, letterSpacing: 6 }}>
              {eu.codigo}
            </Texto>
            <BotaoIcone
              icone="share-variant"
              rotulo="Compartilhar código"
              fundo={cores.primaria}
              cor={cores.textoInverso}
              aoTocar={() => Share.share({ message: `Bora treinar junto! Meu código no app é ${eu.codigo}` })}
            />
          </View>
          <Texto v="legenda" cor={cores.inversoTextoSecundario}>
            Envie para um amigo. Quando ele digitar, vocês viram amigos.
          </Texto>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', gap: espaco.s, alignItems: 'flex-end' }}>
        <View style={{ flex: 1 }}>
          <Campo rotulo="Adicionar amigo" value={codigo} onChangeText={(t) => setCodigo(t.toUpperCase())} placeholder="Código de 6 letras" autoCapitalize="characters" maxLength={6} />
        </View>
        <Botao titulo="Adicionar" aoTocar={adicionar} desabilitado={codigo.trim().length < 6} carregando={adicionando} />
      </View>
      {erro ? (
        <Texto v="forte" cor={cores.perigo}>
          {erro}
        </Texto>
      ) : null}

      <Texto v="subtitulo">Seus amigos</Texto>
      {amigos === null ? (
        <ActivityIndicator color={cores.primaria} />
      ) : amigos.length === 0 ? (
        <FalaDoMascote personagem="tata" humor="neutro" texto="Treinar com gente boa é mais gostoso. Compartilhe seu código e chama um amigo!" />
      ) : (
        amigos.map((a) => (
          <Cartao key={a.id} aoTocar={() => router.push(`/amigo/${a.id}`)}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.m }}>
              <Avatar nome={a.nome} />
              <View style={{ flex: 1, gap: 6 }}>
                <Texto v="subtitulo" linhas={1}>
                  {a.nome}
                </Texto>
                <BarraDeProgresso valor={a.semana_meta ? a.semana_concluidos / a.semana_meta : 0} altura={10} cor={cores.primaria} />
                <Texto v="legenda">
                  {a.semana_concluidos} de {a.semana_meta} treinos nesta semana
                </Texto>
              </View>
              <Chama valor={a.ofensiva} apagada={a.ofensiva === 0} />
            </View>
          </Cartao>
        ))
      )}
    </Tela>
  );
}
