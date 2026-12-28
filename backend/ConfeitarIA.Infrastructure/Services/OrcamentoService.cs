using ConfeitarIA.Application.DTOs;
using ConfeitarIA.Application.Interfaces;
using ConfeitarIA.Application.Services;
using ConfeitarIA.Domain.Entities;
using ConfeitarIA.Domain.Exceptions;
using ConfeitarIA.Infrastructure.Persistence.Context;
using ConfeitarIA.Infrastructure.Persistence.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace ConfeitarIA.Infrastructure.Services;

public sealed class OrcamentoService : IOrcamentoService
{
    private readonly ConfeitarIADbContext _db;
    private readonly UserManager<ApplicationUser> _users;

    public OrcamentoService(ConfeitarIADbContext db, UserManager<ApplicationUser> users)
    {
        _db = db;
        _users = users;
    }

    public async Task<IReadOnlyList<ClienteOrcamentoDto>> ListarClientesAsync(CancellationToken ct)
    {
        var customerIds = (await _users.GetUsersInRoleAsync("Customer"))
            .Where(user => user.Ativo)
            .Select(user => user.Id)
            .ToArray();
        if (customerIds.Length == 0) return [];

        var users = await _db.Users.AsNoTracking()
            .Include(user => user.Enderecos)
            .Where(user => customerIds.Contains(user.Id) && user.Ativo)
            .ToListAsync(ct);
        return await MapearClientesAsync(users, ct);
    }

    public async Task<ClienteOrcamentoResultadoDto> CriarClienteAsync(ClienteOrcamentoRequest request, CancellationToken ct)
    {
        var nome = request.Nome.Trim();
        var apelido = string.IsNullOrWhiteSpace(request.Apelido) ? null : request.Apelido.Trim();
        var email = string.IsNullOrWhiteSpace(request.Email) ? null : request.Email.Trim();
        var telefone = PhoneNormalizer.Normalize(request.Telefone)
            ?? throw new BusinessRuleException("Informe um telefone válido com DDD.");

        await using var transaction = await _db.Database.BeginTransactionAsync(ct);
        var userByPhone = await _db.Users.SingleOrDefaultAsync(user => user.PhoneNumber == telefone, ct);
        var userByEmail = email is null ? null : await _users.FindByEmailAsync(email);
        if (userByPhone is not null && userByEmail is not null && userByPhone.Id != userByEmail.Id)
            throw new BusinessRuleException("O telefone e o email pertencem a contas diferentes. Confira os dados informados.");

        var existingUser = userByPhone ?? userByEmail;
        if (existingUser is not null)
        {
            if (!await _users.IsInRoleAsync(existingUser, "Customer"))
                throw new BusinessRuleException("Já existe uma conta com esse telefone ou email, mas ela não possui perfil Customer.");
            if (!existingUser.Ativo)
                throw new BusinessRuleException("A conta Customer encontrada está inativa.");

            var existingUserId = existingUser.Id;
            existingUser = await _db.Users.Include(user => user.Enderecos)
                .SingleAsync(user => user.Id == existingUserId, ct);
            var mapping = await ObterOuCriarVinculoAsync(existingUser.Id, ct);
            var existingDto = ToCliente(existingUser, mapping);
            await transaction.CommitAsync(ct);
            var message = userByPhone is not null
                ? $"Já existe um cliente cadastrado com este telefone: {FormatarTelefone(existingUser.PhoneNumber ?? telefone)}. Dados carregados automaticamente."
                : $"Já existe um cliente cadastrado com este e-mail: {existingUser.Email ?? email}. Dados carregados automaticamente.";
            return new ClienteOrcamentoResultadoDto(existingDto, true, message);
        }

        var customer = new ApplicationUser
        {
            UserName = email ?? telefone,
            Email = email,
            PhoneNumber = telefone,
            NomeApelido = nome,
            Apelido = apelido,
            Ativo = true,
            LockoutEnabled = true
        };
        var createResult = await _users.CreateAsync(customer);
        if (!createResult.Succeeded)
            throw new BusinessRuleException(IdentityErrors(createResult));

        var roleResult = await _users.AddToRoleAsync(customer, "Customer");
        if (!roleResult.Succeeded)
            throw new BusinessRuleException(IdentityErrors(roleResult));

        var endereco = request.Endereco?.Trim();
        if (!string.IsNullOrWhiteSpace(endereco))
        {
            if (endereco.Length > 200)
                throw new BusinessRuleException("O endereço deve ter no máximo 200 caracteres.");
            customer.Enderecos.Add(new Endereco
            {
                UsuarioId = customer.Id,
                Tipo = "Entrega",
                Logradouro = endereco
            });
        }

        var newMapping = new ClienteOrcamento(customer.Id);
        _db.ClientesOrcamento.Add(newMapping);
        await _db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        var dto = ToCliente(customer, newMapping);
        return new ClienteOrcamentoResultadoDto(dto, false, "Cliente cadastrado e selecionado.");
    }

    public async Task<ClienteOrcamentoDto?> ObterClienteAsync(int id, CancellationToken ct)
    {
        var mapping = await _db.ClientesOrcamento.AsNoTracking()
            .SingleOrDefaultAsync(client => client.Id == id && !client.Excluido, ct);
        if (mapping?.CustomerId is null) return null;

        var user = await _db.Users.AsNoTracking().Include(item => item.Enderecos)
            .SingleOrDefaultAsync(item => item.Id == mapping.CustomerId, ct);
        return user is null ? null : ToCliente(user, mapping);
    }

    public async Task<ClienteOrcamentoDto> AtualizarClienteAsync(
        string customerId,
        ClienteOrcamentoRequest request,
        CancellationToken ct)
    {
        var user = await _users.FindByIdAsync(customerId)
            ?? throw new EntityNotFoundException(nameof(ApplicationUser), customerId);
        if (!await _users.IsInRoleAsync(user, "Customer"))
            throw new BusinessRuleException("Somente contas Customer podem ser editadas como clientes de orçamento.");

        var email = string.IsNullOrWhiteSpace(request.Email) ? null : request.Email.Trim();
        var telefone = PhoneNormalizer.Normalize(request.Telefone)
            ?? throw new BusinessRuleException("Informe um telefone válido com DDD.");
        var emailOwner = email is null ? null : await _users.FindByEmailAsync(email);
        var phoneOwner = await _db.Users.SingleOrDefaultAsync(item => item.PhoneNumber == telefone, ct);
        if ((emailOwner is not null && emailOwner.Id != user.Id) ||
            (phoneOwner is not null && phoneOwner.Id != user.Id))
            throw new BusinessRuleException("O telefone ou email informado já pertence a outra conta.");

        await using var transaction = await _db.Database.BeginTransactionAsync(ct);
        user.Apelido = string.IsNullOrWhiteSpace(request.Apelido) ? null : request.Apelido.Trim();
        user.NomeApelido = request.Nome.Trim();
        user.Email = email;
        user.PhoneNumber = telefone;
        user.UserName = email ?? telefone;
        var updateResult = await _users.UpdateAsync(user);
        if (!updateResult.Succeeded)
            throw new BusinessRuleException(IdentityErrors(updateResult));

        await AtualizarEnderecoEntregaAsync(user.Id, request.Endereco, ct);
        var mapping = await ObterOuCriarVinculoAsync(user.Id, ct);
        await transaction.CommitAsync(ct);

        var updatedUser = await _db.Users.AsNoTracking().Include(item => item.Enderecos)
            .SingleAsync(item => item.Id == user.Id, ct);
        return ToCliente(updatedUser, mapping);
    }

    public async Task InativarClienteAsync(int id, CancellationToken ct)
    {
        var cliente = await _db.ClientesOrcamento.SingleOrDefaultAsync(x => x.Id == id && !x.Excluido, ct)
            ?? throw new EntityNotFoundException(nameof(ClienteOrcamento), id);
        cliente.Inativar();
        await _db.SaveChangesAsync(ct);
    }

    public async Task<IReadOnlyList<OrcamentoDto>> ListarOrcamentosAsync(string? status, CancellationToken ct)
    {
        var query = _db.Orcamentos.AsNoTracking().Include(x => x.Cliente).Include(x => x.Itens).Include(x => x.Pedido)
            .Where(x => !x.Excluido);
        if (!string.IsNullOrWhiteSpace(status)) query = query.Where(x => x.Status == status);
        var itens = await query.OrderByDescending(x => x.DataCriacao).ToListAsync(ct);
        return await MapearOrcamentosAsync(itens, ct);
    }

    public async Task<OrcamentoDto?> ObterOrcamentoAsync(int id, CancellationToken ct)
    {
        var orcamento = await _db.Orcamentos.AsNoTracking().Include(x => x.Cliente).Include(x => x.Itens).Include(x => x.Pedido)
            .SingleOrDefaultAsync(x => x.Id == id && !x.Excluido, ct);
        if (orcamento is null) return null;
        var mapped = await MapearOrcamentosAsync([orcamento], ct);
        return mapped[0];
    }

    public async Task<OrcamentoDto> CriarOrcamentoAsync(OrcamentoRequest request, CancellationToken ct)
    {
        int clienteId;
        if (!string.IsNullOrWhiteSpace(request.CustomerId))
        {
            await ValidarCustomerAsync(request.CustomerId);
            if (request.ClienteId.HasValue)
            {
                var mappingExists = await _db.ClientesOrcamento.AnyAsync(
                    client => client.Id == request.ClienteId.Value
                        && client.CustomerId == request.CustomerId
                        && !client.Excluido,
                    ct);
                if (!mappingExists)
                    throw new BusinessRuleException("O vínculo do cliente não corresponde ao usuário selecionado.");
                clienteId = request.ClienteId.Value;
            }
            else
            {
                clienteId = (await ObterOuCriarVinculoAsync(request.CustomerId, ct)).Id;
            }
        }
        else if (request.ClienteId.HasValue)
        {
            var mappingExists = await _db.ClientesOrcamento.AnyAsync(
                client => client.Id == request.ClienteId.Value && !client.Excluido && client.CustomerId != null,
                ct);
            if (!mappingExists)
                throw new EntityNotFoundException(nameof(ClienteOrcamento), request.ClienteId.Value);
            clienteId = request.ClienteId.Value;
        }
        else if (request.Cliente is not null)
        {
            var result = await CriarClienteAsync(request.Cliente, ct);
            clienteId = result.Cliente.ClienteOrcamentoId
                ?? throw new BusinessRuleException("Não foi possível vincular o cliente ao orçamento.");
        }
        else
        {
            throw new BusinessRuleException("Selecione ou cadastre um cliente antes de criar o orçamento.");
        }

        var orcamento = new Orcamento(clienteId);
        orcamento.Atualizar(request.Observacoes, request.DataEntrega, request.HoraEntrega,
            request.TipoEntrega, request.EnderecoEntrega, request.ValidadeDias, request.ValorVista,
            request.ValorCartao, request.ValorEntrega, request.TipoDesconto, request.ValorDesconto,
            request.TipoPagamentoCartao, request.NumeroParcelas);
        _db.Orcamentos.Add(orcamento);
        await _db.SaveChangesAsync(ct);
        await SubstituirItensAsync(orcamento, request.Itens, ct);
        await _db.SaveChangesAsync(ct);
        return (await ObterOrcamentoAsync(orcamento.Id, ct))!;
    }

    public async Task<OrcamentoDto> AtualizarOrcamentoAsync(int id, OrcamentoRequest request, CancellationToken ct)
    {
        var orcamento = await _db.Orcamentos.Include(x => x.Itens)
            .SingleOrDefaultAsync(x => x.Id == id && !x.Excluido, ct)
            ?? throw new EntityNotFoundException(nameof(Orcamento), id);
        var clienteId = await ResolverClienteIdParaAtualizacaoAsync(request, ct);
        if (clienteId.HasValue && clienteId.Value != orcamento.ClienteId)
            orcamento.AlterarCliente(clienteId.Value);
        orcamento.Atualizar(request.Observacoes, request.DataEntrega, request.HoraEntrega,
            request.TipoEntrega, request.EnderecoEntrega, request.ValidadeDias, request.ValorVista,
            request.ValorCartao, request.ValorEntrega, request.TipoDesconto, request.ValorDesconto,
            request.TipoPagamentoCartao, request.NumeroParcelas);
        await SubstituirItensAsync(orcamento, request.Itens, ct);
        await _db.SaveChangesAsync(ct);
        return (await ObterOrcamentoAsync(id, ct))!;
    }

    private async Task<int?> ResolverClienteIdParaAtualizacaoAsync(OrcamentoRequest request, CancellationToken ct)
    {
        if (!string.IsNullOrWhiteSpace(request.CustomerId))
        {
            await ValidarCustomerAsync(request.CustomerId);
            if (request.ClienteId.HasValue)
            {
                var mappingExists = await _db.ClientesOrcamento.AnyAsync(
                    client => client.Id == request.ClienteId.Value
                        && client.CustomerId == request.CustomerId
                        && !client.Excluido,
                    ct);
                if (!mappingExists)
                    throw new BusinessRuleException("O vínculo do cliente não corresponde ao usuário selecionado.");
                return request.ClienteId.Value;
            }

            return (await ObterOuCriarVinculoAsync(request.CustomerId, ct)).Id;
        }

        if (!request.ClienteId.HasValue) return null;

        var clienteValido = await _db.ClientesOrcamento.AnyAsync(
            client => client.Id == request.ClienteId.Value && !client.Excluido && client.CustomerId != null,
            ct);
        if (!clienteValido)
            throw new EntityNotFoundException(nameof(ClienteOrcamento), request.ClienteId.Value);
        return request.ClienteId.Value;
    }

    public async Task AlterarStatusOrcamentoAsync(int id, string status, CancellationToken ct)
    {
        var orcamento = await _db.Orcamentos.Include(x => x.Pedido)
            .SingleOrDefaultAsync(x => x.Id == id && !x.Excluido, ct)
            ?? throw new EntityNotFoundException(nameof(Orcamento), id);
        orcamento.AlterarStatus(status);
        if (status == "Aprovado" && orcamento.Pedido is null)
            _db.Pedidos.Add(new Pedido(orcamento.Id));
        await _db.SaveChangesAsync(ct);
    }

    public async Task InativarOrcamentoAsync(int id, CancellationToken ct)
    {
        var orcamento = await _db.Orcamentos.Include(x => x.Pedido)
            .SingleOrDefaultAsync(x => x.Id == id && !x.Excluido, ct)
            ?? throw new EntityNotFoundException(nameof(Orcamento), id);
        orcamento.Inativar();
        if (orcamento.Pedido is not null) orcamento.Pedido.Inativar();
        await _db.SaveChangesAsync(ct);
    }

    public async Task<IReadOnlyList<PedidoDto>> ListarPedidosAsync(CancellationToken ct) =>
        await _db.Pedidos.AsNoTracking().Include(x => x.Orcamento).ThenInclude(x => x!.Cliente)
            .Where(x => !x.Excluido).OrderBy(x => x.Orcamento!.DataEntrega).Select(x =>
                new PedidoDto(x.Id, x.OrcamentoId, x.StatusProducao, x.ObservacoesProducao, x.Excluido, x.DataCriacao))
            .ToListAsync(ct);

    public async Task<PedidoDto?> ObterPedidoAsync(int id, CancellationToken ct) =>
        await _db.Pedidos.AsNoTracking().Where(x => x.Id == id && !x.Excluido).Select(x =>
            new PedidoDto(x.Id, x.OrcamentoId, x.StatusProducao, x.ObservacoesProducao, x.Excluido, x.DataCriacao))
            .SingleOrDefaultAsync(ct);

    public async Task AlterarStatusPedidoAsync(int id, string status, string? observacoes, CancellationToken ct)
    {
        var pedido = await _db.Pedidos.SingleOrDefaultAsync(x => x.Id == id && !x.Excluido, ct)
            ?? throw new EntityNotFoundException(nameof(Pedido), id);
        pedido.AtualizarProducao(status, observacoes);
        await _db.SaveChangesAsync(ct);
    }

    public async Task<object> ObterDashboardAsync(CancellationToken ct)
    {
        var pedidos = await _db.Pedidos.AsNoTracking().Include(x => x.Orcamento).ThenInclude(x => x!.Cliente)
            .Include(x => x.Orcamento).ThenInclude(x => x!.Itens)
            .Where(x => !x.Excluido).ToListAsync(ct);
        var customerIds = pedidos.Select(pedido => pedido.Orcamento?.Cliente?.CustomerId)
            .Where(customerId => customerId is not null)
            .Select(customerId => customerId!)
            .Distinct()
            .ToArray();
        var customerNames = customerIds.Length == 0
            ? new Dictionary<string, string>()
            : await _db.Users.AsNoTracking()
                .Where(user => customerIds.Contains(user.Id))
                .ToDictionaryAsync(user => user.Id, user => user.NomeApelido, ct);
        var hoje = DateTime.UtcNow.Date;
        var dias = Enumerable.Range(0, 7).Select(i => {
            var data = hoje.AddDays(i);
            var dataPedidos = pedidos.Where(p => p.Orcamento?.DataEntrega?.Date == data)
                .Select(pedido => ToPedidoDashboard(pedido, customerNames)).ToList();
            return new { data = data.ToString("yyyy-MM-dd"), pedidos = dataPedidos };
        }).ToList();
        var pendencias = pedidos.Where(x => x.StatusProducao != "Entregue / Retirado")
            .OrderBy(x => x.Orcamento!.DataEntrega)
            .Select(pedido => ToPedidoDashboard(pedido, customerNames)).ToList();
        var atrasados = pendencias.Where(x => x.DataEntrega.HasValue && x.DataEntrega.Value.Date < hoje).ToList();
        return new { semana = dias, pendencias, atrasados };
    }

    private async Task SubstituirItensAsync(Orcamento orcamento, IReadOnlyList<ItemOrcamentoRequest>? requests, CancellationToken ct)
    {
        if (requests is null) return;
        foreach (var item in orcamento.Itens.ToList()) _db.ItensOrcamento.Remove(item);
        foreach (var request in requests)
        {
            if (string.IsNullOrWhiteSpace(request.Descricao)) throw new BusinessRuleException("A descrição do item é obrigatória.");
            if (request.Quantidade <= 0) throw new BusinessRuleException("A quantidade do item deve ser maior que zero.");
            if (request.Quantidade != decimal.Truncate(request.Quantidade))
                throw new BusinessRuleException("A quantidade do item deve ser um número inteiro.");
            if (request.ValorUnitario < 0) throw new BusinessRuleException("O valor do item não pode ser negativo.");
            var insumoId = string.Equals(request.TipoReferencia, "Insumo", StringComparison.OrdinalIgnoreCase)
                ? request.InsumoId
                : null;
            if (string.Equals(request.TipoReferencia, "Insumo", StringComparison.OrdinalIgnoreCase))
            {
                if (!insumoId.HasValue)
                    throw new BusinessRuleException("Selecione um insumo cadastrado para este item.");
                if (!await _db.Insumos.AnyAsync(x => x.Id == insumoId.Value, ct))
                    throw new EntityNotFoundException("Insumo", insumoId.Value);
            }
            _db.ItensOrcamento.Add(new ItemOrcamento(orcamento.Id, request.TipoReferencia,
                request.ProdutoId, request.ReceitaId, request.ComponenteId, insumoId, request.Descricao.Trim(),
                request.Quantidade, request.ValorUnitario));
        }
    }

    private async Task<IReadOnlyList<OrcamentoDto>> MapearOrcamentosAsync(
        IReadOnlyList<Orcamento> orcamentos,
        CancellationToken ct)
    {
        var customerIds = orcamentos.Select(orcamento => orcamento.Cliente?.CustomerId)
            .Where(customerId => customerId is not null)
            .Select(customerId => customerId!)
            .Distinct()
            .ToArray();
        var customers = customerIds.Length == 0
            ? new Dictionary<string, ApplicationUser>()
            : await _db.Users.AsNoTracking().Include(user => user.Enderecos)
                .Where(user => customerIds.Contains(user.Id))
                .ToDictionaryAsync(user => user.Id, ct);
        return orcamentos.Select(orcamento =>
        {
            var customerId = orcamento.Cliente?.CustomerId;
            var customer = customerId is not null && customers.TryGetValue(customerId, out var user)
                ? user
                : null;
            return ToOrcamento(orcamento, customer);
        }).ToList();
    }

    private async Task<IReadOnlyList<ClienteOrcamentoDto>> MapearClientesAsync(
        IReadOnlyList<ApplicationUser> customers,
        CancellationToken ct)
    {
        var ids = customers.Select(user => user.Id).ToArray();
        var mappings = await _db.ClientesOrcamento.AsNoTracking()
            .Where(client => client.CustomerId != null && ids.Contains(client.CustomerId) && !client.Excluido)
            .OrderBy(client => client.Id)
            .ToListAsync(ct);
        var mappingsByCustomerId = mappings
            .GroupBy(client => client.CustomerId!)
            .ToDictionary(group => group.Key, group => group.First());
        return customers.OrderBy(user => user.NomeApelido, StringComparer.CurrentCultureIgnoreCase)
            .Select(user => ToCliente(
                user,
                mappingsByCustomerId.TryGetValue(user.Id, out var mapping) ? mapping : null))
            .ToList();
    }

    private async Task<ClienteOrcamento> ObterOuCriarVinculoAsync(string customerId, CancellationToken ct)
    {
        var mapping = await _db.ClientesOrcamento
            .OrderBy(client => client.Id)
            .FirstOrDefaultAsync(client => client.CustomerId == customerId && !client.Excluido, ct);
        if (mapping is not null) return mapping;

        mapping = new ClienteOrcamento(customerId);
        _db.ClientesOrcamento.Add(mapping);
        await _db.SaveChangesAsync(ct);
        return mapping;
    }

    private async Task ValidarCustomerAsync(string customerId)
    {
        var customer = await _users.FindByIdAsync(customerId)
            ?? throw new EntityNotFoundException(nameof(ApplicationUser), customerId);
        if (!customer.Ativo || !await _users.IsInRoleAsync(customer, "Customer"))
            throw new BusinessRuleException("Selecione uma conta Customer ativa.");
    }

    private async Task AtualizarEnderecoEntregaAsync(string customerId, string? endereco, CancellationToken ct)
    {
        var address = await _db.Enderecos.SingleOrDefaultAsync(
            item => item.UsuarioId == customerId && item.Tipo == "Entrega",
            ct);
        var value = string.IsNullOrWhiteSpace(endereco) ? null : endereco.Trim();
        if (string.Equals(value, address is null ? null : FormatarEndereco(address), StringComparison.Ordinal))
            return;
        if (value?.Length > 200)
            throw new BusinessRuleException("O endereço deve ter no máximo 200 caracteres.");

        if (address is null)
        {
            if (value is not null)
                _db.Enderecos.Add(new Endereco { UsuarioId = customerId, Tipo = "Entrega", Logradouro = value });
        }
        else
        {
            address.Logradouro = value;
            address.Numero = null;
            address.Complemento = null;
            address.Bairro = null;
            address.Cidade = null;
            address.UF = null;
            address.CEP = null;
        }
        await _db.SaveChangesAsync(ct);
    }

    private static string IdentityErrors(IdentityResult result) =>
        string.Join(" ", result.Errors.Select(error => error.Description));

    private static string FormatarTelefone(string telefone)
    {
        var digits = new string(telefone.Where(char.IsDigit).ToArray());
        if (digits.StartsWith("55", StringComparison.Ordinal) && digits.Length is 12 or 13)
        {
            var local = digits[2..];
            return $"+55 {FormatarTelefoneLocal(local)}";
        }
        return digits.Length is 10 or 11 ? FormatarTelefoneLocal(digits) : telefone;
    }

    private static string FormatarTelefoneLocal(string digits)
    {
        var subscriber = digits[2..];
        var formattedSubscriber = subscriber.Length == 9
            ? $"{subscriber[..5]}-{subscriber[5..]}"
            : $"{subscriber[..4]}-{subscriber[4..]}";
        return $"({digits[..2]}) {formattedSubscriber}";
    }

    private static ClienteOrcamentoDto ToCliente(ApplicationUser user, ClienteOrcamento? mapping)
    {
        var address = user.Enderecos.FirstOrDefault(item => item.Tipo == "Entrega");
        return new ClienteOrcamentoDto(
            user.Id,
            mapping?.Id,
            user.NomeApelido,
            user.Apelido,
            user.Email,
            user.PhoneNumber,
            address is null ? null : FormatarEndereco(address),
            user.Ativo,
            user.DataCriacao);
    }

    private static string? FormatarEndereco(Endereco address)
    {
        var logradouroNumero = string.Join(", ", new[] { address.Logradouro, address.Numero }
            .Where(part => !string.IsNullOrWhiteSpace(part)));
        var cidadeUf = string.Join("/", new[] { address.Cidade, address.UF }
            .Where(part => !string.IsNullOrWhiteSpace(part)));
        var parts = new[] { logradouroNumero, address.Bairro, cidadeUf, address.Complemento };
        var value = string.Join(" — ", parts.Where(part => !string.IsNullOrWhiteSpace(part)));
        return value.Length == 0 ? null : value;
    }

    private static OrcamentoDto ToOrcamento(Orcamento x, ApplicationUser? user)
    {
        var cliente = user is null
            ? new ClienteOrcamentoDto(string.Empty, x.Cliente?.Id ?? x.ClienteId, "", null, null, null, null,
                false, x.DataCriacao)
            : ToCliente(user, x.Cliente);
        var itens = x.Itens.Where(i => !i.Excluido).Select(i =>
            new ItemOrcamentoDto(i.Id, i.TipoReferencia, i.ProdutoId, i.ReceitaId, i.ComponenteId, i.InsumoId,
                i.Descricao, i.Quantidade, i.ValorUnitario, i.Quantidade * i.ValorUnitario)).ToList();
        var pedido = x.Pedido is null || x.Pedido.Excluido ? null :
            new PedidoDto(x.Pedido.Id, x.Pedido.OrcamentoId, x.Pedido.StatusProducao, x.Pedido.ObservacoesProducao,
                x.Pedido.Excluido, x.Pedido.DataCriacao);
        var subtotal = itens.Sum(i => i.Total) + x.ValorEntrega;
        var desconto = x.TipoDesconto == "Percentual"
            ? subtotal * x.ValorDesconto / 100
            : x.ValorDesconto;
        var total = Math.Max(0, subtotal - Math.Min(subtotal, decimal.Round(desconto, 2, MidpointRounding.AwayFromZero)));
        return new OrcamentoDto(x.Id, cliente, x.Observacoes, x.DataEntrega, x.HoraEntrega, x.TipoEntrega,
            x.EnderecoEntrega, x.ValorEntrega, x.ValidadeDias, x.ValorVista, x.ValorCartao,
            x.TipoDesconto, x.ValorDesconto, x.TipoPagamentoCartao, x.NumeroParcelas, total,
            x.Status, x.Excluido, x.DataCriacao, itens, pedido);
    }

    private static PedidoDashboardItem ToPedidoDashboard(Pedido x, IReadOnlyDictionary<string, string> customerNames)
    {
        var o = x.Orcamento;
        var customerId = o?.Cliente?.CustomerId;
        return new PedidoDashboardItem(
            Id: x.Id,
            OrcamentoId: x.OrcamentoId,
            StatusProducao: x.StatusProducao,
            ObservacoesProducao: x.ObservacoesProducao,
            ClienteNome: customerId is not null && customerNames.TryGetValue(customerId, out var name)
                ? name
                : null,
            DataEntrega: o?.DataEntrega,
            HoraEntrega: o?.HoraEntrega,
            TipoEntrega: o?.TipoEntrega,
            Atrasado: o?.DataEntrega.HasValue == true
                && o.DataEntrega.Value.Date < DateTime.UtcNow.Date
                && x.StatusProducao != "Entregue / Retirado");
    }

    private sealed record PedidoDashboardItem(
        int Id,
        int OrcamentoId,
        string StatusProducao,
        string? ObservacoesProducao,
        string? ClienteNome,
        DateTime? DataEntrega,
        TimeSpan? HoraEntrega,
        string? TipoEntrega,
        bool Atrasado);
}
