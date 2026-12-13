# Modelo de ajuste ou revisão

Use o nome `docs/ajustes/fase-XX-assunto.md`. Para mudanças que envolvem requisito e implementação, mantenha dois documentos: `*-sdd.md` e `*-instrucoes.md`.

```markdown
# Ajuste — <nome do ajuste>

**Projeto:** ConfeitarIA  
**Relacionado à fase:** <fase>  
**Versão:** <versão>  
**Data:** <AAAA-MM-DD>  
**Tipo:** <correção | UX | fluxo | regra de negócio | compatibilidade>

## 1. Motivo

<Explique por que o documento original precisa ser ajustado.>

## 2. Documentos afetados

- [SDD original](../sdds/fase-XX-nome.md)
- [Instruções originais](../instrucoes/fase-XX-nome.md)
- [Documento relacionado](../...)

## 3. Alterações

| Item | Antes | Depois | Impacto |
|---|---|---|---|
| <item> | <comportamento anterior> | <novo comportamento> | <impacto> |

## 4. O que não muda

- <funcionalidade preservada>;
- <regra preservada>.

## 5. Regras adicionais

- <regra>;
- <regra>.

## 6. Impactos técnicos

### Backend

- <impacto>

### Frontend

- <impacto>

### Banco

- <impacto>

### Documentação

- <impacto>

## 7. Critérios de aceite

- [ ] <critério>;
- [ ] <regressão preservada>;
- [ ] <documentação atualizada>.

## 8. Decisão

<Registre a decisão aprovada, responsável e data.>
```
