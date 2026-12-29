using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ConfeitarIA.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class UnificarClientesOrcamento : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                UPDATE "orcamentos"
                SET "Excluido" = TRUE, "DataUltimaAlteracao" = NOW()
                WHERE "Excluido" = FALSE;

                UPDATE "pedidos"
                SET "Excluido" = TRUE, "DataUltimaAlteracao" = NOW()
                WHERE "Excluido" = FALSE;

                UPDATE "clientes_orcamento" AS cliente
                SET "CustomerId" = NULL
                WHERE cliente."CustomerId" IS NOT NULL
                  AND NOT EXISTS (
                      SELECT 1 FROM "AspNetUsers" AS usuario
                      WHERE usuario."Id" = cliente."CustomerId"
                  );

                WITH vinculos_duplicados AS (
                    SELECT "Id", ROW_NUMBER() OVER (PARTITION BY "CustomerId" ORDER BY "Id") AS ordem
                    FROM "clientes_orcamento"
                    WHERE "CustomerId" IS NOT NULL AND "Excluido" = FALSE
                )
                UPDATE "clientes_orcamento" AS cliente
                SET "Ativo" = FALSE, "Excluido" = TRUE, "DataUltimaAlteracao" = NOW()
                FROM vinculos_duplicados
                WHERE cliente."Id" = vinculos_duplicados."Id" AND vinculos_duplicados.ordem > 1;

                UPDATE "clientes_orcamento"
                SET "Ativo" = FALSE, "Excluido" = TRUE, "DataUltimaAlteracao" = NOW()
                WHERE "CustomerId" IS NULL AND "Excluido" = FALSE;
                """);

            migrationBuilder.DropIndex(
                name: "IX_clientes_orcamento_Telefone",
                table: "clientes_orcamento");

            migrationBuilder.DropColumn(
                name: "Endereco",
                table: "clientes_orcamento");

            migrationBuilder.DropColumn(
                name: "Nome",
                table: "clientes_orcamento");

            migrationBuilder.DropColumn(
                name: "Telefone",
                table: "clientes_orcamento");

            migrationBuilder.CreateIndex(
                name: "IX_clientes_orcamento_CustomerId",
                table: "clientes_orcamento",
                column: "CustomerId",
                unique: true,
                filter: "\"CustomerId\" IS NOT NULL AND \"Excluido\" = false");

            migrationBuilder.AddForeignKey(
                name: "FK_clientes_orcamento_AspNetUsers_CustomerId",
                table: "clientes_orcamento",
                column: "CustomerId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_clientes_orcamento_AspNetUsers_CustomerId",
                table: "clientes_orcamento");

            migrationBuilder.DropIndex(
                name: "IX_clientes_orcamento_CustomerId",
                table: "clientes_orcamento");

            migrationBuilder.AddColumn<string>(
                name: "Endereco",
                table: "clientes_orcamento",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Nome",
                table: "clientes_orcamento",
                type: "character varying(200)",
                maxLength: 200,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Telefone",
                table: "clientes_orcamento",
                type: "character varying(30)",
                maxLength: 30,
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateIndex(
                name: "IX_clientes_orcamento_Telefone",
                table: "clientes_orcamento",
                column: "Telefone");
        }
    }
}
