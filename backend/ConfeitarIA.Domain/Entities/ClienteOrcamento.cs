namespace ConfeitarIA.Domain.Entities;

public class ClienteOrcamento
{
    protected ClienteOrcamento() => Nome = string.Empty;

    public ClienteOrcamento(string nome, string telefone, string? endereco, string? customerId = null)
    {
        Atualizar(nome, telefone, endereco, customerId);
        DataCriacao = DateTime.UtcNow;
        DataUltimaAlteracao = DataCriacao;
    }

    public int Id { get; protected set; }
    public string Nome { get; protected set; } = string.Empty;
    public string Telefone { get; protected set; } = string.Empty;
    public string? Endereco { get; protected set; }
    public string? CustomerId { get; protected set; }
    public bool Ativo { get; protected set; } = true;
    public bool Excluido { get; protected set; }
    public DateTimeOffset DataCriacao { get; protected set; }
    public DateTimeOffset DataUltimaAlteracao { get; protected set; }
    public virtual ICollection<Orcamento> Orcamentos { get; protected set; } = new List<Orcamento>();

    public void Atualizar(string nome, string telefone, string? endereco, string? customerId = null)
    {
        if (string.IsNullOrWhiteSpace(nome)) throw new Exceptions.BusinessRuleException("O nome do cliente é obrigatório.");
        if (string.IsNullOrWhiteSpace(telefone)) throw new Exceptions.BusinessRuleException("O telefone do cliente é obrigatório.");
        Nome = nome.Trim();
        Telefone = telefone.Trim();
        Endereco = string.IsNullOrWhiteSpace(endereco) ? null : endereco.Trim();
        CustomerId = customerId;
        DataUltimaAlteracao = DateTime.UtcNow;
    }

    public void Inativar()
    {
        Ativo = false;
        Excluido = true;
        DataUltimaAlteracao = DateTime.UtcNow;
    }
}
