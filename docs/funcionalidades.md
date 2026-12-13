# Funcionalidades

## Gestão interna

- cadastro e manutenção de insumos;
- registro de compras com cálculo automático do valor unitário;
- histórico de compras e evolução de preços dos últimos 12 meses;
- importação inicial de planilha;
- componentes reutilizáveis e receitas completas;
- produtos derivados de receitas ou montados de forma personalizada;
- itens extras, ingredientes principais e características especiais;
- precificação com margem, mão de obra, alerta de custo e análise Pareto;
- relatórios de custos e preços;
- geração de fichas técnicas em PDF.

## Usuários e acesso

| Perfil | Permissões principais |
|---|---|
| `Admin` | acesso administrativo completo |
| `Manager` | operação de insumos, compras, receitas, produtos, precificação e relatórios |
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
