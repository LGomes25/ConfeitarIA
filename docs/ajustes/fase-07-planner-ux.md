# Ajuste — Alinhamento e responsividade do Planner

**Projeto:** ConfeitarIA  
**Relacionado à fase:** 7 — Módulo de Orçamentos  
**Versão:** 1.0  
**Data:** 2026-12-13  
**Tipo:** UX

## 1. Motivo

Padronizar alinhamento, ordem e espaçamento dos dias no Planner e melhorar a navegação semanal e a visualização da lista em telas pequenas.

## 2. Documentos afetados

- [SDD da Fase 7](../sdds/fase-07-orcamento.md)
- [Instruções da Fase 7](../instrucoes/fase-07-orcamento.md)
- [Arquitetura](../arquitetura.md)
- [Funcionalidades](../funcionalidades.md)

Os documentos de referência informados na solicitação usam nomes diferentes dos arquivos existentes no repositório; foram consultadas as versões em singular listadas acima.

## 3. Alterações

| Item | Antes | Depois | Impacto |
|---|---|---|---|
| Navegação semanal | Em telas estreitas, controles e período podiam ocupar linhas separadas sem organização consistente | Período em uma linha e controles em uma segunda linha abaixo de 1200 px; controles em uma linha em telas maiores | Navegação sem sobreposição em celulares e tablets |
| Altura das colunas | Card selecionado e resumos podiam ter alturas diferentes | Colunas esticam igualmente em desktop; os cards resumidos distribuem o espaço vertical disponível | Comparação visual mais clara |
| Cards dos dias | Contorno do card selecionado podia competir com os contornos dos pedidos | Card selecionado sem sombra padrão duplicada; detalhes internos sem bordas adicionais | Menos contornos sobrepostos |
| Lista de dias | Layout podia desalinhá-los ao expandir um dia | Dia selecionado à esquerda e demais dias em sequência cronológica de segunda a domingo | Ordem preservada ao expandir e recolher |
| Próximos pedidos | Tabela podia exceder a largura disponível e o vazio tinha mensagem genérica | Rolagem horizontal com suporte a toque, largura mínima para leitura e mensagem de vazio atualizada | Melhor legibilidade em dispositivos estreitos |

## 4. O que não muda

- Nenhum dado de orçamento, pedido ou produção é criado, atualizado ou removido por este ajuste;
- permanecem as regras de status, alertas, navegação para ficha de produção e acesso por perfil;
- cores, tipografia e componentes seguem os padrões já usados no sistema;
- a navegação semanal e o clique nos dias continuam com o mesmo comportamento.

## 5. Regras adicionais

- A semana é exibida de segunda a domingo;
- o dia selecionado permanece expandido; os outros dias permanecem recolhidos e em ordem cronológica;
- em telas estreitas, o dia selecionado aparece antes dos demais dias;
- a tabela dos próximos pedidos pode ser rolada horizontalmente em dispositivos touch.

## 6. Impactos técnicos

### Backend

- Nenhum.

### Frontend

- Ajustes de apresentação em `frontend/src/pages/admin/Orcamentos.tsx`.

### Banco

- Nenhum.

### Documentação

- Este registro documenta o ajuste visual e seus limites de escopo.

## 7. Critérios de aceite

- [x] Navegação em telas estreitas organizada em período e controles;
- [x] Cards do Planner esticam e preservam a ordem semanal;
- [x] Contornos duplicados dos detalhes internos removidos;
- [x] Mensagem de estado vazio atualizada;
- [x] Tabela preparada para rolagem horizontal em telas estreitas;
- [x] Verificados alinhamento e alturas iguais em viewports de 1024 px e 1440 px;
- [x] Verificados empilhamento, navegação e ausência de overflow em viewports de 360 px, 390 px, 430 px e 768 px;
- [x] Navegação anterior/próxima/hoje e seleção de dia exercitadas com dados simulados;
- [x] Rolagem horizontal da tabela confirmada em 390 px sem overflow da página;
- [x] Build de produção do frontend concluído sem erros;
- [x] Estados vazio e com pedidos conferidos visualmente.

## 8. Decisão

Aplicar somente alterações de apresentação na tela do Planner, sem mudanças de API, banco ou regras do módulo. A validação visual foi feita no navegador integrado com sessão e respostas de dashboard simuladas; nenhum dado real foi alterado.
