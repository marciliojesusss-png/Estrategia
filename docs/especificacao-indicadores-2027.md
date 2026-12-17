# Especificação dos indicadores 2027 — ciclo adequado à apresentação oficial

**Status:** implementada no banco `Estrategia_2027`, nos scripts SQL e no motor de cálculo (backend e frontend)
**Data da adequação:** 17/12/2026
**Branch:** `startse`
**Fontes:** `00. Apresentação.pdf` (páginas 25–34 e 36–45) e `Consolidado_2027_Formulas_Revisadas.xlsx`

## Objetivo

Registrar, para cada um dos 20 indicadores de 2027, a fórmula, a unidade, a meta de 2027, os
campos de entrada e a situação do cálculo, já refletindo a auditoria de conformidade com a
apresentação oficial e o consolidado revisado de fórmulas.

## Premissas

- As **unidades preenchedoras** seguem a coluna B (Unidade) da planilha `Consolidado_2027_Formulas_Revisadas.xlsx`: SUCOL, SUNEG, DILOT, SUCTF, SURCI e SULOT. Para os 4 indicadores em que a planilha indica GELOF, o preenchimento é feito pela **SUCTF**, superintendência da GELOF.
- As **unidades homologadoras** (diretorias responsáveis) seguem o padrão de 2026: DILOT → DILOT; SUCOL, SULOT e SUNEG → DICOT; SUCTF → DIFIR; SURCI → DICRI.
- O preenchimento é feito pela unidade apuradora, com evidência anexada conforme a regra de governança.
- A periodicidade é mensal para todos os indicadores; a consolidação e os fechamentos seguem a regra de cada um.
- **18 indicadores possuem cálculo automático** no backend (`CalculoIndicadoresService`) e no frontend (`formulas.js`).
- **2 indicadores seguem manuais** (`manual_homologado`): id 12 (GPTW) e id 18 (RGF-WLA).
- As metas de 2027 foram corrigidas conforme a apresentação oficial; a distribuição mensal operacional de cada indicador está registrada na configuração `metas`, com fonte e memória de cálculo.
- As metas plurianuais de 2028–2031 estão na configuração `metasPlurianuais` como referência.

## Divergências corrigidas na auditoria

| Item | Situação anterior | Situação atual |
|---|---|---|
| Id 22 — nome | Arrecadação via Ecossistema | Arrecadação Gerada com o Ecossistema |
| Id 22 — meta 2027 | R$ 157,5 mi | **R$ 200 mi** (R$ 16.666.666,67/mês linear) |
| Id 25 — meta 2027 | R$ 28,05 bi | **R$ 28,44 bi** (R$ 2,37 bi/mês linear) |
| Id 13 — meta 2027 | 40% | **42,5%** |
| Id 14 — meta 2027 | 30% | **35%** |
| Id 12 — plurianual 2028–2031 | 67 / 72 / 77 / 82 | **64 / 66 / 68 / 70** |
| Id 22 — plurianual 2028–2031 | Valores calculados sobre R$ 157,5 mi | **R$ 220 / 242 / 266,2 / 292,82 mi** (+10% ao ano sobre R$ 200 mi) |
| Id 24 — plurianual | Textos divergentes | Textos da apresentação (p. 29) |
| Id 4 — curva trimestral | 40% em todos os meses | **1T 1 / 2T 2 / 3T 1 / 4T 2 entregas** (acumulado 6,67% / 20% / 26,67% / 40%) |
| Id 28 — pesos dos marcos | M4/M5 com 25% cada | **M1 15% + M2 20% + M3 15% + M4 ou M5 50%** |
| Id 30 — fórmula | Percentual único informado | **M1 20% + M2 25% + M3 25% + M4 30%, com limites de 100%** |
| Id 3 — cálculo | Quantidade do mês ÷ meta | **Média móvel de 12 meses (meta em quantidade) + variação anual complementar** |
| Id 24/27/28 — entrada | Percentual único de execução | **Marcos componentes com pesos** (cálculo automático) |
| Id 26 — comparação anual | Campo existente sem uso | **Variação anual calculada como leitura complementar** |

## Quadro dos indicadores

| ID | Unidade preenchedora | Unidade homologadora | Plano | Indicador | Fórmula | Unidade | Meta 2027 | Entrada / cálculo |
|---:|---|---|---|---|---|---|---|---|
| 3 | SUCOL | DICOT | PEI | Clientes Ativos em Canais Digitais | Resultado oficial: média móvel de 12 meses (quantidade); complemento: (média móvel 12 meses ÷ mesma média um ano antes − 1) × 100 | inteiro (quantidade de clientes) | 3,81 mi; curva trimestral 3,15 / 3,58 / 3,68 / 3,81 mi | Média móvel de 12 meses atual e do ano anterior; automático |
| 2 | SUCOL | DICOT | PEI | Índice de Satisfação de Clientes (NPS) | % promotores − % detratores | pontos (−100 a 100) | 61 | % promotores e % detratores; automático |
| 22 | SUNEG | DICOT | PEI | Arrecadação Gerada com o Ecossistema | 2027: soma da arrecadação via ecossistema no ano (R$); 2028–2031: variação percentual anual | moeda (R$) | R$ 200 mi | Componentes LOTEX, novos jogos, canais, loterias estaduais e outras; automático |
| 12 | DILOT | DILOT | PEI | Clima Organizacional (GPTW) | Média geral da pesquisa GPTW (metodologia Index) | pontos | 62 | Manual; plurianual 62 / 64 / 66 / 68 / 70 |
| 24 | SUNEG | DICOT | PEI | Inovação em Desenvolvimento de TI | (Etapa realizada ÷ etapa prevista) × 100, com pesos por etapa no ano: 1S 75% e 2S 25% | percentual | 1S lançamento da plataforma com novo produto; 2S migração de 1 produto de prognóstico numérico (75% + 25%) | Marcos semestrais (Sim/Não); automático |
| 25 | SUCOL | DICOT | PEI | Arrecadação Total | Soma da arrecadação de todos os produtos de loterias no ano (R$) | moeda (R$) | R$ 28,44 bi (piso condicional: maior entre R$ 28,44 bi e realizado 2026 + 3,5%) | Componentes de arrecadação; automático |
| 26 | SUCOL | DICOT | PEI | Arrecadação de Base | Arrecadação bruta elegível − exclusões (acumulados acima da normalidade e concursos especiais); comparação anual complementar | moeda (R$) | R$ 18,7 bi | Bruta, exclusões e base do ano anterior (opcional); automático |
| 6 | SUCTF | DIFIR | PEI | Índice de Eficiência Operacional (IEO) | (Despesas G&A + serviços de pagamento + outras despesas operacionais) ÷ (receitas operacionais − tributos) × 100 | percentual (menor é melhor) | ≤ 23,55% | Componentes de despesa e receita; automático |
| 7 | SUCTF | DIFIR | PEI | Lucro Líquido Recorrente | Lucro líquido do exercício, excluídos itens não recorrentes | moeda (R$) | R$ 1,54 bi | Lucro líquido recorrente do mês; automático |
| 18 | SURCI | DICRI | PEI | Princípios de Jogo Responsável (RGF-WLA) | Nível de certificação RGF obtido junto à WLA | inteiro (nível) | Nível 3 | Manual; Nível 4 a partir de 2028 |
| 4 | SULOT | DICOT | PN | Aprimoramento da Experiência do Cliente | (Melhorias entregues acumuladas ÷ 15 melhorias definidas no ano) × 100 | percentual | 40% (6 de 15 ações); 1T 1, 2T 2, 3T 1, 4T 2 | Melhorias acumuladas; automático |
| 27 | SUNEG | DICOT | PN | Ampliação da Capacidade de Novos Negócios | (Etapa realizada ÷ etapa prevista) × 100 | percentual | 1 contratação, parceria ou oportunidade em 2027 | Marco único (Sim/Não); automático |
| 13 | SUCTF | DIFIR | PN | Mulheres Gestoras | (Mulheres gestoras ÷ total de gestores) × 100, apurado mensalmente | percentual | 42,5% | Mulheres gestoras e total de gestores; automático |
| 14 | SUCTF | DIFIR | PN | Diversidade na Gestão | (Gestores pretos, pardos, amarelos ou indígenas e/ou PcD ÷ total de gestores) × 100, apurado mensalmente | percentual | 35% | Gestores enquadrados e total de gestores; automático |
| 15 | DILOT | DILOT | PN | Capacitação dos Empregados | (Concluintes da Trilha de Desenvolvimento ÷ total de empregados com função) × 100 | percentual | 90% | Concluintes e total com função; automático |
| 28 | SULOT | DICOT | PN | Inovação do Canal Digital de Loterias | M1 + M2 + M3 + M4 ou M5, limitado a 100%: M1 15%, M2 20%, M3 15%, M4 ou M5 50% | percentual | Benchmark, diagnóstico e oportunidades concluídos; ≥ 2 melhorias implantadas ou novo app | Marcos M1–M5 (Sim/Não; M4 e M5 alternativos); automático |
| 29 | SUCOL | DICOT | PN | Taxa de Conversão de Ofertas de Push | (Conversão do grupo de tratamento − conversão do grupo de controle) ÷ conversão do grupo de controle × 100 | percentual | 1,5% de conversão incremental | Conversões dos grupos; automático |
| 30 | SULOT | DICOT | PN | Eficiência de Processos | M1 20% + M2 25% + M3 25% + M4 30%, com limites de 100% em cada componente | percentual | Mapear e diagnosticar processos críticos; propostas ≥ 50%; implantações ≥ 20% | Contagens de processos/propostas/melhorias; automático |
| 31 | SURCI | DICRI | PN | Iniciativas rumo ao Nível 4 da WLA | (Iniciativas concluídas ÷ iniciativas mapeadas) × 100, com pesos iguais | percentual | 75% (6 de 8 iniciativas) | Iniciativas concluídas e mapeadas (8); automático |
| 16 | SUCOL | DICOT | PN | Apoio ao Desenvolvimento Socioambiental | Nº de iniciativas socioambientais apoiadas no ano | inteiro | 4 iniciativas | Iniciativas acumuladas; automático |


## Unidades preenchedoras (coluna B do consolidado revisado)

| Unidade preenchedora | Unidade homologadora | Indicadores (ID) | Quantidade |
|---|---|---|---:|
| SUCOL | DICOT | 3 (Clientes Ativos), 2 (NPS), 26 (Arrecadação de Base), 25 (Arrecadação Total), 16 (Apoio Socioambiental), 29 (Push) | 6 |
| SUNEG | DICOT | 24 (Inovação em TI), 22 (Ecossistema), 27 (Ampliação de Novos Negócios) | 3 |
| DILOT | DILOT | 12 (GPTW), 15 (Capacitação) | 2 |
| SUCTF | DIFIR | 6 (IEO), 7 (Lucro Líquido Recorrente), 13 (Mulheres Gestoras), 14 (Diversidade na Gestão) | 4 |
| SURCI | DICRI | 18 (RGF-WLA), 31 (Iniciativas rumo ao Nível 4 da WLA) | 2 |
| SULOT | DICOT | 4 (Aprimoramento), 28 (Inovação do Canal Digital), 30 (Eficiência de Processos) | 3 |

- O script `database/sqlserver/2027/13-vincula-unidades-preenchedoras-2027.sql` atualiza `dbo.indicadores.unidade_apuradora`, alinha o snapshot de `dbo.lancamentos.unidade_apuradora` das competências de 2027 e inclui SUNEG em `configuracoes.unidades`.
- O script `database/sqlserver/2027/14-grupos-preenchimento-unidades-2027.sql` cria/ativa os grupos de preenchimento por unidade (`SUCOL`, `SUNEG`, `DILOT`, `SUCTF`, `SURCI`, `SULOT`, todos com escopo `UNIDADE`) e desativa os grupos legados (`DICOT` e `GRP-*-MVP`).
- O script `database/sqlserver/2027/15-substitui-gelof-por-suctf-2027.sql` aplica a substituição de GELOF por SUCTF nos indicadores 6, 7, 13 e 14, nos lançamentos de 2027, no grupo de preenchimento (SUCTF ativa, GELOF inativa) e no catálogo de unidades apuradoras (GELOF removida).
- O script `database/sqlserver/2027/16-vincula-unidades-homologadoras-2027.sql` vincula as unidades homologadoras (`diretoria_responsavel`) dos indicadores e dos lançamentos de 2027 seguindo o padrão de 2026.
- Com isso, o seletor **Visualizar como** e os filtros refletem as unidades preenchedoras e homologadoras de 2027.

- A coluna B do consolidado revisado indica GELOF para os IDs 6, 7, 13 e 14; conforme definição de negócio, a **SUCTF** (superintendência da GELOF) é a responsável pelo preenchimento e foi vinculada no lugar de GELOF.

## Unidades homologadoras (diretoria responsável)

Seguindo o padrão de 2026:

| Unidade preenchedora | Unidade homologadora |
|---|---|
| DILOT | DILOT |
| SUCOL, SULOT, SUNEG | DICOT |
| SUCTF | DIFIR |
| SURCI | DICRI |

- O script `database/sqlserver/2027/16-vincula-unidades-homologadoras-2027.sql` atualiza `dbo.indicadores.diretoria_responsavel` e `dbo.lancamentos.diretoria_responsavel` das competências de 2027.
- Totais por unidade homologadora: DICOT (12 indicadores), DIFIR (4), DILOT (2) e DICRI (2).
- O seletor **Visualizar como** exibe `Homologacao - DICOT`, `Homologacao - DICRI`, `Homologacao - DIFIR` e `Homologacao - DILOT`; o filtro **Diretoria responsável** reflete esses valores.

## Metas mensais e curvas

- **Id 3:** metas trimestrais explícitas da apresentação repetidas nos meses do trimestre: 3,15 mi (1T), 3,58 mi (2T), 3,68 mi (3T) e 3,81 mi (4T).
- **Id 4:** curva trimestral oficial convertida em meta acumulada mensal por trimestre: 6,6667% (1T, 1 entrega), 20% (2T, 3 acumuladas), 26,6667% (3T, 4 acumuladas) e 40% (4T, 6 acumuladas).
- **Id 24:** curva semestral oficial convertida em metas mensais acumuladas: 12,5% ao mês no 1S (até 75% em junho) e 25% no 2S (até 100% em dezembro).
- **Id 27, 28 e 30:** a apresentação e o consolidado não definem curva trimestral oficial; foi mantida progressão mensal acumulada de referência (1/12 ao mês), sinalizada na fonte da meta.
- **Demais indicadores:** metas anuais repetidas por competência (percentuais, pontos, níveis e contagem anual) ou distribuídas linearmente (metas financeiras anuais).
- Nenhuma meta mensal está mais marcada como `MVP - distribuicao provisoria`; todas têm fonte e detalhamento da apresentação/consolidado revisado.

## Fórmulas implementadas e decisões de modelagem

### Id 3 — Clientes Ativos em Canais Digitais

A apresentação expressa a meta em quantidade (média móvel de 12 meses) e a fórmula em variação
percentual contra a média do ano anterior. Para compatibilizar as duas leituras, o resultado
oficial é a **média móvel de 12 meses informada** (comparada às metas trimestrais em quantidade)
e o sistema calcula adicionalmente a variação percentual anual como leitura complementar.
Campos: `mediaMovel12MesesClientesAtivos` (obrigatório) e `mediaMovel12MesesAnoAnterior` (obrigatório).

### Id 4 — Aprimoramento da Experiência do Cliente

Fórmula: melhorias entregues e formalmente aceitas acumuladas ÷ 15 melhorias definidas no ano.
A curva trimestral oficial (1/2/1/2 entregas) foi carregada nas metas mensais acumuladas por trimestre.

### Id 24 — Inovação em Desenvolvimento de TI

Dois marcos semestrais ponderados, com cálculo automático pelo tipo `percentual_execucao_marcos`:
- 1S (75%): `marco1SemestrePlataformaProdutoNovo` — plataforma lançada com novo produto de prognóstico numérico;
- 2S (25%): `marco2SemestreMigracaoProduto` — 1 produto de prognóstico numérico migrado para a nova plataforma.

### Id 25 — Arrecadação Total

Meta de R$ 28,44 bi em 2027, distribuída em 12 × R$ 2,37 bi. O consolidado revisado registra piso
condicional “maior entre R$ 28,44 bi e o realizado 2026 + 3,5%”, armazenado nos parâmetros da regra
e na memória da meta; a revisão do piso deve ocorrer após o fechamento do resultado de 2026.

### Id 26 — Arrecadação de Base

Resultado oficial = arrecadação bruta elegível − exclusões de concursos acumulados acima da
normalidade e concursos especiais. O campo opcional `arrecadacaoBaseAnoAnterior` é usado para
calcular a variação percentual sobre o ano anterior como leitura complementar.

### Id 27 — Ampliação da Capacidade de Novos Negócios

Marco único de contratação, parceria estratégica ou oportunidade de negócio concretizada em 2027
(campo `marcoContratacaoParceriaOportunidade`, peso 100%).

### Id 28 — Inovação do Canal Digital de Loterias

Marcos ponderados com cálculo automático:
- M1 (15%): `marcoM1PesquisaReferenciasConcluida` — benchmark/pesquisa de referências concluído e validado;
- M2 (20%): `marcoM2DiagnosticoConcluido` — diagnóstico concluído e validado;
- M3 (15%): `marcoM3OportunidadesPriorizadas` — oportunidades mapeadas e priorizadas;
- M4 (50%, alternativo): `marcoM4MelhoriasImplantadas` — pelo menos 2 melhorias implantadas;
- M5 (50%, alternativo): `marcoM5NovoApp` — novo aplicativo de Loterias contratado e implantado.

M4 e M5 pertencem ao mesmo grupo de alternativa: se ambos forem marcados, conta 50% uma única vez,
e o resultado total é limitado a 100%.

### Id 30 — Eficiência de Processos

Tipo de cálculo `eficiencia_processos_ceopl`, com universo elegível de 10 processos críticos da CEOPL:
- M1 (20%): `processosMapeados` ÷ universo elegível;
- M2 (25%): `processosDiagnosticados` ÷ universo elegível;
- M3 (25%): `propostasMelhoriaValidadas` ÷ (50% dos processos mapeados);
- M4 (30%): `melhoriasImplantadas` ÷ 20% da quantidade mínima de propostas prevista para o ciclo
  (50% do universo elegível × 20% = 1 para o universo de 10).

Cada componente é limitado a 100% (`min(..., 1)`) e o resultado final também é limitado a 100%.

### Id 16 — Apoio ao Desenvolvimento Socioambiental

Contagem de iniciativas socioambientais apoiadas acumuladas no ano, comparada à meta anual de 4
repetida como referência em todas as competências.

### Id 12 e Id 18 — manuais

Permanecem em preenchimento manual homologado, com os campos e regras de governança existentes.

## Metas plurianuais (2028–2031)

- **Id 3:** 4,57 / 5,25 / 5,88 / 6,46 mi.
- **Id 2:** 64 / 67 / 70 / 70 pontos.
- **Id 22:** +10% ao ano (R$ 220 / 242 / 266,2 / 292,82 mi de referência).
- **Id 12:** 64 / 66 / 68 / 70 pontos.
- **Id 24:** 70% dos prognósticos numéricos migrados + 30% de capacidade para nova modalidade (2028);
  70% de migração de uma nova modalidade + 30% de capacidade para nova modalidade (2029);
  migração completa do legado 100% (2030); oferta de contrato/parceria fora das loterias federais (2031).
- **Id 25:** R$ 28,44 / 29,99 / 31,79 / 33,33 / 34,17 bi.
- **Id 6:** ≤ 23,55% / 22,98% / 22,31% / 21,90% / 21,37%.
- **Id 7:** R$ 1,54 / 1,69 / 1,87 / 2,03 / 2,22 bi.
- **Id 26:** R$ 18,7 / 19,4 / 20,2 / 21,1 / 22,0 bi.
- **Id 18:** Nível 3 em 2027; Nível 4 em 2028–2031.
- **Id 29:** 1,5% em 2027; +0,3 p.p. ao ano até 2,7% em 2031.
- **Demais indicadores:** metas de 2027 registradas; 2028–2031 “A definir”.

## Validação automatizada

```powershell
# Banco 2027
$env:APP_ENV='local'
$env:DB_CONNECTION='sqlsrv'
$env:SQLSERVER_DATABASE='Estrategia_2027'
$env:DB_DATABASE='Estrategia_2027'
php tests\catalogo-2027.test.php
php tests\calculo-indicadores-backend.test.php

# Fórmulas do frontend (também executado em 2026, sem alteração de comportamento)
node tests\formulas.test.js
```

Scripts de adequação: `database/sqlserver/2027/12-conformidade-apresentacao-2027.sql`,
`database/sqlserver/2027/13-vincula-unidades-preenchedoras-2027.sql`,
`database/sqlserver/2027/14-grupos-preenchimento-unidades-2027.sql`,
`database/sqlserver/2027/15-substitui-gelof-por-suctf-2027.sql` e
`database/sqlserver/2027/16-vincula-unidades-homologadoras-2027.sql` (idempotentes, executam somente em `Estrategia_2027`).
