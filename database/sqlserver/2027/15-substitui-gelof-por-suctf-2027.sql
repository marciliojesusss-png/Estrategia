-- Substitui a unidade preenchedora GELOF por SUCTF nos indicadores de 2027.
-- A planilha Consolidado_2027_Formulas_Revisadas.xlsx indica GELOF na coluna B,
-- mas a SUCTF é a superintendência responsável pelo preenchimento.
-- Executar depois de 14-grupos-preenchimento-unidades-2027.sql. Idempotente; grava somente no banco Estrategia_2027.
SET NOCOUNT ON;
SET XACT_ABORT ON;

IF DB_NAME() <> N'Estrategia_2027'
BEGIN
    THROW 51000, 'Este script so pode ser executado no banco Estrategia_2027.', 1;
END

BEGIN TRANSACTION;

-- 1. Indicadores: Lucro Líquido Recorrente, IEO, Mulheres Gestoras e Diversidade na Gestão.
UPDATE dbo.indicadores
SET unidade_apuradora = N'SUCTF', updated_at = SYSDATETIME()
WHERE id IN (N'7', N'6', N'13', N'14');

-- 2. Mantém o snapshot das competências 2027 alinhado à unidade do indicador.
UPDATE l
SET l.unidade_apuradora = i.unidade_apuradora
FROM dbo.lancamentos AS l
JOIN dbo.indicadores AS i ON i.id = l.indicador_id
WHERE l.ano = 2027
  AND ISNULL(l.unidade_apuradora, N'') <> ISNULL(i.unidade_apuradora, N'');

-- 3. Grupo de preenchimento: SUCTF ativa com escopo de unidade; GELOF deixa de ser grupo preenchedor.
IF EXISTS (SELECT 1 FROM dbo.grupos_preenchimento WHERE codigo = N'SUCTF')
    UPDATE dbo.grupos_preenchimento
    SET nome = N'Preenchimento SUCTF',
        tipo_escopo = N'UNIDADE',
        escopo_referencia = N'SUCTF',
        ativo = 1,
        updated_at = SYSDATETIME()
    WHERE codigo = N'SUCTF';
ELSE
    INSERT INTO dbo.grupos_preenchimento (codigo, nome, tipo_escopo, escopo_referencia, limite_vagas, ativo, created_at, updated_at)
    VALUES (N'SUCTF', N'Preenchimento SUCTF', N'UNIDADE', N'SUCTF', 3, 1, SYSDATETIME(), SYSDATETIME());

DELETE FROM dbo.grupos_preenchimento_unidades
WHERE grupo_codigo = N'SUCTF' AND unidade_codigo <> N'SUCTF';

IF NOT EXISTS (SELECT 1 FROM dbo.grupos_preenchimento_unidades WHERE grupo_codigo = N'SUCTF' AND unidade_codigo = N'SUCTF')
    INSERT INTO dbo.grupos_preenchimento_unidades (grupo_codigo, unidade_codigo, created_at)
    VALUES (N'SUCTF', N'SUCTF', SYSDATETIME());

UPDATE dbo.grupos_preenchimento
SET ativo = 0, updated_at = SYSDATETIME()
WHERE codigo = N'GELOF';

-- 4. Catálogo de unidades: remove GELOF como unidade apuradora de 2027 e garante SUCTF ativa.
IF EXISTS (
    SELECT 1 FROM dbo.configuracoes
    WHERE chave = N'unidades'
      AND NOT EXISTS (SELECT 1 FROM OPENJSON(valor_json) WHERE JSON_VALUE(value, '$.sigla') = N'SUCTF')
)
    UPDATE dbo.configuracoes
    SET valor_json = JSON_MODIFY(valor_json, 'append $', JSON_QUERY(N'{"id":"suctf","sigla":"SUCTF","nome":"SUCTF","ativo":true}')),
        updated_at = SYSDATETIME()
    WHERE chave = N'unidades';

UPDATE dbo.configuracoes
SET valor_json = (
        SELECT JSON_VALUE(value, '$.id') AS id,
               JSON_VALUE(value, '$.sigla') AS sigla,
               JSON_VALUE(value, '$.nome') AS nome,
               CAST(JSON_VALUE(value, '$.ativo') AS BIT) AS ativo
        FROM OPENJSON(valor_json)
        WHERE JSON_VALUE(value, '$.sigla') <> N'GELOF'
        FOR JSON PATH
    ),
    updated_at = SYSDATETIME()
WHERE chave = N'unidades'
  AND EXISTS (SELECT 1 FROM OPENJSON(valor_json) WHERE JSON_VALUE(value, '$.sigla') = N'GELOF');

COMMIT TRANSACTION;

SELECT g.codigo, g.tipo_escopo, g.escopo_referencia, g.ativo, u.unidade_codigo
FROM dbo.grupos_preenchimento AS g
LEFT JOIN dbo.grupos_preenchimento_unidades AS u ON u.grupo_codigo = g.codigo
WHERE g.ativo = 1
ORDER BY g.codigo;
