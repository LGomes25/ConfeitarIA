# Funcionalidades

## Gestão interna

- cadastro e manutenção de insumos;
- registro de compras com cálculo automático do valor unitário;
- histórico de compras e evolução de preços dos últimos 12 meses;
- importação inicial de planilha;
- componentes reutilizáveis e receitas completas;
- produtos derivados de receitas ou montados de forma personalizada;
- catálogo de produtos global, compartilhado entre clientes e orçamentos, sem vínculo de produto com cliente;
- itens extras, ingredientes principais e características especiais;
- precificação com margem, mão de obra, alerta de custo e análise Pareto;
- relatórios de custos e preços;
- geração de fichas técnicas em PDF;
- seleção de usuários ativos com perfil `Customer` como clientes de orçamento, com vínculo por `CustomerId`, prevenção de duplicidade por telefone/email e apelido interno opcional para busca/identificação administrativa;
- criação e edição de orçamentos com todos os produtos ativos disponíveis; a seção Pedido possui seletores independentes de produto e insumo e botão para item extra; nome e preço do produto são somente para leitura, quantidades são inteiras a partir de 1, valores unitários editáveis são limitados e arredondados a centavos, e subtotais e total são calculados com duas casas decimais;
- ciclo de status: rascunho, enviado, aprovado, recusado e vencido;
- conversão automática de orçamento aprovado em pedido;
- ficha de produção e atualização de status dos pedidos;
- planner semanal de segunda a domingo, com navegação entre semanas, dia selecionado expandido e resumo dos demais dias;
- aba "Próximos Pedidos" com total de pedidos, status e alerta visual para entregas atrasadas;

## Usuários e acesso

| Perfil | Permissões principais |
|---|---|
| `Admin` | acesso administrativo completo |
| `Manager` | operação de insumos, compras, receitas, produtos, precificação, relatórios e orçamentos |
| `Team` | componentes, receitas e consulta interna de produtos |
| `Customer` | perfil pessoal e acesso público |
| Visitante | páginas institucionais e vitrine pública |

## Experiência pública

- página inicial institucional;
- vitrine organizada por categorias;
- páginas de produtos, quem somos e contato;
- apresentação somente de dados públicos;
- nenhuma informação de custo, preço, margem ou subtotal é exibida publicamente;
- fichas técnicas não incluem valores monetários.

## Regras transversais

- inativação lógica preserva dados e histórico;
- insumos inativos não recebem novas compras;
- produtos inativos não aparecem na vitrine;
- dados públicos são separados dos dados internos;
- identidade visual e padrões de UX devem ser preservados;
- exclusão física só é permitida quando explicitamente definida por requisito e aprovada.
