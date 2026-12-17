# Execução local simultânea — 2026 e 2027

Este roteiro sobe duas instâncias locais independentes da aplicação:

- **2026** apontando para o banco `Estrategia`;
- **2027** apontando para o banco `Estrategia_2027`.

As duas podem ficar abertas ao mesmo tempo. Para evitar colisão de cookies de sessão, use hosts diferentes:

| Ciclo | URL local | Banco | Ano de referência |
|---|---|---|---|
| 2026 | `http://127.0.0.1:8012/estrategia/` | `Estrategia` | 2026 |
| 2027 | `http://localhost:8011/estrategia/` | `Estrategia_2027` | 2027 |

## Seletor de ano no sistema

O cabeçalho da aplicação possui um seletor **Ano** com as opções **2026** e **2027**. Ao alterar o valor, o sistema navega para a instância correspondente e mantém a rota atual quando ela existe nos dois ciclos.

As URLs são definidas pelas variáveis `APP_ANO_2026_URL` e `APP_ANO_2027_URL` no processo do servidor. Também é possível declarar `app_ano_2026_url` e `app_ano_2027_url` no `servidor.local.php`. Em desenvolvimento, quando não definidas, o sistema usa `http://127.0.0.1:8012/estrategia` para 2026 e `http://localhost:8011/estrategia` para 2027. Em produção, se uma delas estiver vazia, a opção do ano correspondente fica desabilitada.

Como as instâncias usam hosts diferentes para isolar as sessões, a troca de ano pode solicitar um novo login.

## Iniciar os dois ciclos juntos

Para subir ou reiniciar as duas instâncias de uma vez em segundo plano, a partir da raiz do projeto:

```powershell
.\scripts\servidor.ps1 executar -Ano ambos
```

- **2026:** `http://127.0.0.1:8012/estrategia/index.php?route=login`
- **2027:** `http://localhost:8011/estrategia/index.php?route=login`

Para finalizar as duas:

```powershell
.\scripts\servidor.ps1 finalizar -Ano ambos
```

## Iniciar a instância de 2026 separadamente

Em um terminal PowerShell, a partir da raiz do projeto:

```powershell
.\scripts\servidor.ps1 executar -Ano 2026
```

Acesse `http://127.0.0.1:8012/estrategia/index.php?route=login`.

O script configura automaticamente o banco `Estrategia`, `APP_ANO_REFERENCIA=2026`, as URLs do seletor e a porta 8012.

## Iniciar a instância de 2027 separadamente

Em outro terminal PowerShell, a partir da raiz do projeto:

```powershell
.\scripts\servidor.ps1 executar -Ano 2027
```

Acesse `http://localhost:8011/estrategia/index.php?route=login`.

O script configura automaticamente o banco `Estrategia_2027`, `APP_ANO_REFERENCIA=2027`, as URLs do seletor e a porta 8011. Use `localhost` (e não `127.0.0.1`) para manter os cookies de sessão separados dos de 2026.

Para finalizar separadamente, use `.\scripts\servidor.ps1 finalizar -Ano 2026` ou `.\scripts\servidor.ps1 finalizar -Ano 2027`.

O `public/router.php` lê o `app_base_path` do `app/config/servidor.local.php`. Por isso não é necessário definir `APP_BASE_PATH` em cada terminal.

## Usuários de teste

- **2026:** `C079494` (administrador).
- **2027:** `TESTE_MVP_CLIENTES` (unidade apuradora) ou `C079494` (administrador).

## Popular dados fictícios no ciclo 2027

Com a instância de 2027 parada ou em execução, rode:

```powershell
$env:SQLSERVER_DATABASE='Estrategia_2027'
$env:DB_DATABASE='Estrategia_2027'
php database\sqlserver\2027\seed-dados-ficticios-2027.php
```

A carga cria dados de janeiro a dezembro de 2027: nove meses homologados, outubro na fila de homologação, novembro em preenchimento e dezembro sem dados. Para substituir uma carga anterior, use `--force`.

## Validação executada via browser-harness

Em 04/12/2026 foram validados:

### 2026

- login com administrador;
- dashboard;
- API de indicadores retornando **23 indicadores**;
- lista de lançamentos com **276 competências**;
- formulário do indicador 3 com os campos de 2026 (`QMAATU`/`QMAANT`);
- formulário do indicador 22 com `arrTotal2026`/`arrEcoLotex2026`.

### 2027

- login com unidade apuradora;
- dashboard e lista de lançamentos;
- API de indicadores retornando **20 indicadores** para administrador;
- escopo da unidade retornando **3 indicadores**;
- formulário do indicador 3 com os campos de 2027 (`mediaMovel12MesesClientesAtivos` / `mediaMovel12MesesAnoAnterior` após a adequação de 17/12/2026);
- carga fictícia com **180 competências homologadas**, **20 enviadas para homologação**, **20 em preenchimento** e **20 não iniciadas**;
- dashboard com a última competência oficial em **9/2027**;
- formulário do indicador 3 com o valor de setembro/2027: `3.827.200 / 3.680.000 = 104,00%`;
- fila de homologação com **20 lançamentos** de outubro/2027;
- relatório consolidado com **20 indicadores**, situação e homologador preenchidos;
- somente **2 indicadores manuais**: GPTW e RGF-WLA.

## Adequação de conformidade 2027 (17/12/2026)

O ciclo 2027 foi adequado à apresentação oficial e ao consolidado revisado de fórmulas:

- script idempotente `database/sqlserver/2027/12-conformidade-apresentacao-2027.sql` aplicado ao banco `Estrategia_2027`;
- metas corrigidas (id 22 R$ 200 mi; id 25 R$ 28,44 bi; id 13 42,5%; id 14 35%; plurianual do id 12 64/66/68/70);
- curva trimestral oficial do id 4 (1/2/1/2 entregas) e curva semestral 75%/25% do id 24;
- fórmulas automáticas de marcos para os ids 24, 27 e 28 e cálculo ponderado com limites para o id 30;
- id 3 com média móvel de 12 meses (quantidade) e variação anual complementar;
- id 26 com variação anual complementar sobre o ano anterior;
- carga fictícia regenerada (`seed-dados-ficticios-2027.php --force`) com os novos campos;
- validações: `tests/catalogo-2027.test.php`, `tests/calculo-indicadores-backend.test.php` e `tests/formulas.test.js` aprovados.

Detalhamento completo em [`especificacao-indicadores-2027.md`](especificacao-indicadores-2027.md).

## Vinculação das unidades preenchedoras 2027 (17/12/2026)

- Aplicados os scripts `13-vincula-unidades-preenchedoras-2027.sql`, `14-grupos-preenchimento-unidades-2027.sql` e `15-substitui-gelof-por-suctf-2027.sql` no banco `Estrategia_2027`.
- Indicadores vinculados às unidades preenchedoras: SUCOL (6), SUNEG (3), DILOT (2), SUCTF (4), SURCI (2) e SULOT (3). A coluna B da planilha indica GELOF para os IDs 6, 7, 13 e 14, mas a responsável pelo preenchimento é a SUCTF (superintendência da GELOF), conforme definição de negócio.
- `dbo.lancamentos.unidade_apuradora` das competências de 2027 alinhado ao indicador.
- O seletor **Visualizar como** exibe `Preenchimento - SUCOL`, `SUNEG`, `DILOT`, `SUCTF`, `SURCI` e `SULOT`; cada visão filtra pela unidade apuradora (72, 36, 24, 48, 24 e 36 competências de 2027, respectivamente).
- Os grupos legados (`DICOT`, `GELOF` e `GRP-*-MVP`) foram desativados; `SUCTF` permanece ativa com escopo `UNIDADE`.
- SUNEG foi incluída em `configuracoes.unidades`; GELOF foi removida do catálogo de unidades apuradoras.

## Vinculação das unidades homologadoras 2027 (17/12/2026)

- Aplicado o script `database/sqlserver/2027/16-vincula-unidades-homologadoras-2027.sql` no banco `Estrategia_2027`.
- Diretorias responsáveis vinculadas conforme o padrão de 2026:
  - DILOT → DILOT (2 indicadores);
  - SUCOL, SULOT e SUNEG → DICOT (12 indicadores);
  - SUCTF → DIFIR (4 indicadores);
  - SURCI → DICRI (2 indicadores).
- `dbo.indicadores.diretoria_responsavel` e `dbo.lancamentos.diretoria_responsavel` (competências de 2027) atualizados.
- O seletor **Visualizar como** passou a exibir `Homologacao - DICOT`, `Homologacao - DICRI`, `Homologacao - DIFIR` e `Homologacao - DILOT`; o filtro **Diretoria responsável** mostra `DICOT`, `DILOT`, `DIFIR` e `DICRI`.

## Encerrar as instâncias

Feche os terminais ou interrompa os processos nas portas:

```powershell
Get-NetTCPConnection -LocalPort 8011,8012 -State Listen |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```
