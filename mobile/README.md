# Gym App (mobile)

App de academia em **Expo SDK 58 + React Native + TypeScript**. Treinos ficam no celular (SQLite, funciona sem internet); login e amigos usam **Supabase**.

## Rodar no celular (Android)

1. Instale o Node.js 22 ou mais novo.
2. Nesta pasta: `npm install`
3. O app usa módulos nativos (SQLite, notificações, 3D), então gere um app de desenvolvimento uma vez:
   `npx eas-cli@latest build --profile development --platform android` (pede uma conta gratuita da Expo) e instale o APK no celular.
4. Depois, a cada uso: `npx expo start` e abra o app instalado.

Para ver no navegador do computador: `npx expo start --web`.

## Login e amigos (Supabase)

1. Crie um projeto gratuito em https://supabase.com.
2. No **SQL Editor**, rode o arquivo `../supabase/schema.sql`.
3. Copie `.env.example` para `.env` e preencha com a Project URL e a publishable key (`sb_publishable_...`), que ficam no botão **Connect** do painel.
4. Em Authentication > Providers, deixe "Email" ligado.

Sem o `.env`, o app funciona normalmente, só sem a parte social.

## Estrutura

- `src/domain/`: regras do negócio (semana, ofensiva, volume, lembrete), sem dependência de tela ou banco. Testes em `tests/`.
- `src/data/`: banco SQLite e repositório.
- `src/social/`: conta, amigos e publicação do resumo no Supabase.
- `src/app/`: telas (Expo Router). `src/ui/`: tema, componentes, mascotes.
- `src/avatar3d/`: avatar 3D muscular. `src/catalogo/`: catálogo de exercícios.
- `assets/mascote/`: Franco, Shake e Tata. Depois de trocar um SVG ou fala: `node scripts/gerar-mascote.mjs`.

## Comandos

- `npm test`: testes do domínio e do banco
- `npm run typecheck`: verificação de tipos
