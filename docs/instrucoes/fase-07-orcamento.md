# INSTRUÇÕES — Fase 7: Módulo de Orçamentos
**Projeto:** Mi Cakes — Confeitaria Artesanal
**Versão:** 1.1
**Data:** 13/12/2026

## ⚠️ REGRA FUNDAMENTAL
> Não alterar funcionalidades de produtos, receitas, componentes, custos ou fichas. Para clientes de orçamento, usar e atualizar os dados do usuário `Customer` conforme a integração descrita neste documento.

## 📁 1. BACKEND — Criação das Novas Entidades

### 1.1 Entidades
- **ClienteOrçamento:** vínculo com User `Customer` (`CustomerId`), status e datas; nome, telefone, email e endereço vêm do cadastro do usuário
- **Orçamento:** cliente, itens, observações, data/hora/tipo de entrega, validade, valores de pagamento, status
- **ItemOrçamento:** referência ao produto/receita/componente OU item extra, quantidade, valor específico do orçamento
- **Pedido:** herdado do orçamento, status de produção, observações de produção

### 1.2 Migrações
- Não alterar tabelas dos módulos existentes; a tabela `clientes_orcamento` do próprio módulo pode ser ajustada para armazenar o vínculo Identity
- Manter os registros antigos de clientes, orçamentos e pedidos; os orçamentos e pedidos de teste existentes são inativados antes de remover dados cadastrais duplicados
- Implementar soft delete para todas as novas entidades

### 1.3 Endpoints
- Listar usuários ativos com perfil `Customer` em `/api/clientes-orcamento`
- Criar ou vincular cliente por telefone/email; não duplicar contas existentes
- Atualizar os dados cadastrais do usuário Customer pelo ID Identity
- CRUD de Orçamentos
- Conversão de orçamento aprovado em pedido
- Atualização de status de produção
- Geração de dados para o dashboard/planner

## 🎨 2. FRONTEND — Novas Telas

### ⚠️ REGRAS VISUAIS OBRIGATÓRIAS
> - Reutilizar **todos os componentes, cores, layout e tipografia** já implementados no Mi Cakes
> - Garantir **responsividade total** para celulares, tablets e desktops, seguindo os mesmos breakpoints já utilizados no restante do sistema
> - NÃO criar novos padrões visuais

### 2.1 Tela de Criação / Edição de Orçamento
1. **Passo 1: Cliente**
    - Dropdown para selecionar cliente existente
    - Formulário para cliente novo
    - **Botão Salvar Cliente** — obrigatório, só libera os itens após confirmação do salvamento
2. **Passo 2: Itens do Orçamento**
    - Seleção de produtos, receitas e componentes já cadastrados
    - Campo para sobrescrever o valor para aquele orçamento
    - Botão para adicionar item extra livre (descrição, quantidade, valor)
    - Campo de observações gerais
3. **Passo 3: Entrega**
    - Data, hora e tipo (retirada / entrega)
    - Endereço obrigatório para entrega
4. **Passo 4: Pagamento e Validade**
    - Valor à vista (obrigatório)
    - Valor cartão (opcional)
    - Validade: **pode ficar em branco para salvar como rascunho**, mas é **obrigatória antes de enviar ou gerar o PDF**

### 2.2 Tela de Visualização / Impressão do PDF do Orçamento
- Seguir as regras de exibição para o valor do cartão de crédito

### 2.3 Tela de Pedido / Ficha de Produção
- Dados herdados do orçamento
- Lista de ingredientes e modo de preparo de cada item
- Campo de observações de produção
- Alteração do status da produção

### 2.4 Dashboard / Planner (Tela Inicial para Admin e Manager)
- **Aba 1 — Planner Semanal:** cards agrupados por dia de entrega
- **Aba 2 — Lista de Pendências:** lista ordenada por data de entrega
- **Alerta visual:** cor de destaque para pedidos com data de entrega ultrapassada e não finalizados

## 🔗 3. INTEGRAÇÃO
- Adicionar os novos links de navegação no menu administrativo, visíveis apenas para `Admin` e `Manager`
- Ao clicar em **Aprovar Orçamento**, disparar a conversão automática para pedido

## 📖 4. ATUALIZAR DOCUMENTAÇÃO
- Atualizar `README.md`
- Atualizar `docs/funcionalidades.md`
- Atualizar `docs/endpoints.md`
- Atualizar `.agents/AGENTS.md` e as skills se necessário

## ✅ 5. VERIFICAÇÃO PÓS-IMPLEMENTAÇÃO
- [ ] Nenhuma alteração no código ou banco de dados das funcionalidades antigas
- [ ] Regra de salvamento do cliente antes de montar o orçamento funcionando
- [ ] Itens cadastrados podem ser usados, mas seus valores originais não são alterados
- [ ] Itens extras podem ser adicionados
- [ ] Regras do PDF para valores de cartão aplicadas
- [ ] Regra da validade: permite salvar rascunho sem validade, mas obriga o preenchimento antes de enviar ou gerar PDF
- [ ] Ciclo completo de status do orçamento
- [ ] Conversão automática para pedido ao aprovar
- [ ] Ficha de produção completa
- [ ] Dashboard com planner, lista de pendências e alerta visual para pedidos atrasados
- [ ] Layout, cores e componentes idênticos ao resto do sistema
- [ ] Responsividade funcionando em celulares, tablets e desktops
- [ ] Documentação atualizada

### Integração de clientes Customer
- O cadastro de cliente no orçamento cria User + perfil `Customer` + vínculo, sem definir uma senha inicial
- Se telefone ou email pertencer a uma conta `Customer`, reutilizar essa conta e retornar a mensagem de cliente existente
- Se os dados corresponderem a contas diferentes ou a um usuário de outro perfil, não mesclar contas nem alterar permissões
- Em `OrcamentoRequest`, enviar `customerId` (ID Identity); `clienteId` é o ID opcional do vínculo interno
