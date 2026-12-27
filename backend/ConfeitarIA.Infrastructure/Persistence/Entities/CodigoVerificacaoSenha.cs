namespace ConfeitarIA.Infrastructure.Persistence.Entities;

public sealed class CodigoVerificacaoSenha
{
    public string UsuarioId { get; set; } = string.Empty;
    public string CodigoHash { get; set; } = string.Empty;
    public DateTimeOffset ExpiraEm { get; set; }
    public int Tentativas { get; set; }
}
