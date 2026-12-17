-- Vincula os indicadores 2027 às unidades homologadoras (diretorias responsáveis),
-- seguindo o padrão de 2026:
--   DILOT -> DILOT
--   SUCOL, SULOT, SUNEG -> DICOT
--   SUCTF -> DIFIR
--   SURCI -> DICRI
-- Executar depois de 15-substitui-gelof-por-suctf-2027.sql. Idempotente; grava somente no banco Estrategia_2027.
SET NOCOUNT ON;
SET XACT_ABORT ON;

IF DB_NAME() <> N'Estrategia_2027'
BEGIN
    THROW 51000, 'Este script so pode ser executado no banco Estrategia_2027.', 1;
END

BEGIN TRANSACTION;

-- 1. Unidades homologadoras por unidade preenchedora.
UPDATE dbo.indicadores
SET diretoria_responsavel = N'DILOT', updated_at = SYSDATETIME()
WHERE unidade_apuradora = N'DILOT';

UPDATE dbo.indicadores
SET diretoria_responsavel = N'DICOT', updated_at = SYSDATETIME()
WHERE unidade_apuradora IN (N'SUCOL', N'SULOT', N'SUNEG');

UPDATE dbo.indicadores
SET diretoria_responsavel = N'DIFIR', updated_at = SYSDATETIME()
WHERE unidade_apuradora = N'SUCTF';

UPDATE dbo.indicadores
SET diretoria_responsavel = N'DICRI', updated_at = SYSDATETIME()
WHERE unidade_apuradora = N'SURCI';

-- 2. Mantém o snapshot das competências 2027 alinhado à diretoria do indicador.
UPDATE l
SET l.diretoria_responsavel = i.diretoria_responsavel
FROM dbo.lancamentos AS l
JOIN dbo.indicadores AS i ON i.id = l.indicador_id
WHERE l.ano = 2027
  AND ISNULL(l.diretoria_responsavel, N'') <> ISNULL(i.diretoria_responsavel, N'');

COMMIT TRANSACTION;

SELECT unidade_apuradora, diretoria_responsavel, COUNT(*) AS indicadores
FROM dbo.indicadores
GROUP BY unidade_apuradora, diretoria_responsavel
ORDER BY diretoria_responsavel, unidade_apuradora;
