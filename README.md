# 🧁 Mi Cakes — Confeitaria Artesanal

> Sistema de gestão de custos, receitas e produtos para a Mi Cakes — confeitaria artesanal personalizada localizada em Macaé/RJ.

**Feito com carinho, pensado para você.**

📍 Cond. Village Horto — Horto — Macaé — RJ
📱 [(22) 99986-1465](https://wa.me/5522999861465)
✉️ [micakes.contato@gmail.com](mailto:micakes.contato@gmail.com)
⏰ Segunda a Segunda, das 9h às 21h
📷 [@micakesconfeitariaartesanal](https://www.instagram.com/micakesconfeitariaartesanal)

---

## O que é o Mi Cakes

O Mi Cakes é uma aplicação de gestão interna desenvolvida para substituir o controle manual em planilhas, oferecendo clareza sobre custos de insumos, receitas e precificação de produtos, além de permitir acompanhar como os preços variam ao longo do tempo. O sistema foi projetado para ser simples, confiável e escalável.

## Para que serve

- Cadastrar e manter o cadastro de insumos ativos
- Registrar cada compra com data, quantidade e valor total; o valor unitário é calculado automaticamente
- Visualizar o histórico de preços e a variação em gráfico (últimos 12 meses)
- Consultar rapidamente o valor da última compra de cada insumo
- Montar componentes reutilizáveis e receitas completas com custo automático em tempo real
- Precificar produtos com margem, mão de obra e alertas de variação de custo
- Exibir vitrine pública de produtos com características especiais (Sem Glúten, Sem Lactose, Vegano)
- Preservar o histórico de forma permanente, sem perda de dados (soft delete)

---

## Stack Tecnológica

| Camada | Tecnologia | Detalhes |
|---|---|---|
| **Frontend** | React 18 + TypeScript + Vite | Interface responsiva, com carregamento otimizado por página |
| **Componentes visuais** | Material UI (MUI) | Componentes prontos, tema personalizado e navegação responsiva |
| **Gráficos** | Recharts | Evolução do custo unitário dos últimos 12 meses |
| **Consumo da API** | Axios | Comunicação com a API e tratamento de erros |
| **Backend** | C# / .NET 8 Web API | Arquitetura DDD (Domain, Application, Infrastructure, API) |
| **Banco de Dados** | PostgreSQL | Supabase, Neon ou PostgreSQL local |
| **ORM** | Entity Framework Core 8 | Npgsql, Migrations e coluna calculada STORED |
| **Validação** | FluentValidation | Regras de entrada desacopladas e integradas ao pipeline |
| **Documentação/Testes** | Swagger / OpenAPI (Swashbuckle) | Documentação interativa e comentários XML habilitados |
| **Tratamento de Erros** | RFC 7807 (ProblemDetails) | Middleware global de tratamento padronizado de exceções |

### Ambiente
- Desenvolvimento executado localmente antes da publicação
- Hospedagem em serviços gratuitos: Vercel (frontend), Render (backend), Supabase/Neon (banco)

---

## Fases do Projeto

| Fase | Período | Foco Principal |
|---|---|---|
| **Fase 1** | Mantida | Gestão de insumos, histórico de compras, evolução de preços e importação de dados |
| **Fase 2** | Mantida | Autenticação, usuários e permissões |
| **Fase 3** | Implementada | Navegação pública, vitrine e estrutura de apresentação |
| **Fase 4** | **Concluída** | Componentes, receitas, produtos, precificação automática, alertas de variação e vitrine pública |
| **Fase 5** | **Concluída** | Personalização da marca Mi Cakes — logo, identidade visual, Quem Somos e dados de contato |
| **Fase 6** | **Concluída** | Módulo de geração de fichas técnicas em PDF para impressão |
| **Fase 7** | A definir | Painéis gerenciais, relatórios e integrações |

> A Fase 3 adiciona navegação pública e acolhedora sem login obrigatório. A barra lateral operacional é habilitada conforme o perfil:
> - **`Admin`:** Acesso total, incluindo Insumos, Compras, gestão de usuários, Receitas, Produtos, Precificação e Relatórios.
> - **`Manager`:** Acesso a Insumos, Compras, Receitas, Produtos, Precificação e Relatórios; sem gestão de usuários.
> - **`Team`:** Acesso a Componentes, Receitas e consulta interna de Produtos; sem acesso a Insumos, Compras, cadastro de Produtos, Precificação ou Relatórios.
> - **`Customer`:** Acesso ao Meu Perfil e às páginas públicas; vitrine somente leitura e sem barra lateral operacional.
> - **Visitante (deslogado):** Acesso às páginas institucionais e à vitrine pública.
>
> A Fase 4 adiciona cadastro e gestão de Componentes e Receitas para `Admin`, `Manager` e `Team`; cadastro de Produtos, Precificação e Relatório de Custos para `Admin` e `Manager`; e vitrine pública para todos. Clientes e visitantes veem somente nome, descrição, características especiais e ingredientes principais na vitrine.
>
> **Ajustes de UX da Fase 4 aplicados:**
> - Custo total em tempo real nas telas de cadastro e edição de Componentes e Receitas;
> - Listagem de produtos com botão "+ Novo Produto", coluna "Origem", coluna "Tipo", cabeçalho de ações centralizado e filtros inteligentes (Status, Origem, Tipo e Alerta de Custo);
> - Formulário unificado de criação/edição de produtos com blocos ordenados, tabela de ingredientes inteligente (travada para origem Receita e livre para Personalizado com botões de adição) e bloco completo de Itens Extras;
> - Tela de Detalhes do Produto sem valores de custo e sem itens extras, com composição de ingredientes limpa e características especiais em destaque;
> - Vitrine pública exibindo características especiais (Sem Lactose, Sem Glúten, Vegano e especificações).

---

## Fichas técnicas em PDF

A biblioteca `@react-pdf/renderer` gera fichas técnicas das telas de detalhes de Componentes, Receitas Completas e Produtos.

```bash
cd frontend
npm install @react-pdf/renderer
```

Use o componente reutilizável nas telas:

```tsx
<BotaoGerarPDF
  tipo="componente"
  dados={componente}
  nomeArquivo={componente.nome}
  label="📄 Imprimir Ficha"
/>
```

Os tipos aceitos são `componente`, `receita` e `produto`. Os dados esperados são os objetos `Componente`, `ReceitaCompleta` ou `Produto` já utilizados pelas páginas de detalhes. O nome do arquivo aceita o nome exibido ao usuário e é convertido para o padrão `MiCakes_[Tipo]_[Nome]_[Data].pdf`.

Estrutura dos documentos:
- Componente: nome, tempo de preparo, status, insumos e modo de preparo.
- Receita: nome, rendimento, tempo de preparo, componentes/insumos e modo de preparo.
- Produto: nome público, origem, tipo, características especiais, ingredientes principais e composição.

Os documentos ficam em `frontend/src/components/pdf/`. Cabeçalho, rodapé, estilos e tabela são definidos em `modelos/`; utilitários de formato ficam em `utils/`.

O layout das fichas usa papel A4 retrato, margem superior reduzida para 14 mm e margens laterais de 15 mm. Títulos de seção possuem linha separadora suave, tabelas usam bordas reforçadas e cabeçalhos repetidos em quebras de página.
As fichas usam títulos de seção em 14 pt, conteúdo e tabelas em 12 pt e rodapé em 9 pt. O nome do Componente/Receita e a origem do Produto recebem destaque em 14 pt e negrito.

Para adicionar um novo documento:
1. Crie o componente do modelo em `src/components/pdf/modelos/`.
2. Reutilize `CabecalhoPadrao`, `RodapePadrao`, `EstilosGlobaisPDF` e `TabelaInsumos`.
3. Amplie o tipo `TipoFichaPDF` e o seletor de documentos em `BotaoGerarPDF.tsx`.
4. Integre o botão na tela de origem e passe somente os dados técnicos necessários.

> **Regra obrigatória:** as fichas técnicas não incluem custos, preços, subtotais, margens ou qualquer valor monetário.

---

## Estrutura do Projeto

```text
ConfeitarIA/
├── .agents/                            # Governança, regras e habilidades dos agentes
│   ├── AGENTS.md                       # Diretrizes por papel (Backend, Frontend, DBA, QA)
│   └── skills/                         # Procedimentos e regras de negócio específicas
├── backend/                            # API C# .NET 8 com Arquitetura DDD
│   ├── ConfeitarIA.sln
│   ├── ConfeitarIA.Domain/             # Model / Domínio Puro: Entidades, Regras e Repositórios
│   ├── ConfeitarIA.Application/        # Service / Casos de Uso: DTOs, Serviços e FluentValidation
│   ├── ConfeitarIA.Infrastructure/     # Persistência / EF Core 8: DbContext, Migrations e Npgsql
│   └── ConfeitarIA.API/                # Controller / Apresentação: Endpoints, Swagger UI e Middlewares
├── frontend/                           # Interface React 18 + TS + Vite
│   ├── src/
│   │   ├── components/                 # Layout, formulários, tabelas, gráfico e estados
│   │   ├── hooks/                      # Hooks reutilizáveis
│   │   ├── pages/                      # Insumos, compras, receitas, produtos e relatórios
│   │   ├── services/                   # Axios e chamadas à API
│   │   ├── types/                      # Tipos de insumos, compras, receitas e produtos
│   │   ├── utils/                      # Formatação de datas e valores
│   │   ├── App.tsx                     # Rotas da aplicação
│   │   └── theme.ts                    # Tema e paleta do MUI
│   ├── package.json
│   └── vite.config.ts
├── docs/                               # Documentação técnica e especificações
│   ├── SDD-Fase1.md                    # Especificação de Detalhamento de Software (Fase 1)
│   ├── SDD-Fase2.md                    # Especificação de autenticação e permissões
│   ├── SDD-Fase3.md                    # Navegação pública e estrutura de apresentação
│   ├── Fase2-Instrucoes.md             # Regras complementares da Fase 2
│   ├── Fase3-Instrucoes.md             # Regras complementares da Fase 3
│   ├── SDD-Fase4.md                    # Receitas, precificação e produtos
│   ├── Fase4-Instrucoes.md             # Regras originais da Fase 4
│   ├── SDD-Fase4 - Ajuste e revisão.md # Fluxo revisado de produtos e receitas
│   └── Fase4-Ajustes-Instrucoes.md     # Ajustes complementares da Fase 4
├── README.md                           # Este arquivo
└── .gitignore
```

---

## Frontend — Execução

### Pré-requisitos
- [Node.js](https://nodejs.org/) instalado
- API do backend em execução na porta `5000`

### Instalar dependências e iniciar
Na raiz do projeto:
```bash
cd frontend
npm install
npm run dev
```
O Vite disponibiliza a aplicação em [http://localhost:5173](http://localhost:5173).

Por padrão, o frontend consome a API em `http://localhost:5000/api`. Para utilizar outro endereço, defina `VITE_API_URL` em `frontend/.env.local`, por exemplo:
```env
VITE_API_URL=http://localhost:5000/api
```

### Gerar build de produção
```bash
cd frontend
npm run build
```

### Funcionalidades disponíveis
- Listagem de insumos com filtros por ativos, inativos ou todos
- Busca reutilizável por nome nas listas de Insumos, Componentes, Receitas Completas, Produtos e Custos e Preços; filtra em tempo real sem diferenciar maiúsculas/minúsculas e funciona em conjunto com os demais filtros
- Campo de busca responsivo, com largura ampliada em desktop e largura total em telas menores; contagens acompanham os resultados e uma mensagem amigável é exibida quando não há correspondências
- Layout e navegação: rodapé posicionado no fundo da janela em páginas curtas e após o conteúdo em páginas longas, usando Flexbox no layout global
- Navegação mobile: busca do cabeçalho oculta abaixo de 768 px; menu público para visitantes e menu administrativo com Meu Perfil e Sair sempre acessível para usuários autenticados
- Navegação responsiva: menu público e logado compartilham ícones, tipografia e estrutura; o menu logado inclui a seção “Páginas Públicas” com acesso a Início, Produtos, Quem Somos e Contato
- Menu mobile público abre pela esquerda; marca fica ao lado do hambúrguer e a ação alinhada à direita; botão Sair fixo no rodapé do menu, com títulos, ícones e separadores padronizados
- Ação do cabeçalho mantém Entrar para visitantes; Sair aparece no cabeçalho apenas em telas pequenas, enquanto em telas grandes permanece no menu do usuário
- Cabeçalho e menu responsivos atualizados sem alterar largura, estrutura ou dimensionamento do conteúdo das telas internas
- Cadastro, edição, inativação e reativação de insumos
- Registro de compras de insumos ativos; o valor unitário é calculado pela API
- Na tela de Registrar Compra, a última compra aparece ao selecionar o insumo, com o valor total em destaque
- Layout de Compras reorganizado: dica compacta ao lado do formulário e histórico alinhado à largura do formulário abaixo; em telas pequenas, os blocos ficam empilhados
- Histórico completo das compras do insumo selecionado, com opção de exclusão e confirmação
- Detalhes do insumo com custo atual, última compra, histórico e gráfico de preços dos últimos 12 meses
- Exclusão de compras individuais, mantendo o insumo e os demais registros
- Layout responsivo para celular e laptop, com mensagens de carregamento e erro
- Cadastro e login por email ou telefone, perfil pessoal e endereços
- Administração de usuários, perfis, bloqueios e senha temporária
- Access/refresh tokens mantidos somente em memória no navegador
- Cadastro e gestão de componentes e receitas completas para `Admin`, `Manager` e `Team`
- Cadastro e montagem de produtos, itens extras e precificação para `Admin` e `Manager`
- Formulário de produto impede publicação sem tipo válido; a vitrine pública organiza categorias em ordem personalizada e a página de login usa espaçamento responsivo
- Página inicial conta com carrossel automático (intervalo de 5,5 segundos, pausado ao passar o mouse) e manual de apresentação e categorias; os cards de categoria exibem imagem em tela cheia com texto sobreposto e, no desktop, o carrossel é centralizado com cards quadrados de 562,5 px; Contato inclui Instagram e mantém o formulário desabilitado enquanto está em desenvolvimento
- A página inicial com carrossel está disponível em `/` e `/inicio`
- Componentes reutilizáveis dentro de receitas completas, com insumos detalhados no custo
- Produto criado automaticamente para cada receita completa; dados públicos editáveis sem cadastro manual
- Ingredientes principais gerados por seleção, marcadores alimentares e controle de exibição pública (desativado por padrão)
- Criação e edição de produtos com botão Voltar, popups com ações específicas e blocos colapsáveis independentes para receitas e componentes
- Produtos personalizados permitem múltiplas receitas ou componentes na composição; cada bloco pode ser expandido, removido individualmente e possui checkbox de ingrediente principal
- Os checkboxes de Ingrediente Principal têm marcação visual imediata dentro dos blocos de receitas/componentes e na tabela de Itens Extras
- Tela de detalhes dos produtos possui botão Voltar, composição agrupada sem valores monetários e bloco de descrição/modo de preparo sem repetir receitas ou componentes duplicados
- Nos blocos de Receita da composição, componentes internos são listados pelo nome antes dos insumos diretos da receita
- Produtos gerados a partir de receitas bloqueiam inclusão/removal da composição e de itens extras na edição; o nome público continua editável e os checkboxes "Principal" permanecem ativos
- A tela de precificação inclui KPIs explicados, alerta inteligente de custo, tabela Pareto com top 5 e evolução histórica de custo, preço e margem por 12 meses
- A precificação V2 agrupa mão de obra em bloco recolhível, mantém o preço sugerido próximo ao preço final e aplica feedback visual da margem sobre custo em tempo real
- Custos e Preços oferece ordenação em todas as colunas, tooltips explicativos, atualização da última precificação, indicadores por variação/margem e resumo automático dos filtros
- Na lista de Produtos, o nome abre os detalhes ao ser clicado, a origem é resumida em “Receita” ou “Personalizado” e alertas de custo usam contraste amarelo suave
- Na lista de Insumos, o nome do insumo é clicável e abre a página de detalhes
- Componentes e Receitas Completas possuem páginas de detalhes com nomes clicáveis, composição sem valores monetários e botões de voltar/editar
- Nas páginas de detalhes de Componentes e Receitas, o Status possui espaçamento próprio para evitar sobreposição visual
- Na tabela de Custos e Preços, os cabeçalhos são compactados em duas linhas quando necessário e a margem sobre custo usa somente cor no texto
- Em Criar e Editar Produto, os blocos de Receita exibem primeiro os componentes internos com seus nomes e insumos, seguidos dos insumos diretos da receita
- Produtos personalizados carregam os detalhes completos de receitas e componentes ao montar os blocos, garantindo a visualização dos insumos internos
- Custo detalhado por insumo, análise Pareto 80/20, preço sugerido e alerta de variação de custo
- Relatório de custos e preços somente para produtos vinculados a receitas, para `Admin` e `Manager`
- Vitrine pública carregada da API, sem exposição de custos ou preços internos
- Produtos públicos organizados em seis categorias nas rotas `/produtos/bolos`, `/produtos/sobremesas`, `/produtos/docinhos-festas`, `/produtos/bolos-decorados`, `/produtos/massas-salgadas` e `/produtos/edicao-limitada`
- O filtro público utiliza o campo `tipoProduto`; cada página de categoria consulta somente produtos ativos, com apresentação pública e categoria correspondente
- Imagens esperadas em `frontend/public/images/categorias/`: `bolos.jpg`, `sobremesas.jpg`, `docinhos-festas.jpg`, `bolos-decorados.jpg`, `massas-salgadas.jpg` e `edicao-limitada.jpg`
- Orçamentos de bolos decorados permanecem fora do escopo atual

---

## Backend — Execução e Testes

### Pré-requisitos
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) ou superior instalado
- Instância do **PostgreSQL** ativa (local, Docker ou cloud como Supabase/Neon)
- Ferramenta de linha de comando do EF Core (`dotnet tool install --global dotnet-ef`)

### Configuração do Banco de Dados
A string de conexão padrão encontra-se em `backend/ConfeitarIA.API/appsettings.Development.json`:
```json
"ConnectionStrings": {
  "DefaultConnection": "Host=localhost;Port=5432;Database=confeitaria_dev;Username=xxxxxx;Password=xxxxx"
}
```

### Autenticação e notificações (Fase 2)
- Em desenvolvimento, a API gera uma chave JWT efêmera se `Jwt:Secret` não estiver definida. As sessões expiram quando a API reinicia.
- Em outros ambientes, configure `Jwt__Secret` como variável de ambiente (mínimo 32 bytes). Nunca versione esse segredo.
- No primeiro início após a migration, um Admin é criado com email `admin@confeitaria.local`; a senha temporária é exibida uma única vez no console da API e deve ser alterada no primeiro acesso.
- O envio de recuperação por email exige `Notifications__Email__SmtpHost`, `Notifications__Email__Sender` e os demais parâmetros SMTP. Configure credenciais via ambiente, não em arquivos versionados.
- O adaptador WhatsApp envia `{ "to": "...", "message": "..." }` para `Notifications__WhatsApp__Endpoint`, com bearer token em `Notifications__WhatsApp__AccessToken`.
- Sem um provedor configurado, o endpoint de recuperação informa erro de envio; configure os canais antes de habilitar recuperação em produção.

As configurações correspondentes e os valores padrão não secretos estão em `backend/ConfeitarIA.API/appsettings.json`.

### Aplicar as Migrações
Navegue até a pasta `backend/` e execute:
```bash
cd backend
dotnet ef database update --project ConfeitarIA.Infrastructure --startup-project ConfeitarIA.API
```

### Iniciar a API
Para rodar a API no perfil HTTP padrão (porta `5000`):
```bash
cd backend
dotnet run --project ConfeitarIA.API --launch-profile "http"
```
> **Dica:** O uso do perfil `--launch-profile "http"` é recomendado para testes locais para evitar avisos de certificados SSL autoassinados no navegador. Caso deseje rodar com HTTPS (porta `5001`), utilize `--launch-profile "https"`.

### Testes Interativos via Swagger UI
Com a API em execução, o navegador abrirá automaticamente ou você poderá acessar:
* **Interface Swagger direta:** [http://localhost:5000/swagger/index.html](http://localhost:5000/swagger/index.html)
* **Atalho simplificado:** [http://localhost:5000/swagger](http://localhost:5000/swagger)
* **Raiz da aplicação:** [http://localhost:5000](http://localhost:5000) (redireciona automaticamente para o Swagger UI)
* **Em HTTPS (se utilizado o perfil "https"):** [https://localhost:5001/swagger/index.html](https://localhost:5001/swagger/index.html)

---

## Endpoints Disponíveis (Fase 1)

### Insumos (`/api/insumos`)
| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/insumos?status=ativos` | Lista insumos cadastrados incluindo o custo unitário da última compra (`custoUnitario`) (filtro: `ativos`, `inativos` ou `todos`) |
| `POST` | `/api/insumos` | Cadastra novo insumo (validação de unicidade de nome) |
| `GET` | `/api/insumos/{id}` | Detalhes do insumo com custo unitário atual e dados da última compra (com `unidadeMedida`) |
| `PUT` | `/api/insumos/{id}` | Atualiza nome e unidade de medida do insumo |
| `DELETE` | `/api/insumos/{id}` | Inativação lógica (*soft delete*, nunca exclusão física) |
| `PATCH` | `/api/insumos/{id}/reativar` | Restaura insumo para status ativo |
| `GET` | `/api/insumos/{id}/compras` | Histórico cronológico de compras vinculadas incluindo unidade de medida (`unidadeMedida`) e custo unitário |
| `GET` | `/api/insumos/{id}/grafico-precos` | Série temporal de preços nos últimos 12 meses |

### Compras (`/api/compras`)
| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/api/compras` | Registra compra vinculada com unidade de medida (valor unitário calculado no banco: `valor_total / quantidade`) |
| `DELETE` | `/api/compras/{id}` | Exclui registro individual de compra (preserva o insumo) |

## Funcionalidades e Perfis (Fase 4)

| Tela / funcionalidade | Perfis |
|---|---|
| Componentes e Receitas Completas | `Admin`, `Manager`, `Team` |
| Consulta interna de produtos e composição | `Admin`, `Manager`, `Team` |
| Cadastro e edição de produtos | `Admin`, `Manager` |
| Precificação, composição de custos e relatórios | `Admin`, `Manager` |
| Vitrine pública (`/produtos`) | Todos; visitantes sem login |

O preço sugerido usa margem padrão de 100% sobre o custo total. Os custos são recalculados a partir dos valores unitários mais recentes dos insumos; variações absolutas iguais ou superiores a 5% sinalizam revisão do preço de venda. A vitrine exibe somente produtos ativos com “Apresentar ao público” habilitado.

---

## Documentação Complementar
- 📋 **Regras de Negócio e Modelo de Dados** → em `docs/SDD-Fase1.md`
- 🔐 **Autenticação e permissões** → em `docs/SDD-Fase2.md` e `docs/Fase2-Instrucoes.md`
- 🍰 **Navegação pública e vitrine** → em `docs/SDD-Fase3.md` e `docs/Fase3-Instrucoes.md`
- 🧁 **Receitas, precificação e produtos** → em `docs/SDD-Fase4.md` e `docs/Fase4-Instrucoes.md`
- 🛠️ **Ajustes de UX e Fluxo da Fase 4** → em `docs/SDD-Fase4 — Ajustes de UX e Fluxo`, `docs/SDD-Fase4 - Ajuste e revisão.md` e `docs/Fase4-Ajustes-Instrucoes.md`
| **Documentação Fase 5** | em `docs/SDD-Fase5.md` e `docs/Fase5-Instrucoes.md` |

---

*Mi Cakes — Feito com carinho, pensado para você.*
