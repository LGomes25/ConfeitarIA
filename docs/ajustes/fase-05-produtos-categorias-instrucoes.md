# INSTRUÇÕES DE IMPLEMENTAÇÃO

## Páginas de Produtos por Categoria — Fase 5

---

## 📌 Antes de Começar

- Leia o **SDD completo** antes de iniciar
- Consulte o `README.md` do projeto para padrões de código, estrutura de pastas e convenções
- Verifique os componentes já existentes no projeto — reutilize sempre que possível
- As imagens das categorias devem ser colocadas em: `public/images/categorias/` com os nomes definidos no SDD

---

## 🛠️ Passo 1 — Criar Componentes Reutilizáveis

### Componente: `CategoriaCard.tsx`

**Função:** Exibe imagem + título de uma categoria, clicável
**Local sugerido:** `src/components/produtos/CategoriaCard.tsx`
**Props esperadas:**

- `titulo`: string
- `imagem`: caminho da imagem
- `caminho`: rota de destino ao clicar
**Padrão visual:** Imagem em tela cheia do card; título sobreposto com gradiente escuro na parte inferior; efeito hover de elevação suave

### Componente: `PaginaCategoria.tsx`

**Função:** Estrutura padrão de página interna
**Local sugerido:** `src/components/produtos/PaginaCategoria.tsx`
**Props esperadas:**

- `titulo`: string
- `descricao`: string
- `children`: conteúdo da página (lista de produtos)
**Elementos incluídos:** Botão "← Voltar para Produtos" no topo; área para conteúdo; botão "← Voltar para Produtos" abaixo do conteúdo

---

## 🛠️ Passo 2 — Criar Páginas

### Página Principal: `PaginaProdutos.tsx`

**Rota:** `/produtos`
**Conteúdo:**

1. Título + subtítulo da página
2. Grid container com os 6 componentes `CategoriaCard`
3. Usar os dados da tabela de categorias do SDD

### Página Interna Genérica: `PaginaProdutosCategoria.tsx`

**Rota:** `/produtos/:slug`
**Conteúdo:**

1. Identificar a categoria pelo parâmetro `slug` da URL
2. Buscar nome e descrição correspondentes
3. Exibir com o componente `PaginaCategoria`
4. Carregar produtos filtrados daquela categoria
5. Se vazio → exibir mensagem amigável centralizada

---

## 🛠️ Passo 3 — Implementar Filtro de Dados

### No serviço/API de Produtos

- Localize a função que retorna todos os produtos visíveis
- Adicione um parâmetro opcional `categoria`
- Se informado, aplique o filtro na consulta
- Mantenha a função original funcionando sem quebra de código existente

### Mapeamento de Slug ↔ Categoria

Crie um objeto de mapeamento para converter o `slug` da URL no valor correto do banco:
```
const mapaCategorias = {
  bolos: 'Bolos',
  sobremesas: 'Sobremesas',
  'docinhos-festas': 'Docinhos de Festas',
  'bolos-decorados': 'Bolos Decorados',
  'massas-salgadas': 'Massas Salgadas',
  'edicao-limitada': 'Edição Limitada'
}
```
---

## 🛠️ Passo 4 — Configurar Rotas

No arquivo de rotas públicas, adicione:
```
import { PaginaProdutos } from './pages/PaginaProdutos';
import { PaginaProdutosCategoria } from './pages/PaginaProdutosCategoria';

// Rotas:
{ path: '/produtos', element: <PaginaProdutos /> }
{ path: '/produtos/:slug', element: <PaginaProdutosCategoria /> }
```

⚠️ **Não adicione nenhuma das subpáginas ao menu de navegação/cabeçalho.** Acesso apenas pela página principal.

---

## 🛠️ Passo 5 — Atualizar Documentação

Atualize o `README.md` com:

- Novas rotas públicas criadas
- Explicação da estrutura de categorias
- Lista de arquivos de imagem esperados
- Regra de filtro por categoria na API

---

## ✅ Lista de Verificação Final

- Componentes criados e reutilizáveis
- Página principal carrega as 6 categorias corretamente
- Cards clicam e navegam corretamente
- Páginas internas mostram título e descrição corretos
- Filtro de produtos funciona por categoria
- Mensagem amigável quando sem produtos
- Botões "Voltar" funcionam nas duas posições
- Sem links das subpáginas no menu/cabeçalho
- Layout responsivo em diferentes telas
- Identidade visual consistente
- `README.md` atualizado

---

*Fim das Instruções de Implementação*
