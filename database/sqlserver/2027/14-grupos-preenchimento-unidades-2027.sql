-- Configura os grupos de preenchimento de 2027 por unidade preenchedora (escopo UNIDADE),
-- para que o seletor "Visualizar como" e os filtros reflitam as unidades da coluna B do
-- Consolidado_2027_Formulas_Revisadas.xlsx.
-- Executar depois de 13-vincula-unidades-preenchedoras-2027.sql. Idempotente; grava somente no banco Estrategia_2027.
SET NOCOUNT ON;
SET XACT_ABORT ON;

IF DB_NAME() <> N'Estrategia_2027'
BEGIN
    THROW 51000, 'Este script so pode ser executado no banco Estrategia_2027.', 1;
END

BEGIN TRANSACTION;

DECLARE @grupos TABLE (
    codigo NVARCHAR(100),
    nome NVARCHAR(200),
    escopo NVARCHAR(100),
    limite INT
);
INSERT INTO @grupos (codigo, nome, escopo, limite) VALUES
    (N'DILOT', N'Preenchimento DILOT', N'DILOT', 2),
    (N'GELOF', N'Preenchimento GELOF', N'GELOF', 3),
    (N'SUCOL', N'Preenchimento SUCOL', N'SUCOL', 3),
    (N'SULOT', N'Preenchimento SULOT', N'SULOT', 3),
    (N'SUNEG', N'Preenchimento SUNEG', N'SUNEG', 3),
    (N'SURCI', N'Preenchimento SURCI', N'SURCI', 2);

DECLARE @codigo NVARCHAR(100), @nome NVARCHAR(200), @escopo NVARCHAR(100), @limite INT;
DECLARE grupos_cursor CURSOR LOCAL FAST_FORWARD FOR
    SELECT codigo, nome, escopo, limite FROM @grupos ORDER BY codigo;
OPEN grupos_cursor;
FETCH NEXT FROM grupos_cursor INTO @codigo, @nome, @escopo, @limite;
WHILE @@FETCH_STATUS = 0
BEGIN
    IF EXISTS (SELECT 1 FROM dbo.grupos_preenchimento WHERE codigo = @codigo)
        UPDATE dbo.grupos_preenchimento
        SET nome = @nome,
            tipo_escopo = N'UNIDADE',
            escopo_referencia = @escopo,
            ativo = 1,
            updated_at = SYSDATETIME()
        WHERE codigo = @codigo;
    ELSE
        INSERT INTO dbo.grupos_preenchimento (codigo, nome, tipo_escopo, escopo_referencia, limite_vagas, ativo, created_at, updated_at)
        VALUES (@codigo, @nome, N'UNIDADE', @escopo, @limite, 1, SYSDATETIME(), SYSDATETIME());

    DELETE FROM dbo.grupos_preenchimento_unidades
    WHERE grupo_codigo = @codigo AND unidade_codigo <> @escopo;

    IF NOT EXISTS (SELECT 1 FROM dbo.grupos_preenchimento_unidades WHERE grupo_codigo = @codigo AND unidade_codigo = @escopo)
        INSERT INTO dbo.grupos_preenchimento_unidades (grupo_codigo, unidade_codigo, created_at)
        VALUES (@codigo, @escopo, SYSDATETIME());

    FETCH NEXT FROM grupos_cursor INTO @codigo, @nome, @escopo, @limite;
END
CLOSE grupos_cursor;
DEALLOCATE grupos_cursor;

-- Desativa os grupos herdados de 2026 e os grupos provisórios do MVP que não correspondem às unidades de 2027.
UPDATE dbo.grupos_preenchimento
SET ativo = 0, updated_at = SYSDATETIME()
WHERE codigo IN (
    N'DICOT',
    N'SUCTF',
    N'GRP-CLIENTES-MVP',
    N'GRP-COMERCIAL-MVP',
    N'GRP-ECOSSISTEMA-MVP',
    N'GRP-INTEGRIDADE-MVP',
    N'GRP-OPERACOES-MVP',
    N'GRP-PESSOAS-MVP',
    N'GRP-TECNOLOGIA-MVP'
);

COMMIT TRANSACTION;

SELECT g.codigo, g.nome, g.tipo_escopo, g.escopo_referencia, g.ativo, u.unidade_codigo
FROM dbo.grupos_preenchimento AS g
LEFT JOIN dbo.grupos_preenchimento_unidades AS u ON u.grupo_codigo = g.codigo
WHERE g.ativo = 1
ORDER BY g.codigo, u.unidade_codigo;
