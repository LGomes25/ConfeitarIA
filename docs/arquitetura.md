# Arquitetura

O ConfeitarIA utiliza uma API .NET 8 em camadas e um frontend React com TypeScript.

## Visão geral

```text
frontend/                    React + TypeScript + Vite
  -> HTTP/JSON
backend/ConfeitarIA.API      Controllers, middleware, autenticação e OpenAPI
  -> backend/ConfeitarIA.Application
backend/ConfeitarIA.Application  Casos de uso, DTOs, validações e interfaces
  -> backend/ConfeitarIA.Domain
backend/ConfeitarIA.Domain   Entidades, regras de negócio e contratos
  <- backend/ConfeitarIA.Infrastructure
backend/ConfeitarIA.Infrastructure  EF Core, PostgreSQL, serviços externos
```

## Backend

| Projeto | Responsabilidade |
|---|---|
| `ConfeitarIA.Domain` | Entidades, regras centrais, exceções e contratos de repositório |
| `ConfeitarIA.Application` | Serviços, DTOs, validações FluentValidation e orquestração |
| `ConfeitarIA.Infrastructure` | DbContext, migrations, persistência e integrações |
| `ConfeitarIA.API` | Controllers, autenticação, middleware, Swagger e composição |

Dependências devem apontar das camadas externas para as internas. Controllers não devem conter regras de negócio; regras compartilhadas pertencem ao domínio ou aos serviços de aplicação.

## Frontend

| Área | Responsabilidade |
|---|---|
| `src/pages` | páginas e composição de fluxos |
| `src/components` | componentes reutilizáveis e layout |
| `src/context` | estado compartilhado, incluindo autenticação |
| `src/services` | acesso à API |
| `src/hooks` | comportamento reutilizável |
| `src/types` | contratos TypeScript |
| `src/utils` | formatação e utilitários puros |

## Persistência

- PostgreSQL como banco principal.
- Entity Framework Core 8 para acesso e migrations.
- Entidades de negócio usam inativação lógica, preservando histórico.
- A API deve validar autorização antes de executar operações sensíveis.

## Segurança

- JWT para autenticação e refresh token.
- Tokens de acesso e refresh devem permanecer somente em memória no navegador.
- Segredos são fornecidos por variáveis de ambiente.
- Recuperação de senha depende de provedores SMTP ou WhatsApp configurados.
- Dados de custo e precificação são internos e não podem ser expostos pelas rotas públicas.
