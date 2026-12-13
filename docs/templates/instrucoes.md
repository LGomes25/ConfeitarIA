# Modelo de instruções de implementação

Use o nome `docs/instrucoes/fase-XX-nome-da-funcionalidade.md`.

```markdown
# Instruções — <nome da funcionalidade>

**Projeto:** ConfeitarIA  
**Fase:** <número ou identificador>  
**Versão:** <versão>  
**Data:** <AAAA-MM-DD>

## 1. Documentos de referência

- [SDD](../sdds/fase-XX-nome.md)
- [Arquitetura](../arquitetura.md)
- [Funcionalidades](../funcionalidades.md)
- [Endpoints](../endpoints.md)
- [Ajustes relacionados](../ajustes/)

## 2. Antes de começar

- confirmar o escopo aprovado;
- identificar arquivos existentes que serão reutilizados;
- verificar impactos em perfis e contratos;
- verificar divergências entre documentação e código;
- não alterar funcionalidades fora do escopo.

## 3. Regras obrigatórias

- preservar soft delete e histórico;
- não expor dados internos em canais públicos;
- preservar identidade visual e padrões de UX;
- não versionar credenciais;
- não criar migrations destrutivas sem aprovação.

## 4. Backend

### Arquivos previstos

- `<caminho/arquivo>`;
- `<caminho/arquivo>`.

### Alterações

1. <alteração>;
2. <alteração>;
3. <validação>.

## 5. Frontend

### Arquivos previstos

- `<caminho/arquivo>`;
- `<caminho/arquivo>`.

### Alterações

1. <alteração>;
2. <alteração>;
3. <estado de erro ou vazio>.

## 6. Banco

- <migration>;
- <índice ou constraint>;
- <estratégia de compatibilidade>;
- <teste com dados existentes>.

## 7. Integrações

- <integração>;
- <configuração>;
- <tratamento de falha>.

## 8. Segurança e autorização

- <perfil permitido>;
- <perfil negado>;
- <dados públicos ou privados>.

## 9. Testes

| Tipo | Cenário | Resultado esperado |
|---|---|---|
| Unitário | <cenário> | <resultado> |
| Integração | <cenário> | <resultado> |
| E2E | <cenário> | <resultado> |
| Regressão | <cenário> | <resultado> |

## 10. Documentação

- atualizar `README.md`, quando necessário;
- atualizar `docs/funcionalidades.md`;
- atualizar `docs/endpoints.md`;
- atualizar `docs/arquitetura.md` ou `docs/configuracao.md`;
- criar ou atualizar ajuste posterior, quando aplicável.

## 11. Checklist final

- [ ] escopo respeitado;
- [ ] requisitos atendidos;
- [ ] regressões validadas;
- [ ] migrations validadas;
- [ ] documentação atualizada;
- [ ] nenhum dado interno exposto;
- [ ] build e testes aprovados.
```
