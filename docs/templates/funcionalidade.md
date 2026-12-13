# Modelo de documentação funcional

Use o nome `docs/funcionalidades/nome-da-funcionalidade.md`.

```markdown
# <Nome da funcionalidade>

**Status:** <proposta | ativa | desativada | substituída>  
**Última atualização:** <AAAA-MM-DD>

## Objetivo

<Descreva o valor entregue ao usuário.>

## Usuários

| Perfil | Acesso |
|---|---|
| `<perfil>` | <descrição> |

## Fluxo do usuário

1. <ação>;
2. <ação>;
3. <resultado>.

## Comportamento

- <comportamento>;
- <comportamento>.

## Dados exibidos

### Público

- <dado permitido>

### Interno

- <dado interno>

## Regras

- <regra>;
- <regra>.

## Estados da interface

- carregamento;
- vazio;
- erro;
- sucesso;
- sem autorização.

## Integrações

- <endpoint ou serviço>;
- <dependência>.

## Restrições

- <restrição de segurança>;
- <restrição de privacidade>.

## Critérios de aceite

- [ ] <critério>;
- [ ] <critério>.

## Documentos relacionados

- [SDD](../sdds/fase-XX-nome.md)
- [Instruções](../instrucoes/fase-XX-nome.md)
- [Ajustes](../ajustes/)
```
