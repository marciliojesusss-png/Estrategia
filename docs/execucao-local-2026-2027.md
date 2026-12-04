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

As URLs são definidas pelas variáveis `APP_ANO_2026_URL` e `APP_ANO_2027_URL` no processo do servidor. Se uma delas estiver vazia, a opção do ano correspondente fica desabilitada. Também é possível declarar `app_ano_2026_url` e `app_ano_2027_url` no `servidor.local.php`.

Como as instâncias usam hosts diferentes para isolar as sessões, a troca de ano pode solicitar um novo login.

## Iniciar a instância de 2026

Em um terminal PowerShell, a partir da raiz do projeto:

```powershell
$env:SQLSERVER_DATABASE='Estrategia'
$env:DB_DATABASE='Estrategia'
$env:APP_ANO_REFERENCIA='2026'
$env:APP_ENV='development'
$env:APP_ANO_2026_URL='http://127.0.0.1:8012/estrategia'
$env:APP_ANO_2027_URL='http://localhost:8011/estrategia'
php -S 127.0.0.1:8012 -t public public/router.php
```

Acesse `http://127.0.0.1:8012/estrategia/index.php?route=login`.

## Iniciar a instância de 2027

Em outro terminal PowerShell, a partir da raiz do projeto:

```powershell
$env:SQLSERVER_DATABASE='Estrategia_2027'
$env:DB_DATABASE='Estrategia_2027'
$env:APP_ANO_REFERENCIA='2027'
$env:APP_ENV='development'
$env:APP_ANO_2026_URL='http://127.0.0.1:8012/estrategia'
$env:APP_ANO_2027_URL='http://localhost:8011/estrategia'
php -S 127.0.0.1:8011 -t public public/router.php
```

Acesse `http://localhost:8011/estrategia/index.php?route=login`.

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
- formulário do indicador 3 com o campo de 2027 (`clientesAtivosDigitaisMes`);
- carga fictícia com **180 competências homologadas**, **20 enviadas para homologação**, **20 em preenchimento** e **20 não iniciadas**;
- dashboard com a última competência oficial em **9/2027**;
- formulário do indicador 3 com o valor de setembro/2027: `3.827.200 / 3.680.000 = 104,00%`;
- fila de homologação com **20 lançamentos** de outubro/2027;
- relatório consolidado com **20 indicadores**, situação e homologador preenchidos;
- somente **2 indicadores manuais**: GPTW e RGF-WLA;
- mandala interativa com **4 setores**, percentual de atingimento por pilar e filtro da tabela ao clicar em um setor ou cartão;
- mandala de 2027 oculta na instância de 2026, sem alterar os 6 pilares do ciclo.

## Encerrar as instâncias

Feche os terminais ou interrompa os processos nas portas:

```powershell
Get-NetTCPConnection -LocalPort 8011,8012 -State Listen |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```
