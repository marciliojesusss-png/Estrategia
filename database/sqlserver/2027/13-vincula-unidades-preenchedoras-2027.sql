-- Vincula os indicadores 2027 às unidades preenchedoras da coluna B (Unidade)
-- da planilha Consolidado_2027_Formulas_Revisadas.xlsx.
-- As diretorias homologadoras permanecem como estão até a etapa específica de vinculação.
-- Executar depois de 12-conformidade-apresentacao-2027.sql. Idempotente; grava somente no banco Estrategia_2027.
SET NOCOUNT ON;
SET XACT_ABORT ON;

IF DB_NAME() <> N'Estrategia_2027'
BEGIN
    THROW 51000, 'Este script so pode ser executado no banco Estrategia_2027.', 1;
END

BEGIN TRANSACTION;

-- 1. Unidades preenchedoras por indicador (coluna B do consolidado revisado).
-- SUCOL: Clientes Ativos, NPS, Arrecadação de Base, Arrecadação Total, Apoio Socioambiental e Push.
UPDATE dbo.indicadores
SET unidade_apuradora = N'SUCOL', updated_at = SYSDATETIME()
WHERE id IN (N'3', N'2', N'26', N'25', N'16', N'29');

-- SUNEG: Inovação em Desenvolvimento de TI, Arrecadação Gerada com o Ecossistema e Ampliação de Novos Negócios.
UPDATE dbo.indicadores
SET unidade_apuradora = N'SUNEG', updated_at = SYSDATETIME()
WHERE id IN (N'24', N'22', N'27');

-- DILOT: Clima Organizacional (GPTW) e Capacitação dos Empregados.
UPDATE dbo.indicadores
SET unidade_apuradora = N'DILOT', updated_at = SYSDATETIME()
WHERE id IN (N'12', N'15');

-- GELOF: Lucro Líquido Recorrente, IEO, Mulheres Gestoras e Diversidade na Gestão.
UPDATE dbo.indicadores
SET unidade_apuradora = N'GELOF', updated_at = SYSDATETIME()
WHERE id IN (N'7', N'6', N'13', N'14');

-- SURCI: Princípios de Jogo Responsável (RGF-WLA) e Iniciativas rumo ao Nível 4 da WLA.
UPDATE dbo.indicadores
SET unidade_apuradora = N'SURCI', updated_at = SYSDATETIME()
WHERE id IN (N'18', N'31');

-- SULOT: Aprimoramento da Experiência do Cliente, Inovação do Canal Digital e Eficiência de Processos.
UPDATE dbo.indicadores
SET unidade_apuradora = N'SULOT', updated_at = SYSDATETIME()
WHERE id IN (N'4', N'28', N'30');

-- 2. Mantém o snapshot das competências 2027 alinhado à unidade do indicador.
UPDATE l
SET l.unidade_apuradora = i.unidade_apuradora
FROM dbo.lancamentos AS l
JOIN dbo.indicadores AS i ON i.id = l.indicador_id
WHERE l.ano = 2027
  AND ISNULL(l.unidade_apuradora, N'') <> ISNULL(i.unidade_apuradora, N'');

-- 3. Catálogo de unidades: inclui SUNEG e GELOF (usadas na coluna B) sem remover as unidades existentes.
IF NOT EXISTS (
    SELECT 1 FROM dbo.configuracoes
    WHERE chave = N'unidades'
      AND EXISTS (SELECT 1 FROM OPENJSON(valor_json) WHERE JSON_VALUE(value, '$.sigla') = N'SUNEG')
)
    UPDATE dbo.configuracoes
    SET valor_json = JSON_MODIFY(valor_json, 'append $', JSON_QUERY(N'{"id":"suneg","sigla":"SUNEG","nome":"SUNEG","ativo":true}')),
        updated_at = SYSDATETIME()
    WHERE chave = N'unidades';

IF NOT EXISTS (
    SELECT 1 FROM dbo.configuracoes
    WHERE chave = N'unidades'
      AND EXISTS (SELECT 1 FROM OPENJSON(valor_json) WHERE JSON_VALUE(value, '$.sigla') = N'GELOF')
)
    UPDATE dbo.configuracoes
    SET valor_json = JSON_MODIFY(valor_json, 'append $', JSON_QUERY(N'{"id":"gelof","sigla":"GELOF","nome":"GELOF","ativo":true}')),
        updated_at = SYSDATETIME()
    WHERE chave = N'unidades';

COMMIT TRANSACTION;

SELECT i.unidade_apuradora, COUNT(*) AS indicadores
FROM dbo.indicadores AS i
GROUP BY i.unidade_apuradora
ORDER BY i.unidade_apuradora;
