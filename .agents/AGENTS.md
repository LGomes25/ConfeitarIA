# AGENTS.md — Panorama global do ConfeitarIA

Este arquivo é obrigatório para todo agente antes de iniciar uma tarefa.

## Objetivo do sistema

O ConfeitarIA é um sistema interno de gestão de insumos, compras, receitas, produtos, precificação e relatórios para a Mi Cakes. Também oferece uma vitrine pública institucional, sem exposição de dados internos.

## Fluxo obrigatório

1. Ler este arquivo.
2. Ler a habilidade correspondente em `.agents/skills/`.
3. Ler o SDD da fase em `docs/sdds/`.
4. Ler as instruções da fase em `docs/instrucoes/`.
5. Consultar ajustes relacionados em `docs/ajustes/`.
6. Consultar o modelo correspondente em `docs/templates/`.
7. Executar somente o escopo aprovado.
8. Validar backend, frontend, banco e documentação conforme o tipo da tarefa.
9. Atualizar documentação diretamente afetada antes de concluir.

## Regras fundamentais

- Nunca alterar funcionalidades existentes sem autorização explícita.
- Nunca remover ou enfraquecer regras de negócio para concluir uma tarefa.
- Nunca expor custos, preços, margens, subtotais ou composição interna em telas públicas, APIs públicas ou fichas PDF.
- Preservar soft delete em insumos, componentes, receitas e produtos.
- Não excluir fisicamente dados históricos salvo autorização explícita e estratégia de retenção aprovada.
- Preservar identidade visual, responsividade, acessibilidade e padrões de UX existentes.
- Manter separação entre domínio, aplicação, infraestrutura e API.
- Não enviar valores calculados pelo backend como entrada do frontend.
- Não versionar credenciais, tokens ou secrets.
- Não criar migrations destrutivas sem justificativa e aprovação.
- Atualizar README, documentação funcional, endpoints e instruções após cada fase ou mudança relevante.
- Usar os modelos em `docs/templates/` para prompts e documentos novos.
- Resolver conflitos entre documentos pelo SDD vigente e pelos ajustes posteriores; nunca assumir que o arquivo mais antigo é a fonte atual.

## Arquitetura

- Backend: C# .NET 8, DDD, EF Core 8 e PostgreSQL.
- Frontend: React 18, TypeScript, Vite, MUI e Axios.
- API: controllers finos, validação FluentValidation e respostas RFC 7807.
- Persistência: migrations EF Core e inativação lógica.

Consulte [docs/arquitetura.md](../docs/arquitetura.md) para detalhes.

## Perfis

- `Admin`: acesso administrativo completo.
- `Manager`: operação de negócio, sem gestão de usuários.
- `Team`: componentes, receitas e consulta interna de produtos.
- `Customer`: perfil pessoal e páginas públicas.
- Visitante: páginas públicas e vitrine.

## Fonte de verdade

1. este arquivo para regras globais;
2. SDD vigente para requisitos;
3. ajustes posteriores para decisões que modificam um SDD;
4. instruções para execução;
5. código para comportamento implementado;
6. README e documentos consolidados para visão rápida.

Quando houver divergência, interrompa a implementação e registre a inconsistência antes de escolher uma solução.

## Habilidades disponíveis

- [Backend](skills/backend.md)
- [Frontend](skills/frontend.md)
- [DBA](skills/dba.md)
- [QA](skills/qa.md)
- [PO](skills/po.md)

Habilidades específicas de domínio também estão disponíveis em `.agents/skills/` e devem ser usadas quando aplicável.
