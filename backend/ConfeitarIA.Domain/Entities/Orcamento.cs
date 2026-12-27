namespace ConfeitarIA.Domain.Entities;

public class Orcamento
{
    protected Orcamento() => Status = "Rascunho";

    public int Id { get; protected set; }
    public int ClienteId { get; protected set; }
    public ClienteOrcamento? Cliente { get; protected set; }
    public string? Observacoes { get; protected set; }
    public DateTime? DataEntrega { get; protected set; }
    public TimeSpan? HoraEntrega { get; protected set; }
    public string TipoEntrega { get; protected set; } = "Retirada";
    public string? EnderecoEntrega { get; protected set; }
    public decimal ValorEntrega { get; protected set; }
    public int? ValidadeDias { get; protected set; }
    public decimal ValorVista { get; protected set; }
    public decimal? ValorCartao { get; protected set; }
    public string Status { get; protected set; } = "Rascunho";
    public bool Excluido { get; protected set; }
    public DateTimeOffset DataCriacao { get; protected set; }
    public DateTimeOffset DataUltimaAlteracao { get; protected set; }
    public virtual ICollection<ItemOrcamento> Itens { get; protected set; } = new List<ItemOrcamento>();
    public Pedido? Pedido { get; protected set; }

    public Orcamento(int clienteId)
    {
        ClienteId = clienteId;
        TipoEntrega = "Retirada";
        Status = "Rascunho";
        DataCriacao = DateTimeOffset.UtcNow;
        DataUltimaAlteracao = DataCriacao;
    }

    public void Atualizar(string? observacoes, DateTime? dataEntrega, TimeSpan? horaEntrega,
        string tipoEntrega, string? enderecoEntrega, int? validadeDias, decimal valorVista, decimal? valorCartao,
        decimal valorEntrega)
    {
        if (valorVista < 0 || (valorCartao.HasValue && valorCartao.Value < 0) || valorEntrega < 0)
            throw new Exceptions.BusinessRuleException("Os valores do orçamento não podem ser negativos.");
        Observacoes = observacoes?.Trim();
        DataEntrega = dataEntrega.HasValue
            ? DateTime.SpecifyKind(dataEntrega.Value.Date, DateTimeKind.Utc)
            : null;
        HoraEntrega = horaEntrega;
        TipoEntrega = tipoEntrega;
        EnderecoEntrega = string.IsNullOrWhiteSpace(enderecoEntrega) ? null : enderecoEntrega.Trim();
        ValorEntrega = tipoEntrega == "Entrega"
            ? decimal.Round(valorEntrega, 2, MidpointRounding.AwayFromZero)
            : 0;
        ValidadeDias = validadeDias;
        ValorVista = valorVista;
        ValorCartao = valorCartao;
        DataUltimaAlteracao = DateTimeOffset.UtcNow;
    }

    public void AlterarStatus(string status)
    {
        var permitidos = new[] { "Rascunho", "Enviado", "Aprovado", "Recusado", "Vencido" };
        if (!permitidos.Contains(status)) throw new Exceptions.BusinessRuleException("Status do orçamento inválido.");
        if ((status == "Enviado" || status == "Aprovado") && !ValidadeDias.HasValue)
            throw new Exceptions.BusinessRuleException("Informe a validade antes de enviar ou aprovar o orçamento.");
        Status = status;
        DataUltimaAlteracao = DateTimeOffset.UtcNow;
    }

    public void Inativar()
    {
        Excluido = true;
        DataUltimaAlteracao = DateTimeOffset.UtcNow;
    }
}
