namespace ConfeitarIA.Domain.Entities;

public class Pedido
{
    protected Pedido() => StatusProducao = "Aguardando produção";

    public Pedido(int orcamentoId)
    {
        OrcamentoId = orcamentoId;
        StatusProducao = "Aguardando produção";
        DataCriacao = DateTimeOffset.UtcNow;
        DataUltimaAlteracao = DataCriacao;
    }

    public int Id { get; protected set; }
    public int OrcamentoId { get; protected set; }
    public Orcamento? Orcamento { get; protected set; }
    public string StatusProducao { get; protected set; } = "Aguardando produção";
    public string? ObservacoesProducao { get; protected set; }
    public bool Excluido { get; protected set; }
    public DateTimeOffset DataCriacao { get; protected set; }
    public DateTimeOffset DataUltimaAlteracao { get; protected set; }

    public void AtualizarProducao(string status, string? observacoes)
    {
        var permitidos = new[] { "Aguardando produção", "Em produção", "Produzido", "Entregue / Retirado" };
        if (!permitidos.Contains(status)) throw new Exceptions.BusinessRuleException("Status de produção inválido.");
        StatusProducao = status;
        ObservacoesProducao = string.IsNullOrWhiteSpace(observacoes) ? null : observacoes.Trim();
        DataUltimaAlteracao = DateTimeOffset.UtcNow;
    }

    public void Inativar()
    {
        Excluido = true;
        DataUltimaAlteracao = DateTimeOffset.UtcNow;
    }
}
