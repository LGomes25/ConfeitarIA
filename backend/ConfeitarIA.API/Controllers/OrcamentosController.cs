using ConfeitarIA.Application.DTOs;
using ConfeitarIA.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ConfeitarIA.API.Controllers;

[ApiController]
[Route("api")]
[Authorize(Roles = "Admin,Manager")]
public sealed class OrcamentosController(IOrcamentoService service) : ControllerBase
{
    [HttpGet("clientes-orcamento")]
    public Task<IReadOnlyList<ClienteOrcamentoDto>> Clientes(CancellationToken ct) =>
        service.ListarClientesAsync(ct);

    [HttpPost("clientes-orcamento")]
    public async Task<ActionResult<ClienteOrcamentoResultadoDto>> CriarCliente(
        ClienteOrcamentoRequest request,
        CancellationToken ct)
    {
        var cliente = await service.CriarClienteAsync(request, ct);
        if (cliente.JaCadastrado) return Ok(cliente);
        return CreatedAtAction(
            nameof(ObterCliente),
            new { id = cliente.Cliente.ClienteOrcamentoId },
            cliente);
    }

    [HttpGet("clientes-orcamento/{id:int}")]
    public async Task<ActionResult<ClienteOrcamentoDto>> ObterCliente(int id, CancellationToken ct)
    {
        var cliente = await service.ObterClienteAsync(id, ct);
        return cliente is null ? NotFound() : Ok(cliente);
    }

    [HttpPut("clientes-orcamento/{customerId}")]
    public Task<ClienteOrcamentoDto> AtualizarCliente(
        string customerId,
        ClienteOrcamentoRequest request,
        CancellationToken ct) =>
        service.AtualizarClienteAsync(customerId, request, ct);

    [HttpDelete("clientes-orcamento/{id:int}")]
    public async Task<IActionResult> InativarCliente(int id, CancellationToken ct)
    {
        await service.InativarClienteAsync(id, ct);
        return NoContent();
    }

    [HttpGet("orcamentos")]
    public Task<IReadOnlyList<OrcamentoDto>> Listar([FromQuery] string? status, CancellationToken ct) =>
        service.ListarOrcamentosAsync(status, ct);

    [HttpGet("orcamentos/{id:int}")]
    public async Task<ActionResult<OrcamentoDto>> Obter(int id, CancellationToken ct)
    {
        var orcamento = await service.ObterOrcamentoAsync(id, ct);
        return orcamento is null ? NotFound() : Ok(orcamento);
    }

    [HttpPost("orcamentos")]
    public async Task<ActionResult<OrcamentoDto>> Criar(OrcamentoRequest request, CancellationToken ct)
    {
        var orcamento = await service.CriarOrcamentoAsync(request, ct);
        return CreatedAtAction(nameof(Obter), new { id = orcamento.Id }, orcamento);
    }

    [HttpPut("orcamentos/{id:int}")]
    public Task<OrcamentoDto> Atualizar(int id, OrcamentoRequest request, CancellationToken ct) =>
        service.AtualizarOrcamentoAsync(id, request, ct);

    [HttpPatch("orcamentos/{id:int}/status")]
    public async Task<IActionResult> Status(int id, AtualizarStatusRequest request, CancellationToken ct)
    {
        await service.AlterarStatusOrcamentoAsync(id, request.Status, ct);
        return NoContent();
    }

    [HttpDelete("orcamentos/{id:int}")]
    public async Task<IActionResult> Inativar(int id, CancellationToken ct)
    {
        await service.InativarOrcamentoAsync(id, ct);
        return NoContent();
    }

    [HttpGet("pedidos")]
    public Task<IReadOnlyList<PedidoDto>> Pedidos(CancellationToken ct) => service.ListarPedidosAsync(ct);

    [HttpGet("pedidos/{id:int}")]
    public async Task<ActionResult<PedidoDto>> ObterPedido(int id, CancellationToken ct)
    {
        var pedido = await service.ObterPedidoAsync(id, ct);
        return pedido is null ? NotFound() : Ok(pedido);
    }

    [HttpPatch("pedidos/{id:int}/status")]
    public async Task<IActionResult> StatusPedido(int id, PedidoStatusRequest request, CancellationToken ct)
    {
        await service.AlterarStatusPedidoAsync(id, request.Status, request.Observacoes, ct);
        return NoContent();
    }

    [HttpGet("orcamentos/dashboard")]
    public Task<object> Dashboard(CancellationToken ct) => service.ObterDashboardAsync(ct);
}

public sealed record PedidoStatusRequest(string Status, string? Observacoes);
