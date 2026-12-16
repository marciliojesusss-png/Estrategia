<#
.SYNOPSIS
  Executa, finaliza ou reinicia o servidor local da aplicacao.

.DESCRIPTION
  Este e o unico script operacional da pasta scripts. O servidor PHP embutido
  usa public/router.php e pode ser executado em primeiro ou segundo plano.

.PARAMETER Acao
  Acao: executar, finalizar ou reiniciar. Tambem aceita start, stop e restart.

.PARAMETER BindHost
  Endereco de bind (padrao: 127.0.0.1).

.PARAMETER Port
  Porta (padrao: 8000).

.PARAMETER BasePath
  Valor de APP_BASE_PATH (padrao: '/estrategia'). Use '/' para executar na raiz.

.PARAMETER Background
  Executa o servidor em segundo plano. A acao reiniciar sempre inicia em
  segundo plano.

.PARAMETER DryRun
  Exibe a acao sem iniciar ou finalizar processos.
#>

[CmdletBinding()]
param(
  [Parameter(Position = 0)]
  [ValidateSet('executar', 'finalizar', 'reiniciar', 'start', 'stop', 'restart')]
  [string]$Acao = 'executar',
  [string]$BindHost = '127.0.0.1',
  [int]$Port = 8000,
  [ValidateSet('2026', '2027', 'ambos')]
  [string]$Ano,
  [string]$BasePath = '/estrategia',
  [switch]$Background = $false,
  [switch]$DryRun = $false,
  [switch]$OpenBrowser = $false
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if ($Port -lt 1 -or $Port -gt 65535) {
  throw "Porta invalida: $Port. Informe um valor entre 1 e 65535."
}
if ($BindHost -match '[^A-Za-z0-9.\-:\[\]]') {
  throw "Endereco de bind invalido: $BindHost."
}
if ($BasePath -match '"') {
  throw 'BasePath invalido: aspas duplas nao sao permitidas.'
}

$actionMap = @{
  start = 'executar'
  stop = 'finalizar'
  restart = 'reiniciar'
}
if ($actionMap.ContainsKey($Acao)) {
  $Acao = $actionMap[$Acao]
}

if ($Ano -eq 'ambos') {
  $cycleYears = @('2026', '2027')
  $cycleUrls = @{
    '2026' = 'http://127.0.0.1:8012/estrategia/index.php?route=login'
    '2027' = 'http://localhost:8011/estrategia/index.php?route=login'
  }

  if ($DryRun) {
    switch ($Acao) {
      'executar' { Write-Host 'Executaria as instancias 2026 (porta 8012) e 2027 (porta 8011) em segundo plano.' -ForegroundColor Gray }
      'finalizar' { Write-Host 'Finalizaria as instancias 2026 (porta 8012) e 2027 (porta 8011).' -ForegroundColor Gray }
      'reiniciar' { Write-Host 'Reiniciaria as instancias 2026 (porta 8012) e 2027 (porta 8011) em segundo plano.' -ForegroundColor Gray }
    }
    return
  }

  $serverScriptPath = $PSCommandPath
  if ($Acao -eq 'finalizar') {
    foreach ($cycleYear in $cycleYears) {
      & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $serverScriptPath finalizar -Ano $cycleYear
    }
    return
  }

  # executar/reiniciar com -Ano ambos garante as duas instancias nos ciclos corretos.
  foreach ($cycleYear in $cycleYears) {
    & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $serverScriptPath finalizar -Ano $cycleYear | Out-Null
  }
  foreach ($cycleYear in $cycleYears) {
    $startArgs = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $serverScriptPath, 'executar', '-Ano', $cycleYear, '-Background')
    $started = Start-Process -FilePath 'powershell.exe' -ArgumentList $startArgs -WindowStyle Hidden -PassThru
    if ($null -ne $started) { $started.WaitForExit() }
  }
  foreach ($cycleYear in $cycleYears) {
    Write-Host "Ciclo ${cycleYear}: $($cycleUrls[$cycleYear])" -ForegroundColor Green
  }
  if ($OpenBrowser) { Start-Process $cycleUrls['2026'] }
  return
}

$anoSelecionado = if ($PSBoundParameters.ContainsKey('Ano')) { $Ano } else { '' }
if ($anoSelecionado -ne '') {
  $yearDatabase = if ($anoSelecionado -eq '2027') { 'Estrategia_2027' } else { 'Estrategia' }
  $env:APP_ANO_REFERENCIA = $anoSelecionado
  $env:SQLSERVER_DATABASE = $yearDatabase
  $env:DB_DATABASE = $yearDatabase
  if (-not $PSBoundParameters.ContainsKey('Port')) {
    $Port = if ($anoSelecionado -eq '2027') { 8011 } else { 8012 }
  }
}

$UrlHost = $BindHost
if ($anoSelecionado -eq '2027' -and -not $PSBoundParameters.ContainsKey('BindHost')) {
  $UrlHost = 'localhost'
}

if ($anoSelecionado -ne '') {
  $currentYearUrl = "http://$UrlHost`:$Port/estrategia"
  $default2026Url = if ($anoSelecionado -eq '2026') { $currentYearUrl } else { 'http://127.0.0.1:8012/estrategia' }
  $default2027Url = if ($anoSelecionado -eq '2027') { $currentYearUrl } else { 'http://localhost:8011/estrategia' }
  if ([string]::IsNullOrWhiteSpace($env:APP_ANO_2026_URL)) { $env:APP_ANO_2026_URL = $default2026Url }
  if ([string]::IsNullOrWhiteSpace($env:APP_ANO_2027_URL)) { $env:APP_ANO_2027_URL = $default2027Url }
}

$publicPath = Join-Path $root 'public'
$routerPath = Join-Path $publicPath 'router.php'
$publicArgument = 'public'
$routerArgument = 'public/router.php'
$runtimePath = Join-Path $root 'storage\temporarios'
$logPath = Join-Path $root 'storage\logs'
$pidFile = Join-Path $runtimePath ("php-server-{0}.pid" -f $Port)
$activePortFile = Join-Path $runtimePath 'servidor-local.port'
$routerPattern = [regex]::Escape($routerPath)
$routerRelativePattern = '(?i)(^|\s|")public[\\/]+router\.php("|\s|$)'
$publicPathPattern = [regex]::Escape($publicPath)
$publicRelativePattern = '(?i)(^|\s|")public("|\s|$)'
$portPattern = '(?i)(^|\s)-S\s+\S*:' + $Port + '(\s|$)'

function Resolve-PhpExecutable {
  if ($env:PHP_EXE -and $env:PHP_EXE.Trim() -ne '') {
    if (Test-Path $env:PHP_EXE -PathType Leaf) {
      return (Resolve-Path $env:PHP_EXE).Path
    }
    $command = Get-Command $env:PHP_EXE -ErrorAction SilentlyContinue
    if ($null -ne $command) {
      return $command.Source
    }
    throw "PHP_EXE nao encontrado: $env:PHP_EXE"
  }

  return (Get-Command php -ErrorAction Stop).Source
}

function Test-ApplicationCommandLine {
  param([string]$CommandLine)

  if ([string]::IsNullOrWhiteSpace($CommandLine)) {
    return $false
  }
  if ($CommandLine -notmatch $portPattern) {
    return $false
  }

  return $CommandLine -match $routerPattern -or
    $CommandLine -match $routerRelativePattern -or
    $CommandLine -match $publicPathPattern -or
    $CommandLine -match $publicRelativePattern
}

function Get-ListeningProcessIdsByPort {
  $ids = New-Object System.Collections.Generic.HashSet[int]

  try {
    if ($null -ne (Get-Command Get-NetTCPConnection -ErrorAction SilentlyContinue)) {
      Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction Stop | ForEach-Object {
        if ($_.OwningProcess -gt 0) {
          [void]$ids.Add([int]$_.OwningProcess)
        }
      }
    }
  } catch {
    # Algumas instalacoes bloqueiam Get-NetTCPConnection. O netstat cobre esse caso.
  }

  if ($ids.Count -eq 0) {
    try {
      $portSuffix = ':' + $Port
      & netstat.exe -ano -p tcp | ForEach-Object {
        $line = [string]$_
        if ($line -match '^\s*TCP\s+\S+' -and $line -match [regex]::Escape($portSuffix) -and $line -match '\s+LISTENING\s+(\d+)\s*$') {
          [void]$ids.Add([int]$Matches[1])
        }
      }
    } catch {
      # Sem fallback de porta, a busca por linha de comando ainda sera usada.
    }
  }

  return ($ids | ForEach-Object { [int]$_ })
}

function Get-ApplicationProcessIds {
  $processIds = New-Object System.Collections.Generic.HashSet[int]

  if (Test-Path $pidFile) {
    $registeredPid = 0
    [int]::TryParse((Get-Content $pidFile -Raw).Trim(), [ref]$registeredPid) | Out-Null
    if ($registeredPid -gt 0) {
      $registeredProcess = Get-Process -Id $registeredPid -ErrorAction SilentlyContinue
      $registeredDetails = Get-CimInstance Win32_Process -Filter "ProcessId = $registeredPid" -ErrorAction SilentlyContinue
      $isManagedProcess = $null -ne $registeredProcess -and
        (($registeredProcess.ProcessName -like 'php*') -or ($registeredProcess.ProcessName -like 'cmd*'))
      if ($null -ne $registeredProcess -and
          $isManagedProcess -and
          (($null -ne $registeredDetails -and (Test-ApplicationCommandLine $registeredDetails.CommandLine)) -or
           ($null -eq $registeredDetails))) {
        [void]$processIds.Add($registeredPid)
      }
    }
  }

  try {
    Get-CimInstance Win32_Process -ErrorAction Stop | Where-Object {
      (($_.Name -like 'php*.exe') -or ($_.Name -like 'cmd*.exe')) -and
      (Test-ApplicationCommandLine $_.CommandLine)
    } | ForEach-Object {
      [void]$processIds.Add([int]$_.ProcessId)
    }
  } catch {
    Write-Host "Aviso: nao foi possivel enumerar processos via CIM. Usando apenas o PID registrado." -ForegroundColor Yellow
  }

  foreach ($portProcessId in (Get-ListeningProcessIdsByPort)) {
    $portProcess = Get-Process -Id $portProcessId -ErrorAction SilentlyContinue
    if ($null -ne $portProcess -and $portProcess.ProcessName -like 'php*') {
      [void]$processIds.Add([int]$portProcessId)
    }
  }

  return ($processIds | ForEach-Object { [int]$_ })
}

function Get-PortInUse {
  param([int]$TargetPort)

  try {
    if ($null -ne (Get-Command Get-NetTCPConnection -ErrorAction SilentlyContinue)) {
      $connection = Get-NetTCPConnection -LocalPort $TargetPort -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
      if ($null -ne $connection) { return $true }
    }
  } catch {
    # Usa netstat como fallback.
  }

  try {
    $portSuffix = [regex]::Escape(':' + $TargetPort) + '\s'
    foreach ($line in (& netstat.exe -ano -p tcp 2>$null)) {
      $text = [string]$line
      if ($text -match '^\s*TCP\s+\S+' -and $text -match $portSuffix -and $text -match '\s+LISTENING\s+\d+\s*$') {
        return $true
      }
    }
  } catch {
    return $false
  }

  return $false
}

function Get-PortOwnerDescription {
  param([int]$TargetPort)

  $ownerProcessId = 0
  try {
    $connection = Get-NetTCPConnection -LocalPort $TargetPort -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($null -ne $connection -and $connection.OwningProcess -gt 0) {
      $ownerProcessId = [int]$connection.OwningProcess
    }
  } catch {
    $ownerProcessId = 0
  }

  if ($ownerProcessId -le 0) {
    try {
      $portSuffix = [regex]::Escape(':' + $TargetPort) + '\s'
      foreach ($line in (& netstat.exe -ano -p tcp 2>$null)) {
        $text = [string]$line
        if ($text -match '^\s*TCP\s+\S+' -and $text -match $portSuffix -and $text -match '\s+LISTENING\s+(\d+)\s*$') {
          $ownerProcessId = [int]$Matches[1]
          break
        }
      }
    } catch {
      $ownerProcessId = 0
    }
  }

  if ($ownerProcessId -gt 0) {
    $owner = Get-Process -Id $ownerProcessId -ErrorAction SilentlyContinue
    if ($null -ne $owner) {
      return ("{0} (PID {1})" -f $owner.ProcessName, $ownerProcessId)
    }
  }

  return 'outro processo'
}

function Read-ActiveServerPort {
  if (-not (Test-Path $activePortFile -PathType Leaf)) { return 0 }
  $storedPort = 0
  $storedText = [string](Get-Content $activePortFile -Raw -ErrorAction SilentlyContinue)
  if ([int]::TryParse($storedText.Trim(), [ref]$storedPort) -and $storedPort -ge 1 -and $storedPort -le 65535) {
    return $storedPort
  }
  return 0
}

function Save-ActiveServerPort {
  if ($anoSelecionado -ne '') { return }
  New-Item -ItemType Directory -Force -Path $runtimePath | Out-Null
  Set-Content -Path $activePortFile -Value $Port -Encoding ASCII
}

function Clear-ActiveServerPort {
  if (-not (Test-Path $activePortFile -PathType Leaf)) { return }
  $storedPort = Read-ActiveServerPort
  if ($storedPort -eq 0 -or $storedPort -eq $Port) {
    Remove-Item $activePortFile -Force -ErrorAction SilentlyContinue
  }
}

function Stop-ApplicationServer {
  $processIds = @(Get-ApplicationProcessIds)
  if ($processIds.Count -eq 0) {
    Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
    Clear-ActiveServerPort
    Write-Host "Nenhum servidor local encontrado na porta $Port." -ForegroundColor Yellow
    return
  }

  foreach ($processId in $processIds) {
    $process = Get-Process -Id $processId -ErrorAction SilentlyContinue
    if ($null -eq $process) { continue }

    Write-Host "Finalizando servidor PHP (PID $processId) na porta $Port..." -ForegroundColor Cyan
    if ($process.ProcessName -like 'cmd*') {
      & taskkill.exe /PID $processId /T /F | Out-Null
    } else {
      Stop-Process -Id $processId -ErrorAction Stop
    }
    try {
      Wait-Process -Id $processId -Timeout 5 -ErrorAction SilentlyContinue
    } catch {
      # O processo pode ter sido encerrado antes da espera terminar.
    }
  }

  Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
  Clear-ActiveServerPort
  Write-Host 'Servidor finalizado.' -ForegroundColor Green
}

function Start-ApplicationServer {
  $phpPath = Resolve-PhpExecutable
  $address = "${BindHost}:$Port"

  if (-not (Test-Path $publicPath -PathType Container)) {
    throw "Pasta public nao encontrada em: $publicPath"
  }
  if (-not (Test-Path $routerPath -PathType Leaf)) {
    throw "Router local nao encontrado em: $routerPath"
  }

  New-Item -ItemType Directory -Force -Path $runtimePath, $logPath | Out-Null
  Write-Host "Executavel PHP: $phpPath" -ForegroundColor Green
  Write-Host "Executando em: $root" -ForegroundColor Green
  Write-Host "Executando: $phpPath -S $address -t $publicArgument $routerArgument" -ForegroundColor Cyan

  if ($Background) {
    $activeProcessIds = @(Get-ApplicationProcessIds)
    if ($activeProcessIds.Count -gt 0) {
      throw "Ja existe um servidor local na porta $Port (PID $($activeProcessIds -join ', ')). Use .\scripts\servidor.ps1 finalizar -Port $Port."
    }

    if (Test-Path $pidFile) {
      Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
    }

    $stdoutFile = Join-Path $logPath ("php-server-{0}.out.log" -f $Port)
    $stderrFile = Join-Path $logPath ("php-server-{0}.err.log" -f $Port)
    $safeBasePath = $BasePath.Replace('"', '')
    $environmentBasePath = '/' + $safeBasePath.Trim('/')
    if ($environmentBasePath -eq '/') {
      # O CMD remove a variavel quando recebe valor vazio. A barra impede que
      # a configuracao normalize APP_BASE_PATH para raiz sem depender de valor vazio.
      $environmentBasePath = '/'
    }
    $oldAppEnv = $env:APP_ENV
    $oldAppBasePath = $env:APP_BASE_PATH
    try {
      $env:APP_ENV = 'development'
      # A configuracao local informa o SQL Server; nao existe banco alternativo.
      $env:APP_BASE_PATH = $environmentBasePath
      $process = Start-Process -FilePath $phpPath `
        -ArgumentList @('-S', $address, '-t', $publicArgument, $routerArgument) `
        -WorkingDirectory $root `
        -RedirectStandardOutput $stdoutFile `
        -RedirectStandardError $stderrFile `
        -WindowStyle Hidden `
        -PassThru
    } finally {
      if ($null -eq $oldAppEnv) { Remove-Item Env:APP_ENV -ErrorAction SilentlyContinue } else { $env:APP_ENV = $oldAppEnv }
      if ($null -eq $oldAppBasePath) { Remove-Item Env:APP_BASE_PATH -ErrorAction SilentlyContinue } else { $env:APP_BASE_PATH = $oldAppBasePath }
    }

    Set-Content -Path $pidFile -Value $process.Id -Encoding ASCII
    Save-ActiveServerPort
    Write-Host "Servidor iniciado em segundo plano. PID: $($process.Id)" -ForegroundColor Green
    Write-Host "Logs: $stdoutFile e $stderrFile" -ForegroundColor Gray
    return
  }

  Save-ActiveServerPort
  & $phpPath -S $address -t $publicArgument $routerArgument
  Clear-ActiveServerPort
  Write-Host 'Servidor finalizado.' -ForegroundColor Cyan
}

function Get-ApplicationUrl {
  param([string]$Route = 'login', [string]$HostName = '')

  if ([string]::IsNullOrWhiteSpace($HostName)) { $HostName = $UrlHost }
  $normalizedBasePath = '/' + $BasePath.Trim('/')
  if ($normalizedBasePath -eq '/') { $normalizedBasePath = '' }
  return "http://$HostName`:$Port$normalizedBasePath/index.php?route=$Route"
}

function Wait-ApplicationReady {
  param([string]$Url)

  for ($attempt = 1; $attempt -le 10; $attempt++) {
    try {
      $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 3
      $content = [string]$response.Content
      $contentType = [string]$response.Headers['Content-Type']
      if ($contentType -match 'application/octet-stream') {
        Write-Host 'Atencao: a URL respondeu application/octet-stream. O PHP nao foi interpretado; verifique public/router.php ou FastCGI.' -ForegroundColor Red
        return $false
      }
      if ($content.TrimStart().StartsWith('<?php')) {
        Write-Host 'Atencao: o servidor respondeu o codigo PHP cru. Use o servidor PHP embutido ou configure FastCGI no IIS.' -ForegroundColor Red
        return $false
      }
      Write-Host "Aplicacao respondeu HTTP $($response.StatusCode). Content-Type: $contentType" -ForegroundColor Green
      return $true
    } catch {
      Start-Sleep -Milliseconds 500
    }
  }

  Write-Host "Nao foi possivel confirmar a aplicacao em $Url. Consulte os logs em storage\logs." -ForegroundColor Yellow
  return $false
}

function Open-ApplicationBrowser {
  param([string]$Url)

  Write-Host "Abrindo navegador em $Url" -ForegroundColor Cyan
  Start-Process $Url
}

function Show-DryRun {
  switch ($Acao) {
    'executar' {
      $backgroundText = if ($Background) { ' -Background' } else { '' }
      $browserText = if ($OpenBrowser) { ' -OpenBrowser' } else { '' }
      Write-Host "Executaria: .\scripts\servidor.ps1 executar -BindHost $BindHost -Port $Port -BasePath '$BasePath'$backgroundText$browserText" -ForegroundColor Gray
    }
    'finalizar' {
      Write-Host "Finalizaria o servidor PHP da aplicacao na porta $Port." -ForegroundColor Gray
    }
    'reiniciar' {
      Write-Host "Finalizaria e iniciaria em segundo plano na porta $Port com BasePath '$BasePath'." -ForegroundColor Gray
    }
  }
}

$explicitPort = $PSBoundParameters.ContainsKey('Port') -or ($anoSelecionado -ne '')
$storedActivePort = if ($explicitPort) { 0 } else { Read-ActiveServerPort }
if (-not $explicitPort -and ($storedActivePort -eq 8011 -or $storedActivePort -eq 8012)) {
  # Portas 8011/8012 sao reservadas para as instancias -Ano 2027/2026.
  $storedActivePort = 0
}

if (-not $explicitPort -and $storedActivePort -gt 0) {
  $Port = $storedActivePort
  $pidFile = Join-Path $runtimePath ("php-server-{0}.pid" -f $Port)
  $portPattern = '(?i)(^|\s)-S\s+\S*:' + $Port + '(\s|$)'
}

if ($Acao -eq 'executar' -and -not $DryRun) {
  $runningProcessIds = @(Get-ApplicationProcessIds)
  if ($runningProcessIds.Count -gt 0) {
    Write-Host "Ja existe um servidor local em execucao na porta $Port (PID $($runningProcessIds -join ', '))." -ForegroundColor Yellow
    Write-Host "URL local: $(Get-ApplicationUrl 'login')" -ForegroundColor Green
    return
  }
}

if (($Acao -eq 'executar' -or $Acao -eq 'reiniciar') -and (Get-PortInUse -TargetPort $Port)) {
  $occupiedByApplication = @(Get-ApplicationProcessIds).Count -gt 0
  if (-not $occupiedByApplication) {
    if ($explicitPort) {
      throw "A porta $Port ja esta em uso por $(Get-PortOwnerDescription -TargetPort $Port). Informe outra porta com -Port."
    }

    $originalPort = $Port
    $candidatePort = $Port + 1
    while ($candidatePort -le 65535 -and (($candidatePort -eq 8011 -or $candidatePort -eq 8012) -or (Get-PortInUse -TargetPort $candidatePort))) {
      $candidatePort++
    }
    if ($candidatePort -gt 65535) {
      throw "Nao foi possivel encontrar uma porta livre a partir de $($originalPort + 1)."
    }

    Write-Host "Aviso: a porta $originalPort esta em uso por $(Get-PortOwnerDescription -TargetPort $originalPort). Usando a porta $candidatePort." -ForegroundColor Yellow
    $Port = $candidatePort
    $pidFile = Join-Path $runtimePath ("php-server-{0}.pid" -f $Port)
    $portPattern = '(?i)(^|\s)-S\s+\S*:' + $Port + '(\s|$)'
  }
}

if ($DryRun) {
  Show-DryRun
  return
}

$anoLog = if ($anoSelecionado -ne '') { " | Ano: $anoSelecionado" } else { '' }
Write-Host "Acao: $Acao$anoLog | Host: $BindHost | Porta: $Port | APP_BASE_PATH: '$BasePath'" -ForegroundColor Yellow

switch ($Acao) {
  'executar' {
    $env:APP_ENV = 'development'
    # O SQL Server e obrigatorio tambem no desenvolvimento.
    $env:APP_BASE_PATH = $BasePath
    $environmentAppUrl = Get-ApplicationUrl 'login'
    $readinessUrl = Get-ApplicationUrl 'login' $BindHost
    Write-Host "URL local: $environmentAppUrl" -ForegroundColor Green
    if ($Background) {
      Start-ApplicationServer
      Wait-ApplicationReady $readinessUrl | Out-Null
      if ($OpenBrowser) { Open-ApplicationBrowser $environmentAppUrl }
    } else {
      Write-Host 'Abra essa URL no navegador. Nao abra public/index.php diretamente pelo Explorador.' -ForegroundColor Yellow
      Start-ApplicationServer
    }
  }
  'finalizar' {
    Stop-ApplicationServer
  }
  'reiniciar' {
    Stop-ApplicationServer
    $Background = $true
    $env:APP_ENV = 'development'
    # Mantem a mesma regra da acao executar: servidor.local.php pode selecionar sqlsrv.
    $env:APP_BASE_PATH = $BasePath
    Start-ApplicationServer
    $environmentAppUrl = Get-ApplicationUrl 'login'
    $readinessUrl = Get-ApplicationUrl 'login' $BindHost
    Wait-ApplicationReady $readinessUrl | Out-Null
    Write-Host "Restart concluido. Acesse $environmentAppUrl" -ForegroundColor Green
    if ($OpenBrowser) { Open-ApplicationBrowser $environmentAppUrl }
  }
}
