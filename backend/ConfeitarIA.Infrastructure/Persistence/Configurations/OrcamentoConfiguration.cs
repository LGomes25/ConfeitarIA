using ConfeitarIA.Domain.Entities;
using ConfeitarIA.Infrastructure.Persistence.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ConfeitarIA.Infrastructure.Persistence.Configurations;

public sealed class OrcamentoConfiguration : IEntityTypeConfiguration<ClienteOrcamento>,
    IEntityTypeConfiguration<Orcamento>, IEntityTypeConfiguration<ItemOrcamento>, IEntityTypeConfiguration<Pedido>
{
    public void Configure(EntityTypeBuilder<ClienteOrcamento> builder)
    {
        builder.ToTable("clientes_orcamento");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.CustomerId).HasMaxLength(450);
        builder.HasIndex(x => x.CustomerId)
            .IsUnique()
            .HasFilter("\"CustomerId\" IS NOT NULL AND \"Excluido\" = false");
        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(x => x.CustomerId)
            .OnDelete(DeleteBehavior.Restrict);
    }

    public void Configure(EntityTypeBuilder<Orcamento> builder)
    {
        builder.ToTable("orcamentos");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Observacoes).HasColumnType("text");
        builder.Property(x => x.TipoEntrega).HasMaxLength(30).IsRequired();
        builder.Property(x => x.EnderecoEntrega).HasColumnType("text");
        builder.Property(x => x.ValorEntrega).HasPrecision(18, 2).HasDefaultValue(0m);
        builder.Property(x => x.Status).HasMaxLength(30).IsRequired();
        builder.Property(x => x.ValorVista).HasPrecision(18, 2);
        builder.Property(x => x.ValorCartao).HasPrecision(18, 2);
        builder.Property(x => x.TipoDesconto).HasMaxLength(20).IsRequired().HasDefaultValue("Valor");
        builder.Property(x => x.ValorDesconto).HasPrecision(18, 2);
        builder.Property(x => x.TipoPagamentoCartao).HasMaxLength(30).IsRequired().HasDefaultValue("SemCartao");
        builder.HasOne(x => x.Cliente).WithMany(x => x.Orcamentos).HasForeignKey(x => x.ClienteId).OnDelete(DeleteBehavior.Restrict);
        builder.HasMany(x => x.Itens).WithOne(x => x.Orcamento).HasForeignKey(x => x.OrcamentoId).OnDelete(DeleteBehavior.Cascade);
    }

    public void Configure(EntityTypeBuilder<ItemOrcamento> builder)
    {
        builder.ToTable("itens_orcamento");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.TipoReferencia).HasMaxLength(30).IsRequired();
        builder.Property(x => x.Descricao).HasMaxLength(300).IsRequired();
        builder.Property(x => x.Quantidade).HasPrecision(18, 4);
        builder.Property(x => x.ValorUnitario).HasPrecision(18, 2);
    }

    public void Configure(EntityTypeBuilder<Pedido> builder)
    {
        builder.ToTable("pedidos");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.StatusProducao).HasMaxLength(50).IsRequired();
        builder.Property(x => x.ObservacoesProducao).HasColumnType("text");
        builder.HasIndex(x => x.OrcamentoId).IsUnique();
        builder.HasOne(x => x.Orcamento).WithOne(x => x.Pedido).HasForeignKey<Pedido>(x => x.OrcamentoId).OnDelete(DeleteBehavior.Restrict);
    }
}
