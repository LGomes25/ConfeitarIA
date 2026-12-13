# Documentação do ConfeitarIA

Esta pasta contém a documentação detalhada do sistema. O [README principal](../README.md) apresenta apenas o panorama rápido.

## Ordem recomendada de leitura

1. [Arquitetura](arquitetura.md)
2. [Configuração e execução](configuracao.md)
3. [Funcionalidades](funcionalidades.md)
4. [Endpoints](endpoints.md)
5. SDD da fase relacionada
6. Instruções da fase relacionada
7. Ajustes relevantes

## Estrutura

- [`sdds/`](sdds/) — requisitos e especificações por fase.
- [`instrucoes/`](instrucoes/) — guias de implementação por fase.
- [`ajustes/`](ajustes/) — revisões, correções e decisões posteriores.
- [`funcionalidades/`](funcionalidades/) — documentação funcional transversal ou de funcionalidades específicas.
- [`templates/`](templates/) — modelos para prompts, SDDs, instruções, ajustes e documentação técnica.
- [`arquitetura.md`](arquitetura.md) — visão técnica e responsabilidades das camadas.
- [`configuracao.md`](configuracao.md) — pré-requisitos, ambiente, execução e configuração.
- [`funcionalidades.md`](funcionalidades.md) — panorama consolidado das capacidades do sistema.
- [`endpoints.md`](endpoints.md) — contrato HTTP consolidado.

## Modelos

Consulte o [índice de modelos](templates/README.md) antes de iniciar uma nova implementação. Para solicitar trabalho a um agente, use o [modelo de prompt](templates/prompt-agente.md).

## SDDs

| Fase | Documento |
|---|---|
| 1 | [Insumos e evolução de preços](sdds/fase-01-insumos-e-precos.md) |
| 2 | [Autenticação, usuários e permissões](sdds/fase-02-autenticacao-usuarios-permissoes.md) |
| 3 | [Navegação pública](sdds/fase-03-navegacao-publica.md) |
| 4 | [Receitas, precificação e produtos](sdds/fase-04-receitas-precificacao-produtos.md) |
| 5 | [Personalização da marca](sdds/fase-05-personalizacao-marca.md) |
| 6 | [Fichas técnicas em PDF](sdds/fase-06-fichas-tecnicas-pdf.md) |

## Instruções

| Fase | Documento |
|---|---|
| 1 | [Insumos e evolução de preços](instrucoes/fase-01-insumos-e-precos.md) |
| 2 | [Autenticação, usuários e permissões](instrucoes/fase-02-autenticacao-usuarios-permissoes.md) |
| 3 | [Navegação pública](instrucoes/fase-03-navegacao-publica.md) |
| 4 | [Receitas, precificação e produtos](instrucoes/fase-04-receitas-precificacao-produtos.md) |
| 5 | [Personalização da marca](instrucoes/fase-05-personalizacao-marca.md) |
| 6 | [Fichas técnicas em PDF](instrucoes/fase-06-fichas-tecnicas-pdf.md) |

## Ajustes

- [Fluxo da Fase 4 — SDD](ajustes/fase-04-ajustes-fluxo-sdd.md)
- [Fluxo da Fase 4 — instruções](ajustes/fase-04-ajustes-fluxo-instrucoes.md)
- [UX da Fase 4 — SDD](ajustes/fase-04-ajustes-ux-sdd.md)
- [UX da Fase 4 — instruções](ajustes/fase-04-ajustes-ux-instrucoes.md)
- [Produtos por categoria — instruções](ajustes/fase-05-produtos-categorias-instrucoes.md)
- [Produtos por categoria — especificação funcional](funcionalidades/fase-05-produtos-categorias.md)

## Convenções

- nomes de arquivos usam `kebab-case`, sem espaços ou acentos;
- o SDD define o requisito;
- as instruções descrevem como implementá-lo;
- ajustes são documentos posteriores e não substituem o SDD original;
- documentação funcional consolidada deve refletir o comportamento atual;
- toda mudança de comportamento exige atualização dos documentos diretamente afetados.
