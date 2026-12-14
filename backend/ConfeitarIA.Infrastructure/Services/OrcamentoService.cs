using ConfeitarIA.Application.DTOs;
using ConfeitarIA.Application.Interfaces;
using ConfeitarIA.Domain.Entities;
using ConfeitarIA.Domain.Exceptions;
using ConfeitarIA.Infrastructure.Persistence.Context;
using Microsoft.EntityFrameworkCore;

namespace ConfeitarIA.Infrastructure.Services;

public sealed class OrcamentoService : IOrcamentoService
{
    private readonly ConfeitarIADbContext _db;
    public OrcamentoService(ConfeitarIADbContext db) => _db = db;

    public async Task<IReadOnlyList<ClienteOrcamentoDto>> ListarClientesAsync(CancellationToken ct)
    {
        return await _db.ClientesOrcamento.AsNoTracking().Where(x => !x.Excluido)
            .OrderBy(x => x.Nome).Select(x => new ClienteOrcamentoDto(x.Id, x.Nome, x.Telefone, x.Endereco,
                x.CustomerId, x.Ativo, x.DataCriacao)).ToListAsync(ct);
    }

    public async Task<ClienteOrcamentoDto> CriarClienteAsync(ClienteOrcamentoRequest request, CancellationToken ct)
    {
        var normalizado = request.Telefone.Replace(" ", "").Replace("-", "").Replace("(", "").Replace(")", "");
        var customer = await _db.Users.AsNoTracking().Where(x => x.PhoneNumber != null)
            .FirstOrDefaultAsync(x => x.PhoneNumber == normalizado || x.PhoneNumber == request.Telefone, ct);
        var cliente = new ClienteOrcamento(request.Nome, request.Telefone, request.Endereco,
            request.CustomerId ?? customer?.Id);
        _db.ClientesOrcamento.Add(cliente);
        await _db.SaveChangesAsync(ct);
        return ToCliente(cliente);
    }

    public async Task<ClienteOrcamentoDto?> ObterClienteAsync(int id, CancellationToken ct) =>
        await _db.ClientesOrcamento.AsNoTracking().Where(x => x.Id == id && !x.Excluido)
            .Select(x => new ClienteOrcamentoDto(x.Id, x.Nome, x.Telefone, x.Endereco, x.CustomerId, x.Ativo, x.DataCriacao))
            .SingleOrDefaultAsync(ct);

    public async Task<ClienteOrcamentoDto> AtualizarClienteAsync(int id, ClienteOrcamentoRequest request, CancellationToken ct)
    {
        var cliente = await _db.ClientesOrcamento.SingleOrDefaultAsync(x => x.Id == id && !x.Excluido, ct)
            ?? throw new EntityNotFoundException(nameof(ClienteOrcamento), id);
        cliente.Atualizar(request.Nome, request.Telefone, request.Endereco, request.CustomerId);
        await _db.SaveChangesAsync(ct);
        return ToCliente(cliente);
    }

    public async Task InativarClienteAsync(int id, CancellationToken ct)
    {
        var cliente = await _db.ClientesOrcamento.SingleOrDefaultAsync(x => x.Id == id && !x.Excluido, ct)
            ?? throw new EntityNotFoundException(nameof(ClienteOrcamento), id);
        cliente.Inativar();
        await _db.SaveChangesAsync(ct);
    }

    public async Task<IReadOnlyList<OrcamentoDto>> ListarOrcamentosAsync(string? status, CancellationToken ct)
    {
        var query = _db.Orcamentos.AsNoTracking().Include(x => x.Cliente).Include(x => x.Itens).Include(x => x.Pedido)
            .Where(x => !x.Excluido);
        if (!string.IsNullOrWhiteSpace(status)) query = query.Where(x => x.Status == status);
        var itens = await query.OrderByDescending(x => x.DataCriacao).ToListAsync(ct);
        return itens.Select(ToOrcamento).ToList();
    }

    public async Task<OrcamentoDto?> ObterOrcamentoAsync(int id, CancellationToken ct)
    {
        var orcamento = await _db.Orcamentos.AsNoTracking().Include(x => x.Cliente).Include(x => x.Itens).Include(x => x.Pedido)
            .SingleOrDefaultAsync(x => x.Id == id && !x.Excluido, ct);
        return orcamento is null ? null : ToOrcamento(orcamento);
    }

    public async Task<OrcamentoDto> CriarOrcamentoAsync(OrcamentoRequest request, CancellationToken ct)
    {
        var clienteId = request.ClienteId;
        if (!clienteId.HasValue)
        {
            if (request.Cliente is null) throw new BusinessRuleException("Selecione ou cadastre um cliente antes de criar o orçamento.");
            var cliente = new ClienteOrcamento(request.Cliente.Nome, request.Cliente.Telefone, request.Cliente.Endereco, request.Cliente.CustomerId);
            _db.ClientesOrcamento.Add(cliente);
            await _db.SaveChangesAsync(ct);
            clienteId = cliente.Id;
        }
        if (!await _db.ClientesOrcamento.AnyAsync(x => x.Id == clienteId && !x.Excluido, ct))
            throw new EntityNotFoundException(nameof(ClienteOrcamento), clienteId.Value);

        var orcamento = new Orcamento(clienteId.Value);
        orcamento.Atualizar(request.Observacoes, request.DataEntrega, request.HoraEntrega,
            request.TipoEntrega, request.EnderecoEntrega, request.ValidadeDias, request.ValorVista, request.ValorCartao);
        _db.Orcamentos.Add(orcamento);
        await _db.SaveChangesAsync(ct);
        await SubstituirItensAsync(orcamento, request.Itens, ct);
        await _db.SaveChangesAsync(ct);
        return (await ObterOrcamentoAsync(orcamento.Id, ct))!;
    }

    public async Task<OrcamentoDto> AtualizarOrcamentoAsync(int id, OrcamentoRequest request, CancellationToken ct)
    {
        var orcamento = await _db.Orcamentos.Include(x => x.Itens)
            .SingleOrDefaultAsync(x => x.Id == id && !x.Excluido, ct)
            ?? throw new EntityNotFoundException(nameof(Orcamento), id);
        orcamento.Atualizar(request.Observacoes, request.DataEntrega, request.HoraEntrega,
            request.TipoEntrega, request.EnderecoEntrega, request.ValidadeDias, request.ValorVista, request.ValorCartao);
        await SubstituirItensAsync(orcamento, request.Itens, ct);
        await _db.SaveChangesAsync(ct);
        return (await ObterOrcamentoAsync(id, ct))!;
    }

    public async Task AlterarStatusOrcamentoAsync(int id, string status, CancellationToken ct)
    {
        var orcamento = await _db.Orcamentos.Include(x => x.Pedido)
            .SingleOrDefaultAsync(x => x.Id == id && !x.Excluido, ct)
            ?? throw new EntityNotFoundException(nameof(Orcamento), id);
        orcamento.AlterarStatus(status);
        if (status == "Aprovado" && orcamento.Pedido is null)
            _db.Pedidos.Add(new Pedido(orcamento.Id));
        await _db.SaveChangesAsync(ct);
    }

    public async Task InativarOrcamentoAsync(int id, CancellationToken ct)
    {
        var orcamento = await _db.Orcamentos.Include(x => x.Pedido)
            .SingleOrDefaultAsync(x => x.Id == id && !x.Excluido, ct)
            ?? throw new EntityNotFoundException(nameof(Orcamento), id);
        orcamento.Inativar();
        if (orcamento.Pedido is not null) orcamento.Pedido.Inativar();
        await _db.SaveChangesAsync(ct);
    }

    public async Task<IReadOnlyList<PedidoDto>> ListarPedidosAsync(CancellationToken ct) =>
        await _db.Pedidos.AsNoTracking().Include(x => x.Orcamento).ThenInclude(x => x!.Cliente)
            .Where(x => !x.Excluido).OrderBy(x => x.Orcamento!.DataEntrega).Select(x =>
                new PedidoDto(x.Id, x.OrcamentoId, x.StatusProducao, x.ObservacoesProducao, x.Excluido, x.DataCriacao))
            .ToListAsync(ct);

    public async Task<PedidoDto?> ObterPedidoAsync(int id, CancellationToken ct) =>
        await _db.Pedidos.AsNoTracking().Where(x => x.Id == id && !x.Excluido).Select(x =>
            new PedidoDto(x.Id, x.OrcamentoId, x.StatusProducao, x.ObservacoesProducao, x.Excluido, x.DataCriacao))
            .SingleOrDefaultAsync(ct);

    public async Task AlterarStatusPedidoAsync(int id, string status, string? observacoes, CancellationToken ct)
    {
        var pedido = await _db.Pedidos.SingleOrDefaultAsync(x => x.Id == id && !x.Excluido, ct)
            ?? throw new EntityNotFoundException(nameof(Pedido), id);
        pedido.AtualizarProducao(status, observacoes);
        await _db.SaveChangesAsync(ct);
    }

    public async Task<object> ObterDashboardAsync(CancellationToken ct)
    {
        var pedidos = await _db.Pedidos.AsNoTracking().Include(x => x.Orcamento).ThenInclude(x => x!.Cliente)
            .Include(x => x.Orcamento).ThenInclude(x => x!.Itens)
            .Where(x => !x.Excluido).ToListAsync(ct);
        var hoje = DateTime.UtcNow.Date;
        var dias = Enumerable.Range(0, 7).Select(i => {
            var data = hoje.AddDays(i);
            var dataPedidos = pedidos.Where(p => p.Orcamento?.DataEntrega?.Date == data).Select(ToPedidoDashboard).ToList();
            return new { data = data.ToString("yyyy-MM-dd"), pedidos = dataPedidos };
        }).ToList();
        var pendencias = pedidos.Where(x => x.StatusProducao != "Entregue / Retirado")
            .OrderBy(x => x.Orcamento!.DataEntrega).Select(ToPedidoDashboard).ToList();
        var atrasados = pendencias.Where(x => x.DataEntrega.HasValue && x.DataEntrega.Value.Date < hoje).ToList();
        return new { semana = dias, pendencias, atrasados };
    }

    private async Task SubstituirItensAsync(Orcamento orcamento, IReadOnlyList<ItemOrcamentoRequest>? requests, CancellationToken ct)
    {
        if (requests is null) return;
        foreach (var item in orcamento.Itens.ToList()) _db.ItensOrcamento.Remove(item);
        foreach (var request in requests)
        {
            if (string.IsNullOrWhiteSpace(request.Descricao)) throw new BusinessRuleException("A descrição do item é obrigatória.");
            if (request.Quantidade <= 0) throw new BusinessRuleException("A quantidade do item deve ser maior que zero.");
            if (request.ValorUnitario < 0) throw new BusinessRuleException("O valor do item não pode ser negativo.");
            _db.ItensOrcamento.Add(new ItemOrcamento(orcamento.Id, request.TipoReferencia,
                request.ProdutoId, request.ReceitaId, request.ComponenteId, request.Descricao.Trim(),
                request.Quantidade, request.ValorUnitario));
        }
    }

    private static ClienteOrcamentoDto ToCliente(ClienteOrcamento x) =>
        new(x.Id, x.Nome, x.Telefone, x.Endereco, x.CustomerId, x.Ativo, x.DataCriacao);

    private static OrcamentoDto ToOrcamento(Orcamento x)
    {
        var cliente = x.Cliente is null
            ? new ClienteOrcamentoDto(x.ClienteId, "", "", null, null, true, DateTimeOffset.UtcNow)
            : ToCliente(x.Cliente);
        var itens = x.Itens.Where(i => !i.Excluido).Select(i =>
            new ItemOrcamentoDto(i.Id, i.TipoReferencia, i.ProdutoId, i.ReceitaId, i.ComponenteId,
                i.Descricao, i.Quantidade, i.ValorUnitario, i.Quantidade * i.ValorUnitario)).ToList();
        var pedido = x.Pedido is null || x.Pedido.Excluido ? null :
            new PedidoDto(x.Pedido.Id, x.Pedido.OrcamentoId, x.Pedido.StatusProducao, x.Pedido.ObservacoesProducao,
                x.Pedido.Excluido, x.Pedido.DataCriacao);
        return new OrcamentoDto(x.Id, cliente, x.Observacoes, x.DataEntrega, x.HoraEntrega, x.TipoEntrega,
            x.EnderecoEntrega, x.ValidadeDias, x.ValorVista, x.ValorCartao, itens.Sum(i => i.Total),
            x.Status, x.Excluido, x.DataCriacao, itens, pedido);
    }

    private static dynamic ToPedidoDashboard(Pedido x)
    {
        var o = x.Orcamento;
        return new
        {
            id = x.Id,
            orcamentoId = x.OrcamentoId,
            statusProducao = x.StatusProducao,
            observacoesProducao = x.ObservacoesProducao,
            clienteNome = o?.Cliente?.Nome,
            dataEntrega = o?.DataEntrega,
            horaEntrega = o?.HoraEntrega,
            tipoEntrega = o?.TipoEntrega,
            atrasado = o?.DataEntrega.HasValue == true
                && o.DataEntrega.Value.Date < DateTime.UtcNow.Date
                && x.StatusProducao != "Entregue / Retirado"
        };
    }
}
