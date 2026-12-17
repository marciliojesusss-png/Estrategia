<?php
declare(strict_types=1);

putenv('APP_ENV=local');
putenv('DB_CONNECTION=sqlsrv');
require_once __DIR__ . '/../app/bootstrap.php';
require_once __DIR__ . '/../app/core/Database.php';
require_once __DIR__ . '/../app/services/CalculoIndicadoresService.php';

function catalogo_ok($condition, $message): void
{
    if (!$condition) throw new RuntimeException($message);
}

function catalogo_numero($value)
{
    if ($value === null || $value === '') return null;
    if (is_numeric($value)) return (float) $value;
    $text = str_replace(array('.', ','), array('', '.'), (string) $value);
    return is_numeric($text) ? (float) $text : null;
}

$database = defined('SQLSERVER_DATABASE') ? SQLSERVER_DATABASE : '';
if ($database !== 'Estrategia_2027') {
    echo "catalogo-2027.test.php: ignorado (banco atual: {$database})\n";
    exit(0);
}

$db = Database::getConnection();
$indicators = $db->query('SELECT id, nome, unidade_apuradora, diretoria_responsavel, unidade_medida, tipo_calculo, tipo_consolidacao, ativo FROM dbo.indicadores ORDER BY CAST(id AS INT)')->fetchAll(PDO::FETCH_ASSOC);
$launches = $db->query('SELECT id, indicador_id, mes, unidade_apuradora, diretoria_responsavel, meta_referencia, status, situacao, resultado_calculado FROM dbo.lancamentos ORDER BY CAST(indicador_id AS INT), mes')->fetchAll(PDO::FETCH_ASSOC);
$rulesJson = $db->query("SELECT valor_json FROM dbo.configuracoes WHERE chave = N'regrasIndicadores'")->fetchColumn();
$metasJson = $db->query("SELECT valor_json FROM dbo.configuracoes WHERE chave = N'metas'")->fetchColumn();
$pluriJson = $db->query("SELECT valor_json FROM dbo.configuracoes WHERE chave = N'metasPlurianuais'")->fetchColumn();
$unidadesJson = $db->query("SELECT valor_json FROM dbo.configuracoes WHERE chave = N'unidades'")->fetchColumn();
$rules = json_decode((string) $rulesJson, true);
$metas = json_decode((string) $metasJson, true);
$pluri = json_decode((string) $pluriJson, true);
$unidades = json_decode((string) $unidadesJson, true);

catalogo_ok(is_array($rules) && count($rules) === 20, 'regrasIndicadores deve conter 20 regras.');
catalogo_ok(is_array($metas) && count($metas) === 240, 'metas deve conter 240 metas mensais.');
catalogo_ok(is_array($pluri) && count($pluri) === 100, 'metasPlurianuais deve conter 100 registros.');
catalogo_ok(is_array($unidades) && count($unidades) >= 15, 'unidades deve conter as unidades preenchedoras do consolidado.');
$unidadesPorSigla = array();
foreach ($unidades as $unidade) {
    $sigla = strtoupper((string) ($unidade['sigla'] ?? ''));
    if ($sigla !== '') $unidadesPorSigla[$sigla] = $unidade;
}
foreach (array('SUCOL', 'SUNEG', 'DILOT', 'SUCTF', 'SURCI', 'SULOT') as $sigla) {
    catalogo_ok(isset($unidadesPorSigla[$sigla]) && !empty($unidadesPorSigla[$sigla]['ativo']), 'Unidade preenchedora ausente ou inativa: ' . $sigla . '.');
}
catalogo_ok(!isset($unidadesPorSigla['GELOF']), 'GELOF nao deve permanecer como unidade apuradora; o preenchimento e da SUCTF.');
$activeGroups = $db->query("SELECT codigo, tipo_escopo, escopo_referencia FROM dbo.grupos_preenchimento WHERE ativo = 1 ORDER BY codigo")->fetchAll(PDO::FETCH_ASSOC);
$activeGroupCodes = array_map(function ($group) { return (string) $group['codigo']; }, $activeGroups);
$expectedGroupCodes = array('DILOT', 'SUCOL', 'SUCTF', 'SULOT', 'SUNEG', 'SURCI');
catalogo_ok($activeGroupCodes === $expectedGroupCodes, 'Grupos ativos de preenchimento devem refletir as unidades preenchedoras de 2027.');
foreach ($activeGroups as $group) {
    catalogo_ok($group['tipo_escopo'] === 'UNIDADE' && $group['escopo_referencia'] === $group['codigo'], 'Grupo de preenchimento deve ter escopo UNIDADE igual ao codigo: ' . $group['codigo'] . '.');
}
$unidadesPreenchedoras = array(
    3 => 'SUCOL', 2 => 'SUCOL', 26 => 'SUCOL', 25 => 'SUCOL', 16 => 'SUCOL', 29 => 'SUCOL',
    24 => 'SUNEG', 22 => 'SUNEG', 27 => 'SUNEG',
    12 => 'DILOT', 15 => 'DILOT',
    7 => 'SUCTF', 6 => 'SUCTF', 13 => 'SUCTF', 14 => 'SUCTF',
    18 => 'SURCI', 31 => 'SURCI',
    4 => 'SULOT', 28 => 'SULOT', 30 => 'SULOT',
);
$diretoriasHomologadoras = array(
    'DILOT' => 'DILOT',
    'SUCOL' => 'DICOT',
    'SULOT' => 'DICOT',
    'SUNEG' => 'DICOT',
    'SUCTF' => 'DIFIR',
    'SURCI' => 'DICRI',
);
catalogo_ok(count($indicators) === 20, 'O catalogo 2027 deve conter 20 indicadores.');
catalogo_ok(count($launches) === 240, 'O catalogo 2027 deve conter 240 lancamentos.');

$automatic = array(
    2 => 'nps_percentuais',
    3 => 'clientes_ativos_digitais',
    4 => 'percentual_direto',
    6 => 'indice_eficiencia_operacional',
    7 => 'valor_mensal',
    13 => 'percentual_direto',
    14 => 'percentual_direto',
    15 => 'percentual_direto',
    16 => 'valor_mensal',
    22 => 'arrecadacao_ecossistema',
    24 => 'percentual_execucao_marcos',
    25 => 'soma_arrecadacao_total',
    26 => 'arrecadacao_base',
    27 => 'percentual_execucao_marcos',
    28 => 'percentual_execucao_marcos',
    29 => 'taxa_conversao_push',
    30 => 'eficiencia_processos_ceopl',
    31 => 'percentual_conclusao_iniciativas',
);
$units = array('moeda', 'percentual', 'inteiro', 'pontos');
$rulesById = array();
foreach ($rules as $rule) {
    $id = (int) ($rule['indicadorId'] ?? 0);
    catalogo_ok($id > 0, 'Regra sem indicadorId.');
    catalogo_ok(!isset($rulesById[$id]), 'Regra duplicada para o indicador ' . $id . '.');
    $rulesById[$id] = $rule;
}

$metasByKey = array();
foreach ($metas as $meta) {
    $id = (int) ($meta['indicadorId'] ?? 0);
    $month = (int) ($meta['mes'] ?? 0);
    catalogo_ok($id > 0 && $month >= 1 && $month <= 12, 'Meta mensal invalida.');
    $metasByKey[$id . '-' . $month] = catalogo_numero($meta['metaMensal'] ?? null);
}
$catalogoPerto = function ($actual, $expected, $tolerance, $message): void {
    catalogo_ok($actual !== null && abs((float) $actual - (float) $expected) <= $tolerance, $message);
};
$catalogoPerto($metasByKey['22-1'], 16666666.67, 0.01, 'Meta mensal do ecossistema divergente.');
$catalogoPerto($metasByKey['25-1'], 2370000000, 0.01, 'Meta mensal da arrecadacao total divergente.');
$catalogoPerto($metasByKey['13-1'], 0.425, 0.0000001, 'Meta de mulheres gestoras divergente.');
$catalogoPerto($metasByKey['14-1'], 0.35, 0.0000001, 'Meta de diversidade divergente.');
foreach (array(1 => 0.0666666667, 4 => 0.2, 7 => 0.2666666667, 10 => 0.4) as $month => $expected) {
    $catalogoPerto($metasByKey['4-' . $month], $expected, 0.0000001, 'Curva trimestral do Aprimoramento divergente no mes ' . $month . '.');
}
$catalogoPerto($metasByKey['24-6'], 0.75, 0.0000001, 'Curva semestral de Inovacao em TI divergente no 1S.');
$catalogoPerto($metasByKey['24-12'], 1.0, 0.0000001, 'Curva semestral de Inovacao em TI divergente no 2S.');
$pluriByKey = array();
foreach ($pluri as $item) {
    $pluriByKey[(int) $item['indicadorId'] . '-' . (int) $item['ano']] = $item;
}
foreach (array(2028 => 64, 2029 => 66, 2030 => 68, 2031 => 70) as $year => $expected) {
    $catalogoPerto($pluriByKey['12-' . $year]['metaAnualValor'] ?? null, $expected, 0.0000001, 'Plurianual de Clima divergente em ' . $year . '.');
}
$catalogoPerto($pluriByKey['22-2027']['metaAnualValor'] ?? null, 200000000, 0.01, 'Plurianual do Ecossistema divergente em 2027.');
$catalogoPerto($pluriByKey['22-2028']['metaAnualValor'] ?? null, 220000000, 0.01, 'Plurianual do Ecossistema divergente em 2028.');
$catalogoPerto($pluriByKey['25-2027']['metaAnualValor'] ?? null, 28440000000, 0.01, 'Plurianual da Arrecadacao Total divergente em 2027.');
catalogo_ok(($rulesById[22]['nome'] ?? '') === 'Arrecadação Gerada com o Ecossistema', 'Nome oficial do indicador 22 divergente.');

$launchKeys = array();
foreach ($launches as $launch) {
    $id = (int) $launch['indicador_id'];
    $month = (int) $launch['mes'];
    $launchKeys[$id . '-' . $month] = true;
    catalogo_ok(isset($metasByKey[$id . '-' . $month]), 'Meta ausente para ' . $id . '-' . $month . '.');
    $expectedMeta = $metasByKey[$id . '-' . $month];
    $actualMeta = catalogo_numero($launch['meta_referencia']);
    catalogo_ok($actualMeta !== null && abs($actualMeta - $expectedMeta) <= 0.01, 'Meta divergente no lancamento ' . $launch['id'] . '.');
    catalogo_ok((string) ($launch['unidade_apuradora'] ?? '') === $unidadesPreenchedoras[$id], 'Unidade preenchedora divergente no lancamento ' . $launch['id'] . '.');
    $expectedBoard = $diretoriasHomologadoras[$unidadesPreenchedoras[$id]];
    catalogo_ok((string) ($launch['diretoria_responsavel'] ?? '') === $expectedBoard, 'Unidade homologadora divergente no lancamento ' . $launch['id'] . '.');
}

foreach ($indicators as $indicator) {
    $id = (int) $indicator['id'];
    catalogo_ok(in_array($indicator['unidade_medida'], $units, true), 'Unidade invalida no indicador ' . $id . '.');
    catalogo_ok(isset($rulesById[$id]), 'Regra ausente para o indicador ' . $id . '.');
    catalogo_ok((string) $indicator['unidade_apuradora'] === $unidadesPreenchedoras[$id], 'Unidade preenchedora divergente no indicador ' . $id . '.');
    catalogo_ok((string) $indicator['diretoria_responsavel'] === $diretoriasHomologadoras[$unidadesPreenchedoras[$id]], 'Unidade homologadora divergente no indicador ' . $id . '.');
    $rule = $rulesById[$id];
    $expectedType = $automatic[$id] ?? 'manual_homologado';
    catalogo_ok($indicator['tipo_calculo'] === $expectedType, 'Tipo de calculo divergente no indicador ' . $id . '.');
    catalogo_ok(($rule['tipoCalculo'] ?? '') === $expectedType, 'Tipo da regra divergente no indicador ' . $id . '.');
    catalogo_ok(($rule['unidadeMedida'] ?? '') === $indicator['unidade_medida'], 'Unidade da regra divergente no indicador ' . $id . '.');
    $fields = $rule['camposEntrada'] ?? array();
    catalogo_ok(is_array($fields) && count($fields) > 0, 'Regra sem campos de entrada no indicador ' . $id . '.');
    $names = array();
    foreach ($fields as $field) {
        $name = $field['nome'] ?? '';
        catalogo_ok($name !== '', 'Campo sem nome no indicador ' . $id . '.');
        catalogo_ok(!isset($names[$name]), 'Campo duplicado no indicador ' . $id . ': ' . $name . '.');
        $names[$name] = true;
    }
    catalogo_ok(isset($names['observacaoArea']), 'Campo observacaoArea ausente no indicador ' . $id . '.');
}

$fixtures = array(
    2 => array('mes' => 1, 'metaReferencia' => 61, 'dados_entrada' => array(
        'percentualPromotores' => 0.81,
        'percentualDetratores' => 0.20,
    )),
    3 => array('mes' => 10, 'metaReferencia' => 3810000, 'dados_entrada' => array(
        'mediaMovel12MesesClientesAtivos' => 3810000,
        'mediaMovel12MesesAnoAnterior' => 3463636,
    )),
    4 => array('mes' => 12, 'metaReferencia' => 0.40, 'dados_entrada' => array(
        'melhoriasEntreguesAcumuladas' => 6,
    )),
    6 => array('mes' => 1, 'metaReferencia' => 0.2355, 'dados_entrada' => array(
        'despesasGeraisAdministrativasMes' => 100,
        'despesasServicosPagamentosMes' => 85.5,
        'outrasDespesasOperacionaisMes' => 50,
        'receitasOperacionaisMes' => 1100,
        'despesasTributosMes' => 100,
    )),
    7 => array('mes' => 1, 'metaReferencia' => 128333333.33, 'dados_entrada' => array(
        'lucroLiquidoRecorrenteMes' => 128333333.33,
    )),
    13 => array('mes' => 1, 'metaReferencia' => 0.425, 'dados_entrada' => array(
        'mulheresGestorasMes' => 17,
        'totalGestoresMes' => 40,
    )),
    14 => array('mes' => 1, 'metaReferencia' => 0.35, 'dados_entrada' => array(
        'gestoresEnquadradosMes' => 7,
        'totalGestoresMes' => 20,
    )),
    15 => array('mes' => 1, 'metaReferencia' => 0.90, 'dados_entrada' => array(
        'empregadosConcluintesTrilha' => 90,
        'empregadosComFuncao' => 100,
    )),
    16 => array('mes' => 12, 'metaReferencia' => 4, 'dados_entrada' => array(
        'iniciativasApoiadasAcumuladas' => 4,
    )),
    22 => array('mes' => 1, 'metaReferencia' => 16666666.67, 'dados_entrada' => array(
        'arrecadacaoEcossistemaLotex' => 6666666.67,
        'arrecadacaoEcossistemaNovosJogos' => 4166666.67,
        'arrecadacaoEcossistemaCanais' => 2500000.00,
        'arrecadacaoEcossistemaLoteriasEstaduais' => 1666666.66,
        'arrecadacaoEcossistemaOutras' => 1666666.67,
    )),
    24 => array('mes' => 6, 'metaReferencia' => 0.75, 'dados_entrada' => array(
        'marco1SemestrePlataformaProdutoNovo' => 'Sim',
        'marco2SemestreMigracaoProduto' => 'Não',
    )),
    25 => array('mes' => 12, 'metaReferencia' => 2370000000, 'dados_entrada' => array(
        'arrecadacaoLoteriasTradicionais' => 1000000000,
        'arrecadacaoJogosInstantaneos' => 500000000,
        'arrecadacaoApostasEsportivas' => 437500000,
        'arrecadacaoLoteriasEstaduais' => 250000000,
        'outrasArrecadacoes' => 182500000,
    )),
    26 => array('mes' => 1, 'metaReferencia' => 1558333333.33, 'dados_entrada' => array(
        'arrecadacaoBrutaPrognosticos' => 1600000000,
        'exclusoesAcumuladosEspeciais' => 41666666.67,
        'arrecadacaoBaseAnoAnterior' => 1480416666.66,
    )),
    27 => array('mes' => 12, 'metaReferencia' => 1.0, 'dados_entrada' => array(
        'marcoContratacaoParceriaOportunidade' => 'Sim',
    )),
    28 => array('mes' => 12, 'metaReferencia' => 1.0, 'dados_entrada' => array(
        'marcoM1PesquisaReferenciasConcluida' => 'Sim',
        'marcoM2DiagnosticoConcluido' => 'Sim',
        'marcoM3OportunidadesPriorizadas' => 'Sim',
        'marcoM4MelhoriasImplantadas' => 'Sim',
        'marcoM5NovoApp' => 'Não',
    )),
    29 => array('mes' => 1, 'metaReferencia' => 0.015, 'dados_entrada' => array(
        'conversaoGrupoTratamento' => 0.0203,
        'conversaoGrupoControle' => 0.02,
    )),
    30 => array('mes' => 12, 'metaReferencia' => 1.0, 'dados_entrada' => array(
        'processosMapeados' => 10,
        'processosDiagnosticados' => 10,
        'propostasMelhoriaValidadas' => 5,
        'melhoriasImplantadas' => 1,
    )),
    31 => array('mes' => 1, 'metaReferencia' => 0.75, 'dados_entrada' => array(
        'iniciativasConcluidas' => 6,
        'iniciativasMapeadas' => 8,
    )),
);

$calculator = new CalculoIndicadoresService();
foreach ($automatic as $id => $type) {
    catalogo_ok(isset($fixtures[$id]), 'Fixture ausente para o indicador ' . $id . '.');
    $fixture = $fixtures[$id];
    $launch = array(
        'id' => 'catalogo-' . $id,
        'indicadorId' => $id,
        'ano' => 2027,
        'mes' => $fixture['mes'],
        'competencia' => sprintf('2027-%02d', $fixture['mes']),
        'metaReferencia' => $fixture['metaReferencia'],
        'dados_entrada' => $fixture['dados_entrada'],
    );
    $result = $calculator->calcular(
        array('id' => $id, 'tipoCalculo' => $type),
        $rulesById[$id],
        $launch,
        array()
    );
    catalogo_ok(is_array($result), 'Calculo nulo no indicador ' . $id . '.');
    $percentual = $result['percentual_atingido'];
    catalogo_ok($percentual !== null && abs((float) $percentual - 1.0) <= 0.000001, 'Atingimento divergente no indicador ' . $id . '.');
    catalogo_ok($result['situacao'] === 'Atingido', 'Situacao divergente no indicador ' . $id . '.');
}

echo "catalogo-2027.test.php: ok (20 indicadores, 240 lancamentos, 18 calculos automaticos)\n";
