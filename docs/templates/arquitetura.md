# Modelo de decisão arquitetural

Use este modelo para registrar decisões relevantes em `docs/arquitetura.md` ou como arquivo separado em `docs/decisoes/`.

```markdown
# ADR — <título da decisão>

**Status:** <proposta | aceita | substituída | rejeitada>  
**Data:** <AAAA-MM-DD>

## Contexto

<Descreva o problema e as restrições.>

## Decisão

<Descreva a solução escolhida.>

## Alternativas consideradas

| Alternativa | Vantagens | Desvantagens |
|---|---|---|
| <alternativa> | <vantagens> | <desvantagens> |

## Consequências

### Positivas

- <benefício>

### Negativas

- <custo ou risco>

## Impactos

- backend;
- frontend;
- banco;
- segurança;
- operações;
- documentação.

## Critérios de revisão

- <condição que pode exigir nova decisão>.
```
