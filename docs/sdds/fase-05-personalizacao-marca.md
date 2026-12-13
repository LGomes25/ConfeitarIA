# 📋 SDD — Especificação de Detalhamento de Software

## Fase 5 — Personalização da Marca

**Projeto:** Mi Cakes — Confeitaria Artesanal
**Versão:** 1.0
**Data:** 28/11/2026
**Status:** Em Desenvolvimento

---

## 1. Visão Geral

Esta fase substitui a identidade visual temporária pelo **nome, logo e dados oficiais da Mi Cakes**, aplicando-se de forma consistente em todo o sistema — tanto na área interna quanto nas páginas públicas. Nenhuma funcionalidade ou regra de negócio será alterada.

---

## 2. Identidade Visual

### 2.1 Arquivos de Mídia
| **Arquivo**    | **Caminho**                             | **Uso**                                       |
| -------------- | --------------------------------------- | --------------------------------------------- |
| Logo principal | `wwwroot/images/logo/mi-cakes-logo.png` | Cabeçalho, rodapé, página inicial, Quem Somos |
| Ícone quadrado | `wwwroot/images/logo/mi-cakes-icon.png` | Barra lateral, versão mobile do cabeçalho     |
| Favicon        | `wwwroot/favicon.ico`                   | Aba do navegador, favoritos                   |

### 2.2 Identidade de Texto

- **Nome oficial:** Mi Cakes
- **Slogan:** "Feito com carinho, pensado para você."
- **Posicionamento:** Confeitaria artesanal personalizada — foco em experiência e atendimento, não apenas produtos

---

## 3. Pontos de Substituição

### 3.1 Cabeçalho (`components/layout/Header.tsx`)

| **Elemento**    | **Antigo → Novo**                                                                |
| --------------- | -------------------------------------------------------------------------------- |
| Logo            | Texto/Logo antiga → `mi-cakes-icon.png` (mobile) / `mi-cakes-logo.png` (desktop) |
| Nome do projeto | "ConfeitarIA" → "Mi Cakes"                                                       |

### 3.2 Página Inicial Pública (`components/publico/PaginaInicial.tsx`)

- Exibir logo principal em destaque
- Apresentar nome + slogan: **Mi Cakes — Feito com carinho, pensado para você.**
- Mensagem de boas-vindas alinhada ao posicionamento da marca

### 3.3 Página "Quem Somos" (`components/publico/PaginaQuemSomos.tsx`)

- Título: Mi Cakes
- Slogan em destaque
- Texto institucional conforme aprovado
- Dados de contato completos atualizados

### 3.4 Rodapé (seção pública)

- Logo pequena
- Nome + slogan
- Endereço, telefone, e-mail, horário, link do Instagram

### 3.5 Título da Aplicação (Navegador)

- Alterar título da aba: "ConfeitarIA" → "Mi Cakes — Confeitaria Artesanal"

---

## 4. Dados de Contato — Conteúdo Oficial

| **Campo**        | **Conteúdo**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Apresentação** | MiCakes — Feito com carinho, pensado para você! Na MiCakes, acreditamos que cada momento especial merece um toque único de carinho e doçura. Somos uma confeitaria artesanal dedicada a criar produtos personalizados, preparados com cuidado, atenção aos detalhes e muito amor em cada etapa. Cada encomenda é pensada de maneira individualizada, respeitando os gostos, desejos e expectativas de quem escolhe nossos produtos. Mais do que produzir bolos e doces, queremos proporcionar experiências. Por isso, valorizamos cada cliente, cada história e cada cada ocasião, oferecendo um atendimento próximo, respeitoso e atencioso. Aqui, cada detalhe importa. Desde a escolha dos ingredientes até a apresentação final, tudo é feito com dedicação para transformar pequenos momentos em lembranças especiais. MiCakes: porque cada pessoa é única, e cada doce também merece ser. |
| **Endereço**     | Cond. Village Horto — Horto — Macaé — RJ                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **WhatsApp**     | (22) 99986-1465                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **E-mail**       | micakes.contato\@gmail.com                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| **Horário**      | Segunda a Segunda, das 9h às 21h                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Instagram**    | @micakesconfeitariaartesanal · [https://www.instagram.com/micakesconfeitariaartesanal](https://www.instagram.com/micakesconfeitariaartesanal?utm_source=chatgpt.com)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

---

## 5. Regras de Implementação

- ✅ NENHUMA funcionalidade, rota ou lógica de negócio será alterada
- ✅ Manter todos os links internos, navegação e permissões intactos
- ✅ Aplicar alterações apenas em arquivos de visualização/texto
- ✅ Garantir responsividade: logo não deve quebrar em telas pequenas
- ✅ Atualizar README.md com nome e dados da marca

---

## 6. Critérios de Aceite

- Logo aparece corretamente no cabeçalho em desktop e mobile
- Favicon visível na aba do navegador
- Todas as ocorrências de "ConfeitarIA" substituídas por "Mi Cakes"
- Slogan presente na página inicial e Quem Somos
- Texto institucional completo e legível
- Dados de contato corretos e funcionais (links clicáveis)
- Rodapé atualizado com todas as informações
- Nenhum erro no console
- README.md atualizado com identidade da marca

---

*Mi Cakes — Feito com carinho, pensado para você.*
