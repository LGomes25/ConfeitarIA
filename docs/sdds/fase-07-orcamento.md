# SDD — Fase 7: Módulo de Orçamentos
**Projeto:** Mi Cakes — Confeitaria Artesanal
**Versão:** 1.1
**Data:** 13/12/2026

## 1. OBJETIVO
Desenvolver um módulo completamente separado para a gestão de orçamentos e pedidos, sem alterar nenhum cadastro, custo, receita, componente, produto ou ficha já existente no sistema. O módulo deve permitir a criação, edição, envio, aprovação, recusa e vencimento de orçamentos, com conversão automática para pedido quando aprovado, além de um dashboard/planner para acompanhamento da produção e entregas.

## 2. PREMISSAS
- ✅ **Módulo independente:** não altera nada que já está implementado
- ✅ **Consumo de dados existentes:** pode ler produtos, receitas e componentes já cadastrados para compor o orçamento
- ✅ **Valores sobrescritos:** os valores usados no orçamento são específicos daquele orçamento e não modificam os cadastros originais
- ✅ **Preservação de histórico:** todos os orçamentos e pedidos devem ser mantidos permanentemente, sem exclusão física (soft delete)
- ✅ **Vinculação futura:** preparado para se conectar com o perfil `Customer` da Fase 2
- ✅ **Permissões:** apenas `Admin` e `Manager` possuem acesso administrativo ao módulo
- ✅ **Padrões visuais:** manter layout, cores, tipografia e componentes já existentes no sistema
- ✅ **Responsividade:** telas totalmente adaptáveis para desktop, tablets e celulares

## 3. ESCOPO

| # | Funcionalidade | Descrição |
|---|----------------|-----------|
| 1 | **Cadastro de Cliente** | Dropdown de clientes já salvos; para cliente novo, é obrigatório salvar os dados antes de prosseguir com o orçamento |
| 2 | **Criação de Orçamento** | Seleção de itens (produtos, receitas, componentes, itens extras), observações, dados de entrega, validade, valores de pagamento |
| 3 | **PDF do Orçamento** | Geração de documento para envio ao cliente, com regras de exibição para valores de cartão |
| 4 | **Ciclo de Vida do Orçamento** | Rascunho → Enviado → Aprovado (converte em pedido) / Recusado / Vencido |
| 5 | **Pedidos e Produção** | Ficha de produção com ingredientes, modo de preparo e observações de produção, com status de produção |
| 6 | **Dashboard / Planner** | Visão semanal e lista de pendências, com alerta para pedidos com data de entrega ultrapassada e não finalizados |

## 4. DETALHAMENTO DAS FUNCIONALIDADES

### 4.1 Cliente
- **Cliente existente:** dropdown com registros salvos; ao selecionar, carrega automaticamente nome, telefone e endereço
- **Cliente novo:** formulário de cadastro, **obrigatório salvar o cliente ANTES de liberar a montagem dos itens do orçamento**
- **Vinculação inteligente:** o sistema verifica pelo telefone se já existe um `Customer` cadastrado para unir o histórico

### 4.2 Itens do Orçamento
- Pode selecionar produtos, receitas e componentes já cadastrados no sistema
- Permite **sobrescrever os valores** para aquele orçamento específico (não altera os cadastros originais)
- Permite adicionar **itens extras livres**, com descrição, quantidade e valor
- Campo de **observações gerais** do orçamento
- **Data, hora e tipo de entrega:**
  - Retirada in loco: endereço opcional
  - Entrega: endereço obrigatório
  - Sempre editáveis, mesmo após salvar o orçamento

### 4.3 Valores de Pagamento
- **Valor à vista (Pix / Dinheiro):** obrigatório
- **Valor no cartão de crédito:** opcional
- **Regra do PDF:**
  - Se o valor do cartão for preenchido: exibe o valor
  - Se não for preenchido: exibe a mensagem: *"Para pagamentos com cartão de crédito, consultar taxas."*

### 4.4 Validade do Orçamento
- **Default:** 10 dias
- Dropdown com valores fixos: `7, 10, 15, 30 dias`
- Permite digitar um valor personalizado
- **Regra:**
  - ✅ **Rascunho:** pode ser salvo SEM preencher a validade
  - ⚠️ **Enviar ou gerar PDF:** a validade torna-se **obrigatória**, não permite prosseguir sem preencher

### 4.5 PDF do Orçamento
- Geração de documento para envio ao cliente
- Contém todos os itens, valores, observações, validade e dados de entrega

### 4.6 Status do Orçamento
1. **Rascunho:** em edição, ainda não enviado
2. **Enviado:** orçamento enviado para o cliente
3. **Aprovado:** converte **imediatamente em pedido**
4. **Recusado:** cliente recusou o orçamento
5. **Vencido:** passou da data de validade

### 4.7 Status da Produção (após aprovação)
1. **Aguardando produção**
2. **Em produção**
3. **Produzido / Pronto para entrega ou retirada**
4. **Entregue / Retirado**
- **Alerta visual no dashboard:** quando a data de entrega é ultrapassada e o pedido ainda não foi finalizado

### 4.8 Dashboard / Planner
- **Aba 1 — Planner Semanal:** visualização de segunda a domingo, agrupado por dia de entrega
- **Aba 2 — Lista de Pendências:** lista ordenada por data de entrega
- Ao clicar em um pedido, abre a ficha de produção com ingredientes, modo de preparo e observações de produção

### 4.9 Padrões Visuais e Responsividade
- Manter **exatamente o mesmo layout, componentes, paleta de cores, tipografia e identidade visual** já utilizados em todo o sistema Mi Cakes
- **Totalmente responsivo:** deve funcionar perfeitamente em **celulares, tablets e desktops**, seguindo os mesmos padrões de responsividade já implementados nas outras telas
- Reutilizar todos os componentes já existentes (botões, inputs, tabelas, cards, campos de busca, mensagens)

### 4.10 Listagem de Orçamentos
- Exibir o título **Orçamentos**, a descrição *"Crie, envie e acompanhe propostas comerciais"* e a ação **Novo orçamento**
- Listar orçamento/ID, data de criação, status, cliente, valor total, data de entrega e ações de visualização e edição
- Ordenar por data de criação, do mais recente para o mais antigo
- Permitir combinar seleção múltipla de status, busca parcial pelo nome do cliente e período de entrega (De/Até)
- Mostrar a quantidade de resultados, status com cores e datas/valores formatados para pt-BR
- Em telas estreitas, manter a tabela legível com rolagem horizontal; sem registros, orientar a criação do primeiro orçamento

## 5. PERMISSÕES
| Perfil | Acesso |
|---|---|
| **Admin** | Acesso completo a todos os orçamentos e pedidos |
| **Manager** | Acesso completo a todos os orçamentos e pedidos |
| **Team, Customer, Visitante** | Sem acesso ao módulo administrativo de orçamentos |

## 6. CRITÉRIOS DE ACEITE
- [ ] Módulo completamente separado, sem alterar nenhuma funcionalidade já existente
- [ ] Cadastro de cliente com regra de salvamento obrigatório antes de montar o orçamento
- [ ] Possibilidade de usar itens cadastrados e itens extras, com valores sobrescritos
- [ ] Campos de pagamento com regras de exibição no PDF
- [ ] Regra da validade: permite salvar rascunho sem validade, mas obriga o preenchimento antes de enviar ou gerar PDF
- [ ] Ciclo completo de status do orçamento
- [ ] Conversão automática de orçamento aprovado em pedido
- [ ] Ficha de produção com ingredientes, modo de preparo e observações
- [ ] Dashboard com planner semanal, lista de pendências e alerta visual para pedidos atrasados
- [ ] Layout, cores e componentes idênticos ao resto do sistema
- [ ] Responsividade funcionando em celulares, tablets e desktops
- [ ] Todo o histórico preservado, sem exclusão física
- [ ] README.md e documentação atualizados
