using ConfeitarIA.Application.DTOs;

namespace ConfeitarIA.Application.Interfaces;

public interface IOrcamentoService
{
    Task<IReadOnlyList<ClienteOrcamentoDto>> ListarClientesAsync(CancellationToken ct);
    Task<ClienteOrcamentoResultadoDto> CriarClienteAsync(ClienteOrcamentoRequest request, CancellationToken ct);
    Task<ClienteOrcamentoDto?> ObterClienteAsync(int id, CancellationToken ct);
    Task<ClienteOrcamentoDto> AtualizarClienteAsync(string customerId, ClienteOrcamentoRequest request, CancellationToken ct);
    Task InativarClienteAsync(int id, CancellationToken ct);
    Task<IReadOnlyList<OrcamentoDto>> ListarOrcamentosAsync(string? status, CancellationToken ct);
    Task<OrcamentoDto?> ObterOrcamentoAsync(int id, CancellationToken ct);
    Task<OrcamentoDto> CriarOrcamentoAsync(OrcamentoRequest request, CancellationToken ct);
    Task<OrcamentoDto> AtualizarOrcamentoAsync(int id, OrcamentoRequest request, CancellationToken ct);
    Task AlterarStatusOrcamentoAsync(int id, string status, CancellationToken ct);
    Task InativarOrcamentoAsync(int id, CancellationToken ct);
    Task<IReadOnlyList<PedidoDto>> ListarPedidosAsync(CancellationToken ct);
    Task<PedidoDto?> ObterPedidoAsync(int id, CancellationToken ct);
    Task AlterarStatusPedidoAsync(int id, string status, string? observacoes, CancellationToken ct);
    Task<object> ObterDashboardAsync(CancellationToken ct);
}
