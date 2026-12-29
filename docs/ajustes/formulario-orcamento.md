# Ajustes — Bloco Cliente do Formulário de Orçamento

## Alterações aplicadas

- Clientes cadastrados são carregados pelo endpoint existente e podem ser buscados por nome ou telefone.
- Telefones existentes são formatados para exibição; quando ausentes, a tela mostra `(22) 9999-9999` sem alterar o cadastro.
- A opção **Cadastrar novo cliente** abre um modal com nome e telefone obrigatórios e endereço opcional.
- O telefone recebe máscara para números com DDD e 8 ou 9 dígitos.
- O modal de edição atualiza o cadastro pelo endpoint `PUT /clientes-orcamento/{id}` e pede confirmação antes de salvar.
- Nome, telefone e endereço no formulário principal são somente leitura; a edição ocorre pelo modal.
- Itens, entrega e pagamento permanecem desabilitados até haver cliente selecionado, com orientação visível.
- O orçamento não cria cliente implicitamente: exige um cliente selecionado e envia seu identificador ao salvar.
- A listagem de clientes e produtos apresenta falhas ou dados incompletos em vez de prosseguir silenciosamente.

## Validação

- Build/type-check do frontend: `npm run build`.
- A tela administrativa requer autenticação; a validação visual dos fluxos com dados reais depende de uma sessão autenticada.
