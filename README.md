# Ponte do Saber 🎓

Protótipo **funcional** criado para um trabalho de Sociologia sobre o tema **Falta de acesso à educação de qualidade**.

O objetivo é demonstrar, por meio de uma solução tecnológica, como uma plataforma simples e de baixo custo poderia ajudar a reduzir parte das desigualdades educacionais — funcionando como uma **ponte** entre o aluno e as oportunidades de aprendizagem.

> “A tecnologia não substitui a escola ou o professor. Ela pode ampliar o acesso às oportunidades de aprendizagem.”

---

## Índice

- [Ideia central](#ideia-central)
- [Objetivo social](#objetivo-social)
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

---

## Tecnologias

| Camada             | Tecnologia                                |
| ------------------ | ----------------------------------------- |
| Estrutura          | **HTML5** semântico                       |
| Estilo             | **CSS3** puro (mobile-first / responsivo) |
| Interatividade     | **JavaScript puro** (ES6+)                |
| Persistência (MVP) | `localStorage` do navegador               |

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

### Opção 1 — Simples (direto no navegador)

Basta abrir o arquivo `index.html` em qualquer navegador moderno.

> 💡 Em alguns navegadores, abrir por `file://` já funciona 100% para um M.G.B escolar.

### Opção 2 — Servidor local simples (recomendado)

Qualquer servidor estático resolve. Exemplos:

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
| Favoritos                                                               | ✅    | —          | —     |
| Busca global                                                            | ✅    | —          | —     |
| Radar do Futuro (oportunidades)                                         | ✅    | —          | —     |
| Publicar / editar / remover conteúdos                                   | —     | ✅         | —     |
| Criar / remover exercícios                                              | —     | ✅         | —     |
| Criar / remover avisos                                                  | —     | ✅         | —     |
| Conteúdo aparece automaticamente para aluno                             | —     | ✅ (fluxo) | —     |
| Visão estatísticas gerais / reset demo                                  | —     | —          | ✅    |
| Gestão de usuários e conteúdos (visão)                                  | —     | —          | ✅    |

---

## Persistência simulada (localStorage)

O protótipo usa o `localStorage` do navegador para simular um banco de dados. Isso dispensa servidor e backend no M.G.B escolar.

### Chaves utilizadas

- `ponteDoSaberDB` → banco completo (seed + conteúdos/exercícios criados pelo professor).
- `ponteSession` → sessão do usuário logado (id, nome, e-mail, perfil).
- `ponteProgress` → respostas e progresso dos exercícios do aluno.
- `ponteFavorites` → lista de IDs dos conteúdos/materiais salvos como favoritos.

### Camada Store (js/storage.js)

Todos os acessos passam por métodos reutilizáveis:

- `Store.init()` — cria o banco caso não exista (a partir do `SEED_DATA`).
- `Store.get()` — retorna o banco completo.
- `Store.set(db)` — persiste o banco modificado.
- `Store.reset()` — restaura os dados demonstrativos originais.
- `Store.session()` / `Store.setSession(user)` / `Store.logout()` — sessão do usuário.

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

> Regra de arquitetura seguida no MVP: a camada de **UI nunca grava diretamente no `localStorage`**. Ela sempre passa por `Store`, `Auth`, `Progress` ou `Favorites`.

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

## LGPD e privacidade (nota importante)

**NÃO UTILIZE INFORMAÇÕES PESSOAIS REAIS NESTE PROTÓTIPO.**

No M.G.B escolar:

- Todas as contas e conteúdos são **fictícios/demonstrativos**.
- Nenhum dado é enviado pela internet — tudo fica apenas no navegador de quem abrir a página.
- O protótipo **não coleta** e-mail real, nome real, telefone, documentos ou qualquer dado sensível.

### Em uma versão real, seriam obrigatórios:

1. 🔐 **Autenticação segura** (hash de senha + 2FA + recuperação de conta).
2. 🗄 **Banco de dados** protegido (acesso mínimo, backups criptografados, logs de auditoria).
3. 🛡 **Proteção de dados pessoais** (anonimização quando possível, minimização de dados).
4. 👥 **Controle de acesso e permissões** (RBAC: aluno só vê suas coisas, professor só vê suas turmas etc.).
5. 💾 **Backups automáticos** e plano de recuperação.
6. 📜 **Termos de uso, política de privacidade e consentimento** conforme **LGPD** (Lei Geral de Proteção de Dados, Lei nº 13.709/2018).
7. 🚸 **Moderação** (para comentários, fóruns ou ambientes colaborativos).

---

## Observação acadêmica

- Conteúdos, exercícios, nomes, oportunidades do “Radar do Futuro”, bolsas e cursos citados no protótipo são **exemplos didáticos / demonstrativos**.
- Em produção, o “Radar do Futuro” **deveria** linkar apenas fontes oficiais e verificadas (ex.: portais do governo, instituições públicas, plataformas consolidadas).
- Qualquer menção a plataformas reais (Khan Academy, OBMEP, FIES etc.) neste README é apenas ilustrativa de **onde o aluno poderia encontrar oportunidades reais**.

---

**Transformando acesso em oportunidade.** 🚀
