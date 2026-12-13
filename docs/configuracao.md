# Configuração e execução

## Pré-requisitos

- .NET 8 SDK
- Node.js compatível com o frontend
- PostgreSQL local ou hospedado
- `dotnet-ef` para executar migrations

## Backend

Configure `backend/ConfeitarIA.API/appsettings.Development.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=confeitaria_dev;Username=usuario;Password=senha"
  }
}
```

Não versione credenciais. Em outros ambientes, configure `ConnectionStrings__DefaultConnection`, `Jwt__Secret` e os parâmetros `Notifications__*` por variável de ambiente.

Aplicar migrations:

```bash
cd backend
dotnet ef database update --project ConfeitarIA.Infrastructure --startup-project ConfeitarIA.API
```

Executar a API:

```bash
cd backend
dotnet run --project ConfeitarIA.API --launch-profile http
```

A API usa `http://localhost:5000` por padrão. Swagger fica disponível em `/swagger`.

## Frontend

```bash
cd frontend
npm install
npm run dev
```

A aplicação usa `http://localhost:5173` por padrão. Para apontar para outra API, configure `frontend/.env.local`:

```env
VITE_API_URL=http://localhost:5000/api
```

Build de produção:

```bash
cd frontend
npm run build
```

## Configuração de notificações

Recuperação de senha requer um provedor SMTP ou WhatsApp. Os parâmetros estão em `backend/ConfeitarIA.API/appsettings.json`; credenciais devem ser definidas apenas pelo ambiente.

## Validação mínima

Antes de concluir uma alteração:

1. execute os testes disponíveis;
2. compile backend e frontend;
3. valide migrations novas;
4. confirme os fluxos afetados;
5. atualize documentação, endpoints e regras de agentes quando necessário.
