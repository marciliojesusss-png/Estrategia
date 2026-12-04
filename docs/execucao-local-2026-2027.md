# Execução local simultânea — 2026 e 2027

Este roteiro sobe duas instâncias locais independentes da aplicação:

- **2026** apontando para o banco `Estrategia`;
- **2027** apontando para o banco `Estrategia_2027`.

As duas podem ficar abertas ao mesmo tempo. Para evitar colisão de cookies de sessão, use hosts diferentes:

| Ciclo | URL local | Banco | Ano de referência |
|---|---|---|---|
| 2026 | `http://127.0.0.1:8012/estrategia/` | `Estrategia` | 2026 |
| 2027 | `http://localhost:8011/estrategia/` | `Estrategia_2027` | 2027 |

## Iniciar a instância de 2026

Em um terminal PowerShell, a partir da raiz do projeto:

```powershell
$env:SQLSERVER_DATABASE='Estrategia'
$env:DB_DATABASE='Estrategia'
$env:APP_ANO_REFERENCIA='2026'
$env:APP_ENV='development'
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
php -S 127.0.0.1:8011 -t public public/router.php
```

Acesse `http://localhost:8011/estrategia/index.php?route=login`.

O `public/router.php` lê o `app_base_path` do `app/config/servidor.local.php`. Por isso não é necessário definir `APP_BASE_PATH` em cada terminal.

## Usuários de teste

- **2026:** `C079494` (administrador).
- **2027:** `TESTE_MVP_CLIENTES` (unidade apuradora) ou `C079494` (administrador).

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
- cálculo automático do indicador 3 na interface: `3.810.000 / 3.810.000 = 100,00%`;
- somente **2 indicadores manuais**: GPTW e RGF-WLA.

## Encerrar as instâncias

Feche os terminais ou interrompa os processos nas portas:

```powershell
Get-NetTCPConnection -LocalPort 8011,8012 -State Listen |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```
