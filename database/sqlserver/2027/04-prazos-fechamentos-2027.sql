-- Prazos provisórios de apuração e fechamentos do CA para 2027.
-- Datas provisórias para o MVP; devem ser substituídas pelo calendário oficial.
-- Regra provisória: preenchimento até o dia 5 e homologação até o dia 15 do mês seguinte.
-- Fechamento trimestral do CA: dia 20 do mês seguinte ao trimestre; reunião no dia 30.

SET NOCOUNT ON;
SET XACT_ABORT ON;

BEGIN TRANSACTION;

IF NOT EXISTS (SELECT 1 FROM dbo.prazos_apuracao WHERE competencia = '2027-01')
    INSERT INTO dbo.prazos_apuracao (competencia, data_limite_preenchimento, data_limite_homologacao, ativo)
    VALUES ('2027-01', CONVERT(date, '2027-02-05', 23), CONVERT(date, '2027-02-15', 23), 1);
IF NOT EXISTS (SELECT 1 FROM dbo.prazos_apuracao WHERE competencia = '2027-02')
    INSERT INTO dbo.prazos_apuracao (competencia, data_limite_preenchimento, data_limite_homologacao, ativo)
    VALUES ('2027-02', CONVERT(date, '2027-03-05', 23), CONVERT(date, '2027-03-15', 23), 1);
IF NOT EXISTS (SELECT 1 FROM dbo.prazos_apuracao WHERE competencia = '2027-03')
    INSERT INTO dbo.prazos_apuracao (competencia, data_limite_preenchimento, data_limite_homologacao, ativo)
    VALUES ('2027-03', CONVERT(date, '2027-04-05', 23), CONVERT(date, '2027-04-15', 23), 1);
IF NOT EXISTS (SELECT 1 FROM dbo.prazos_apuracao WHERE competencia = '2027-04')
    INSERT INTO dbo.prazos_apuracao (competencia, data_limite_preenchimento, data_limite_homologacao, ativo)
    VALUES ('2027-04', CONVERT(date, '2027-05-05', 23), CONVERT(date, '2027-05-15', 23), 1);
IF NOT EXISTS (SELECT 1 FROM dbo.prazos_apuracao WHERE competencia = '2027-05')
    INSERT INTO dbo.prazos_apuracao (competencia, data_limite_preenchimento, data_limite_homologacao, ativo)
    VALUES ('2027-05', CONVERT(date, '2027-06-05', 23), CONVERT(date, '2027-06-15', 23), 1);
IF NOT EXISTS (SELECT 1 FROM dbo.prazos_apuracao WHERE competencia = '2027-06')
    INSERT INTO dbo.prazos_apuracao (competencia, data_limite_preenchimento, data_limite_homologacao, ativo)
    VALUES ('2027-06', CONVERT(date, '2027-07-05', 23), CONVERT(date, '2027-07-15', 23), 1);
IF NOT EXISTS (SELECT 1 FROM dbo.prazos_apuracao WHERE competencia = '2027-07')
    INSERT INTO dbo.prazos_apuracao (competencia, data_limite_preenchimento, data_limite_homologacao, ativo)
    VALUES ('2027-07', CONVERT(date, '2027-08-05', 23), CONVERT(date, '2027-08-15', 23), 1);
IF NOT EXISTS (SELECT 1 FROM dbo.prazos_apuracao WHERE competencia = '2027-08')
    INSERT INTO dbo.prazos_apuracao (competencia, data_limite_preenchimento, data_limite_homologacao, ativo)
    VALUES ('2027-08', CONVERT(date, '2027-09-05', 23), CONVERT(date, '2027-09-15', 23), 1);
IF NOT EXISTS (SELECT 1 FROM dbo.prazos_apuracao WHERE competencia = '2027-09')
    INSERT INTO dbo.prazos_apuracao (competencia, data_limite_preenchimento, data_limite_homologacao, ativo)
    VALUES ('2027-09', CONVERT(date, '2027-10-05', 23), CONVERT(date, '2027-10-15', 23), 1);
IF NOT EXISTS (SELECT 1 FROM dbo.prazos_apuracao WHERE competencia = '2027-10')
    INSERT INTO dbo.prazos_apuracao (competencia, data_limite_preenchimento, data_limite_homologacao, ativo)
    VALUES ('2027-10', CONVERT(date, '2027-11-05', 23), CONVERT(date, '2027-11-15', 23), 1);
IF NOT EXISTS (SELECT 1 FROM dbo.prazos_apuracao WHERE competencia = '2027-11')
    INSERT INTO dbo.prazos_apuracao (competencia, data_limite_preenchimento, data_limite_homologacao, ativo)
    VALUES ('2027-11', CONVERT(date, '2027-12-05', 23), CONVERT(date, '2027-12-15', 23), 1);
IF NOT EXISTS (SELECT 1 FROM dbo.prazos_apuracao WHERE competencia = '2027-12')
    INSERT INTO dbo.prazos_apuracao (competencia, data_limite_preenchimento, data_limite_homologacao, ativo)
    VALUES ('2027-12', CONVERT(date, '2028-01-05', 23), CONVERT(date, '2028-01-15', 23), 1);

DECLARE @closures NVARCHAR(MAX) = N'[
  {"id":"fechamento-ca-2027-1tri","periodo":"1TRI/2027","competencias":["2027-01","2027-02","2027-03"],"dataReuniao":"2027-04-30","dataFechamento":"2027-04-20","ativo":true},
  {"id":"fechamento-ca-2027-2tri","periodo":"2TRI/2027","competencias":["2027-04","2027-05","2027-06"],"dataReuniao":"2027-07-30","dataFechamento":"2027-07-20","ativo":true},
  {"id":"fechamento-ca-2027-3tri","periodo":"3TRI/2027","competencias":["2027-07","2027-08","2027-09"],"dataReuniao":"2027-10-30","dataFechamento":"2027-10-20","ativo":true},
  {"id":"fechamento-ca-2027-4tri","periodo":"4TRI/2027","competencias":["2027-10","2027-11","2027-12"],"dataReuniao":"2028-01-30","dataFechamento":"2028-01-20","ativo":true}
]';

IF EXISTS (SELECT 1 FROM dbo.configuracoes WHERE chave = N'fechamentosConselhoAdministracao')
    UPDATE dbo.configuracoes
    SET valor_json = @closures, updated_at = SYSDATETIME()
    WHERE chave = N'fechamentosConselhoAdministracao';
ELSE
    INSERT INTO dbo.configuracoes (chave, valor_json, updated_at)
    VALUES (N'fechamentosConselhoAdministracao', @closures, SYSDATETIME());

COMMIT TRANSACTION;

SELECT competencia, data_limite_preenchimento, data_limite_homologacao, ativo
FROM dbo.prazos_apuracao
WHERE competencia LIKE '2027-%'
ORDER BY competencia;

SELECT chave, LEN(valor_json) AS bytes,
       (SELECT COUNT(*) FROM OPENJSON(valor_json)) AS itens
FROM dbo.configuracoes
WHERE chave = N'fechamentosConselhoAdministracao';
