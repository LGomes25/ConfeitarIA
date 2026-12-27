export interface ClienteOrcamento {
  id: string;
  clienteOrcamentoId: number | null;
  nome: string;
  apelido: string | null;
  email: string | null;
  telefone: string | null;
  endereco?: string | null;
  ativo: boolean;
  dataCriacao: string;
}

export interface ClienteOrcamentoRequest {
  nome: string;
  apelido?: string | null;
  email?: string | null;
  telefone: string;
  endereco?: string;
}

export interface ClienteOrcamentoResultado {
  cliente: ClienteOrcamento;
  jaCadastrado: boolean;
  mensagem: string;
}

export interface ItemOrcamento {
  id: number;
  tipoReferencia: string;
  produtoId?: number | null;
  receitaId?: number | null;
  componenteId?: number | null;
  insumoId?: number | null;
  descricao: string;
  quantidade: number;
  valorUnitario: number;
  total: number;
}

export interface Pedido {
  id: number;
  orcamentoId: number;
  statusProducao: string;
  observacoesProducao?: string | null;
  excluido: boolean;
  dataCriacao: string;
}

export interface Orcamento {
  id: number;
  cliente: ClienteOrcamento;
  observacoes?: string | null;
  dataEntrega?: string | null;
  horaEntrega?: string | null;
  tipoEntrega: string;
  enderecoEntrega?: string | null;
  valorEntrega: number;
  validadeDias?: number | null;
  valorVista: number;
  valorCartao?: number | null;
  tipoDesconto: string;
  valorDesconto: number;
  tipoPagamentoCartao: string;
  numeroParcelas?: number | null;
  total: number;
  status: string;
  excluido: boolean;
  dataCriacao: string;
  itens: ItemOrcamento[];
  pedido?: Pedido | null;
}

export interface OrcamentoRequest {
  clienteId?: number;
  customerId?: string;
  cliente?: ClienteOrcamentoRequest;
  observacoes?: string;
  dataEntrega?: string;
  horaEntrega?: string;
  tipoEntrega: string;
  enderecoEntrega?: string;
  valorEntrega: number;
  validadeDias?: number;
  valorVista: number;
  valorCartao?: number;
  tipoDesconto: string;
  valorDesconto: number;
  tipoPagamentoCartao: string;
  numeroParcelas?: number;
  itens: ItemOrcamentoRequest[];
}

export interface ItemOrcamentoRequest {
  tipoReferencia: string;
  produtoId?: number;
  receitaId?: number;
  componenteId?: number;
  insumoId?: number;
  descricao: string;
  quantidade: number;
  valorUnitario: number;
}
