namespace ConfeitarIA.Application.DTOs;

public sealed record ClienteOrcamentoDto(int Id, string Nome, string Telefone, string? Endereco,
    string? CustomerId, bool Ativo, DateTimeOffset DataCriacao);

public sealed record ClienteOrcamentoRequest
{
    public required string Nome { get; init; }
    public required string Telefone { get; init; }
    public string? Endereco { get; init; }
    public string? CustomerId { get; init; }
}

public sealed record ItemOrcamentoDto(int Id, string TipoReferencia, int? ProdutoId, int? ReceitaId, int? ComponenteId,
    string Descricao, decimal Quantidade, decimal ValorUnitario, decimal Total);

public sealed record ItemOrcamentoRequest
{
    public string TipoReferencia { get; init; } = "Extra";
    public int? ProdutoId { get; init; }
    public int? ReceitaId { get; init; }
    public int? ComponenteId { get; init; }
    public required string Descricao { get; init; }
    public decimal Quantidade { get; init; } = 1;
    public decimal ValorUnitario { get; init; }
}

public sealed record OrcamentoDto(int Id, ClienteOrcamentoDto Cliente, string? Observacoes, DateTime? DataEntrega,
    TimeSpan? HoraEntrega, string TipoEntrega, string? EnderecoEntrega, int? ValidadeDias, decimal ValorVista,
    decimal? ValorCartao, decimal Total, string Status, bool Excluido, DateTimeOffset DataCriacao,
    IReadOnlyList<ItemOrcamentoDto> Itens, PedidoDto? Pedido);

public sealed record OrcamentoRequest
{
    public int? ClienteId { get; init; }
    public ClienteOrcamentoRequest? Cliente { get; init; }
    public string? Observacoes { get; init; }
    public DateTime? DataEntrega { get; init; }
    public TimeSpan? HoraEntrega { get; init; }
    public string TipoEntrega { get; init; } = "Retirada";
    public string? EnderecoEntrega { get; init; }
    public int? ValidadeDias { get; init; }
    public decimal ValorVista { get; init; }
    public decimal? ValorCartao { get; init; }
    public IReadOnlyList<ItemOrcamentoRequest>? Itens { get; init; }
}

public sealed record PedidoDto(int Id, int OrcamentoId, string StatusProducao, string? ObservacoesProducao,
    bool Excluido, DateTimeOffset DataCriacao);

public sealed record AtualizarStatusRequest(string Status);
