# Instruções de implementação — insumos e evolução de preços

## Antes de começar

Leia [o SDD da Fase 1](../sdds/fase-01-insumos-e-precos.md) e a habilidade [gestão de insumos](../../.agents/skills/insumos-crud/SKILL.MD).

## Backend

- mantenha entidades e regras de domínio fora dos controllers;
- valide nome e unidade de medida;
- preserve o histórico ao inativar um insumo;
- impeça novas compras para insumos inativos;
- calcule `valor_unitario` a partir de `valor_total / quantidade`;
- não aceite `valor_unitario` enviado pelo cliente;
- preserve o registro anterior ao excluir uma compra individual;
- forneça série dos últimos 12 meses para o gráfico.

## Frontend

- liste ativos por padrão e permita ativos, inativos ou todos;
- mantenha busca por nome e filtros coerentes;
- destaque o último registro de compra;
- apresente estados de carregamento, vazio e erro;
- use o gráfico com datas no eixo X e valor unitário no eixo Y;
- mantenha responsividade e padrões visuais existentes.

## Banco

- preserve integridade referencial entre insumos e compras;
- use tipos decimais adequados;
- crie índices para consultas por insumo e data;
- use inativação lógica;
- valide migrations em banco vazio e com dados existentes.

## Importação

- trate cada linha como insumo, quando necessário, e registro de compra;
- valide quantidade maior que zero;
- valide o cálculo antes de persistir;
- registre sucessos e erros por linha;
- não apague dados existentes.

## Verificação

- insumo ativo aceita compra;
- insumo inativo rejeita compra;
- valor unitário é calculado corretamente;
- exclusão de compra preserva insumo e demais registros;
- histórico e gráfico continuam disponíveis para insumos inativos;
- importação não cria duplicidade indevida;
- documentação e endpoints permanecem atualizados.
