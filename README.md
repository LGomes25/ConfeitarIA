# Mi Cakes — ConfeitarIA

Sistema de gestão interna da Mi Cakes para insumos, compras, receitas, produtos, precificação e relatórios, com uma vitrine pública segura.

## Visão rápida

- cadastro e histórico de insumos e compras;
- evolução de preços dos últimos 12 meses;
- componentes, receitas completas e produtos;
- precificação, alertas de custo e relatórios;
- autenticação por perfil e gestão de usuários;
- vitrine pública por categorias;
- fichas técnicas em PDF sem valores monetários;
- orçamentos, pedidos e planejamento de produção;

Clientes usados em orçamentos são usuários ativos com perfil `Customer`; o formulário vincula ou cria a conta sem alterar os cadastros de produtos, receitas ou componentes.

No orçamento, o endereço de entrega é carregado do cadastro do cliente e permanece somente para leitura. O valor da entrega é editável (padrão R$ 0,00); o subtotal do Pedido considera apenas os itens, enquanto o total final exibido em Pagamento e Validade inclui a entrega. Datas e horários passados são bloqueados no formulário, enquanto horários fora de 09:00–21:00 exibem um aviso não bloqueante.

> Custos, preços, margens e subtotais são informações internas. Nunca devem aparecer em telas públicas, APIs públicas ou fichas PDF.

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | React 18, TypeScript, Vite, MUI, Axios |
| Backend | C# .NET 8, ASP.NET Core Web API |
| Arquitetura | Domain, Application, Infrastructure, API |
| Persistência | PostgreSQL, Entity Framework Core 8 |
| Segurança | JWT, refresh token, autorização por perfil |
| Documentação | Swagger/OpenAPI |

## Início rápido

### Backend

Pré-requisitos: .NET 8 SDK, PostgreSQL e `dotnet-ef`.

```bash
cd backend
dotnet ef database update --project ConfeitarIA.Infrastructure --startup-project ConfeitarIA.API
dotnet run --project ConfeitarIA.API --launch-profile http
```

API: `http://localhost:5000`
Swagger: `http://localhost:5000/swagger`

### Frontend

Pré-requisitos: Node.js.

```bash
cd frontend
npm install
npm run dev
```

Aplicação: `http://localhost:5173`

Para apontar para outra API, configure `frontend/.env.local`:

```env
VITE_API_URL=http://localhost:5000/api
```

Consulte [configuração detalhada](docs/configuracao.md) antes de configurar ambientes ou notificações.

## Estrutura

```text
ConfeitarIA/
├── .agents/                 # regras obrigatórias e habilidades dos agentes
├── backend/                 # API .NET 8 em camadas
├── frontend/                # React, TypeScript e Vite
├── docs/                    # documentação técnica e funcional
└── README.md                # visão rápida do projeto
```

## Documentação

- [Índice da documentação](docs/README.md)
- [Arquitetura](docs/arquitetura.md)
- [Configuração e execução](docs/configuracao.md)
- [Funcionalidades](docs/funcionalidades.md)
- [Endpoints da API](docs/endpoints.md)
- [Instruções para agentes](.agents/AGENTS.md)

## Status das fases

| Fase | Status | Foco |
|---|---|---|
| 1 | Concluída | insumos, compras e evolução de preços |
| 2 | Concluída | autenticação, usuários e permissões |
| 3 | Concluída | navegação pública e vitrine |
| 4 | Concluída | componentes, receitas, produtos e precificação |
| 5 | Concluída | identidade visual e categorias de produtos |
| 6 | Concluída | fichas técnicas em PDF |
| 7 | Concluída | orçamentos, pedidos, produção e planner |

Os requisitos detalhados estão em [docs/sdds/](docs/sdds/) e os ajustes posteriores em [docs/ajustes/](docs/ajustes/).

## Regras essenciais

- preservar soft delete e histórico;
- não alterar funcionalidades existentes sem autorização;
- manter identidade visual e padrões de UX;
- não expor dados internos em canais públicos;
- atualizar documentação após mudanças relevantes.

---

Mi Cakes — Feito com carinho, pensado para você.
