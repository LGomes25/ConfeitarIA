# 📄 SDD — Fase 6: Módulo de Geração de PDF para Impressão

**Projeto:** Mi Cakes — Confeitaria Artesanal
**Versão:** 1.1
**Data:** 07/12/2026

---

## 1. OBJETIVO

Desenvolver um módulo reutilizável para geração de fichas técnicas em PDF, com a mesma estrutura visual das páginas do sistema. As fichas devem ser limpas, informativas e profissionais — **sem exibir valores de custos ou preços de venda**. O foco inicial são três documentos: **Ficha de Componente, Ficha de Receita e Ficha de Produto**, com arquitetura preparada para expansão futura.

---

## 2. PREMISSAS

- ✅ **Front-end first:** Usando `@react-pdf/renderer` — o usuário visualiza, baixa e imprime na hora
- ✅ **Mesma estrutura das telas:** O PDF reflete fielmente as seções e informações que aparecem na tela correspondente
- ✅ **Sem valores monetários:** Fichas apenas com dados descritivos, quantitativos e de composição — **sem custos, sem preços, sem margens**
- ✅ **Componentização:** Cabeçalho, rodapé e tabelas definidos uma vez e reaproveitados em todos os documentos
- ✅ **Qualidade de impressão:** Documentos elegantes, com cores suaves, boa legibilidade e economia de tinta
- ✅ **Preparado para crescer:** Estrutura modular — novos tipos de documento podem ser adicionados sem reescrever o que já funciona

---

## 3. ESCOPO — DOCUMENTOS

| **#** | **Documento**           | **Conteúdo da Ficha**                                                                                    | **Tela de Origem**          |
| ----- | ----------------------- | -------------------------------------------------------------------------------------------------------- | --------------------------- |
| 1     | **Ficha de Componente** | Nome, tempo de preparo, status, tabela de insumos e quantidades, modo de preparo                         | `/receitas/componentes/:id` |
| 2     | **Ficha de Receita**    | Nome, rendimento, tempo de preparo, composição completa (múltiplos componentes/insumos), modo de preparo | `/receitas/completas/:id`   |
| 3     | **Ficha de Produto**    | Nome público, categoria, características especiais, ingredientes principais, composição da receita       | `/admin/produtos/:id`       |

---

## 4. PADRÕES DE DESIGN PARA DOCUMENTOS

### 4.1 Formato

- **Papel:** A4 (210 × 297mm) — retrato
- **Margens:** 20mm superior/inferior · 15mm esquerda/direita

### 4.2 Paleta de Cores

| **Elemento**              | **Código** | **Uso**                             |
| ------------------------- | ---------- | ----------------------------------- |
| Título principal          | `#8B3A62`  | Cabeçalho e nomes dos documentos    |
| Subtítulos                | `#6B2D4F`  | Seções e destaques                  |
| Fundo cabeçalho de tabela | `#F4E8EE`  | Destaque suave, economia de tinta   |
| Texto principal           | `#333333`  | Leitura confortável                 |
| Texto secundário          | `#777777`  | Rodapé e informações complementares |
| Bordas e linhas           | `#E5D9E0`  | Delicadas e discretas               |

### 4.3 Estrutura Padrão

- **Cabeçalho:** Logo Mi Cakes à esquerda · nome do documento centralizado · data de emissão à direita
- **Rodapé:** Nome da empresa · contato · Instagram · número de página
- **Nome do arquivo:** `MiCakes_[Tipo]_[Nome]_[Data].pdf`
>
> Exemplo: `MiCakes_Ficha-Receita_Bolo-Aipim_2026-12-07.pdf`

### 4.4 Regras de Quebra de Página

- Nunca cortar tabelas ou blocos de texto no meio
- Repetir cabeçalho de tabela quando dividida entre páginas
- Evitar título isolado no fim da página

---

## 5. ESTRUTURA DE PASTAS

src/components/pdf/
  ├── BotaoGerarPDF.tsx              ← Botão reutilizável em qualquer tela
  ├── modelos/
  │   ├── CabecalhoPadrao.tsx        ← Logo, nome do doc, data
  │   ├── RodapePadrao.tsx           ← Empresa, contato, página X de Y
  │   ├── EstilosGlobaisPDF.tsx       ← Cores, fontes, espaçamentos
  │   ├── TabelaInsumos.tsx          ← Tabela reutilizável: Insumo | Quantidade e Unidade
  │   ├── FichaComponente.tsx        ← 📄 Doc 1
  │   ├── FichaReceita.tsx           ← 📄 Doc 2
  │   └── FichaProduto.tsx           ← 📄 Doc 3
  └── utils/
       ├── formatos.ts                ← Data, formatação de listas
       └── quebraPagina.ts           ← Controle de quebra inteligente


---

## 6. DETALHAMENTO DOS DOCUMENTOS

### 6.1 Ficha de Componente

>
> Baseada na tela: `/receitas/componentes/1`

**Seções:**

- **Cabeçalho:** "Ficha de Componente"
- **Informações Gerais:** Nome · Tempo de Preparo · Status
- **Insumos Utilizados:** Tabela com colunas — Insumo | Quantidade e Unidade
- **Descrição e Modo de Preparo:** Texto formatado

### 6.2 Ficha de Receita

>
> Baseada na tela: `/receitas/completas/2`

**Seções:**

- **Cabeçalho:** "Ficha de Receita"
- **Informações Gerais:** Nome · Rendimento · Tempo de Preparo
- **Composição da Receita:** Agrupada por componente/massa — cada grupo com sua tabela de insumos (Insumo | Quantidade e Unidade)
- **Descrição e Modo de Preparo:** Texto formatado

### 6.3 Ficha de Produto

>
> Baseada na tela de detalhe do produto

**Seções:**

- **Cabeçalho:** "Ficha de Produto"
- **Informações Gerais:** Nome · Origem/Receita vinculada · Tipo de Produto · Características Especiais
- **Ingredientes Principais:** Lista simples
- **Composição da Receita:** Tabela de insumos — Insumo | Quantidade e Unidade

---

## 7. CRITÉRIOS DE ACEITE

- Botão "Imprimir Ficha em PDF" disponível nas 3 telas
- Visualização prévia antes de baixar/imprimir
- Download com nome de arquivo padronizado
- Identidade visual completa — logo, cabeçalho e rodapé — em todos os documentos
- **Nenhum valor monetário** exibido em nenhuma das fichas
- Estrutura e seções iguais às telas correspondentes
- Tabelas com insumos e quantidades corretas
- Quebra de página sem cortar conteúdo
- README.md atualizado com instruções de uso e expansão

---

*Mi Cakes — Confeitaria Artesanal · Feito com carinho, pensado para você.*
