# Instruções — Unificação Fonte de Dados: Cliente no Orçamento
**Fase:** fase-07-orcamento
**Data:** 2026-12-26
**Depende de:** SDD fase-07-orcamento.md

## Objetivo
Fazer com que a seleção de cliente no formulário de orçamento use os mesmos dados da Gestão de Usuários, eliminando a separação entre cadastro de usuários e clientes de orçamento.

## Requisitos de Implementação

### Backend
1. **Atualizar entidade `ClienteOrcamento`:**
   - Remover campos duplicados: `Nome`, `Telefone`, `Endereco`;
   - Manter: `Id`, `CustomerId` (referência para User), observações, classificação, datas, `Excluido`, `Ativo`.

2. **Atualizar GET /api/clientes-orcamento:**
   - Consultar usuários que tenham perfil `Customer` e não estejam excluídos;
   - Juntar dados complementares de `ClienteOrcamento` quando existirem;
   - Retornar: `id` (User), `nome`, `email`, `telefone`, `endereco`, `observacoes`, `classificacao`.

3. **Atualizar criação de cliente:**
   - Receber: nome, telefone, email, endereco;
   - **Verificar:** já existe User com este telefone OU e-mail?
     - ✅ Existe → vincular ao orçamento, retornar dados existentes, mensagem: *"Cliente já cadastrado! Dados carregados."*
     - ❌ Não existe → criar User, atribuir perfil Customer, criar registro em `ClienteOrcamento` com o `CustomerId`

### Frontend
1. **Dropdown de seleção:**
   - Continuar exibindo: `Nome — Telefone`;
   - Continuar buscando por nome ou telefone;
   - Ajustar apenas se houver mudança no nome dos campos retornados pela API.

2. **Cadastrar novo cliente:**
   - Manter o mesmo modal e campos;
   - Após salvar, verificar mensagem de retorno e carregar os dados do cliente selecionado automaticamente.

## Critérios de Verificação
- Usuários com perfil Customer aparecem no dropdown;
- Cadastro novo cria User + vínculo;
- Mesmo telefone/e-mail não duplica;
- Fluxo de orçamento inalterado;
- Responsividade mantida.
