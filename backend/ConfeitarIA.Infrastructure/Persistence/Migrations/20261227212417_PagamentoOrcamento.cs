using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ConfeitarIA.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class PagamentoOrcamento : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "NumeroParcelas",
                table: "orcamentos",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TipoDesconto",
                table: "orcamentos",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Valor");

            migrationBuilder.AddColumn<string>(
                name: "TipoPagamentoCartao",
                table: "orcamentos",
                type: "character varying(30)",
                maxLength: 30,
                nullable: false,
                defaultValue: "SemCartao");

            migrationBuilder.AddColumn<decimal>(
                name: "ValorDesconto",
                table: "orcamentos",
                type: "numeric(18,2)",
                precision: 18,
                scale: 2,
                nullable: false,
                defaultValue: 0m);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "NumeroParcelas",
                table: "orcamentos");

            migrationBuilder.DropColumn(
                name: "TipoDesconto",
                table: "orcamentos");

            migrationBuilder.DropColumn(
                name: "TipoPagamentoCartao",
                table: "orcamentos");

            migrationBuilder.DropColumn(
                name: "ValorDesconto",
                table: "orcamentos");
        }
    }
}
