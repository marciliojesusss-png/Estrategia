-- Cria o banco do ciclo 2027.
-- Execute como sysadmin na instancia local ou com a permissao CREATE DATABASE.
-- Este script nao altera o banco Estrategia (2026).

IF DB_ID(N'Estrategia_2027') IS NULL
BEGIN
    CREATE DATABASE [Estrategia_2027];
END;
GO

ALTER DATABASE [Estrategia_2027] SET COMPATIBILITY_LEVEL = 130;
GO

SELECT
    name,
    compatibility_level,
    state_desc
FROM sys.databases
WHERE name = N'Estrategia_2027';
GO
