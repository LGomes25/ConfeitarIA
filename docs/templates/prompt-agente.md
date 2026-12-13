# Modelo de prompt para agente

Copie este modelo e substitua os campos entre `< >`. Remova itens não aplicáveis.

```markdown
# Solicitação: <nome curto da tarefa>

## Contexto

<Descreva o problema, o motivo da mudança e o resultado esperado.>

## Escopo

### Incluído

- <item obrigatório>
- <item obrigatório>

### Excluído

- <item fora do escopo>
- <item que não deve ser alterado>

## Documentos obrigatórios

Leia, nesta ordem:

1. `.agents/AGENTS.md`
2. `.agents/skills/<papel>.md`
3. `docs/sdds/<arquivo-do-sdd>.md`
4. `docs/instrucoes/<arquivo-da-instrucao>.md`
5. `docs/ajustes/<arquivo-relevante>.md`, quando existir
6. `docs/arquitetura.md`
7. `docs/funcionalidades.md`
8. `docs/endpoints.md`, quando houver alteração de API

## Requisitos

- <requisito funcional>
- <requisito não funcional>
- <regra de segurança, autorização ou privacidade>

## Regras não negociáveis

- Não alterar funcionalidades existentes sem autorização explícita.
- Preservar soft delete e histórico.
- Não expor custos, preços, margens, subtotais ou composição interna em telas públicas, APIs públicas ou fichas PDF.
- Preservar identidade visual, responsividade, acessibilidade e padrões de UX.
- Não versionar credenciais, tokens ou secrets.
- Não criar migrations destrutivas sem aprovação.
- Não usar dados calculados pelo backend como entrada do frontend.

## Implementação esperada

### Backend

- <alterações esperadas ou "não aplicável">

### Frontend

- <alterações esperadas ou "não aplicável">

### Banco

- <alterações esperadas ou "não aplicável">

### Integrações

- <alterações esperadas ou "não aplicável">

## Critérios de aceite

- [ ] <resultado observável>
- [ ] <resultado observável>
- [ ] <cenário de erro coberto>
- [ ] <permissão autorizada funciona>
- [ ] <permissão não autorizada é bloqueada>
- [ ] <regra pública não expõe dados internos>

## Validação obrigatória

- [ ] executar testes relevantes;
- [ ] compilar backend e frontend;
- [ ] validar migrations, quando houver;
- [ ] testar fluxos em desktop e mobile;
- [ ] confirmar regressões dos fluxos relacionados;
- [ ] revisar links e documentação.

## Documentação a atualizar

- [ ] `README.md`
- [ ] `docs/funcionalidades.md`
- [ ] `docs/endpoints.md`
- [ ] `docs/arquitetura.md`
- [ ] `docs/configuracao.md`
- [ ] `docs/sdds/<arquivo>.md`
- [ ] `docs/instrucoes/<arquivo>.md`
- [ ] `docs/ajustes/<arquivo>.md`

Marque apenas os documentos diretamente afetados.

## Entrega esperada

- resumo das mudanças;
- arquivos alterados;
- decisões técnicas relevantes;
- testes executados e resultados;
- documentos atualizados;
- pendências ou riscos.

## Restrições

- não introduzir dependências sem justificativa;
- não alterar arquivos fora do escopo;
- não assumir requisitos inexistentes;
- interromper a implementação e informar divergências entre documentação e código.
```
