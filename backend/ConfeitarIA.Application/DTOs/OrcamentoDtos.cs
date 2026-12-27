using System.ComponentModel.DataAnnotations;

namespace ConfeitarIA.Application.DTOs;

public sealed record ClienteOrcamentoDto(string Id, int? ClienteOrcamentoId, string Nome, string? Apelido, string? Email,
    string? Telefone, string? Endereco, bool Ativo, DateTimeOffset DataCriacao);

public sealed record ClienteOrcamentoResultadoDto(
    ClienteOrcamentoDto Cliente,
    bool JaCadastrado,
    string Mensagem);

public sealed record ClienteOrcamentoRequest
{
    [Required, StringLength(100, MinimumLength = 3)]
    public required string Nome { get; init; }
    [StringLength(100)]
    public string? Apelido { get; init; }
    [EmailAddress]
    public string? Email { get; init; }
    [Required, StringLength(20)]
    public required string Telefone { get; init; }
    [StringLength(2000)]
    public string? Endereco { get; init; }
}

public sealed record ItemOrcamentoDto(int Id, string TipoReferencia, int? ProdutoId, int? ReceitaId, int? ComponenteId,
    int? InsumoId, string Descricao, decimal Quantidade, decimal ValorUnitario, decimal Total);

public sealed record ItemOrcamentoRequest
{
    public string TipoReferencia { get; init; } = "Extra";
    public int? ProdutoId { get; init; }
    public int? ReceitaId { get; init; }
    public int? ComponenteId { get; init; }
    public int? InsumoId { get; init; }
    public required string Descricao { get; init; }
    public decimal Quantidade { get; init; } = 1;
    public decimal ValorUnitario { get; init; }
}

public sealed record OrcamentoDto(int Id, ClienteOrcamentoDto Cliente, string? Observacoes, DateTime? DataEntrega,
    TimeSpan? HoraEntrega, string TipoEntrega, string? EnderecoEntrega, decimal ValorEntrega, int? ValidadeDias,
    decimal ValorVista, decimal? ValorCartao, string TipoDesconto, decimal ValorDesconto,
    string TipoPagamentoCartao, int? NumeroParcelas, decimal Total, string Status, bool Excluido, DateTimeOffset DataCriacao,
    IReadOnlyList<ItemOrcamentoDto> Itens, PedidoDto? Pedido);

public sealed record OrcamentoRequest
{
    public int? ClienteId { get; init; }
    public string? CustomerId { get; init; }
    public ClienteOrcamentoRequest? Cliente { get; init; }
    public string? Observacoes { get; init; }
    public DateTime? DataEntrega { get; init; }
    public TimeSpan? HoraEntrega { get; init; }
    public string TipoEntrega { get; init; } = "Retirada";
    public string? EnderecoEntrega { get; init; }
    public decimal ValorEntrega { get; init; }
    public int? ValidadeDias { get; init; }
    public decimal ValorVista { get; init; }
    public decimal? ValorCartao { get; init; }
    public string TipoDesconto { get; init; } = "Valor";
    public decimal ValorDesconto { get; init; }
    public string TipoPagamentoCartao { get; init; } = "SemCartao";
    public int? NumeroParcelas { get; init; }
    public IReadOnlyList<ItemOrcamentoRequest>? Itens { get; init; }
}

public sealed record PedidoDto(int Id, int OrcamentoId, string StatusProducao, string? ObservacoesProducao,
    bool Excluido, DateTimeOffset DataCriacao);

public sealed record AtualizarStatusRequest(string Status);
