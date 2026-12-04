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
$indicators = $db->query('SELECT id, nome, unidade_medida, tipo_calculo, tipo_consolidacao, ativo FROM dbo.indicadores ORDER BY CAST(id AS INT)')->fetchAll(PDO::FETCH_ASSOC);
$launches = $db->query('SELECT id, indicador_id, mes, meta_referencia, status, situacao, resultado_calculado FROM dbo.lancamentos ORDER BY CAST(indicador_id AS INT), mes')->fetchAll(PDO::FETCH_ASSOC);
$rulesJson = $db->query("SELECT valor_json FROM dbo.configuracoes WHERE chave = N'regrasIndicadores'")->fetchColumn();
$metasJson = $db->query("SELECT valor_json FROM dbo.configuracoes WHERE chave = N'metas'")->fetchColumn();
$rules = json_decode((string) $rulesJson, true);
$metas = json_decode((string) $metasJson, true);

catalogo_ok(is_array($rules) && count($rules) === 20, 'regrasIndicadores deve conter 20 regras.');
catalogo_ok(is_array($metas) && count($metas) === 240, 'metas deve conter 240 metas mensais.');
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
    30 => 'percentual_execucao_marcos',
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

$launchKeys = array();
foreach ($launches as $launch) {
    $id = (int) $launch['indicador_id'];
    $month = (int) $launch['mes'];
    $launchKeys[$id . '-' . $month] = true;
    catalogo_ok(isset($metasByKey[$id . '-' . $month]), 'Meta ausente para ' . $id . '-' . $month . '.');
    $expectedMeta = $metasByKey[$id . '-' . $month];
    $actualMeta = catalogo_numero($launch['meta_referencia']);
    catalogo_ok($actualMeta !== null && abs($actualMeta - $expectedMeta) <= 0.01, 'Meta divergente no lancamento ' . $launch['id'] . '.');
}

foreach ($indicators as $indicator) {
    $id = (int) $indicator['id'];
    catalogo_ok(in_array($indicator['unidade_medida'], $units, true), 'Unidade invalida no indicador ' . $id . '.');
    catalogo_ok(isset($rulesById[$id]), 'Regra ausente para o indicador ' . $id . '.');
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
    3 => array('mes' => 10, 'metaReferencia' => 3810000, 'dados_entrada' => array('clientesAtivosDigitaisMes' => 3810000)),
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
    13 => array('mes' => 1, 'metaReferencia' => 0.40, 'dados_entrada' => array(
        'mulheresGestorasMes' => 4,
        'totalGestoresMes' => 10,
    )),
    14 => array('mes' => 1, 'metaReferencia' => 0.30, 'dados_entrada' => array(
        'gestoresEnquadradosMes' => 3,
        'totalGestoresMes' => 10,
    )),
    15 => array('mes' => 1, 'metaReferencia' => 0.90, 'dados_entrada' => array(
        'empregadosConcluintesTrilha' => 90,
        'empregadosComFuncao' => 100,
    )),
    16 => array('mes' => 12, 'metaReferencia' => 4, 'dados_entrada' => array(
        'iniciativasApoiadasAcumuladas' => 4,
    )),
    22 => array('mes' => 1, 'metaReferencia' => 13125000, 'dados_entrada' => array(
        'arrecadacaoEcossistemaLotex' => 5000000,
        'arrecadacaoEcossistemaNovosJogos' => 3125000,
        'arrecadacaoEcossistemaCanais' => 2500000,
        'arrecadacaoEcossistemaLoteriasEstaduais' => 1500000,
        'arrecadacaoEcossistemaOutras' => 1000000,
    )),
    24 => array('mes' => 1, 'metaReferencia' => 0.125, 'dados_entrada' => array('percentualExecucao' => 0.125)),
    25 => array('mes' => 12, 'metaReferencia' => 2337500000, 'dados_entrada' => array(
        'arrecadacaoLoteriasTradicionais' => 1000000000,
        'arrecadacaoJogosInstantaneos' => 500000000,
        'arrecadacaoApostasEsportivas' => 437500000,
        'arrecadacaoLoteriasEstaduais' => 250000000,
        'outrasArrecadacoes' => 150000000,
    )),
    26 => array('mes' => 1, 'metaReferencia' => 1558333333.33, 'dados_entrada' => array(
        'arrecadacaoBrutaPrognosticos' => 1600000000,
        'exclusoesAcumuladosEspeciais' => 41666666.67,
    )),
    27 => array('mes' => 1, 'metaReferencia' => 0.125, 'dados_entrada' => array('percentualExecucao' => 0.125)),
    28 => array('mes' => 1, 'metaReferencia' => 0.125, 'dados_entrada' => array('percentualExecucao' => 0.125)),
    29 => array('mes' => 1, 'metaReferencia' => 0.015, 'dados_entrada' => array(
        'conversaoGrupoTratamento' => 0.0203,
        'conversaoGrupoControle' => 0.02,
    )),
    30 => array('mes' => 1, 'metaReferencia' => 0.125, 'dados_entrada' => array('percentualExecucao' => 0.125)),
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
