# Ponte do Saber 🎓

Protótipo **funcional** criado para um trabalho de Sociologia sobre o tema **Falta de acesso à educação de qualidade**.

O objetivo é demonstrar, por meio de uma solução tecnológica, como uma plataforma simples e de baixo custo poderia ajudar a reduzir parte das desigualdades educacionais — funcionando como uma **ponte** entre o aluno e as oportunidades de aprendizagem.

> “A tecnologia não substitui a escola ou o professor. Ela pode ampliar o acesso às oportunidades de aprendizagem.”

---

## Índice

- [Ideia central](#ideia-central)
- [Objetivo social](#objetivo-social)
- [Evidências sobre desigualdade educacional](#evidências-sobre-desigualdade-educacional)
- [Tecnologias](#tecnologias)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Como executar](#como-executar)
- [Contas demonstrativas](#contas-demonstrativas)
- [Fluxo de demonstração (recomendado para apresentação)](#fluxo-de-demonstração-recomendado-para-apresentação)
- [Recursos implementados](#recursos-implementados)
- [Persistência simulada (localStorage)](#persistência-simulada-localstorage)
- [Arquitetura preparada para evoluir](#arquitetura-preparada-para-evoluir)
- [Acessibilidade e ética](#acessibilidade-e-ética)
- [LGPD e privacidade (nota importante)](#lgpd-e-privacidade-nota-importante)
- [Observação acadêmica](#observação-acadêmica)

---

## Ideia central

O Ponte do Saber simula uma plataforma educacional complementar em que:

```
Professor publica → conteúdo fica disponível → aluno estuda → aluno realiza exercícios → sistema registra progresso
```

Um aluno que teve dificuldade em determinado conteúdo durante o trimestre, recebeu uma nota baixa ou simplesmente quer melhorar seu desempenho pode acessar a plataforma, encontrar o conteúdo publicado pelo professor, revisar a matéria e responder exercícios — sem depender exclusivamente da explicação dada em sala naquele momento.

---

## Objetivo social

Desigualdade educacional não aparece apenas na existência (ou não) de uma escola física. Fatores como **renda, acesso à internet, materiais de estudo, acompanhamento e oportunidades complementares** influenciam a aprendizagem.

O Ponte do Saber propõe uma ferramenta digital simples com esses princípios:

- 🔎 acessibilidade
- 👆 simplicidade
- ☁️ baixo consumo de internet (Materiais Leves)
- 📂 organização por disciplina e trimestre
- 🆓 materiais gratuitos
- 📱 mobile-first (acesso por celular)
- 🎯 autonomia do aluno

O sistema **não promete resolver completamente a desigualdade educacional**. Ele é apresentado como **ferramenta complementar** de apoio à educação.

### Evidências sobre desigualdade educacional

A página inicial agora contextualiza a proposta com dados nacionais do IBGE referentes a 2024: entre pessoas de 18 a 29 anos, a média de anos de estudo foi de **10,6** no quartil de menor rendimento domiciliar per capita e **13,5** no quartil de maior rendimento. A diferença de **2,9 anos** é um cálculo simples entre essas médias.

Fonte: [IBGE — A Educação no Brasil: entre metas e desigualdades](https://educa.ibge.gov.br/jovens/materias-especiais/23113-a-educacao-no-brasil-entre-metas-e-desigualdades.html).

Esses números são nacionais, não dados da escola, e não demonstram que o site provoque determinada melhora na aprendizagem. Eles ajudam a contextualizar o problema social, sem exagerar o impacto esperado da proposta.


---

## Tecnologias

| Camada             | Tecnologia                                |
| ------------------ | ----------------------------------------- |
| Estrutura          | **HTML5** semântico                       |
| Estilo             | **CSS3** puro (mobile-first / responsivo) |
| Interatividade     | **JavaScript puro** (ES6+)                |
| Persistência (MVP) | `localStorage` do navegador               |
| Disponibilidade | PWA com cache de arquivos estáticos e página de contingência offline |
| Estudo orientado | Recomendações locais explicáveis, pontos derivados de conclusões e conquistas por progresso |

Nenhum framework é obrigatório. A aplicação funciona diretamente no navegador.

---

## Estrutura de pastas

```
ponte-do-saber/
├── index.html                    # Página inicial pública (Landing)
├── README.md                     # Este arquivo
├── assets/
│   ├── icons/                    # Ícones (pasta preparada para o futuro)
│   └── images/                   # Imagens (pasta preparada para o futuro)
├── css/
│   ├── style.css                 # Estilos globais, tokens, layout do app
│   ├── responsive.css            # Breakpoints mobile / tablet
│   └── components.css            # Componentes reutilizáveis (abas, tabs, badges, materiais etc.)
├── js/
│   ├── data.js                   # SEED_DATA (dados iniciais demonstrativos)
│   ├── storage.js                # Store (camada de persistência — isolada)
│   ├── auth.js                   # Auth (login / signup / requireRole / logout)
│   ├── dashboard.js              # Helpers gerais (esc, toast, layout genérico, modal...)
│   ├── exercises.js              # Progress / Favorites / Answer
│   ├── aluno.js                  # UI & componentes do perfil Aluno
│   ├── professor.js              # UI & formulários do perfil Professor
│   └── app.js                    # Comportamentos da landing (ex.: menu toggle)
└── pages/
    ├── inicio.html               # Redireciona conforme perfil logado
    ├── login.html                # Tela de login (contas demonstrativas)
    ├── aluno.html                # Dashboard inicial do Aluno
    ├── disciplinas.html          # Minhas disciplinas + detalhe com abas
    ├── exercicios.html           # Área de exercícios com feedback
    ├── avisos-aluno.html         # Central de avisos para o aluno
    ├── materiais-leves.html      # Materiais leves (baixo consumo)
    ├── favoritos.html            # Meus favoritos
    ├── oportunidades.html        # Radar do Futuro
    ├── professor.html            # Dashboard inicial do Professor
    ├── conteudos.html            # Gerenciar conteúdos (Professor)
    ├── exercicios-professor.html # Gerenciar exercícios (Professor)
    ├── avisos.html               # Gerenciar avisos (Professor)
    ├── admin.html                # Painel administrativo
    ├── usuarios.html             # Gestão de usuários (Admin)
    └── conteudos-admin.html      # Gestão de conteúdos (Admin)
```

A arquitetura foi organizada para que **substituir o `localStorage` por Firebase / Supabase / API REST / SQL no futuro seja simples**: basta reescrever os métodos de `js/storage.js`, mantendo a mesma interface.

---

## Como executar

### Opção 1 — Servidor local simples (recomendado)

Use um servidor estático local para que todas as páginas tenham uma origem consistente e o armazenamento do navegador funcione de forma previsível. Exemplos:

**Python 3:**

```bash
python -m http.server 4173
```

**Node (com `npx`):**

```bash
npx serve -l 4173 .
```

**PHP:**

```bash
php -S localhost:4173
```

Depois acesse: `http://localhost:4173`

---

## Contas demonstrativas

Como é um protótipo escolar, **não há autenticação de segurança real** — as senhas são apenas demonstrativas.

| Perfil           | E-mail                       | Senha    |
| ---------------- | ---------------------------- | -------- |
| 🧑‍🎓 Aluno         | `aluno@pontedosaber.com`     | `123456` |
| 👩‍🏫 Professor     | `professor@pontedosaber.com` | `123456` |
| 🛡 Administrador | `admin@pontedosaber.com`     | `123456` |

---

## Fluxo de demonstração (recomendado para apresentação)

Essa sequência demonstra o **coração da aplicação** e funciona muito bem em uma apresentação escolar:

1. **Abrir a página inicial** (`index.html`)
   - Explicar o problema sociológico (desigualdade educacional e acesso a recursos).
   - Mostrar as seções: Como funciona, Recursos, Impacto, Sobre o projeto.
2. **Entrar como Professor**
   - Mostrar o Painel do Professor.
   - Publicar um **conteúdo** (ex.: Geografia - Urbanização) usando o botão “Novo conteúdo”.
   - Criar um **exercício** sobre esse conteúdo (4 alternativas + explicação).
   - Criar um **aviso** para a turma.
3. **Sair da conta** (botão Sair no header).
4. **Entrar como Aluno**
   - Mostrar que o **conteúdo recém-criado aparece automaticamente** no dashboard.
   - Usar a **busca global** para pesquisar o título do conteúdo.
   - Abrir a disciplina e o conteúdo; marcar como ★ **favorito**.
   - Responder o **exercício** e mostrar o **feedback** (certo / errado com explicação).
   - Mostrar o **progresso** sendo atualizado (números e barras).
5. **Mostrar os extras:**
   - **Materiais Leves** (para conexões limitadas).
   - **Radar do Futuro** (bolsas, cursos e oportunidades — claramente marcados como exemplo).
   - **Meus Favoritos**.
6. **Fechar com a mensagem social**: “A tecnologia não substitui a escola ou o professor. Ela pode ampliar o acesso às oportunidades de aprendizagem.”

---

## Recursos implementados

### Público (Landing / index.html)

- Logo + menu + botões **Entrar / Criar conta**.
- Hero principal com mensagem social e visual do dashboard simulado.
- Como funciona (3 etapas: Professor compartilha → Aluno acessa → Aluno pratica).
- Recursos (Conteúdo por trimestre, Materiais leves, Exercícios com feedback, Radar do Futuro).
- Impacto (Problema → Tecnologia → Oportunidade).
- Sobre o projeto (Problema / Proposta / Impacto).

### 3 perfis distintos

| Recurso                                                                 | Aluno | Professor  | Admin |
| ----------------------------------------------------------------------- | ----- | ---------- | ----- |
| Dashboard inicial                                                       | ✅    | ✅         | ✅    |
| Visualizar disciplinas                                                  | ✅    | —          | —     |
| Abrir disciplina com abas (Conteúdos / Materiais / Exercícios / Avisos) | ✅    | —          | —     |
| Central de avisos 🔔                                                    | ✅    | —          | —     |
| Seletor de trimestre                                                    | ✅    | —          | —     |
| Materiais leves (☁️ baixo consumo)                                      | ✅    | —          | —     |
| Exercícios com feedback e explicação                                    | ✅    | —          | —     |
| Progresso geral e por disciplina                                        | ✅    | —          | —     |
| Próxima atividade recomendada e revisão de questões pendentes           | ✅    | —          | —     |
| Pontos de estudo e conquistas derivados do progresso                     | ✅    | —          | —     |
| Cache PWA de páginas públicas e aviso de conexão                         | ✅    | ✅         | ✅    |
| Favoritos                                                               | ✅    | —          | —     |
| Busca global                                                            | ✅    | —          | —     |
| Radar do Futuro (oportunidades)                                         | ✅    | —          | —     |
| Publicar e remover conteúdos                                            | —     | ✅         | —     |
| Criar / remover exercícios                                              | —     | ✅         | —     |
| Criar / remover avisos                                                  | —     | ✅         | —     |
| Conteúdo aparece automaticamente para aluno                             | —     | ✅ (fluxo) | —     |
| Visão estatísticas gerais / reset demo                                  | —     | —          | ✅    |
| Gestão de usuários e conteúdos (visão)                                  | —     | —          | ✅    |

---

## Estudo orientado e gamificação leve

O painel do aluno escolhe uma próxima atividade por uma regra transparente: primeiro recomenda uma questão já tentada, mas ainda não concluída; depois sugere a primeira atividade pendente do catálogo. Isso é uma heurística didática simples, não inteligência artificial nem uma avaliação oficial de domínio.

- Cada atividade concluída corretamente representa **10 XP** calculados a partir das conclusões registradas. Repetir a mesma questão não duplica pontos.
- As conquistas cobrem primeiro passo, prática constante, revisão após tentativas, exploração dos três trimestres e conclusão das atividades demonstrativas de uma disciplina.
- O painel exibe o número de tentativas, conclusões, atividades restantes, progresso geral e todas as disciplinas.
- A recomendação é recalculada ao abrir o painel e usa o progresso local do perfil demonstrativo.

## PWA e modo offline

O manifesto e o service worker permitem instalar o site em navegadores compatíveis e abrir offline arquivos estáticos que já foram armazenados pelo navegador. Há um aviso de estado da conexão e uma página de contingência para uma rota que ainda não esteja no cache.

O cache contém páginas, folhas de estilo, scripts, manifesto e ícones do protótipo. **Não é sincronização de dados**: contas, favoritos e progresso permanecem no armazenamento local do navegador. Links externos continuam exigindo conexão; limpar o cache ou dados do site pode remover a disponibilidade offline. A instalação e o suporte offline variam por navegador e dispositivo.

## Persistência simulada (localStorage)

O protótipo usa o `localStorage` do navegador para simular um banco de dados. Isso dispensa servidor e backend no M.G.B escolar.

### Chaves utilizadas

- `ponteDoSaberDB` → banco completo (seed + conteúdos/exercícios criados pelo professor).
- `ponteSession` → sessão do usuário logado (id, nome, e-mail, perfil).
- `ponteProgress:v2:<id-do-perfil>` → tentativas e exercícios concluídos corretamente por perfil demonstrativo.
- `ponteFavorites:v2:<id-do-perfil>` → favoritos separados por perfil demonstrativo.
- As chaves antigas sem versão não são importadas para evitar misturar dados entre pessoas que compartilham o mesmo navegador.

### Camada Store (js/storage.js)

Todos os acessos passam por métodos reutilizáveis:

- `Store.init()` — cria ou recupera a base demonstrativa e trata dados locais inválidos.
- `Store.get()` / `Store.set(db)` — leem e persistem a base local com verificação básica de estrutura.
- `Store.reset()` — restaura a base de demonstração e limpa progresso/favoritos locais.
- `Store.session()` / `Store.setSession(user)` / `Store.logout()` — mantêm uma sessão mínima, sem colocar a senha nela.
- `Store.readUserData()` / `Store.writeUserData()` — isolam progresso e favoritos por perfil e centralizam o acesso ao armazenamento.

**Dica para apresentação:** se algo “der errado” na demo, entre como Admin e clique em **Restaurar dados demo**.

---

## Arquitetura preparada para evoluir

A intenção é **não criar uma aplicação descartável**. A estrutura permite substituir o `localStorage` por backend real sem reescrever a interface:

### Evoluções possíveis (futuro)

| Camada atual                   | Substituir por                                                  |
| ------------------------------ | --------------------------------------------------------------- |
| `localStorage` (Store.get/set) | **Firebase** / **Supabase** / **API REST** / **PostgreSQL**     |
| `Auth.login()` inline          | **Firebase Auth**, **Supabase Auth**, **JWT** com refresh token |
| Senhas `123456`                | Hash com **bcrypt** / **argon2** no backend                     |
| Arquivos (PDF, vídeo)          | **Storage** (S3, Firebase Storage, Cloudflare R2) + CDN         |
| Favoritos / progresso          | Tabelas / collections reais por usuário                         |
| Notas e acompanhamento         | Modelo relacional (Turmas, Matrículas, Tentativas, Resultados)  |
| Painel do professor            | Analytics reais por turma, agregados, sem expor dados pessoais  |

> Regra de arquitetura seguida no MVP: as telas não devem gravar diretamente no `localStorage`. O acesso passa por `Store`, `Auth`, `Progress` ou `Favorites`. Essa organização facilita a migração, mas não torna o armazenamento local seguro.

---

## Acessibilidade e ética

Boas práticas aplicadas:

- ✅ **HTML semântico** (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`).
- ✅ **Hierarquia de títulos** consistente (`h1` → `h2` → `h3`).
- ✅ **Foco visível** com `:focus-visible` azul em links, botões, campos e tabs.
- ✅ `aria-label`, `aria-labelledby`, `aria-selected`, `aria-live="polite"` (toasts e status).
- ✅ Botões claros; nenhuma informação depende **exclusivamente** de cor.
- ✅ Contraste de texto consistente (azul escuro / azul / laranja sobre branco e fundos claros).
- ✅ Navegação por teclado (Tab / Enter / Esc para fechar modais).
- ✅ Tamanho de fonte confortável, sem textos minúsculos.
- ✅ Mobile-first, com sidebar retrátil e botões grandes no celular.

---

## Privacidade, segurança e limites do protótipo

**Use somente contas e informações fictícias. Não cadastre alunos reais nem informe senhas, e-mails, nomes completos ou qualquer outro dado pessoal verdadeiro.**

O Ponte do Saber é um protótipo estático para demonstrar uma ideia em sala de aula:

- Não há backend, banco de dados institucional, API de autenticação ou controle de acesso no servidor.
- A base de demonstração, as contas de exemplo e a lógica do navegador podem ser inspecionadas e alteradas por qualquer pessoa com acesso à página.
- As senhas das contas demonstrativas ficam em texto simples no conjunto de dados do protótipo. A sessão não repete a senha, mas isso **não** equivale a autenticação segura.
- O formulário de criação de conta guarda o perfil e a senha demonstrativos apenas no armazenamento do navegador. Não use credenciais reais; limpar os dados do site remove essa persistência.
- O formulário de cadastro aceita somente e-mails fictícios terminados em `@example.test`, além de avisar que o nome também deve ser fictício. As contas predefinidas continuam sendo exemplos locais.
- A separação local de progresso e favoritos por perfil reduz mistura acidental em um mesmo navegador. Não é uma barreira de segurança contra alguém que inspecione ou edite o armazenamento.
- Se o navegador bloquear o armazenamento, o projeto usa uma alternativa temporária em memória. Nesse cenário, os dados podem desaparecer ao navegar ou recarregar.
- O site não deve ser usado para notas oficiais, frequência, comunicação institucional ou acompanhamento real de estudantes.

### Para evoluir para uma versão institucional

Antes de qualquer piloto com pessoas reais, a escola precisaria aprovar o escopo, as responsabilidades e o tratamento de dados. Tecnicamente, seria necessário:

1. Backend/API com autenticação real e autorização validada no servidor para cada operação.
2. Armazenamento de senhas com hash apropriado no servidor; nunca manter senhas em texto simples.
3. Banco de dados com regras de acesso, backups, recuperação e registro de alterações administrativas.
4. Coleta mínima de dados, política de retenção, transparência e revisão de privacidade adequada ao contexto escolar e à LGPD.
5. Links e oportunidades educacionais revisados periodicamente por uma pessoa responsável.
6. Testes funcionais, de segurança, acessibilidade e compatibilidade antes da disponibilização aos alunos.

Esses itens são uma lista de requisitos futuros, não recursos já implementados pelo protótipo.

---

## Verificações de qualidade

O repositório inclui um verificador sem dependências externas:

`node scripts/quality-check.mjs`

Ele verifica a sintaxe dos arquivos JavaScript e dos scripts embutidos nas páginas, referências locais a arquivos e integridade básica dos dados demonstrativos (coleções, IDs e relacionamentos). O GitHub Actions executa a mesma verificação em commits e pull requests. Um resultado positivo não substitui testes manuais de navegação, leitores de tela, dispositivos móveis ou uma auditoria de segurança.

## PWA e testes de lógica de estudo

Além dos testes de integridade e trimestres, `tests/pwa-and-learning.spec.cjs` valida as métricas do painel, uma resolução correta seguida de atualização de XP/conquista, ausência de overflow em 320/390/768 px, manifesto e navegação para páginas armazenadas sem conexão. O CI deve passar antes da integração; emulação de navegador ainda não é uma certificação de dispositivos físicos.

## Observação acadêmica

- Conteúdos, exercícios, nomes e registros educacionais são demonstrativos. O “Radar do Futuro” oferece links para páginas oficiais ou de referência, mas não monitora se editais e inscrições estão abertos.
- A lista de fontes é intencionalmente inicial: confirme regras, prazos, faixa etária e elegibilidade diretamente em cada instituição antes de compartilhar ou participar. Os links externos podem mudar e devem ser revistos periodicamente.
- Qualquer menção a plataformas reais (Khan Academy, OBMEP, FIES etc.) neste README é apenas ilustrativa de **onde o aluno poderia encontrar oportunidades reais**.

---

**Transformando acesso em oportunidade.** 🚀

## Testes de responsividade e navegação

O projeto inclui testes de navegador com Playwright para emular celulares compactos e grandes, tablets em retrato/paisagem e desktop. A suíte verifica overflow horizontal, menu móvel (abrir/fechar com Escape), formulário de acesso, navegação do aluno e renderização das rotas de aluno, professor e administração em largura de celular.

Requisitos: Node.js 22 ou compatível e dependências de desenvolvimento instaladas.

```bash
npm install
npx playwright install chromium
npm run test:quality
npm run test:responsive
```

A suíte testa viewports de 320, 360, 375, 390, 412, 430, 768, 900, 1024 e 1366 pixels e usa um servidor estático local de teste. Isso é **emulação automatizada de navegador**, não certificação em aparelhos físicos nem cobertura de todos os fabricantes, navegadores ou densidades de tela. Antes da apresentação, recomenda-se uma conferência manual adicional em pelo menos um Android e um iPhone, quando disponíveis.

## Lógica de atividades e trimestres

O catálogo de demonstração inclui **60 conteúdos e 60 questões** nas dez disciplinas cadastradas: são duas aulas e duas atividades por disciplina em cada trimestre, totalizando 20 conteúdos e 20 atividades por trimestre. Essa distribuição equilibra a demonstração e exercita os filtros, mas **não é uma matriz curricular oficial nem uma validação das aulas efetivamente ministradas**. A escola e cada professor devem conferir os temas, a sequência didática, o nível de dificuldade, as respostas e as explicações antes de qualquer uso pedagógico real.

A regra de organização é centralizada em `js/exercises.js`: quando uma questão está vinculada a um conteúdo, ela herda o trimestre desse conteúdo; quando não há vínculo, o trimestre deve ser selecionado explicitamente. Os filtros por trimestre devem afetar a contagem de conteúdos, questões, materiais relacionados e progresso exibido. O processo de qualidade verifica chaves únicas, vínculos disciplina/conteúdo, alternativas distintas, a opção correta revisada de cada questão, explicações, exatamente duas atividades por disciplina/trimestre, migração do esquema 1/2 para o 3 e tentativas corretas/incorretas.

A suíte Playwright emula três larguras adicionais para os principais fluxos acadêmicos (320, 390 e 768 pixels), verificando filtro por trimestre, navegação do conteúdo até uma atividade, envio de resposta e criação de questão pelo professor. Ela complementa, e não substitui, os testes gerais de responsividade.
