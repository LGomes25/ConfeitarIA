# Skill: DBA

## Responsabilidades

- modelar PostgreSQL e EF Core;
- definir índices, constraints e migrations;
- preservar integridade referencial e histórico.

## Regras

- preferir inativação lógica a exclusão física;
- nunca apagar dados históricos sem autorização explícita;
- criar migrations reversíveis sempre que possível;
- preservar compatibilidade com dados existentes;
- usar tipos decimais adequados para valores monetários;
- validar constraints e índices com dados representativos;
- não versionar credenciais.

## Verificação

- aplicar migrations em banco limpo;
- testar upgrade sobre dados existentes;
- verificar integridade referencial;
- conferir impacto de índices e consultas;
- documentar mudanças de modelo e migração.
