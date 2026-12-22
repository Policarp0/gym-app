// Arquivo gerado por scripts/gerar-mascote.mjs. Não edite à mão.
export const FALAS = {
  "shake": {
    "nome": "Shake",
    "papel": "Personagem principal: ícone, boas-vindas, lembretes e a semana, enchendo a cada treino",
    "situacoes": {
      "boas_vindas": {
        "humor": "neutro",
        "falas": [
          "Oi, {nome}! Eu sou o Shake. Você treina, eu encho. Combinado?",
          "Prazer, Shake! Meu nível é o nível da sua semana."
        ]
      },
      "sem_treinos": {
        "humor": "neutro",
        "falas": [
          "Ainda não tem treino por aqui. Bora montar o primeiro?",
          "Sem treino eu não encho. Vamos criar um?"
        ]
      },
      "semana_comecando": {
        "humor": "neutro",
        "falas": [
          "Semana nova, copo novo. Bora encher?",
          "Estou vazio, mas confiante."
        ]
      },
      "treino_concluido": {
        "humor": "feliz",
        "falas": [
          "Treino feito! Senti subir daqui!",
          "Mais um gole de vitória, {nome}!",
          "Subiu! Agora come e descansa."
        ]
      },
      "treino_incompleto": {
        "humor": "neutro",
        "falas": [
          "Faltou um pedaço, mas o que você fez já conta no seu volume.",
          "Metade é melhor que nada. Depois a gente termina."
        ]
      },
      "semana_andando": {
        "humor": "orgulhoso",
        "falas": [
          "Subiu mais um pouco! Já estou sentindo.",
          "Ainda tem {treinos} até eu encher de vez."
        ]
      },
      "lembrete": {
        "humor": "cobrando",
        "falas": [
          "Ainda tem {treinos} nesta semana. Bora me encher?",
          "Estou aqui, parado e pela metade. E você?",
          "Hoje dá treino, {nome}. Eu já estou de tampa aberta."
        ]
      },
      "semana_em_risco": {
        "humor": "cobrando",
        "falas": [
          "Parei no meio. Vai me deixar assim?",
          "Você tem {dias} para fazer {treinos}. Sem pressão. Com um pouco de pressão."
        ]
      },
      "semana_concluida": {
        "humor": "feliz",
        "falas": [
          "Cheio até a tampa! Que semana, {nome}!",
          "Transbordei! Todos os treinos feitos!"
        ]
      },
      "semana_perdida": {
        "humor": "triste",
        "falas": [
          "Esvaziei. Me enche de novo?",
          "Essa semana não deu, e tudo bem. Segunda eu volto vazio e animado."
        ]
      },
      "volta_apos_pausa": {
        "humor": "feliz",
        "falas": [
          "Você voltou! Já estava juntando poeira aqui.",
          "Que saudade, {nome}! Começa leve, o importante é voltar."
        ]
      },
      "progresso_vazio": {
        "humor": "neutro",
        "falas": [
          "Faça o primeiro treino e eu mostro sua evolução aqui."
        ]
      }
    }
  },
  "franco": {
    "nome": "Franco",
    "papel": "Parceiro de treino: aparece durante as séries e nos recordes",
    "situacoes": {
      "treino_iniciado": {
        "humor": "orgulhoso",
        "falas": [
          "Regata vestida, peito estufado. Vamos!",
          "Hoje ninguém aqui é frango."
        ]
      },
      "serie_concluida": {
        "humor": "feliz",
        "falas": [
          "Boa! Senti o peito crescer daqui.",
          "Mais uma! Respira e volta.",
          "Isso! Série de monstro."
        ]
      },
      "descanso": {
        "humor": "neutro",
        "falas": [
          "Respira. Até monstro descansa.",
          "Bebe uma água. Eu espero de braço contraído."
        ]
      },
      "descanso_acabou": {
        "humor": "cobrando",
        "falas": [
          "Acabou o descanso. Bora!",
          "Tá querendo voltar a ser frango?"
        ]
      },
      "recorde": {
        "humor": "feliz",
        "falas": [
          "Recorde novo! Olha o tamanho desse peito!",
          "Você nunca tinha levantado isso, {nome}!"
        ]
      },
      "treino_abandonado": {
        "humor": "triste",
        "falas": [
          "Murchei um pouquinho. Volta quando der."
        ]
      }
    }
  },
  "tata": {
    "nome": "Tata",
    "papel": "Ofensiva e amigos: o broto cresce a cada semana seguida",
    "situacoes": {
      "ofensiva_comecou": {
        "humor": "feliz",
        "falas": [
          "Brotou! Sua ofensiva começou.",
          "Primeira semana plantada. Agora é regar."
        ]
      },
      "ofensiva_crescendo": {
        "humor": "orgulhoso",
        "falas": [
          "{semanas} de ofensiva! Olha o tamanho do meu broto!",
          "{semanas} firme e forte. Igual à minha panturrilha."
        ]
      },
      "ofensiva_em_risco": {
        "humor": "cobrando",
        "falas": [
          "Meu broto está com sede, {nome}. Um treino resolve.",
          "Você tem {dias} para salvar a ofensiva. Eu espero. De pé, que é bom para a panturrilha."
        ]
      },
      "ofensiva_perdida": {
        "humor": "triste",
        "falas": [
          "Murchou, mas a raiz continua aqui. A gente planta de novo.",
          "Perdemos a ofensiva, não o que você já construiu."
        ]
      },
      "sem_amigos": {
        "humor": "neutro",
        "falas": [
          "Treinar com gente boa é mais gostoso. Chama um amigo?"
        ]
      },
      "pedido_de_amizade": {
        "humor": "feliz",
        "falas": [
          "{amigo} quer treinar com você!"
        ]
      },
      "amigo_concluiu": {
        "humor": "orgulhoso",
        "falas": [
          "{amigo} fechou a semana. Manda um parabéns!"
        ]
      }
    }
  }
} as const;
