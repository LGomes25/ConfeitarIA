# Ajuste — Unificar Fonte de Dados: Cliente do Orçamento = Usuário Customer
**Projeto:** ConfeitarIA
**Relacionado à fase:** fase-07-orcamento
**Versão:** 1.0
**Data:** 2026-12-26
**Tipo:** correção | arquitetura | fluxo

## 1. Motivo
O formulário de orçamento busca clientes em uma tabela separada (`clientes_orcamento`), enquanto a Gestão de Usuários mantém os dados em `AspNetUsers`. Isso faz com que clientes cadastrados como Customer não apareçam no dropdown do orçamento. Ajustar para usar uma única fonte de dados.

## 2. Documentos afetados
- [SDD — Fase 07 Orçamento](../sdds/fase-07-orcamento.md)
- [Instruções — Fase 07 Orçamento](../instrucoes/fase-07-orcamento.md)

## 3. Alterações
| Item | Antes | Depois | Impacto |
|---|---|---|---|
| Fonte da lista de clientes | `/api/clientes-orcamento` → tabela `clientes_orcamento` | `/api/clientes-orcamento` retorna usuários com perfil `Customer` | Refatoração do endpoint |
| Cadastrar novo cliente no orçamento | Criava apenas em `clientes_orcamento` | Cria usuário com perfil `Customer` + vínculo em `ClienteOrcamento` | Altera fluxo de cadastro |
| Duplicação | Sem verificação | Verifica antes de criar: se já existe por e-mail/telefone → vincula, não duplica | Validação no backend |

## 4. O que não muda
- ✅ Demais telas e funcionalidades do sistema;
- ✅ Criação, edição, valores, itens, PDF e status de orçamentos;
- ✅ Perfis e permissões existentes;
- ✅ Demais campos do formulário de orçamento.

## 5. Regras adicionais
- O endpoint deve retornar **todos os usuários ativos com perfil Customer**;
- Ao cadastrar novo cliente pelo orçamento: **verificar primeiro** se já existe usuário com o mesmo e-mail OU telefone;
- Se existir → usar o existente, não criar duplicata;
- Se não existir → criar usuário (Customer) e vínculo;
- Dados exibidos no dropdown: `Nome — Telefone`.

## 6. Impactos técnicos
### Backend
- Refatorar `ClienteOrcamento` removendo campos duplicados de dados cadastrais;
- Alterar `GET /api/clientes-orcamento` para consultar usuários com perfil Customer;
- Atualizar serviço de criação de cliente para verificar e criar/vincular usuário.
### Frontend
- Ajustar tratamento dos dados recebidos do endpoint (campos podem vir de User);
- Manter a mesma exibição e busca no dropdown.
### Banco
- Remover campos duplicados de nome, telefone, endereço da tabela `clientes_orcamento`; manter apenas `CustomerId` e campos específicos de orçamento.

## 7. Critérios de aceite
- [ ] Dropdown lista todos os usuários com perfil Customer da Gestão de Usuários;
- [ ] Selecionar um cliente carrega seus dados corretamente no formulário;
- [ ] Cadastrar novo cliente cria usuário Customer e já aparece selecionado;
- [ ] Tentar cadastrar com telefone/e-mail já existente não cria duplicata;
- [ ] Mensagem amigável quando dados já existem;
- [ ] Funciona em desktop e telas pequenas;
- [ ] Compila sem erros.

## 8. Decisão
Unificar fonte de dados: cliente de orçamento = usuário com perfil Customer. Aprovado — 2026-12-26
