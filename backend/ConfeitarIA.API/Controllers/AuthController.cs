using System.Globalization;
using System.Security.Cryptography;
using System.Security.Claims;
using ConfeitarIA.API.Services;
using ConfeitarIA.Application.DTOs;
using ConfeitarIA.Application.Interfaces;
using ConfeitarIA.Application.Services;
using ConfeitarIA.Infrastructure.Persistence.Context;
using ConfeitarIA.Infrastructure.Persistence.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace ConfeitarIA.API.Controllers;

[ApiController]
[Route("api/auth")]
[Produces("application/json")]
public sealed class AuthController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _users;
    private readonly ConfeitarIADbContext _db;
    private readonly JwtTokenService _tokens;
    private readonly INotificationService _notifications;
    private readonly IWebHostEnvironment _environment;
    private readonly ILogger<AuthController> _logger;

    public AuthController(
        UserManager<ApplicationUser> users,
        ConfeitarIADbContext db,
        JwtTokenService tokens,
        INotificationService notifications,
        IWebHostEnvironment environment,
        ILogger<AuthController> logger)
    {
        _users = users;
        _db = db;
        _tokens = tokens;
        _notifications = notifications;
        _environment = environment;
        _logger = logger;
    }

    [AllowAnonymous]
    [HttpPost("cadastro")]
    public async Task<ActionResult<CadastroResultadoDto>> Cadastro(
        CadastroRequest request,
        CancellationToken cancellationToken)
    {
        var email = NormalizeOptional(request.Email);
        var phone = PhoneNormalizer.Normalize(request.Telefone);
        if (email is null && phone is null)
        {
            return BadRequest(new ProblemDetails
            {
                Title = "Dados de cadastro inválidos",
                Detail = "Informe um email ou telefone para criar sua conta.",
                Status = StatusCodes.Status400BadRequest
            });
        }
        if (!string.IsNullOrWhiteSpace(request.Telefone) && phone is null)
        {
            ModelState.AddModelError(nameof(request.Telefone), "Informe um telefone válido.");
            return ValidationProblem(ModelState);
        }

        var userByEmail = email is null ? null : await _users.FindByEmailAsync(email);
        var userByPhone = phone is null
            ? null
            : await _db.Users.SingleOrDefaultAsync(user => user.PhoneNumber == phone, cancellationToken);
        if (userByEmail is not null && userByPhone is not null && userByEmail.Id != userByPhone.Id)
        {
            return Conflict(new ProblemDetails
            {
                Title = "Os contatos informados pertencem a contas diferentes",
                Detail = "Confira o email e o telefone ou entre em contato com o atendimento.",
                Status = StatusCodes.Status409Conflict
            });
        }

        var existingUser = userByEmail ?? userByPhone;
        if (existingUser is not null)
        {
            if (!existingUser.Ativo)
            {
                return Conflict(new ProblemDetails
                {
                    Title = "Conta indisponível",
                    Detail = "Entre em contato com o atendimento para obter ajuda com esta conta.",
                    Status = StatusCodes.Status409Conflict
                });
            }

            var campoIdentificado = userByEmail is not null ? "Email" : "Telefone";
            var valorIdentificado = campoIdentificado == "Email"
                ? existingUser.Email ?? email!
                : existingUser.PhoneNumber ?? phone!;
            var tipoConta = string.IsNullOrEmpty(existingUser.PasswordHash) ? "SemSenha" : "ComSenha";
            var mensagem = tipoConta == "SemSenha"
                ? "Já encontramos seu cadastro! Sua conta foi criada anteriormente quando solicitou um orçamento. Clique abaixo para definir sua senha e acessar."
                : $"Já existe uma conta ativa com este {(campoIdentificado == "Email" ? "e-mail" : "telefone")}. Se você esqueceu sua senha, utilize a opção 'Esqueci minha senha' na tela de login. Caso precise de ajuda, entre em contato com nosso atendimento.";
            return Ok(new CadastroResultadoDto(
                true,
                tipoConta,
                campoIdentificado,
                valorIdentificado,
                mensagem));
        }

        var user = new ApplicationUser
        {
            UserName = email ?? phone,
            Email = email,
            PhoneNumber = phone,
            NomeApelido = request.NomeApelido.Trim(),
            NotificarPorEmail = request.NotificarPorEmail,
            NotificarPorWhatsApp = request.NotificarPorWhatsApp,
            Ativo = true,
            LockoutEnabled = true
        };
        var result = await _users.CreateAsync(user, request.Senha);
        if (!result.Succeeded)
        {
            return BadRequest(new ProblemDetails
            {
                Title = "Não foi possível criar a conta",
                Detail = string.Join(" ", result.Errors.Select(error => TranslateIdentityError(error.Code))),
                Status = StatusCodes.Status400BadRequest
            });
        }

        var roleResult = await _users.AddToRoleAsync(user, "Customer");
        if (!roleResult.Succeeded)
        {
            await _users.DeleteAsync(user);
            return Problem(
                title: "Não foi possível concluir o cadastro.",
                detail: "Tente novamente mais tarde.",
                statusCode: StatusCodes.Status500InternalServerError);
        }

        return Ok(new CadastroResultadoDto(
            false,
            null,
            null,
            null,
            "Conta criada com sucesso! Já pode entrar."));
    }

    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<ActionResult<SessaoDto>> Login(LoginRequest request, CancellationToken cancellationToken)
    {
        var identifier = request.TipoLogin.Equals("Email", StringComparison.OrdinalIgnoreCase)
            ? NormalizeOptional(request.Identificador)
            : request.TipoLogin.Equals("Telefone", StringComparison.OrdinalIgnoreCase)
                ? PhoneNormalizer.Normalize(request.Identificador)
                : null;
        if (identifier is null)
        {
            return BadRequest(new ProblemDetails
            {
                Title = "Forma de login inválida",
                Detail = "Escolha entrar com email ou telefone.",
                Status = StatusCodes.Status400BadRequest
            });
        }

        var user = request.TipoLogin.Equals("Email", StringComparison.OrdinalIgnoreCase)
            ? await _users.FindByEmailAsync(identifier)
            : await _db.Users.SingleOrDefaultAsync(u => u.PhoneNumber == identifier, cancellationToken);
        if (user is null || !user.Ativo)
        {
            return Unauthorized(new { mensagem = "Email, telefone ou senha incorretos." });
        }
        if (user.LockoutEnd is { } lockoutEnd && lockoutEnd > DateTimeOffset.UtcNow)
        {
            return StatusCode(StatusCodes.Status423Locked, new
            {
                mensagem = "Conta bloqueada por 10 minutos. Tente novamente mais tarde.",
                desbloqueioEm = lockoutEnd
            });
        }

        if (!await _users.CheckPasswordAsync(user, request.Senha))
        {
            var failureResult = await _users.AccessFailedAsync(user);
            if (!failureResult.Succeeded)
            {
                return Problem(
                    title: "Não foi possível validar o acesso.",
                    detail: "Tente novamente mais tarde.",
                    statusCode: StatusCodes.Status500InternalServerError);
            }
            if (await _users.IsLockedOutAsync(user))
            {
                return StatusCode(StatusCodes.Status423Locked, new
                {
                    mensagem = "Conta bloqueada por 10 minutos. Tente novamente mais tarde.",
                    desbloqueioEm = user.LockoutEnd
                });
            }
            return Unauthorized(new { mensagem = "Email, telefone ou senha incorretos." });
        }
        var resetFailureCount = await _users.ResetAccessFailedCountAsync(user);
        if (!resetFailureCount.Succeeded)
        {
            return Problem(
                title: "Não foi possível validar o acesso.",
                detail: "Tente novamente mais tarde.",
                statusCode: StatusCodes.Status500InternalServerError);
        }

        var session = await _tokens.CriarSessaoAsync(user, cancellationToken);
        await _db.SaveChangesAsync(cancellationToken);
        return Ok(session);
    }

    [AllowAnonymous]
    [HttpPost("refresh")]
    public async Task<ActionResult<SessaoDto>> Refresh(RefreshRequest request, CancellationToken cancellationToken)
    {
        var tokenHash = JwtTokenService.HashRefreshToken(request.RefreshToken);
        var storedToken = await _db.RefreshTokens
            .Include(token => token.Usuario)
            .SingleOrDefaultAsync(token => token.Token == tokenHash, cancellationToken);
        if (storedToken is null || storedToken.RevogadoEm is not null
            || storedToken.ExpiraEm <= DateTime.UtcNow || !storedToken.Usuario.Ativo)
        {
            return Unauthorized(new { mensagem = "Sua sessão expirou. Entre novamente." });
        }

        storedToken.RevogadoEm = DateTime.UtcNow;
        var session = await _tokens.CriarSessaoAsync(storedToken.Usuario, cancellationToken);
        await _db.SaveChangesAsync(cancellationToken);
        return Ok(session);
    }

    [Authorize]
    [HttpPost("logout")]
    public async Task<IActionResult> Logout(LogoutRequest request, CancellationToken cancellationToken)
    {
        var tokenHash = JwtTokenService.HashRefreshToken(request.RefreshToken);
        var storedToken = await _db.RefreshTokens.SingleOrDefaultAsync(
            token => token.Token == tokenHash,
            cancellationToken);
        if (storedToken is not null && storedToken.UsuarioId == User.FindFirstValue(ClaimTypes.NameIdentifier))
        {
            storedToken.RevogadoEm = DateTime.UtcNow;
            await _db.SaveChangesAsync(cancellationToken);
        }
        return NoContent();
    }

    [AllowAnonymous]
    [HttpPost("codigo-definicao-senha")]
    public async Task<IActionResult> SolicitarCodigoDefinicaoSenha(
        SolicitarCodigoDefinicaoSenhaRequest request,
        CancellationToken cancellationToken)
    {
        var user = await FindUserByIdentifierAsync(request.Identificador, cancellationToken);
        if (user is null || !user.Ativo || !string.IsNullOrEmpty(user.PasswordHash))
        {
            return BadRequest(new { mensagem = "Não foi possível iniciar a definição de senha. Confira os dados da conta." });
        }

        if (string.Equals(_environment.EnvironmentName, Environments.Development, StringComparison.OrdinalIgnoreCase))
        {
            return Ok(new { sucesso = true, codigoDemo = "123456" });
        }

        var codigo = RandomNumberGenerator.GetInt32(100_000, 1_000_000)
            .ToString(CultureInfo.InvariantCulture);
        var codigoArmazenado = await _db.CodigosVerificacaoSenha
            .SingleOrDefaultAsync(item => item.UsuarioId == user.Id, cancellationToken);
        if (codigoArmazenado is null)
        {
            codigoArmazenado = new CodigoVerificacaoSenha { UsuarioId = user.Id };
            _db.CodigosVerificacaoSenha.Add(codigoArmazenado);
        }

        codigoArmazenado.CodigoHash = _users.PasswordHasher.HashPassword(user, codigo);
        codigoArmazenado.ExpiraEm = DateTimeOffset.UtcNow.AddMinutes(15);
        codigoArmazenado.Tentativas = 0;
        await _db.SaveChangesAsync(cancellationToken);

        var mensagem = $"Use este código para definir sua senha: {codigo}. Ele expira em 15 minutos.";
        var enviado = false;
        if (!string.IsNullOrWhiteSpace(user.PhoneNumber))
        {
            try
            {
                await _notifications.EnviarWhatsAppAsync(user.PhoneNumber, mensagem, cancellationToken);
                enviado = true;
            }
            catch (Exception exception) when (exception is not OperationCanceledException)
            {
                _logger.LogWarning(exception, "Falha ao enviar código de definição de senha por WhatsApp para o usuário {UserId}.", user.Id);
            }
        }

        if (!enviado && !string.IsNullOrWhiteSpace(user.Email))
        {
            try
            {
                await _notifications.EnviarEmailAsync(
                    user.Email,
                    "Código para definição de senha - ConfeitarIA",
                    mensagem,
                    cancellationToken);
                enviado = true;
            }
            catch (Exception exception) when (exception is not OperationCanceledException)
            {
                _logger.LogError(exception, "Falha ao enviar código de definição de senha por email para o usuário {UserId}.", user.Id);
                _db.CodigosVerificacaoSenha.Remove(codigoArmazenado);
                await _db.SaveChangesAsync(cancellationToken);
                return Problem(
                    title: "Não foi possível enviar o código.",
                    detail: "Tente novamente mais tarde ou entre em contato com o atendimento.",
                    statusCode: StatusCodes.Status503ServiceUnavailable);
            }
        }

        if (!enviado)
        {
            _db.CodigosVerificacaoSenha.Remove(codigoArmazenado);
            await _db.SaveChangesAsync(cancellationToken);
            return Problem(
                title: "Não foi possível enviar o código.",
                detail: "Não há um canal de contato disponível para esta conta.",
                statusCode: StatusCodes.Status503ServiceUnavailable);
        }

        return Ok(new { sucesso = true });
    }

    [AllowAnonymous]
    [HttpPost("definir-senha-sem-senha")]
    public async Task<IActionResult> DefinirSenhaSemSenha(
        DefinirSenhaSemSenhaRequest request,
        CancellationToken cancellationToken)
    {
        var user = await FindUserByIdentifierAsync(request.Identificador, cancellationToken);
        if (user is null || !user.Ativo || !string.IsNullOrEmpty(user.PasswordHash))
        {
            return BadRequest(new { mensagem = "O código é inválido ou expirou. Solicite um novo código." });
        }

        CodigoVerificacaoSenha? codigoArmazenado = null;
        if (string.Equals(_environment.EnvironmentName, Environments.Development, StringComparison.OrdinalIgnoreCase))
        {
            if (request.Codigo != "123456")
            {
                return BadRequest(new { mensagem = "O código é inválido ou expirou. Solicite um novo código." });
            }
        }
        else
        {
            codigoArmazenado = await _db.CodigosVerificacaoSenha
                .SingleOrDefaultAsync(item => item.UsuarioId == user.Id, cancellationToken);
            if (codigoArmazenado is null)
            {
                return BadRequest(new { mensagem = "O código é inválido ou expirou. Solicite um novo código." });
            }
            if (codigoArmazenado.ExpiraEm <= DateTimeOffset.UtcNow || codigoArmazenado.Tentativas >= 5)
            {
                _db.CodigosVerificacaoSenha.Remove(codigoArmazenado);
                await _db.SaveChangesAsync(cancellationToken);
                return BadRequest(new { mensagem = "O código é inválido ou expirou. Solicite um novo código." });
            }

            var resultadoVerificacao = _users.PasswordHasher.VerifyHashedPassword(
                user,
                codigoArmazenado.CodigoHash,
                request.Codigo);
            if (resultadoVerificacao == PasswordVerificationResult.Failed)
            {
                codigoArmazenado.Tentativas++;
                if (codigoArmazenado.Tentativas >= 5)
                {
                    _db.CodigosVerificacaoSenha.Remove(codigoArmazenado);
                }
                await _db.SaveChangesAsync(cancellationToken);
                return BadRequest(new { mensagem = "O código é inválido ou expirou. Solicite um novo código." });
            }
        }

        var resultadoSenha = await _users.AddPasswordAsync(user, request.NovaSenha);
        if (!resultadoSenha.Succeeded)
        {
            return BadRequest(new
            {
                mensagem = string.Join(" ", resultadoSenha.Errors.Select(error => TranslateIdentityError(error.Code)))
            });
        }

        user.SenhaTemporaria = false;
        if (codigoArmazenado is not null)
        {
            _db.CodigosVerificacaoSenha.Remove(codigoArmazenado);
        }
        await RevokeAllRefreshTokensAsync(user.Id, cancellationToken);
        await _db.SaveChangesAsync(cancellationToken);
        return Ok(new { mensagem = "Senha definida com sucesso. Você já pode entrar." });
    }

    [AllowAnonymous]
    [HttpPost("esqueci-senha")]
    public async Task<IActionResult> EsqueciSenha(
        RecuperarSenhaRequest request,
        CancellationToken cancellationToken)
    {
        var user = await FindUserByIdentifierAsync(request.Identificador, cancellationToken);
        if (user is not null && user.Ativo)
        {
            var token = await _users.GeneratePasswordResetTokenAsync(user);
            var message = $"Use este código para redefinir sua senha: {token}";
            var notifications = new List<Task>();
            if (user.NotificarPorEmail && !string.IsNullOrWhiteSpace(user.Email))
            {
                notifications.Add(_notifications.EnviarEmailAsync(
                    user.Email,
                    "Recuperação de senha - ConfeitarIA",
                    message,
                    cancellationToken));
            }
            if (user.NotificarPorWhatsApp && !string.IsNullOrWhiteSpace(user.PhoneNumber))
            {
                notifications.Add(_notifications.EnviarWhatsAppAsync(
                    user.PhoneNumber,
                    message,
                    cancellationToken));
            }
            await Task.WhenAll(notifications);
        }

        return Ok(new
        {
            mensagem = "Se os dados estiverem cadastrados, enviaremos as instruções de recuperação."
        });
    }

    [AllowAnonymous]
    [HttpPost("redefinir-senha")]
    public async Task<IActionResult> RedefinirSenha(RedefinirSenhaRequest request, CancellationToken cancellationToken)
    {
        var user = await FindUserByIdentifierAsync(request.Identificador, cancellationToken);
        if (user is null || !user.Ativo)
        {
            return BadRequest(new { mensagem = "Não foi possível redefinir a senha. Confira os dados enviados." });
        }

        var result = await _users.ResetPasswordAsync(user, request.Token, request.NovaSenha);
        if (!result.Succeeded)
        {
            return BadRequest(new
            {
                mensagem = string.Join(" ", result.Errors.Select(error => TranslateIdentityError(error.Code)))
            });
        }

        user.SenhaTemporaria = false;
        await RevokeAllRefreshTokensAsync(user.Id, cancellationToken);
        await _db.SaveChangesAsync(cancellationToken);
        return Ok(new { mensagem = "Senha redefinida com sucesso. Você já pode entrar." });
    }

    [Authorize]
    [HttpPost("trocar-senha")]
    public async Task<ActionResult<SessaoDto>> TrocarSenha(
        AlterarSenhaRequest request,
        CancellationToken cancellationToken)
    {
        var user = await _users.GetUserAsync(User);
        if (user is null)
        {
            return Unauthorized();
        }

        var result = await _users.ChangePasswordAsync(user, request.SenhaAtual, request.NovaSenha);
        if (!result.Succeeded)
        {
            return BadRequest(new
            {
                mensagem = string.Join(" ", result.Errors.Select(error => TranslateIdentityError(error.Code)))
            });
        }

        user.SenhaTemporaria = false;
        await RevokeAllRefreshTokensAsync(user.Id, cancellationToken);
        var session = await _tokens.CriarSessaoAsync(user, cancellationToken);
        await _db.SaveChangesAsync(cancellationToken);
        return Ok(session);
    }

    private async Task<ApplicationUser?> FindUserByIdentifierAsync(string identifier, CancellationToken cancellationToken)
    {
        var email = NormalizeOptional(identifier);
        if (email is not null && email.Contains('@'))
        {
            return await _users.FindByEmailAsync(email);
        }
        var phone = PhoneNormalizer.Normalize(identifier);
        return phone is null
            ? null
            : await _db.Users.SingleOrDefaultAsync(user => user.PhoneNumber == phone, cancellationToken);
    }

    private async Task RevokeAllRefreshTokensAsync(string userId, CancellationToken cancellationToken)
    {
        await _db.RefreshTokens
            .Where(token => token.UsuarioId == userId && token.RevogadoEm == null)
            .ExecuteUpdateAsync(setters => setters.SetProperty(token => token.RevogadoEm, DateTime.UtcNow), cancellationToken);
    }

    private static string? NormalizeOptional(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static string TranslateIdentityError(string code) => code switch
    {
        "DuplicateEmail" or "DuplicateUserName" => "Este email ou telefone já está cadastrado.",
        "PasswordTooShort" => "A senha deve ter pelo menos 6 caracteres.",
        "PasswordRequiresDigit" => "A senha deve conter pelo menos um número.",
        "PasswordRequiresLower" or "PasswordRequiresUpper" => "A senha deve conter pelo menos uma letra.",
        "PasswordMismatch" => "A senha atual não confere.",
        "InvalidToken" => "O código de recuperação é inválido ou expirou.",
        _ => "Confira os dados informados e tente novamente."
    };
}
