**Projeto:** MiCakes — Confeitaria Artesanal
**Versão:** 1.0
**Data:** 06/12/2026
**Fase:** 5 — Personalização da Marca / Estrutura de Produtos

---

## 1. Visão Geral

### 1.1 Objetivo

Criar uma estrutura de navegação hierárquica na área pública de Produtos, onde o usuário primeiro escolhe uma categoria visualmente, e é direcionado para uma página interna com os produtos daquele grupo específico.

### 1.2 Contexto Atual

Atualmente existe uma página `/produtos` que lista **todos** os produtos visíveis cadastrados na administração, sem agrupamento. A nova estrutura mantém os dados existentes, mas organiza-os por subcategorias.

### 1.3 Estrutura Proposta

/produtos                  ← Página Principal — Grade de Categorias
  ├── /produtos/bolos
  ├── /produtos/sobremesas
  ├── /produtos/docinhos-festas
  ├── /produtos/bolos-decorados
  ├── /produtos/massas-salgadas
  └── /produtos/edicao-limitada

---

## 2. Requisitos Funcionais

### 2.1 Página Principal — Lista de Categorias

- **Endereço:** `/produtos`
- **Conteúdo:**
  - Título: "Nossos Produtos"
  - Subtítulo: *"Cada criação é feita com carinho e atenção aos detalhes. Escolha uma categoria e encante-se! 🍰✨"*
  - Grade responsiva com **6 cards clicáveis**
  - Cada card contém: imagem de fundo + nome da categoria em destaque
  - Clique em qualquer parte do card → navega para a página da categoria

### 2.2 Páginas Internas — Listagem de Produtos por Categoria

- **Endereço:** `/produtos/[slug-da-categoria]`
- **Conteúdo:**
  - Botão "← Voltar para Produtos" — no topo da página
  - Título da categoria
  - Breve descrição da categoria
  - Grade com os produtos **apenas daquela categoria**
  - Botão "← Voltar para Produtos" — abaixo da lista de produtos
  - Se não houver produtos: mensagem amigável centralizada

### 2.3 As 6 Categorias Definidas

| **ID** | **Nome Exibido**   | **Slug (URL)**    | **Arquivo de Imagem** | **Descrição**                                                                                                                                                       |
| ------ | ------------------ | ----------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1      | Bolos              | `bolos`           | `bolos.jpg`           | Feitos com ingredientes selecionados e muito carinho, nossos bolos são perfeitos para tornar qualquer momento mais especial. Escolha o seu preferido! 🎂            |
| 2      | Sobremesas         | `sobremesas`      | `sobremesas.jpg`      | Doces que trazem conforto e sabor em cada colherada. Nossas sobremesas são preparadas com receitas cuidadosamente elaboradas para adoçar seus melhores momentos. 🍮 |
| 3      | Docinhos de Festas | `docinhos-festas` | `docinhos-festas.jpg` | Pequenas delícias que fazem toda a diferença na sua comemoração. Docinhos variados, feitos à mão, para deixar sua festa ainda mais bonita e saborosa. 🎉            |
| 4      | Bolos Decorados    | `bolos-decorados` | `bolos-decorados.jpg` | Verdadeiras obras de arte comestíveis. Bolos personalizados com muito detalhe e amor, criados especialmente para contar a sua história em cada evento. 🎨🎂         |
| 5      | Massas Salgadas    | `massas-salgadas` | `massas-salgadas.jpg` | Sabor e qualidade em cada mordida. Nossas massas salgadas são ideais para aquele lanche especial ou para receber bem quem você ama. 🥐                              |
| 6      | Edição Limitada    | `edicao-limitada` | `edicao-limitada.jpg` | Surpresas sazonais, combos exclusivos e criações especiais que estão disponíveis por tempo limitado. Não perca nossas novidades! ✨🎁                                |

### 2.4 Regra de Filtro de Dados

- A página antiga `/produtos` listava **todos** os produtos com `visivel = true`
- Cada subpágina `/produtos/[categoria]` deve listar **apenas** os produtos que atendem a:
  - `visivel = true` **E** `categoria = [nome-da-categoria]`
- Reutilizar a lógica de consulta existente, adicionando o filtro por categoria

### 2.5 Navegação e Acesso

- ❌ **Não incluir links das subpáginas no cabeçalho/menu principal**
- ✅ Acesso às subpáginas **exclusivamente** através dos cards na página `/produtos`
- ✅ Botão de retorno: "← Voltar para Produtos" — posicionado no topo e no fim da página interna
- ❌ Não utilizar breadcrumb (trilha de navegação) — inconsistente com demais páginas do projeto

### 2.6 Mensagens do Sistema

Situação: Sem produtos cadastrados na categoria
Mensagem: "Em breve teremos novidades por aqui! 🧁✨"

---

## 3. Requisitos Não-Funcionais

### 3.1 Design e Identidade Visual

- Manter consistência com as demais páginas públicas do projeto
- Utilizar componentes já existentes (botões, cards de produto, espaçamentos, tipografia)
- Cards de categoria: imagem em fundo com título sobreposto em gradiente escuro na parte inferior
- Efeito hover suave nos cards: elevação e sombra
- Botão "Voltar": seguir o padrão de botão secundário do projeto

### 3.2 Responsividade

- Grade de categorias:
  - Celular: 1 coluna
  - Tablet: 2 colunas
  - Desktop: 3 colunas
- Grade de produtos: seguir padrão já utilizado no projeto

### 3.3 Imagens

- **Pasta:** `public/images/categorias/`
- **Arquivos:** conforme tabela no item 2.3
- **Formato recomendado:** JPG ou WebP, proporção 4:3, dimensão mínima 800×600px
- As imagens são arquivos fixos no projeto — não há upload dinâmico nesta fase

### 3.4 Reutilização de Componentes

- Criar componentes genéricos e reaproveitáveis para:
  - Card de Categoria
  - Estrutura de página interna com botão de voltar
- Estrutura preparada para inclusão de novas categorias no futuro

---

## 4. Estrutura de Dados

### 4.1 Entidade: Produto

A tabela de produtos já possui o campo `categoria` que armazena um dos valores listados na tabela 2.3. A API já retorna os produtos com este campo disponível.

### 4.2 Filtro na Consulta

Antes: SELECT * FROM produtos WHERE visivel = true
Depois: SELECT * FROM produtos WHERE visivel = true AND categoria = :categoria

---

## 5. Rotas do Sistema

| **Método** | **Rota**                    | **Descrição**                          | **Acesso no Menu** |
| ---------- | --------------------------- | -------------------------------------- | ------------------ |
| GET        | `/produtos`                 | Página principal — grade de categorias | ✅ Visível          |
| GET        | `/produtos/bolos`           | Produtos — Bolos                       | ❌ Apenas via card  |
| GET        | `/produtos/sobremesas`      | Produtos — Sobremesas                  | ❌ Apenas via card  |
| GET        | `/produtos/docinhos-festas` | Produtos — Docinhos de Festas          | ❌ Apenas via card  |
| GET        | `/produtos/bolos-decorados` | Produtos — Bolos Decorados             | ❌ Apenas via card  |
| GET        | `/produtos/massas-salgadas` | Produtos — Massas Salgadas             | ❌ Apenas via card  |
| GET        | `/produtos/edicao-limitada` | Produtos — Edição Limitada             | ❌ Apenas via card  |

## 6. Itens de Verificação

- Página `/produtos` carrega com as 6 categorias em grade responsiva
- Cada card é clicável e navega para a URL correta
- Páginas internas exibem título, descrição e apenas produtos da categoria
- Botões "Voltar" funcionam e aparecem no topo e no fim da página
- Sem produtos cadastrados → exibe mensagem amigável
- Nenhum link das subpáginas aparece no cabeçalho/menu
- Layout responsivo em celular, tablet e desktop
- Identidade visual consistente com o restante do site
- Componentes reutilizados e estrutura preparada para expansão futura
- `README.md` atualizado com novas rotas e explicação do filtro por categoria
