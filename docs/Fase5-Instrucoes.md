# 📋 INSTRUÇÕES DE IMPLEMENTAÇÃO

## Fase 5 — Personalização da Marca

**Projeto:** Mi Cakes — Confeitaria Artesanal
**Versão:** 1.0
**Data:** 28/11/2026

---

## ⚠️ REGRA FUNDAMENTAL

>
> **NÃO alterar rotas, controllers, serviços, banco de dados, permissões ou qualquer lógica de negócio.**
> Esta fase trata **exclusivamente** de atualização de imagens, textos e links de contato nos arquivos de interface.

---

## 📁 1. CONFIRMAR ARQUIVOS DE MÍDIA

Verifique se os arquivos estão nos caminhos corretos:

```
ConfeitarIA.API/
├── wwwroot/
│   ├── favicon.ico                              ✅
│   └── images/
│       └── logo/
│           ├── mi-cakes-logo.png                 ✅
│           └── mi-cakes-icon.png                ✅
```

---

## 🎨 2. ATUALIZAÇÃO DO LAYOUT — Cabeçalho

**Arquivo:** `components/layout/Header.tsx` (ou equivalente)

- Substituir logo atual por:
  - **Desktop:** `<img src="/images/logo/mi-cakes-logo.png" alt="Mi Cakes" height="40" />`
  - **Mobile:** `<img src="/images/logo/mi-cakes-icon.png" alt="Mi Cakes" height="32" />`
- Substituir texto/nome do projeto:
  - De: `ConfeitarIA`
  - Para: `Mi Cakes`

---

## 🏠 3. PÁGINA INICIAL PÚBLICA

**Arquivo:** `components/publico/PaginaInicial.tsx`

- Logo principal em destaque: `<img src="/images/logo/mi-cakes-logo.png" alt="Mi Cakes" />`
- Título principal: `Mi Cakes`
- Slogan: `"Feito com carinho, pensado para você."`

---

## ℹ️ 4. PÁGINA — QUEM SOMOS

**Arquivo:** `components/publico/PaginaQuemSomos.tsx`

**Conteúdo a inserir:**

### Título

`Mi Cakes`

### Slogan

*"Feito com carinho, pensado para você."*

### Texto institucional

>
> **MiCakes — Feito com carinho, pensado para você!**
>
>
> Na MiCakes, acreditamos que cada momento especial merece um toque único de carinho e doçura.
>
>
> Somos uma confeitaria artesanal dedicada a criar produtos personalizados, preparados com cuidado, atenção aos detalhes e muito amor em cada etapa. Cada encomenda é pensada de maneira individualizada, respeitando os gostos, desejos e expectativas de quem escolhe nossos produtos.
>
>
> Mais do que produzir bolos e doces, queremos proporcionar experiências. Por isso, valorizamos cada cliente, cada história e cada ocasião, oferecendo um atendimento próximo, respeitoso e atencioso.
>
>
> Aqui, cada detalhe importa. Desde a escolha dos ingredientes até a apresentação final, tudo é feito com dedicação para transformar pequenos momentos em lembranças especiais.
>
>
> **MiCakes: porque cada pessoa é única, e cada doce também merece ser.**

### Dados de Contato

- 📍 **Endereço:** Cond. Village Horto — Horto — Macaé — RJ
- 📱 **WhatsApp:** (22) 99986-1465
  - Link: `https://wa.me/5522999861465`
- ✉️ **E-mail:** `micakes.contato@gmail.com`
  - Link: `mailto:micakes.contato@gmail.com`
- ⏰ **Atendimento:** Segunda a Segunda, das 9h às 21h
- 📷 **Instagram:** @micakesconfeitariaartesanal
  - Link: `https://www.instagram.com/micakesconfeitariaartesanal?r=nametag`

---

## 🦶 5. RODAPÉ — Área Pública

**Arquivo:** `components/layout/Rodape.tsx` (ou equivalente)

Incluir:

- Logo pequena: `mi-cakes-icon.png`
- Nome: `Mi Cakes`
- Slogan: `"Feito com carinho, pensado para você."`
- Endereço completo
- Telefone/WhatsApp com link clicável
- E-mail com link `mailto:`
- Link do Instagram

---

## 🌐 6. TÍTULO DO SITE — Aba do Navegador

**Arquivo:** `Pages/_Layout.cshtml` ou `index.html` ou `App.tsx`

- De: `<title>ConfeitarIA</title>`
- Para: `<title>Mi Cakes — Confeitaria Artesanal</title>`

Verificar também em:

- `appsettings.json` — se houver nome da aplicação configurado
- `Program.cs` — título/metadados

---

## 📖 7. ATUALIZAR DOCUMENTAÇÃO

- Atualizar **README.md**:
  - Nome do projeto → Mi Cakes
  - Descrição e propósito
  - Dados de contato atualizados
  - Referência à identidade visual

---

## ✅ 8. VERIFICAÇÃO PÓS-IMPLEMENTAÇÃO

- Arquivos de imagem carregam sem erro
- Logo se adapta corretamente em desktop e mobile
- Favicon aparece na aba do navegador
- Não há mais ocorrência do nome antigo "ConfeitarIA" nas áreas públicas
- Links de contato abrem corretamente (WhatsApp, e-mail, Instagram)
- Texto da página Quem Somos completo e legível
- Rodapé exibe todas as informações
- Página inicial exibe nome, logo e slogan corretamente
- README.md atualizado

---

*Mi Cakes — Feito com carinho, pensado para você.*
