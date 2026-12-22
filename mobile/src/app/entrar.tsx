import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { useConta } from '@/social/conta';
import { Botao, BotaoTexto, Campo, Texto, vibrar } from '@/ui/componentes';
import { FalaDoMascote } from '@/ui/mascote';
import { Cabecalho, Tela } from '@/ui/tela';
import { cores, espaco } from '@/ui/tema';

export default function Entrar() {
  const { entrar, cadastrar, configurado } = useConta();
  const [modo, setModo] = useState<'entrar' | 'cadastrar'>('cadastrar');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async () => {
    setErro(null);
    setAviso(null);
    setEnviando(true);
    try {
      if (modo === 'entrar') {
        await entrar(email, senha);
        vibrar('sucesso');
        router.back();
      } else {
        const { precisaConfirmar } = await cadastrar(email, senha);
        vibrar('sucesso');
        if (precisaConfirmar) {
          setAviso('Conta criada! Enviamos um link para o seu e-mail. Confirme e depois toque em "Entrar".');
          setModo('entrar');
        } else router.back();
      }
    } catch (e) {
      vibrar('erro');
      setErro(e instanceof Error ? e.message : String(e));
    } finally {
      setEnviando(false);
    }
  };

  const valido = /\S+@\S+\.\S+/.test(email) && senha.length >= 6;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Cabecalho titulo={modo === 'entrar' ? 'Entrar' : 'Criar conta'} icone="close" />
      <Tela
        bordas={['bottom']}
        rodape={<Botao grande titulo={modo === 'entrar' ? 'Entrar' : 'Criar conta'} aoTocar={enviar} desabilitado={!valido || !configurado} carregando={enviando} />}>
        <FalaDoMascote
          personagem="tata"
          humor="feliz"
          texto={
            configurado
              ? 'Com uma conta você adiciona amigos, vê a ofensiva deles e eles veem a sua. Seus treinos continuam no celular.'
              : 'A parte social ainda não foi configurada neste app (falta ligar o Supabase). Todo o resto funciona normalmente.'
          }
        />
        <Campo rotulo="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="voce@email.com" />
        <Campo rotulo="Senha" value={senha} onChangeText={setSenha} secureTextEntry autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'} placeholder="Mínimo de 6 caracteres" />
        {erro ? (
          <Texto v="forte" cor={cores.perigo}>
            {erro}
          </Texto>
        ) : null}
        {aviso ? (
          <Texto v="forte" cor={cores.sucesso}>
            {aviso}
          </Texto>
        ) : null}
        <View style={{ alignItems: 'center', marginTop: espaco.s }}>
          <BotaoTexto
            titulo={modo === 'entrar' ? 'Não tenho conta: criar' : 'Já tenho conta: entrar'}
            cor={cores.primariaTexto}
            aoTocar={() => {
              setErro(null);
              setModo(modo === 'entrar' ? 'cadastrar' : 'entrar');
            }}
          />
        </View>
      </Tela>
    </KeyboardAvoidingView>
  );
}
