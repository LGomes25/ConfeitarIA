# Modelo de SDD

Use o nome `docs/sdds/fase-XX-nome-da-funcionalidade.md`.

```markdown
# SDD — <nome da funcionalidade>

**Projeto:** ConfeitarIA  
**Fase:** <número ou identificador>  
**Versão:** <versão>  
**Data:** <AAAA-MM-DD>  
**Status:** <proposto | aprovado | implementado | substituído>

## 1. Objetivo

<Descreva o problema e o resultado esperado.>

## 2. Contexto e escopo

### Incluído

- <item>

### Excluído

- <item>

### Dependências

- <documento, módulo ou integração>

## 3. Premissas

- <premissa>

## 4. Perfis e autorização

| Perfil | Permissão |
|---|---|
| `Admin` | <permissão> |
| `Manager` | <permissão> |
| `Team` | <permissão> |
| `Customer` | <permissão> |
| Visitante | <permissão> |

## 5. Requisitos funcionais

| ID | Requisito | Critério verificável |
|---|---|---|
| RF-01 | <requisito> | <resultado esperado> |

## 6. Requisitos não funcionais

- segurança;
- privacidade;
- desempenho;
- acessibilidade;
- responsividade;
- observabilidade;
- compatibilidade.

## 7. Modelo de dados

| Entidade/campo | Tipo | Regra |
|---|---|---|
| `<entidade.campo>` | `<tipo>` | <regra> |

Inclua migrations, índices, constraints e estratégia de soft delete quando aplicável.

## 8. Contratos de API

| Método | Rota | Autorização | Resultado |
|---|---|---|---|
| `GET` | `/api/...` | `<perfil>` | <resultado> |

## 9. Fluxos principais

### Fluxo <nome>

1. <ação>;
2. <ação>;
3. <resultado>.

## 10. Regras de negócio

- <regra>;
- <regra>.

## 11. Experiência e identidade visual

- <comportamento de tela>;
- <estado vazio, carregamento e erro>;
- <responsividade>;
- <acessibilidade>.

## 12. Segurança e privacidade

- <dados permitidos>;
- <dados proibidos>;
- <controle de acesso>.

## 13. Critérios de aceite

- [ ] <critério observável>;
- [ ] <critério observável>;
- [ ] <regressão preservada>.

## 14. Documentos relacionados

- [Instruções](../instrucoes/fase-XX-nome.md)
- [Ajustes](../ajustes/)
- [Funcionalidades](../funcionalidades/)
```
