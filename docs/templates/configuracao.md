# Modelo de configuração

Use este modelo para atualizar `docs/configuracao.md`.

~~~markdown
## <Componente ou ambiente>

### Pré-requisitos

- <requisito>;
- <versão mínima>.

### Configuração

```text
<variável>=<valor-exemplo-sem-segredos>
```

### Variáveis de ambiente

| Variável | Obrigatória | Descrição | Exemplo |
|---|---|---|---|
| `<VARIAVEL>` | <sim/não> | <descrição> | `<valor seguro>` |

Nunca inclua valores reais de credenciais, tokens ou secrets.

### Execução

```bash
<comando>
```

### Validação

- <resultado esperado>;
- <verificação de saúde>;
- <falha esperada>.

### Segurança

- <orientação>;
- <orientação>.

### Solução de problemas

| Sintoma | Causa provável | Correção |
|---|---|---|
| <sintoma> | <causa> | <correção> |
~~~
