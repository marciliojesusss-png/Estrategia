-- Gera uma linha de lançamento por indicador e competência de 2027.
-- O sistema usa essas linhas como "competências a preencher" pela unidade apuradora.
-- Executar depois do seed-2027.sql e do 03-metas-2027.sql.

SET NOCOUNT ON;
SET XACT_ABORT ON;

BEGIN TRANSACTION;

INSERT INTO dbo.lancamentos (
    id, indicador_id, competencia, ano, mes, trimestre, plano, pilar,
    unidade_apuradora, diretoria_responsavel, dados_entrada_json,
    resultado_calculado, resultado_oficial, meta_referencia, percentual_atingido,
    situacao, status, observacao_unidade, referencia_evidencia, evidencia_id,
    versao_atual, usuario_responsavel, created_at, updated_at
)
SELECT
    CONCAT('2027-', i.id, '-', RIGHT('0' + CAST(m.mes AS VARCHAR(2)), 2)) AS id,
    i.id,
    CONCAT('2027-', RIGHT('0' + CAST(m.mes AS VARCHAR(2)), 2)) AS competencia,
    2027 AS ano,
    m.mes,
    CONCAT(CAST(CEILING(m.mes / 3.0) AS INT), 'TRI/2027') AS trimestre,
    i.plano,
    i.pilar,
    i.unidade_apuradora,
    i.diretoria_responsavel,
    N'[]' AS dados_entrada_json,
    NULL AS resultado_calculado,
    NULL AS resultado_oficial,
    m.metaMensal AS meta_referencia,
    NULL AS percentual_atingido,
    N'Sem dados' AS situacao,
    N'Não iniciado' AS status,
    NULL AS observacao_unidade,
    NULL AS referencia_evidencia,
    NULL AS evidencia_id,
    1 AS versao_atual,
    NULL AS usuario_responsavel,
    CONVERT(NVARCHAR(40), SYSDATETIME(), 126) AS created_at,
    CONVERT(NVARCHAR(40), SYSDATETIME(), 126) AS updated_at
FROM dbo.indicadores AS i
CROSS APPLY OPENJSON((SELECT valor_json FROM dbo.configuracoes WHERE chave = N'metas'))
WITH (
    indicadorId INT '$.indicadorId',
    mes INT '$.mes',
    metaMensal NVARCHAR(100) '$.metaMensal'
) AS m
WHERE CAST(i.id AS INT) = m.indicadorId
  AND NOT EXISTS (
      SELECT 1
      FROM dbo.lancamentos AS l
      WHERE l.id = CONCAT('2027-', i.id, '-', RIGHT('0' + CAST(m.mes AS VARCHAR(2)), 2))
  );

COMMIT TRANSACTION;

SELECT COUNT(*) AS lancamentos_2027,
       MIN(competencia) AS primeira_competencia,
       MAX(competencia) AS ultima_competencia
FROM dbo.lancamentos
WHERE ano = 2027;
