# 📄 INSTRUÇÕES DE IMPLEMENTAÇÃO

## Fase 6 — Módulo de Geração de PDF para Impressão

**Projeto:** Mi Cakes — Confeitaria Artesanal
**Versão:** 1.1
**Data:** 07/12/2026

---

## ⚠️ REGRA FUNDAMENTAL

>
> **Não altere funcionalidades existentes.** Este módulo é uma nova funcionalidade — adicione sem remover ou modificar o que já funciona.
> **IMPORTANTE:** Nenhum valor de custo, preço ou monetário deve aparecer em nenhum dos documentos. As fichas são apenas informativas e técnicas.

---

## 📁 1. INSTALAÇÃO E CONFIGURAÇÃO

### 1.1 Instalar Biblioteca

```
npm install @react-pdf/renderer
```

### 1.2 Confirmar Recursos

- Verificar que o logo está disponível: `public/images/logo/mi-cakes-logo.png`

---

## 🧱 2. CRIAR ESTRUTURA BASE

### 2.1 Criar Componentes Compartilhados

**Arquivo:** `components/pdf/modelos/CabecalhoPadrao.tsx`

- Logo Mi Cakes alinhado à esquerda
- Nome do documento centralizado em destaque
- Data de emissão formatada à direita

**Arquivo:** `components/pdf/modelos/RodapePadrao.tsx`

- "Mi Cakes — Confeitaria Artesanal"
- Contato: `(22) 99986-1465` | `@micakesconfeitariaartesanal`
- Número de página: "Página X de Y"

**Arquivo:** `components/pdf/modelos/EstilosGlobaisPDF.tsx`

- Definir cores padrão conforme SDD
- Definir hierarquia de fontes e tamanhos:
  - Título doc: 16pt — negrito, `#8B3A62`
  - Seção: 11pt — negrito, `#6B2D4F`
  - Conteúdo: 9pt — normal, `#333333`
  - Rodapé: 7pt — itálico, `#777777`

**Arquivo:** `components/pdf/modelos/TabelaInsumos.tsx`

- Colunas: **Insumo** | **Quantidade e Unidade**
- Cabeçalho com fundo `#F4E8EE`
- Linhas com separador sutil `#E5D9E0`
- Sem valores de custo/subtotal

### 2.2 Criar Utilitários

**Arquivo:** `components/pdf/utils/formatos.ts`

- Formatar data: `DD/MM/AAAA`
- Formatar listas de texto simples

**Arquivo:** `components/pdf/BotaoGerarPDF.tsx`

- Botão reutilizável que recebe: `tipo`, `dados`, `nomeArquivo`, `label`
- Abre visualização do PDF em nova janela/modal
- Permite baixar e imprimir diretamente da visualização

---

## 📄 3. CRIAR MODELOS DE DOCUMENTOS

### 3.1 Ficha de Componente

**Arquivo:** `components/pdf/modelos/FichaComponente.tsx`

**Estrutura:**

1. **CabeçalhoPadrao** com título: "Ficha de Componente"
2. **Seção: Informações Gerais**
   - Nome do componente
   - Tempo de preparo (se informado)
   - Status (Ativo/Inativo)
3. **Seção: Insumos Utilizados**
   - Usar `TabelaInsumos` com os dados do componente
4. **Seção: Descrição e Modo de Preparo**
   - Texto completo ou "Nenhuma descrição ou modo de preparo informado"
5. **RodapePadrao**

### 3.2 Ficha de Receita

**Arquivo:** `components/pdf/modelos/FichaReceita.tsx`

**Estrutura:**

1. **CabeçalhoPadrao** com título: "Ficha de Receita"
2. **Seção: Informações Gerais**
   - Nome da receita
   - Rendimento
   - Tempo de preparo (se informado)
3. **Seção: Composição da Receita**
   - Para cada grupo de componente/massa: exibir nome do grupo como subtítulo
   - Abaixo de cada grupo: `TabelaInsumos` com seus insumos
4. **Seção: Descrição e Modo de Preparo**
   - Texto completo
5. **RodapePadrao**

### 3.3 Ficha de Produto

**Arquivo:** `components/pdf/modelos/FichaProduto.tsx`

**Estrutura:**

1. **CabeçalhoPadrao** com título: "Ficha de Produto"
2. **Seção: Informações Gerais**
   - Nome do produto
   - Origem / Receita vinculada
   - Tipo de produto (categoria)
   - Características especiais (ex: Sem Glúten, Sem Lactose) — tags/texto
3. **Seção: Ingredientes Principais**
   - Lista simples ou "Não informados"
4. **Seção: Composição da Receita**
   - Usar `TabelaInsumos` com os insumos da receita vinculada ao produto
5. **RodapePadrao**

---

## 🔗 4. INTEGRAR NAS TELAS

### 4.1 Página de Componente

**Local:** `/receitas/componentes/:id` — alinhado aos botões existentes

```
<BotaoGerarPDF
  tipo="componente"
  dados={componente}
  nomeArquivo={componente.nome}
  label="📄 Imprimir Ficha"
/>
```

### 4.2 Página de Receita Completa

**Local:** `/receitas/completas/:id` — alinhado aos botões existentes

```
<BotaoGerarPDF
  tipo="receita"
  dados={receitaCompleta}
  nomeArquivo={receitaCompleta.nome}
  label="📄 Imprimir Ficha"
/>
```

### 4.3 Página de Produto

**Local:** `/admin/produtos/:id` — alinhado aos botões existentes

```
<BotaoGerarPDF
  tipo="produto"
  dados={produto}
  nomeArquivo={produto.nomePublico}
  label="📄 Imprimir Ficha"
/>
```

---

## 📖 5. ATUALIZAR DOCUMENTAÇÃO

Atualizar **README.md** incluindo:

- Instalação da biblioteca `@react-pdf/renderer`
- Como usar o componente `<BotaoGerarPDF />` — parâmetros esperados
- Estrutura de dados esperada por cada tipo de ficha
- Passo a passo: como adicionar um novo tipo de documento no futuro
- Aviso: fichas não incluem valores monetários

---

## ✅ 6. VERIFICAÇÃO PÓS-IMPLEMENTAÇÃO

- Biblioteca instalada sem erros
- Botão aparece nas 3 telas sem quebrar o layout
- Visualização do PDF abre corretamente
- Download realiza com nome de arquivo correto
- Logo, cores e formatação consistentes em todos os documentos
- **Nenhum valor de custo, preço ou moeda** aparece em nenhuma ficha
- Seções e estrutura das fichas correspondem às telas de origem
- Tabelas de insumos exibem apenas nome + quantidade e unidade
- Quebra de página funciona sem cortar conteúdo
- README.md completo e atualizado

---

*Mi Cakes — Confeitaria Artesanal · Feito com carinho, pensado para você.*
