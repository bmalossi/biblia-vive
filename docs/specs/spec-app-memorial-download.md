# Especificação: Disponibilização do App Memorial no Site Bíblia Vive

## Problem Statement

Muitos leitores que utilizam a Bíblia Vive na web desconhecem a existência do aplicativo móvel nativo **Memorial** (`br.bibliavive.memorial`), ou não compreendem o seu propósito bíblico de preservação espiritual. Na história bíblica, preservar o agir de Deus exigia esforço físico extremo (erguer pedras memoriais como em *Josué 4* e *1 Samuel 7:12*) ou acesso a pergaminhos raros. Hoje, a rotina acelerada faz com que experiências espirituais profundas, orações atendidas e reflexões sejam rapidamente esquecidas, mesmo existindo a facilidade de registrá-las instantaneamente no smartphone por voz ou texto. Os leitores precisam de uma convocação pastoral sóbria e acolhedora no site, com acesso direto e sem atritos para baixar e instalar o aplicativo em seus dispositivos.

## Solution

Criar uma experiência contextual e contínua no site da Bíblia Vive (sem necessidade de redirecionar para páginas externas complexas), composta por:
1. **Banner Pastoral de Convite** presente na Página Inicial (`/`), na visualização pública do Meu Memorial (`/memorial`) e na barra lateral dos leitores autenticados.
2. **Modal Contextual de Download** (`MemorialAppDownloadModal`) acionado pelo banner, contendo a chamada pastoral completa fundamentada em *Josué 4:7*, *1 Samuel 7:12* e *Deuteronômio 6:12*, botão de download direto do arquivo APK do Android com identificação de versão, orientações tranquilizadoras de instalação e aviso transparente de "Em breve na App Store" para usuários iOS.
3. **Painel de Controle no Admin** (`/admin/configuracoes`), permitindo alterar dinamicamente a URL do APK, a versão visível e a visibilidade dos banners através da tabela `app_config` do Supabase, sem necessidade de novo deploy do site.

## User Stories

1. Como leitor acessando a Página Inicial pelo celular Android, quero visualizar um convite pastoral sobre o Memorial, para que eu compreenda a importância de registrar meus marcos de fé no cotidiano.
2. Como leitor navegando na Página Inicial, quero clicar em "Conhecer e Baixar o App" no banner, para que um modal se abra mantendo minha posição de leitura na página.
3. Como leitor no modal de download, quero ler a exortação pastoral completa com referências bíblicas, para que eu compreenda que o app existe para preservar o agir de Deus e não como mera ferramenta de produtividade.
4. Como leitor em dispositivo Android, quero tocar no botão de download e baixar diretamente o arquivo APK oficial, para instalar o Memorial imediatamente no meu smartphone.
5. Como leitor que nunca instalou um APK antes, quero visualizar orientações simples e claras sobre como autorizar a instalação no Android, para que eu não me sinta inseguro com os alertas padrão do sistema operacional.
6. Como leitor em dispositivo iOS (iPhone ou iPad), quero ver uma sinalização elegante de que o app estará disponível em breve na App Store, com opção de continuar usando o Meu Memorial Web ou baixar o APK para outro dispositivo.
7. Como leitor acessando pelo computador desktop, quero ter acesso ao download direto do APK caso deseje transferi-lo ou testá-lo.
8. Como leitor autenticado na página `/memorial`, quero visualizar na barra lateral um card sóbrio com link para o App Memorial, para que eu possa levar meus registros para o celular.
9. Como visitante deslogado na página `/memorial`, quero ver o convite ao app nativo junto com o convite de criação de conta gratuita.
10. Como administrador do sistema, quero acessar `/admin/configuracoes` e atualizar a URL do APK do Memorial quando uma nova versão for compilada, para que todos os leitores passem a baixar a versão mais recente imediatamente.
11. Como administrador do sistema, quero poder desativar temporariamente o banner de download pelo painel admin caso ocorra alguma manutenção na distribuição do app.
12. Como leitor acessando o site em condições de internet instável, quero que o botão de download utilize um link de contingência padrão seguro (`/downloads/memorial.apk`) caso o banco de configurações demore a responder, para que minha experiência nunca quebre.

## Implementation Decisions

### 1. Banner Pastoral Inline (`MemorialAppBanner`)
- Implementado como componente React com suporte a duas variantes: `home` (horizontal, espaçoso, tipografia serifada e acento dourado) e `sidebar` (compacto, vertical, ideal para a barra lateral do Memorial e rodapé).
- Texto do título canônico aprovado: *"Antigamente, erguiam-se pedras para não esquecer. Hoje, você pode guardar cada marco de fé nas mãos."*
- Estritamente proibido o uso da palavra *"altar"* (reservada a sacrifícios e holocaustos); utilizar *"pedras de memória"* e *"marcos de fé"*.

### 2. Modal Contextual de Download (`MemorialAppDownloadModal`)
- Modal responsivo com acessibilidade (fechamento via `Escape`, clique no backdrop e botão de fechar).
- Exibe o logotipo oficial do Memorial em alta definição (`/images/memorial-logo.png`).
- Contém a narrativa pastoral completa:
  - O contraste entre as pedras de memória no deserto (*1 Samuel 7:12, Josué 4*) e o privilégio silencioso de registrar em tempo real.
  - A exortação de *Deuteronômio 6:12* (*"Guarda-te, que não te esqueças do Senhor"*).
- Detecta a plataforma do leitor (`Android`, `iOS` ou `Desktop`):
  - No Android/Desktop: botão de download direto com a versão atual configurada.
  - Bloco expansível de instruções: 1. Baixar o arquivo APK; 2. Permitir instalação de fontes confiáveis no navegador; 3. Concluir e entrar com a conta da Bíblia Vive.
  - No iOS: badge informativo "Em breve na App Store" + botão alternativo para navegar até o Meu Memorial Web.

### 3. Integração e Persistência no `app_config` (`appConfig.ts` e `AdminConfiguracoesPage.tsx`)
- Estrutura de dados persistida na tabela `app_config`:
  ```typescript
  export interface MemorialAppConfig {
    enabled: boolean;
    apkUrl: string;
    version: string;
  }
  
  export const DEFAULT_MEMORIAL_APP_CONFIG: MemorialAppConfig = {
    enabled: true,
    apkUrl: '/downloads/memorial.apk',
    version: '1.0.0',
  };
  ```
- Funções utilitárias `getMemorialAppConfig()` e `updateMemorialAppConfig()` com cache de 15 segundos em memória e fallback blindado.
- Adição da seção "Distribuição do App Memorial (Mobile)" em `/admin/configuracoes` com inputs para ativação, URL e versão.

### 4. Ativos Estáticos
- Cópia do arquivo de logotipo oficial (`logotipo-fundo-transparente.png` do projeto `memorial`) para `public/images/memorial-logo.png` na Bíblia Vive, garantindo disponibilidade estática com cache HTTP.
- Criação do diretório `public/downloads/` com arquivo ou link de fallback inicial.

## Testing Decisions

### O que caracteriza um bom teste
- Testar o comportamento observável pelo usuário final e contratos de dados, sem testar detalhes internos de implementação privada.
- Garantir que o texto respeite as diretrizes de governança (verificar ausência de termos proibidos e presença dos textos canônicos).

### Módulos e Componentes Testados
1. **`MemorialAppBanner` e `MemorialAppDownloadModal` (Integração de Interface):**
   - Renderização inicial do banner na variante `home` e `sidebar`.
   - Clique no botão disparando a abertura do modal.
   - Renderização dos elementos bíblicos e ausência de palavras não-canônicas.
   - Verificação do link de download apontando para a URL configurada.
   - Adaptação visual para ambiente iOS (exibição da mensagem "Em breve").
2. **`appConfig` (Camada de Configuração e Contingência):**
   - Teste de retorno seguro dos valores padrão quando o Supabase estiver indisponível ou retornar vazio.
   - Atualização e invalidação do cache em memória.

### Arte prévia de testes no repositório
- Seguir o padrão de testes com Vitest e Testing Library presente em `src/tests/MemorialCard.test.tsx`, `src/tests/EchoBanner.test.tsx` e `src/tests/on-publish.test.ts`.

## Out of Scope

- Implementação do build de release nas lojas Apple App Store e Google Play Store (mantido no repositório `memorial` via Expo EAS).
- Telas internas do aplicativo móvel React Native (o escopo é restrito à disponibilização, download e acolhimento no site da Bíblia Vive).
- Criação de nova rota pública de página dedicada (`/memorial/app`), optando pela Abordagem 2 (Modal Contextual + Banners).

## Further Notes

- O aplicativo `memorial-app` já utiliza o mesmo banco de dados Supabase da Bíblia Vive (`yqnsaslvxmqaeeccmcmg.supabase.co`) e as mesmas credenciais, de modo que qualquer conta criada ou utilizada no site funciona nativamente no app móvel.
