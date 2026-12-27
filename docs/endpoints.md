# Endpoints da API

Os contratos completos e os schemas são disponíveis no Swagger da API. Esta página reúne os grupos principais para navegação rápida.

## Autenticação

| Método | Rota | Finalidade |
|---|---|---|
| `POST` | `/api/auth/cadastro` | cadastrar usuário |
| `POST` | `/api/auth/login` | autenticar |
| `POST` | `/api/auth/refresh` | renovar sessão |
| `POST` | `/api/auth/logout` | encerrar sessão |
| `POST` | `/api/auth/codigo-definicao-senha` | solicitar código para conta sem senha |
| `POST` | `/api/auth/definir-senha-sem-senha` | validar código e definir senha |
| `POST` | `/api/auth/esqueci-senha` | solicitar recuperação |
| `POST` | `/api/auth/redefinir-senha` | redefinir senha |
| `POST` | `/api/auth/trocar-senha` | trocar senha autenticada |

O cadastro público aceita email e telefone opcionais, mas exige ao menos um dos dois. Quando um contato já pertence a uma conta, `/api/auth/cadastro` retorna `contaExistente`, `tipoConta` (`SemSenha` ou `ComSenha`), `campoIdentificado`, `valorIdentificado` e uma mensagem orientando o próximo passo. Para contas sem senha, a tela de cadastro solicita um código por `/api/auth/codigo-definicao-senha` e o valida em `/api/auth/definir-senha-sem-senha`. Em desenvolvimento, a API retorna o código de demonstração `123456`, sem enviá-lo por contato; nos demais ambientes, armazena o hash do código por 15 minutos e tenta WhatsApp antes do fallback por e-mail. Contas com senha mantêm os links para login e o fluxo padrão de recuperação (`/api/auth/esqueci-senha` e `/api/auth/redefinir-senha`).

## Insumos e compras

| Método | Rota | Finalidade |
|---|---|---|
| `GET` | `/api/insumos` | listar por status |
| `POST` | `/api/insumos` | criar |
| `GET` | `/api/insumos/{id}` | detalhar |
| `PUT` | `/api/insumos/{id}` | editar |
| `DELETE` | `/api/insumos/{id}` | inativar |
| `PATCH` | `/api/insumos/{id}/reativar` | reativar |
| `GET` | `/api/insumos/{id}/compras` | listar histórico |
| `GET` | `/api/insumos/{id}/grafico-precos` | consultar série de 12 meses |
| `POST` | `/api/compras` | registrar compra |
| `DELETE` | `/api/compras/{id}` | remover registro individual |

## Componentes e receitas

| Método | Rota | Finalidade |
|---|---|---|
| `GET` | `/api/componentes` | listar ativos |
| `GET` | `/api/componentes/inativos` | listar inativos |
| `GET` | `/api/componentes/{id}` | detalhar |
| `POST` | `/api/componentes` | criar |
| `PUT` | `/api/componentes/{id}` | editar |
| `PATCH` | `/api/componentes/{id}/inativar` | inativar |
| `POST` | `/api/componentes/{id}/itens` | adicionar item |
| `PUT` | `/api/componentes/itens/{id}` | editar item |
| `DELETE` | `/api/componentes/itens/{id}` | remover item |
| `GET` | `/api/receitas-completas` | listar ativos |
| `GET` | `/api/receitas-completas/inativos` | listar inativos |
| `GET` | `/api/receitas-completas/{id}` | detalhar |
| `POST` | `/api/receitas-completas` | criar |
| `PUT` | `/api/receitas-completas/{id}` | editar |
| `PATCH` | `/api/receitas-completas/{id}/inativar` | inativar |
| `POST` | `/api/receitas-completas/{id}/itens` | adicionar insumo |
| `POST` | `/api/receitas-completas/{id}/componentes` | adicionar componente |
| `PUT` | `/api/receitas-completas/itens/{id}` | editar item |
| `DELETE` | `/api/receitas-completas/itens/{id}` | remover item |

## Produtos e precificação

| Método | Rota | Finalidade |
|---|---|---|
| `GET` | `/api/produtos` | listar produtos internos |
| `GET` | `/api/produtos/ativos` | listar produtos ativos |
| `GET` | `/api/produtos/{id}` | detalhar internamente |
| `GET` | `/api/produtos/{id}/publico` | detalhar para vitrine |
| `POST` | `/api/produtos` | criar |
| `PUT` | `/api/produtos/{id}` | editar |
| `PATCH` | `/api/produtos/{id}/inativar` | inativar |
| `POST` | `/api/produtos/{id}/componentes` | adicionar componente |
| `PUT` | `/api/produtos/componentes/{id}` | editar componente |
| `DELETE` | `/api/produtos/componentes/{id}` | remover componente |
| `POST` | `/api/produtos/{id}/itens-extras` | adicionar item extra |
| `PUT` | `/api/produtos/itens-extras/{id}` | editar item extra |
| `DELETE` | `/api/produtos/itens-extras/{id}` | remover item extra |
| `GET` | `/api/produtos/{id}/precificacao` | consultar precificação |
| `PUT` | `/api/produtos/{id}/precificacao` | atualizar precificação |
| `GET` | `/api/produtos/{id}/precificacao/historico` | consultar histórico |
| `GET` | `/api/produtos/{id}/composicao-custo` | consultar composição de custo |

O DTO interno de produto inclui `precoVendaFinal` para uso administrativo no orçamento. O DTO público (`/publico`) não inclui preço nem dados de precificação.

## Perfil, usuários e relatórios

| Método | Rota | Finalidade |
|---|---|---|
| `GET` | `/api/meu-perfil` | consultar perfil |
| `PUT` | `/api/meu-perfil` | atualizar perfil |
| `POST` / `PUT` | `/api/meu-perfil/endereco-{tipo}` | criar ou atualizar endereço |
| `GET` | `/api/usuarios` | listar usuários |
| `PATCH` | `/api/usuarios/{id}/perfil` | alterar perfil |
| `POST` | `/api/usuarios/{id}/senha-temporaria` | gerar senha temporária |
| `PATCH` | `/api/usuarios/{id}/bloquear` | bloquear usuário |
| `PATCH` | `/api/usuarios/{id}/desbloquear` | desbloquear usuário |
| `GET` | `/api/relatorios/custos-e-precos` | consultar relatório |
| `GET` | `/api/relatorios/custos-e-precos/exportar` | exportar relatório |

## Orçamentos e pedidos

Todos os endpoints desta seção exigem perfil `Admin` ou `Manager`.

| Método | Rota | Finalidade |
|---|---|---|
| `GET` | `/api/clientes-orcamento` | listar usuários ativos com perfil `Customer` (ID Identity e ID opcional do vínculo de orçamento) |
| `POST` | `/api/clientes-orcamento` | criar User `Customer` e vínculo ou reutilizar conta correspondente por telefone/email |
| `GET` | `/api/clientes-orcamento/{id}` | detalhar cliente pelo ID numérico do vínculo |
| `PUT` | `/api/clientes-orcamento/{customerId}` | atualizar dados do usuário `Customer` pelo ID Identity |
| `DELETE` | `/api/clientes-orcamento/{id}` | inativar vínculo de cliente |
| `GET` | `/api/orcamentos` | listar orçamentos |
| `POST` | `/api/orcamentos` | criar rascunho ou orçamento |
| `GET` | `/api/orcamentos/{id}` | detalhar orçamento |
| `PUT` | `/api/orcamentos/{id}` | editar orçamento e itens |
| `PATCH` | `/api/orcamentos/{id}/status` | alterar status |
| `DELETE` | `/api/orcamentos/{id}` | inativar orçamento |
| `GET` | `/api/pedidos` | listar pedidos |
| `GET` | `/api/pedidos/{id}` | detalhar pedido |
| `PATCH` | `/api/pedidos/{id}/status` | atualizar produção e observações |
| `GET` | `/api/orcamentos/dashboard` | dados do planner semanal e pendências |

O `POST /api/clientes-orcamento` recebe `nome`, `telefone`, `email`, `endereco` e `apelido` opcionais (campos opcionais vazios são enviados como `null`). Retorna `{ cliente, jaCadastrado, mensagem }`; em caso de correspondência, verifica telefone antes de email, não mescla dados e informa qual campo encontrou. O apelido é um dado interno: aparece apenas nos endpoints administrativos desta seção, não é incluído no perfil/autenticação do cliente e não deve ser usado em documentos impressos ou notificações. O campo `cliente.endereco` contém apenas o endereço do tipo `Entrega`. O `POST /api/orcamentos` recebe `customerId` e pode receber também `clienteId`, que deve corresponder ao vínculo daquele usuário. O `PUT /api/orcamentos/{id}` também aceita esses identificadores e atualiza o vínculo do orçamento após validar que ambos correspondem ao mesmo usuário. Para tipo `Entrega`, `enderecoEntrega` é opcional e registra o endereço disponível do cliente; `valorEntrega` é decimal não negativo, com padrão zero, e compõe o total final do orçamento, embora não integre o subtotal dos itens do Pedido. Para `Retirada`, o valor de entrega é persistido como zero. A ausência de endereço não impede salvar o orçamento. Os campos `tipoDesconto` (`Valor` ou `Percentual`) e `valorDesconto` registram o desconto aplicado ao subtotal (itens mais entrega), e `valorVista` recebe o valor líquido após o desconto. `tipoPagamentoCartao` aceita `SemCartao`, `Debito`, `CreditoAVista` ou `CreditoParcelado`; `valorCartao` é opcional e `numeroParcelas` é usado apenas no parcelamento.

Cada item de orçamento conserva descrição, quantidade e valor unitário como snapshot; a quantidade aceita pela API deve ser um inteiro maior ou igual a 1. `tipoReferencia` pode ser `Produto`, `Insumo` ou `Extra`; `insumoId` é opcional e identifica a seleção de insumo para permitir a edição administrativa, sem substituir o snapshot de descrição e valor. O preço final de produto é copiado ao adicionar o produto e não acompanha alterações posteriores no cadastro. O formulário administrativo não permite data ou hora de entrega no passado; fora do horário comercial (09:00–21:00, todos os dias) apresenta apenas um aviso.
