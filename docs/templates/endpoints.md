# Modelo de documentação de endpoints

Use este modelo para atualizar `docs/endpoints.md`.

```markdown
## <Grupo da funcionalidade>

| Método | Rota | Autorização | Finalidade | Entrada | Saída |
|---|---|---|---|---|---|
| `GET` | `/api/...` | `<perfil>` | <finalidade> | <query ou vazio> | `<DTO>` |
| `POST` | `/api/...` | `<perfil>` | <finalidade> | `<DTO>` | `<DTO>` |

### Regras

- <regra de validação>;
- <regra de autorização>;
- <regra de exposição de dados>.

### Erros esperados

| Status | Quando ocorre |
|---|---|
| `400` | <entrada inválida> |
| `401` | <não autenticado> |
| `403` | <sem autorização> |
| `404` | <recurso inexistente> |
| `409` | <conflito de negócio> |

### Exposição pública

- <dados permitidos>;
- <dados proibidos>.

### Documentos relacionados

- [SDD](../sdds/fase-XX-nome.md)
- [Instruções](../instrucoes/fase-XX-nome.md)
```
