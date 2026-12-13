# Modelos de documentação

Use estes modelos para toda implementação nova, ajuste ou mudança de comportamento.

## Quando usar cada modelo

| Modelo | Quando usar | Documento de destino |
|---|---|---|
| [Prompt para agente](prompt-agente.md) | Solicitar uma implementação ou revisão ao agente | Prompt da tarefa |
| [SDD](sdd.md) | Definir requisitos antes da implementação | `docs/sdds/fase-XX-nome.md` |
| [Instruções](instrucoes.md) | Converter requisitos em passos executáveis | `docs/instrucoes/fase-XX-nome.md` |
| [Ajuste](ajustes.md) | Registrar mudança posterior ao SDD vigente | `docs/ajustes/fase-XX-assunto.md` |
| [Funcionalidade](funcionalidade.md) | Documentar comportamento funcional consolidado | `docs/funcionalidades/nome.md` |
| [Endpoints](endpoints.md) | Definir ou alterar contratos HTTP | `docs/endpoints.md` |
| [Arquitetura](arquitetura.md) | Registrar mudança estrutural ou decisão técnica | `docs/arquitetura.md` |
| [Configuração](configuracao.md) | Documentar pré-requisitos ou ambiente | `docs/configuracao.md` |

## Convenções

- substitua todos os placeholders entre `< >`;
- remova seções não aplicáveis, sem deixar instruções de preenchimento;
- use `kebab-case` em nomes de arquivos;
- use títulos e critérios de aceite verificáveis;
- não use documentos históricos como fonte atual sem revisar o conteúdo;
- mantenha links relativos entre documentos;
- atualize os índices sempre que criar um documento novo.

## Sequência recomendada

1. registrar a solicitação com o modelo de prompt;
2. validar ou criar o SDD;
3. criar ou atualizar as instruções;
4. implementar;
5. validar;
6. atualizar documentação funcional, endpoints, arquitetura ou configuração;
7. registrar ajustes posteriores quando necessário.

## Como escrever o prompt

- comece pelo resultado esperado, não pela solução técnica;
- informe escopo incluído e excluído;
- cite documentos existentes e arquivos afetados;
- transforme requisitos em critérios de aceite observáveis;
- declare regras não negociáveis;
- peça validação explícita;
- liste os documentos que devem ser atualizados;
- evite instruções genéricas como "faça bem" ou "melhore o código";
- não peça alteração de funcionalidades existentes sem autorização;
- quando houver dúvida documental, peça ao agente que interrompa e informe a divergência.
