# Skill: Backend

## Responsabilidades

- implementar API C# .NET 8;
- manter separação entre Domain, Application, Infrastructure e API;
- implementar validações e regras de negócio nos locais corretos;
- preservar contratos HTTP e compatibilidade com o frontend;
- criar migrations sem perda de dados.

## Regras

- controllers devem ser finos;
- regras de domínio não devem ficar em controllers;
- cálculos financeiros e valores derivados devem ocorrer no backend;
- usar `CancellationToken` em operações assíncronas;
- tratar erros pelo middleware global e RFC 7807;
- preservar soft delete;
- não retornar dados internos em endpoints públicos;
- validar autorização e perfil em toda operação sensível.

## Verificação

- compilar a solução;
- executar testes relacionados;
- verificar migrations;
- validar payloads de sucesso e erro;
- atualizar `docs/endpoints.md` quando o contrato mudar.
