import { api } from './api';
import type {
  ClienteOrcamento,
  ClienteOrcamentoRequest,
  ClienteOrcamentoResultado,
  Orcamento,
  OrcamentoRequest,
  Pedido,
} from '../types/orcamento.types';

export interface PedidoDashboard {
  id: number;
  orcamentoId: number;
  statusProducao: string;
  observacoesProducao?: string;
  clienteNome?: string;
  dataEntrega?: string;
  horaEntrega?: string;
  tipoEntrega?: string;
  atrasado: boolean;
}

export const orcamentosService = {
  listarClientes: async () => (await api.get<ClienteOrcamento[]>('/clientes-orcamento')).data,
  criarCliente: async (data: ClienteOrcamentoRequest) =>
    (await api.post<ClienteOrcamentoResultado>('/clientes-orcamento', data)).data,
  atualizarCliente: async (customerId: string, data: ClienteOrcamentoRequest) =>
    (await api.put<ClienteOrcamento>(`/clientes-orcamento/${customerId}`, data)).data,
  listar: async (status?: string) =>
    (await api.get<Orcamento[]>('/orcamentos', { params: status ? { status } : undefined })).data,
  obter: async (id: number) => (await api.get<Orcamento>(`/orcamentos/${id}`)).data,
  salvar: async (data: OrcamentoRequest, id?: number) =>
    id
      ? (await api.put<Orcamento>(`/orcamentos/${id}`, data)).data
      : (await api.post<Orcamento>('/orcamentos', data)).data,
  alterarStatus: async (id: number, status: string) =>
    api.patch(`/orcamentos/${id}/status`, { status }),
  excluir: async (id: number) => api.delete(`/orcamentos/${id}`),
  listarPedidos: async () => (await api.get<Pedido[]>('/pedidos')).data,
  obterPedido: async (id: number) => (await api.get<Pedido>(`/pedidos/${id}`)).data,
  alterarStatusPedido: async (id: number, status: string, observacoes?: string) =>
    api.patch(`/pedidos/${id}/status`, { status, observacoes }),
  dashboard: async () =>
    (await api.get<{ semana: Array<{ data: string; pedidos: PedidoDashboard[] }>; pendencias: PedidoDashboard[]; atrasados: PedidoDashboard[] }>('/orcamentos/dashboard')).data,
};
