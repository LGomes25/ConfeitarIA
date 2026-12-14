export interface ClienteOrcamento {
  id: number;
  nome: string;
  telefone: string;
  endereco?: string | null;
  customerId?: string | null;
  ativo: boolean;
  dataCriacao: string;
}

export interface ItemOrcamento {
  id: number;
  tipoReferencia: string;
  produtoId?: number | null;
  receitaId?: number | null;
  componenteId?: number | null;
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
  validadeDias?: number | null;
  valorVista: number;
  valorCartao?: number | null;
  total: number;
  status: string;
  excluido: boolean;
  dataCriacao: string;
  itens: ItemOrcamento[];
  pedido?: Pedido | null;
}

export interface OrcamentoRequest {
  clienteId?: number;
  cliente?: Omit<ClienteOrcamento, 'id' | 'ativo' | 'dataCriacao'>;
  observacoes?: string;
  dataEntrega?: string;
  horaEntrega?: string;
  tipoEntrega: string;
  enderecoEntrega?: string;
  validadeDias?: number;
  valorVista: number;
  valorCartao?: number;
  itens: ItemOrcamentoRequest[];
}

export interface ItemOrcamentoRequest {
  tipoReferencia: string;
  produtoId?: number;
  receitaId?: number;
  componenteId?: number;
  descricao: string;
  quantidade: number;
  valorUnitario: number;
}
