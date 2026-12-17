# Banco e carga inicial do ciclo 2027

Este diretório contém os scripts para criar a base local `Estrategia_2027` e carregar o catálogo inicial do MVP.

## Premissas do MVP

- Unidades preenchedoras vinculadas conforme a coluna B (Unidade) do `Consolidado_2027_Formulas_Revisadas.xlsx`: SUCOL, SUNEG, DILOT, SUCTF, SURCI e SULOT. Para os indicadores em que a planilha indica GELOF, o preenchimento é da SUCTF (superintendência da GELOF).
- As diretorias homologadoras seguem o padrão de 2026: DILOT → DILOT; SUCOL, SULOT e SUNEG → DICOT; SUCTF → DIFIR; SURCI → DICRI.
- Preenchimento manual pela unidade apuradora.
- Evidência obrigatória como documento anexado.
- Periodicidade mensal para todos os indicadores.
- As metas de 2027 estão carregadas conforme a apresentação oficial (`00. Apresentação.pdf`) e o consolidado revisado de fórmulas; os cálculos automáticos estão habilitados para 18 indicadores.

## Ordem de execução

Execute a partir da raiz do projeto, em uma instância local com permissão de `sysadmin`:

```powershell
# 1. Criar o banco e definir compatibilidade 130 (SQL Server 2016)
sqlcmd -S ".\SQLEXPRESS01" -E -b -I -i ".\database\sqlserver\2027\01-criar-banco.sql"

# 2. Aplicar o schema completo
sqlcmd -S ".\SQLEXPRESS01" -E -b -I -d Estrategia_2027 -i ".\database\sqlserver\schema.sql"

# 3. Carregar o catálogo e os acessos iniciais
sqlcmd -S ".\SQLEXPRESS01" -E -b -I -f 65001 -d Estrategia_2027 -i ".\database\sqlserver\2027\seed-2027.sql"

# 4. Carregar as metas provisórias de 2027 e a referência plurianual
sqlcmd -S ".\SQLEXPRESS01" -E -b -I -f 65001 -d Estrategia_2027 -i ".\database\sqlserver\2027\03-metas-2027.sql"

# 5. Carregar prazos de apuração e fechamentos provisórios do CA
sqlcmd -S ".\SQLEXPRESS01" -E -b -I -f 65001 -d Estrategia_2027 -i ".\database\sqlserver\2027\04-prazos-fechamentos-2027.sql"

# 6. Criar as 240 competências de lançamento (20 indicadores x 12 meses)
sqlcmd -S ".\SQLEXPRESS01" -E -b -I -f 65001 -d Estrategia_2027 -i ".\database\sqlserver\2027\05-lancamentos-2027.sql"

# 7. Corrigir as unidades de medida e as regras para os tipos reconhecidos pelo frontend
sqlcmd -S ".\SQLEXPRESS01" -E -b -I -f 65001 -d Estrategia_2027 -i ".\database\sqlserver\2027\06-corrige-unidades-2027.sql"

# 8. Habilitar os primeiros cálculos automáticos (Arrecadação Total, Push e WLA)
sqlcmd -S ".\SQLEXPRESS01" -E -b -I -f 65001 -d Estrategia_2027 -i ".\database\sqlserver\2027\07-regras-calculos-2027.sql"

# 9. Habilitar Arrecadação de Base e os marcos ponderados
sqlcmd -S ".\SQLEXPRESS01" -E -b -I -f 65001 -d Estrategia_2027 -i ".\database\sqlserver\2027\08-regras-calculos-2027-2.sql"

# 10. Habilitar Clientes Ativos e Arrecadação via Ecossistema
sqlcmd -S ".\SQLEXPRESS01" -E -b -I -f 65001 -d Estrategia_2027 -i ".\database\sqlserver\2027\09-regras-calculos-2027-3.sql"

# 11. Habilitar NPS, IEO, Lucro Recorrente e os indicadores de pessoas
sqlcmd -S ".\SQLEXPRESS01" -E -b -I -f 65001 -d Estrategia_2027 -i ".\database\sqlserver\2027\10-regras-calculos-2027-4.sql"

# 12. Habilitar Aprimoramento da Experiência do Cliente e Apoio Socioambiental
sqlcmd -S ".\SQLEXPRESS01" -E -b -I -f 65001 -d Estrategia_2027 -i ".\database\sqlserver\2027\11-regras-calculos-2027-5.sql"

# 13. Adequar o ciclo 2027 à apresentação oficial (metas, curvas, fórmulas, marcos e textos)
sqlcmd -S ".\SQLEXPRESS01" -E -b -I -f 65001 -d Estrategia_2027 -i ".\database\sqlserver\2027\12-conformidade-apresentacao-2027.sql"

# 14. Vincular os indicadores às unidades preenchedoras da coluna B do consolidado revisado
sqlcmd -S ".\SQLEXPRESS01" -E -b -I -f 65001 -d Estrategia_2027 -i ".\database\sqlserver\2027\13-vincula-unidades-preenchedoras-2027.sql"

# 15. Configurar os grupos de preenchimento por unidade (seletor Visualizar como e filtros)
sqlcmd -S ".\SQLEXPRESS01" -E -b -I -f 65001 -d Estrategia_2027 -i ".\database\sqlserver\2027\14-grupos-preenchimento-unidades-2027.sql"

# 16. Substituir GELOF por SUCTF como unidade preenchedora dos indicadores de pessoas/resultado
sqlcmd -S ".\SQLEXPRESS01" -E -b -I -f 65001 -d Estrategia_2027 -i ".\database\sqlserver\2027\15-substitui-gelof-por-suctf-2027.sql"

# 17. Vincular as unidades homologadoras (diretorias responsáveis) conforme o padrão de 2026
sqlcmd -S ".\SQLEXPRESS01" -E -b -I -f 65001 -d Estrategia_2027 -i ".\database\sqlserver\2027\16-vincula-unidades-homologadoras-2027.sql"
```

Os scripts `07` a `11` registram a evolução incremental dos cálculos do MVP; o script `12` é a
consolidação final de conformidade com a apresentação, o script `13` aplica a vinculação das
unidades preenchedoras, o script `14` configura os grupos de preenchimento por unidade usados
pelo seletor **Visualizar como** e pelos filtros, o script `15` aplica a substituição GELOF → SUCTF
definida pelo negócio e o script `16` vincula as unidades homologadoras. Execute-os nessa ordem em bases novas ou existentes.

O parâmetro `-I` é necessário porque o schema possui índices que exigem `QUOTED_IDENTIFIER ON`. O parâmetro `-f 65001` garante a leitura correta dos textos em UTF-8.

## O que o seed cria

- 4 pilares e 7 objetivos estratégicos.
- 20 indicadores do ciclo 2027.
- 20 regras de preenchimento manual (`manual_homologado`).
- 20 frequências de cobrança operacional mensais.
- 14 unidades no seed inicial (7 reais legadas + 7 fictícias `-MVP`); o script `13` inclui SUNEG, totalizando 15 unidades no catálogo (GELOF não permanece como unidade apuradora).
- 8 diretorias (4 reais legadas + 4 fictícias `-MVP`).
- 7 grupos de preenchimento `GRP-*-MVP` no seed inicial; o script `14` cria/ativa os grupos por unidade (`SUCOL`, `SUNEG`, `DILOT`, `SUCTF`, `SURCI`, `SULOT`) e desativa os grupos legados (`DICOT` e `GRP-*-MVP`); o script `15` garante SUCTF ativa, desativa GELOF (se existir) e remove GELOF do catálogo de unidades.
- 19 usuários: os 8 existentes copiados do banco 2026 e 11 usuários de teste do MVP.
- 1 concessão de auditoria copiada do banco 2026.

## O que o script de metas cria

- 240 metas mensais de 2027 (20 indicadores x 12 meses), com `fonte` e `detalhesMetaMensal` indicando a página da apresentação e a regra de distribuição (curva oficial, meta anual repetida ou distribuição linear de referência).
- 100 metas plurianuais de referência (20 indicadores x 5 anos), armazenadas na configuração `metasPlurianuais`.
- As metas seguem a apresentação oficial e o consolidado revisado, detalhados em [`docs/especificacao-indicadores-2027.md`](../../../docs/especificacao-indicadores-2027.md).
- O script `12-conformidade-apresentacao-2027.sql` reaplica os mesmos valores e regras em bases já carregadas, de forma idempotente.

## O que o script de unidades preenchedoras faz

- Atualiza `dbo.indicadores.unidade_apuradora` conforme a coluna B (Unidade) do consolidado revisado: SUCOL (6 indicadores), SUNEG (3), DILOT (2), SUCTF (4 — no lugar de GELOF), SURCI (2) e SULOT (3).
- Atualiza `dbo.lancamentos.unidade_apuradora` de todas as competências de 2027 para refletir a unidade do indicador.
- Inclui SUNEG na configuração `unidades` (SUCTF já existe; GELOF é removida pelo script `15`).
- A vinculação das diretorias homologadoras (`diretoria_responsavel`) é feita pelo script `16`.

## O que o script de grupos por unidade faz

- Cria/atualiza os 6 grupos de preenchimento com escopo `UNIDADE`, um para cada unidade preenchedora de 2027: `SUCOL`, `SUNEG`, `DILOT`, `SUCTF`, `SURCI` e `SULOT`.
- Associa cada grupo somente à sua unidade em `grupos_preenchimento_unidades`.
- Desativa os grupos legados `DICOT` e `GRP-*-MVP`, que não correspondem às unidades de 2027.
- Com isso, o seletor **Visualizar como** exibe `Preenchimento - SUCOL`, `Preenchimento - SUNEG`, `Preenchimento - DILOT`, `Preenchimento - SUCTF`, `Preenchimento - SURCI` e `Preenchimento - SULOT`, filtrando os indicadores e lançamentos pela unidade apuradora.

## O que o script de substituição GELOF → SUCTF faz

- Atualiza `dbo.indicadores.unidade_apuradora` dos ids 6, 7, 13 e 14 de `GELOF` para `SUCTF`.
- Atualiza `dbo.lancamentos.unidade_apuradora` das competências de 2027 desses indicadores.
- Ativa/atualiza o grupo `SUCTF` com escopo `UNIDADE` em `SUCTF` e desativa o grupo `GELOF`, se existir.
- Remove `GELOF` da configuração `unidades` (unidades apuradoras), mantendo `SUCTF` ativa.

## O que o script de unidades homologadoras faz

- Atualiza `dbo.indicadores.diretoria_responsavel` conforme o padrão de 2026: DILOT → DILOT; SUCOL, SULOT e SUNEG → DICOT; SUCTF → DIFIR; SURCI → DICRI.
- Atualiza `dbo.lancamentos.diretoria_responsavel` de todas as competências de 2027 pelo indicador.
- O seletor **Visualizar como** passa a exibir `Homologacao - DICOT`, `Homologacao - DICRI`, `Homologacao - DIFIR` e `Homologacao - DILOT`, filtrando pela diretoria responsável.

## O que o script de prazos cria

- 12 prazos mensais de 2027: preenchimento até o dia 5 e homologação até o dia 15 do mês seguinte.
- 4 fechamentos trimestrais provisórios do CA:
  - 1TRI/2027 — fechamento 20/04/2027, reunião 30/04/2027;
  - 2TRI/2027 — fechamento 20/07/2027, reunião 30/07/2027;
  - 3TRI/2027 — fechamento 20/10/2027, reunião 30/10/2027;
  - 4TRI/2027 — fechamento 20/01/2028, reunião 30/01/2028.
- As datas são provisórias e devem ser substituídas pelo calendário oficial do CA.

## O que o script de lançamentos cria

- 240 linhas de lançamento: 20 indicadores x 12 competências de 2027.
- Todas começam com status `Não iniciado`, situação `Sem dados` e `dados_entrada_json = []`.
- A meta de referência de cada linha vem da configuração `metas`.
- Isso reproduz o modelo de 2026 (23 indicadores x 12 meses = 276 linhas) e permite que a unidade apuradora clique em **Preencher**.

## O que o script de unidades corrige

- Ajusta `unidade_medida` dos 20 indicadores para tipos reconhecidos pelo frontend: `moeda`, `percentual`, `inteiro` e `pontos`.
- Atualiza `regrasIndicadores` com as mesmas unidades, evitando que valores como 3.810.000 clientes sejam formatados como percentual.
- Mantém o preenchimento manual (`manual_homologado`) no MVP.

## Cálculos automáticos já habilitados

Os scripts `07-regras-calculos-2027.sql` a `12-conformidade-apresentacao-2027.sql`
ativam dezoito cálculos com a configuração final de conformidade:

| Indicador | Tipo | Fórmula/resultado |
|---|---|---|
| 2 - Índice de Satisfação de Clientes (NPS) | `nps_percentuais` | (% promotores - % detratores) em pontos |
| 3 — Clientes Ativos em Canais Digitais | `clientes_ativos_digitais` | média móvel de 12 meses (quantidade) comparada à meta trimestral; variação anual complementar |
| 4 - Aprimoramento da Experiência do Cliente | `percentual_direto` | melhorias entregues acumuladas ÷ 15, com curva trimestral oficial 1/2/1/2 |
| 6 - Índice de Eficiência Operacional (IEO) | `indice_eficiencia_operacional` | despesas operacionais ÷ receitas líquidas de tributos |
| 7 - Lucro Líquido Recorrente | `valor_mensal` | lucro líquido recorrente do mês comparado à meta |
| 13 - Mulheres Gestoras | `percentual_direto` | mulheres gestoras ÷ total de gestores (meta 42,5%) |
| 14 - Diversidade na Gestão | `percentual_direto` | gestores enquadrados ÷ total de gestores (meta 35%) |
| 15 - Capacitação dos Empregados | `percentual_direto` | concluintes da trilha ÷ empregados com função |
| 16 - Apoio ao Desenvolvimento Socioambiental | `valor_mensal` | iniciativas apoiadas acumuladas comparadas à meta anual de 4 |
| 22 — Arrecadação Gerada com o Ecossistema | `arrecadacao_ecossistema` | soma dos componentes; meta de R$ 200 mi em 2027 |
| 24 — Inovação em Desenvolvimento de TI | `percentual_execucao_marcos` | marcos semestrais ponderados: 1S 75% e 2S 25% |
| 25 — Arrecadação Total | `soma_arrecadacao_total` | soma dos componentes; meta de R$ 28,44 bi em 2027 |
| 26 — Arrecadação de Base | `arrecadacao_base` | arrecadação bruta − exclusões; variação anual complementar |
| 27 — Ampliação da Capacidade de Novos Negócios | `percentual_execucao_marcos` | marco único de contratação, parceria ou oportunidade (100%) |
| 28 — Inovação do Canal Digital | `percentual_execucao_marcos` | marcos ponderados 15/20/15/50; M4 ou M5 alternativos (limite de 100%) |
| 29 — Taxa de Conversão de Ofertas de Push | `taxa_conversao_push` | (conversão tratamento − controle) ÷ controle |
| 30 — Eficiência de Processos | `eficiencia_processos_ceopl` | M1 20% + M2 25% + M3 25% + M4 30%, com limites de 100% por componente |
| 31 — Iniciativas rumo ao Nível 4 da WLA | `percentual_conclusao_iniciativas` | iniciativas concluídas ÷ mapeadas (8) |

Os demais 2 indicadores (12 e 18) continuam em preenchimento manual homologado.
A memória de cálculo completa, as decisões de modelagem e as fontes estão em
[`docs/especificacao-indicadores-2027.md`](../../../docs/especificacao-indicadores-2027.md).

## Comportamento do frontend em 2027

O frontend recebe `window.CAIXA_LOTERIAS_ANO_REFERENCIA` a partir de `APP_ANO_REFERENCIA`.
Quando o ano é 2027, o `dataStore` deixa de aplicar nomes, pilares, curvas e metas fixas de 2026 e usa os dados do banco.
Com o padrão 2026, o comportamento anterior é preservado.

## Status da execução local

Em 04/12/2026, a carga foi executada com sucesso em `LUKIN\SQLEXPRESS01`:

- banco `Estrategia_2027` criado com compatibilidade `130`;
- 23 tabelas e schema equivalentes ao banco de 2026;
- código com `APP_ANO_REFERENCIA` e exposição de `objetivoEstrategico` na API, mantendo 2026 como padrão;
- 4 pilares, 7 objetivos, 20 indicadores, 20 regras, 20 frequências, 240 metas mensais provisórias, 100 metas plurianuais, 12 prazos, 4 fechamentos trimestrais do CA, 19 usuários, 11 grupos e 1 concessão;
- 240 competências de lançamento criadas para 2027, todas em aberto para preenchimento;
- 18 cálculos automáticos habilitados: NPS, IEO, Lucro Recorrente, Mulheres Gestoras, Diversidade na Gestão, Capacitação, Aprimoramento da Experiência do Cliente, Apoio Socioambiental, Clientes Ativos, Ecossistema, Arrecadação Total, Push, WLA, Arrecadação de Base, Inovação em TI, Ampliação de Novos Negócios, Inovação do Canal Digital e Eficiência de Processos;
- unidades de medida corrigidas para `moeda`, `percentual`, `inteiro` e `pontos`;
- frontend ciente de `APP_ANO_REFERENCIA`, usando os dados do banco quando o ano é 2027;
- login, dashboard e API testados com o banco 2027;
- smoke test de criação e exclusão de rascunho validado; a carga final mantém as 240 competências de lançamento.

A auditoria foi limpa após os testes de validação da carga inicial.

O script `03-metas-2027.sql`, os scripts incrementais `07` a `11`, o consolidado
`12-conformidade-apresentacao-2027.sql`, o vínculo de unidades
`13-vincula-unidades-preenchedoras-2027.sql` e a carga fictícia `seed-dados-ficticios-2027.php`
compõem a configuração de conformidade. Para bases locais já carregadas, execute o script `12` e,
se for uma base de testes com dados fictícios, regenere a massa com `--force`:

```powershell
sqlcmd -S ".\SQLEXPRESS01" -E -b -I -f 65001 -d Estrategia_2027 -i ".\database\sqlserver\2027\12-conformidade-apresentacao-2027.sql"
php database\sqlserver\2027\seed-dados-ficticios-2027.php --force
```

A carga fictícia agora usa os novos campos de marcos (ids 24, 27, 28 e 30), as médias móveis do id 3
e os demais campos revisados; o script `12` atualiza as metas de referência das competências 2027.

## O que ainda não foi carregado

- Calendário oficial de prazos e reuniões do CA (o provisório já está carregado).
- Iniciativas estratégicas de 2027.
- Preenchimento real das competências e evidências (as 240 linhas estão criadas e vazias).

## Carga fictícia para testes

O script `seed-dados-ficticios-2027.php` preenche o ciclo 2027 com uma massa de teste coerente:

- 180 competências homologadas (janeiro a setembro);
- 20 competências enviadas para homologação (outubro);
- 20 competências em preenchimento (novembro);
- 20 competências não iniciadas (dezembro);
- 180 snapshots de resultado homologado.

```powershell
$env:SQLSERVER_DATABASE='Estrategia_2027'
$env:DB_DATABASE='Estrategia_2027'
php database\sqlserver\2027\seed-dados-ficticios-2027.php
```

O script só executa no banco `Estrategia_2027`. Se já houver dados, ele recusa a execução; use `--force` para substituir a carga anterior.

## Validação automatizada do catálogo 2027

Com o ambiente apontando para `Estrategia_2027`, execute:

```powershell
$env:SQLSERVER_DATABASE='Estrategia_2027'
$env:DB_DATABASE='Estrategia_2027'
php tests\catalogo-2027.test.php
```

O teste confere as 20 regras, as 240 metas e competências, a consistência de unidades e os 18 cálculos automáticos.
Resultado esperado: `catalogo-2027.test.php: ok`.

## Homologação ponta a ponta

O fluxo foi validado em 04/12/2026 com uma competência de teste:

1. a unidade `TESTE_MVP_CLIENTES` salvou o cálculo e enviou para homologação;
2. o homologador `TESTE_MVP_HOM_MERCADO` aprovou o lançamento;
3. o sistema gravou o snapshot de resultado homologado e a trilha de governança.

Os dados de teste foram removidos após a validação.

## Validação rápida

```sql
USE [Estrategia_2027];

SELECT 'configuracoes' AS item, COUNT(*) AS total FROM dbo.configuracoes
UNION ALL SELECT 'indicadores', COUNT(*) FROM dbo.indicadores
UNION ALL SELECT 'usuarios', COUNT(*) FROM dbo.usuarios_acesso
UNION ALL SELECT 'grupos', COUNT(*) FROM dbo.grupos_preenchimento
UNION ALL SELECT 'prazos', COUNT(*) FROM dbo.prazos_apuracao
UNION ALL SELECT 'lancamentos', COUNT(*) FROM dbo.lancamentos;

SELECT chave, (SELECT COUNT(*) FROM OPENJSON(valor_json)) AS itens
FROM dbo.configuracoes
WHERE chave IN ('pilares', 'objetivos', 'unidades', 'diretorias',
                'frequenciasCobrancaOperacional', 'regrasIndicadores',
                'metas', 'metasPlurianuais', 'fechamentosConselhoAdministracao')
ORDER BY chave;
```

Resultado esperado:

| Item | Total |
|---|---:|
| Configurações | 13 |
| Indicadores | 20 |
| Usuários | 19 |
| Grupos | 15 (6 ativos por unidade e 9 legados inativos) |
| Pilares | 4 |
| Objetivos | 7 |
| Unidades | 15 (14 do seed inicial + SUNEG; GELOF substituída por SUCTF) |
| Diretorias | 8 |
| Frequências | 20 |
| Regras | 20 |
| Metas mensais | 240 |
| Metas plurianuais | 100 |
| Prazos de apuração | 12 |
| Fechamentos do CA | 4 |
| Lançamentos (competências) | 240 |

## Configuração da aplicação 2027

No deployment 2027, o `app/config/servidor.local.php` deve apontar para o banco novo e informar o ano de referência:

```php
return array(
    'app_env' => 'production',
    'app_base_path' => '/estrategia2027',
    'app_ano_referencia' => 2027,
    'db_driver' => 'sqlsrv',
    'db_host' => 'SERVIDOR_SQL',
    'db_database' => 'Estrategia_2027',
    'db_auth_mode' => 'integrated',
    'auth_provider' => 'legacy_file',
    'auth_require_caixa_loterias_unit' => true,
);
```

O código usa `APP_ANO_REFERENCIA` como padrão nos relatórios e na exportação. Sem a chave, o padrão continua sendo 2026 para preservar o comportamento atual.

## Backup antes de qualquer alteração

O banco 2026 deve ser preservado. Antes de executar qualquer script neste diretório, gere um backup com `COPY_ONLY` e `CHECKSUM` e valide com `RESTORE VERIFYONLY`, conforme [`docs/controle-sid-backups-sqlserver.md`](../../../docs/controle-sid-backups-sqlserver.md).

## Segurança

- Não versione arquivos `.bak` nem credenciais.
- O seed não copia lançamentos, homologações, evidências ou auditoria do banco 2026.
- O banco `Estrategia_2027` é uma base local de MVP; a publicação corporativa exige validação de nome, SIDs, permissões e backup pelo DBA.

## Ambiente corporativo

O seed usa `Estrategia.dbo.*` como origem dos usuários, grupos e concessões. No ambiente corporativo, o banco de 2026 pode ter outro nome, como `DB5319_IndicadoresEstrategicos`. Nesse caso, ajuste as referências entre bancos e valide o script com o DBA antes de executar. A criação do banco 2027 no servidor da CAIXA também depende de autorização, nome oficial e política de SIDs.
