# Tickets: Disponibilização do App Memorial no Site Bíblia Vive

Referência da especificação: [spec-app-memorial-download.md](file:///c:/Users/sorai/Desktop/Bruno/Projetos/Biblia/biblia-vive-leitura-main/docs/specs/spec-app-memorial-download.md)

Triage label: `ready-for-agent`

---

## Ticket 1: Camada de Configuração Dinâmica e Suporte em `app_config`
<!-- triage: ready-for-agent -->

**What to build:** Implementação dos tipos e funções utilitárias em `src/lib/appConfig.ts` para carregar e atualizar a configuração de distribuição do App Memorial (`memorial_app_enabled`, `memorial_app_apk_url`, `memorial_app_version`) com cache em memória (15s) e fallback blindado local (`/downloads/memorial.apk`, versão `1.0.0`, ativo `true`). Adição dos campos de gerenciamento na página `/admin/configuracoes` (`AdminConfiguracoesPage.tsx`).

**Blocked by:** None — can start immediately.

- [ ] Interface `MemorialAppConfig` e `DEFAULT_MEMORIAL_APP_CONFIG` exportadas em `src/lib/appConfig.ts`.
- [ ] Funções `getMemorialAppConfig(forceRefresh?: boolean)` e `updateMemorialAppConfig(updates)` implementadas com tratamento de erros.
- [ ] Seção "Distribuição do App Memorial (Mobile)" adicionada ao painel `AdminConfiguracoesPage.tsx`.
- [ ] Testes unitários para `getMemorialAppConfig` cobrindo cenários com e sem falha de rede.

---

## Ticket 2: Ativos e Componente do Modal Contextual de Download
<!-- triage: ready-for-agent -->

**What to build:** Cópia do logotipo transparente oficial do Memorial para `public/images/memorial-logo.png` e implementação do componente acessível `MemorialAppDownloadModal.tsx`. O modal exibe a chamada pastoral completa (contrastando o esforço antigo das pedras de memória em Josué 4 e 1 Sm 7:12 com o privilégio silencioso atual, sem usar o termo "altar"), botão de download direto para Android/Desktop com número da versão, bloco explicativo de instalação do APK e aviso elegante de "Em breve" para usuários no iOS.

**Blocked by:** Ticket 1

- [ ] Imagem `public/images/memorial-logo.png` disponível no projeto da Bíblia Vive.
- [ ] Componente `MemorialAppDownloadModal.tsx` criado em `src/components/memorial/`.
- [ ] Detecção de plataforma (Android, iOS, Desktop) implementada de forma reativa.
- [ ] Chamada pastoral canônica renderizada rigorosamente conforme aprovada, sem a palavra "altar".
- [ ] Instruções passo a passo de autorização do APK no Android integradas de forma tranquila.
- [ ] Tratamento de acessibilidade (fechamento por ESC, backdrop e foco gerenciado).

---

## Ticket 3: Banner Pastoral Inline e Integração nas Telas (Home, Meu Memorial e Rodapé)
<!-- triage: ready-for-agent -->

**What to build:** Criação do componente `MemorialAppBanner.tsx` com as variantes `home` e `sidebar`, e integração visual nas telas principais: `HomePage.tsx` (seção pastoral após os livros da Bíblia), `MemorialPage.tsx` (apresentação deslogada), `MemorialSidebar.tsx` (barra lateral logada) e link no rodapé em `Layout.tsx`.

**Blocked by:** Ticket 2

- [ ] Componente `MemorialAppBanner.tsx` criado em `src/components/memorial/` com variantes `home` e `sidebar`.
- [ ] Banner integrado na `HomePage.tsx` respeitando o design system sóbrio da Bíblia Vive.
- [ ] Banner integrado na `MemorialPage.tsx` e `MemorialSidebar.tsx`.
- [ ] Link no rodapé `Layout.tsx` permitindo abrir o modal de download a qualquer momento.
- [ ] Se a configuração `enabled` for falsa em `app_config`, os banners e links permanecem ocultos.

---

## Ticket 4: Bateria de Testes Automatizados e Validação de Tipos
<!-- triage: ready-for-agent -->

**What to build:** Testes de integração em `src/tests/MemorialAppDownload.test.tsx` com Vitest e Testing Library verificando a renderização do banner, abertura do modal ao clicar, conformidade dos textos teológicos/pastorais, links de download e execução sem erros do `npm run build` / checagem de tipos TypeScript.

**Blocked by:** Ticket 3

- [ ] Arquivo de teste `src/tests/MemorialAppDownload.test.tsx` implementado.
- [ ] Teste validando abertura e fechamento do modal a partir do clique no banner.
- [ ] Teste assegurando a ausência de termos proibidos (ex.: "altar") e presença dos versículos de fé.
- [ ] Teste de detecção de plataforma e botão correspondente.
- [ ] Verificação de lint e build de produção sem erros de tipagem.
