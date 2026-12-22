import { useFocusEffect } from 'expo-router';
import * as SQLite from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { migrar, type Banco } from './banco';
import { Repositorio } from './repositorio';

/** Adaptador do expo-sqlite para a porta Banco. */
function adaptar(db: SQLite.SQLiteDatabase): Banco {
  // As transações rodam uma de cada vez, na ordem em que foram pedidas. Sem isso, duas gravações
  // seguidas (ex.: registrar séries rápido) abrem transações sobrepostas e o SQLite recusa.
  let fila: Promise<unknown> = Promise.resolve();
  const emFila = (tarefa: () => Promise<void>) => {
    const proxima = fila.then(() => db.withTransactionAsync(tarefa));
    fila = proxima.catch(() => undefined);
    return proxima;
  };
  return {
    exec: (sql) => db.execAsync(sql),
    run: async (sql, params = []) => {
      await db.runAsync(sql, params);
    },
    all: (sql, params = []) => db.getAllAsync(sql, params),
    first: (sql, params = []) => db.getFirstAsync(sql, params),
    transacao: emFila,
  };
}

interface ValorDoContexto {
  repo: Repositorio;
  versao: number;
  /** Avisa as telas que os dados mudaram. */
  mudou: () => void;
}

const Contexto = createContext<ValorDoContexto | null>(null);

export function ProvedorDeDados({ children, carregando }: { children: ReactNode; carregando: ReactNode }) {
  const [repo, setRepo] = useState<Repositorio | null>(null);
  const [versao, setVersao] = useState(0);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        const db = await SQLite.openDatabaseAsync('gymapp.db');
        const banco = adaptar(db);
        await migrar(banco);
        if (ativo) setRepo(new Repositorio(banco));
      } catch (e) {
        if (ativo) setErro(String(e));
      }
    })();
    return () => {
      ativo = false;
    };
  }, []);

  const mudou = useCallback(() => setVersao((v) => v + 1), []);

  if (erro) throw new Error(`Não foi possível abrir o banco de dados: ${erro}`);
  if (!repo) return <>{carregando}</>;
  return <Contexto.Provider value={{ repo, versao, mudou }}>{children}</Contexto.Provider>;
}

export function useRepo() {
  const c = useContext(Contexto);
  if (!c) throw new Error('useRepo fora do ProvedorDeDados');
  return c;
}

/**
 * Carrega dados do repositório e recarrega quando a tela volta ao foco ou quando algo muda.
 */
export function useConsulta<T>(carregar: (repo: Repositorio) => Promise<T>, deps: unknown[] = []) {
  const { repo, versao } = useRepo();
  const [dados, setDados] = useState<T | null>(null);
  const [erro, setErro] = useState<Error | null>(null);
  const carregarRef = useRef(carregar);
  carregarRef.current = carregar;

  const recarregar = useCallback(() => {
    let ativo = true;
    carregarRef
      .current(repo)
      .then((d) => {
        if (ativo) {
          setDados(d);
          setErro(null);
        }
      })
      .catch((e: unknown) => ativo && setErro(e instanceof Error ? e : new Error(String(e))));
    return () => {
      ativo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repo, versao, ...deps]);

  useFocusEffect(recarregar);
  return { dados, erro, recarregar };
}
