namespace ConfeitarIA.Domain.Entities;

public class ItemOrcamento
{
    protected ItemOrcamento() => Descricao = string.Empty;

    public ItemOrcamento(int orcamentoId, string tipoReferencia, int? produtoId, int? receitaId, int? componenteId,
        int? insumoId, string descricao, decimal quantidade, decimal valorUnitario)
    {
        OrcamentoId = orcamentoId;
        TipoReferencia = tipoReferencia;
        ProdutoId = produtoId;
        ReceitaId = receitaId;
        ComponenteId = componenteId;
        InsumoId = insumoId;
        Descricao = descricao;
        Quantidade = quantidade;
        ValorUnitario = valorUnitario;
    }

    public int Id { get; protected set; }
    public int OrcamentoId { get; protected set; }
    public Orcamento? Orcamento { get; protected set; }
    public string TipoReferencia { get; protected set; } = "Extra";
    public int? ProdutoId { get; protected set; }
    public int? ReceitaId { get; protected set; }
    public int? ComponenteId { get; protected set; }
    public int? InsumoId { get; protected set; }
    public string Descricao { get; protected set; } = string.Empty;
    public decimal Quantidade { get; protected set; }
    public decimal ValorUnitario { get; protected set; }
    public bool Excluido { get; protected set; }
}
