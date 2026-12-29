namespace ConfeitarIA.Domain.Entities;

public class ClienteOrcamento
{
    protected ClienteOrcamento()
    {
    }

    public ClienteOrcamento(string customerId)
    {
        Atualizar(customerId);
        DataCriacao = DateTime.UtcNow;
        DataUltimaAlteracao = DataCriacao;
    }

    public int Id { get; protected set; }
    public string? CustomerId { get; protected set; }
    public bool Ativo { get; protected set; } = true;
    public bool Excluido { get; protected set; }
    public DateTimeOffset DataCriacao { get; protected set; }
    public DateTimeOffset DataUltimaAlteracao { get; protected set; }
    public virtual ICollection<Orcamento> Orcamentos { get; protected set; } = new List<Orcamento>();

    public void Atualizar(string customerId)
    {
        if (string.IsNullOrWhiteSpace(customerId)) throw new Exceptions.BusinessRuleException("O usuário Customer é obrigatório.");
        CustomerId = customerId.Trim();
        Ativo = true;
        Excluido = false;
        DataUltimaAlteracao = DateTime.UtcNow;
    }

    public void Inativar()
    {
        Ativo = false;
        Excluido = true;
        DataUltimaAlteracao = DateTime.UtcNow;
    }
}
