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
    public string TipoDesconto { get; protected set; } = "Valor";
    public decimal ValorDesconto { get; protected set; }
    public string TipoPagamentoCartao { get; protected set; } = "SemCartao";
    public int? NumeroParcelas { get; protected set; }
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

    public void AlterarCliente(int clienteId)
    {
        if (clienteId <= 0)
            throw new Exceptions.BusinessRuleException("Selecione um cliente válido para o orçamento.");
        ClienteId = clienteId;
        DataUltimaAlteracao = DateTimeOffset.UtcNow;
    }

    public void Atualizar(string? observacoes, DateTime? dataEntrega, TimeSpan? horaEntrega,
        string tipoEntrega, string? enderecoEntrega, int? validadeDias, decimal valorVista, decimal? valorCartao,
        decimal valorEntrega, string tipoDesconto, decimal valorDesconto, string tipoPagamentoCartao,
        int? numeroParcelas)
    {
        if (valorVista < 0 || (valorCartao.HasValue && valorCartao.Value < 0) || valorEntrega < 0 ||
            valorDesconto < 0 || (tipoDesconto == "Percentual" && valorDesconto > 100))
            throw new Exceptions.BusinessRuleException("Os valores do orçamento não podem ser negativos.");
        if (tipoDesconto is not ("Valor" or "Percentual"))
            throw new Exceptions.BusinessRuleException("Tipo de desconto inválido.");
        if (tipoPagamentoCartao is not ("SemCartao" or "Debito" or "CreditoAVista" or "CreditoParcelado"))
            throw new Exceptions.BusinessRuleException("Tipo de pagamento com cartão inválido.");
        if (tipoPagamentoCartao == "CreditoParcelado" && (!numeroParcelas.HasValue || numeroParcelas.Value < 1))
            throw new Exceptions.BusinessRuleException("Número de parcelas inválido.");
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
        ValorCartao = tipoPagamentoCartao == "SemCartao" ? null : valorCartao;
        TipoDesconto = tipoDesconto;
        ValorDesconto = decimal.Round(valorDesconto, 2, MidpointRounding.AwayFromZero);
        TipoPagamentoCartao = tipoPagamentoCartao;
        NumeroParcelas = tipoPagamentoCartao == "CreditoParcelado" ? numeroParcelas : null;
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
