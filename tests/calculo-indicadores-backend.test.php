<?php
declare(strict_types=1);

require_once __DIR__ . '/../app/services/CalculoIndicadoresService.php';

function backend_calc_ok($condition, $message) {
    if (!$condition) throw new RuntimeException($message);
}

$service = new CalculoIndicadoresService();
$rule7 = array('tipoCalculo'=>'lucro_recorrente_mensal','parametrosCalculo'=>array(
    'metasMensaisPorCompetencia'=>array('2026-01'=>100.0,'2026-02'=>100.0)
));
$january = array('id'=>'j','indicadorId'=>7,'ano'=>2026,'mes'=>1,'competencia'=>'2026-01',
    'camposEntrada'=>array('lucroLiquidoRecorrenteAcumulado'=>130.0),
    'metaReferencia'=>100.0,'resultadoMensal'=>130.0,'resultadoOficialAnual'=>130.0,
    'percentualAtingido'=>1.3,'situacaoCalculada'=>'Atingido');
$february = array('id'=>'f','indicadorId'=>7,'ano'=>2026,'mes'=>2,'competencia'=>'2026-02',
    'camposEntrada'=>array('lucroLiquidoRecorrenteAcumulado'=>250.0),
    'metaReferencia'=>100.0,'resultadoMensal'=>120.0,'resultadoOficialAnual'=>120.0,
    'percentualAtingido'=>1.2,'situacaoCalculada'=>'Atingido');
$valid = $service->validar(array('id'=>7,'tipoCalculo'=>'lucro_recorrente_mensal'),$rule7,$february,array($january,$february));
backend_calc_ok($valid['valido'] === true, 'Lucro mensal correto foi rejeitado.');
$february['resultadoMensal'] = 250.0;
$invalid = $service->validar(array('id'=>7,'tipoCalculo'=>'lucro_recorrente_mensal'),$rule7,$february,array($january,$february));
backend_calc_ok($invalid['valido'] === false, 'Lucro acumulado divergente foi aceito.');
backend_calc_ok(in_array('resultado_calculado',array_column($invalid['divergencias'],'campo'),true),'Divergencia do resultado nao identificada.');

$rule20 = array('tipoCalculo'=>'execucao_acoes_propostas','parametrosCalculo'=>array(
    'totalAcoesPropostas'=>2,'statusQueConta'=>'Publicada/realizada','campoAcao'=>'acao','campoStatus'=>'status',
    'curvaTrimestralAcumulada'=>array('2TRI/2026'=>array('metaAcoesRealizadasAcumuladas'=>1))
));
$launch20 = array('id'=>'20','indicadorId'=>20,'ano'=>2026,'mes'=>6,'competencia'=>'2026-06','trimestre'=>'2TRI/2026',
    'camposEntrada'=>array('acao'=>'relatorio','status'=>'Publicada/realizada'),
    'metaReferencia'=>0.5,'resultadoMensal'=>0.5,'resultadoOficialAnual'=>0.5,
    'percentualAtingido'=>1.0,'situacaoCalculada'=>'Atingido');
$valid20 = $service->validar(array('id'=>20,'tipoCalculo'=>'execucao_acoes_propostas'),$rule20,$launch20,array($launch20));
backend_calc_ok($valid20['valido'] === true, 'Indicador 20 correto foi rejeitado.');

$rule3 = array('indicadorId'=>3,'tipoCalculo'=>'clientes_ativos_digitais','parametrosCalculo'=>array());
$launch3 = array('id'=>'3','indicadorId'=>3,'ano'=>2027,'mes'=>10,'competencia'=>'2027-10',
    'metaReferencia'=>3810000.0,'dados_entrada'=>array(
        'mediaMovel12MesesClientesAtivos'=>3810000,
        'mediaMovel12MesesAnoAnterior'=>3463636,
    ));
$calc3 = $service->calcular(array('id'=>3,'tipoCalculo'=>'clientes_ativos_digitais'),$rule3,$launch3,array());
backend_calc_ok($calc3 !== null && abs($calc3['resultado_calculado'] - 3810000.0) < 0.01, 'Clientes ativos nao calculados.');
backend_calc_ok(abs($calc3['percentual_atingido'] - 1.0) < 0.000001, 'Atingimento de clientes ativos incorreto.');
backend_calc_ok(isset($calc3['variacao_percentual_ano_anterior']) && abs($calc3['variacao_percentual_ano_anterior'] - 0.1) < 0.001, 'Variacao anual de clientes ativos nao calculada.');

$launch3SemAnterior = $launch3;
unset($launch3SemAnterior['dados_entrada']['mediaMovel12MesesAnoAnterior']);
$calc3SemAnterior = null;
try {
    $calc3SemAnterior = $service->calcular(array('id'=>3,'tipoCalculo'=>'clientes_ativos_digitais'),$rule3,$launch3SemAnterior,array());
} catch (Throwable $error) {
    $calc3SemAnterior = null;
}
backend_calc_ok($calc3SemAnterior === null, 'Clientes ativos sem media do ano anterior deveria falhar.');

$rule22 = array(
    'indicadorId'=>22,
    'tipoCalculo'=>'arrecadacao_ecossistema',
    'parametrosCalculo'=>array('camposSomados'=>array(
        'arrecadacaoEcossistemaLotex','arrecadacaoEcossistemaNovosJogos',
        'arrecadacaoEcossistemaCanais','arrecadacaoEcossistemaLoteriasEstaduais',
        'arrecadacaoEcossistemaOutras'
    ))
);
$launch22 = array('id'=>'22','indicadorId'=>22,'ano'=>2027,'mes'=>1,'competencia'=>'2027-01',
    'metaReferencia'=>13125000.0,'dados_entrada'=>array(
        'arrecadacaoEcossistemaLotex'=>5000000,
        'arrecadacaoEcossistemaNovosJogos'=>3125000,
        'arrecadacaoEcossistemaCanais'=>2500000,
        'arrecadacaoEcossistemaLoteriasEstaduais'=>1500000,
        'arrecadacaoEcossistemaOutras'=>1000000
    ));
$calc22 = $service->calcular(array('id'=>22,'tipoCalculo'=>'arrecadacao_ecossistema'),$rule22,$launch22,array());
backend_calc_ok($calc22 !== null && abs($calc22['resultado_calculado'] - 13125000.0) < 0.01, 'Arrecadacao do ecossistema nao calculada.');
backend_calc_ok(abs($calc22['percentual_atingido'] - 1.0) < 0.000001, 'Atingimento do ecossistema incorreto.');

$rule2 = array('indicadorId'=>2,'tipoCalculo'=>'nps_percentuais','parametrosCalculo'=>array());
$launch2 = array('id'=>'2','indicadorId'=>2,'ano'=>2027,'mes'=>1,'competencia'=>'2027-01',
    'metaReferencia'=>61.0,'dados_entrada'=>array('percentualPromotores'=>0.81,'percentualDetratores'=>0.20));
$calc2 = $service->calcular(array('id'=>2,'tipoCalculo'=>'nps_percentuais'),$rule2,$launch2,array());
backend_calc_ok($calc2 !== null && abs($calc2['resultado_calculado'] - 61.0) < 0.01, 'NPS nao calculado.');
backend_calc_ok(abs($calc2['percentual_atingido'] - 1.0) < 0.000001, 'Atingimento do NPS incorreto.');

$rule6 = array('indicadorId'=>6,'tipoCalculo'=>'indice_eficiencia_operacional','parametrosCalculo'=>array());
$launch6 = array('id'=>'6','indicadorId'=>6,'ano'=>2027,'mes'=>1,'competencia'=>'2027-01',
    'metaReferencia'=>0.2355,'dados_entrada'=>array(
        'despesasGeraisAdministrativasMes'=>100.0,
        'despesasServicosPagamentosMes'=>85.5,
        'outrasDespesasOperacionaisMes'=>50.0,
        'receitasOperacionaisMes'=>1100.0,
        'despesasTributosMes'=>100.0
    ));
$calc6 = $service->calcular(array('id'=>6,'tipoCalculo'=>'indice_eficiencia_operacional'),$rule6,$launch6,array());
backend_calc_ok($calc6 !== null && abs($calc6['resultado_calculado'] - 0.2355) < 0.000001, 'IEO nao calculado.');
backend_calc_ok(abs($calc6['percentual_atingido'] - 1.0) < 0.000001, 'Atingimento do IEO incorreto.');

$launch6Better = array('id'=>'6b','indicadorId'=>6,'ano'=>2027,'mes'=>2,'competencia'=>'2027-02',
    'metaReferencia'=>0.2355,'dados_entrada'=>array(
        'despesasGeraisAdministrativasMes'=>99.0,
        'despesasServicosPagamentosMes'=>66.0,
        'outrasDespesasOperacionaisMes'=>33.0,
        'receitasOperacionaisMes'=>1000.0,
        'despesasTributosMes'=>100.0
    ));
$calc6Better = $service->calcular(array('id'=>6,'tipoCalculo'=>'indice_eficiencia_operacional'),$rule6,$launch6Better,array());
backend_calc_ok($calc6Better !== null && abs($calc6Better['resultado_calculado'] - 0.22) < 0.000001, 'IEO melhor nao calculado.');
backend_calc_ok($calc6Better['percentual_atingido'] > 1.0, 'IEO menor que a meta deveria superar 100%.');
backend_calc_ok($calc6Better['situacao'] === 'Atingido', 'IEO menor que a meta deveria estar atingido.');

$rule7 = array('indicadorId'=>7,'tipoCalculo'=>'valor_mensal','parametrosCalculo'=>array());
$launch7 = array('id'=>'7','indicadorId'=>7,'ano'=>2027,'mes'=>1,'competencia'=>'2027-01',
    'metaReferencia'=>128333333.33,'dados_entrada'=>array('lucroLiquidoRecorrenteMes'=>128333333.33));
$calc7 = $service->calcular(array('id'=>7,'tipoCalculo'=>'valor_mensal'),$rule7,$launch7,array());
backend_calc_ok($calc7 !== null && abs($calc7['resultado_calculado'] - 128333333.33) < 0.01, 'Lucro recorrente nao calculado.');
backend_calc_ok(abs($calc7['percentual_atingido'] - 1.0) < 0.000001, 'Atingimento do lucro recorrente incorreto.');

$ratioCases = array(
    array('id'=>13,'numerador'=>'mulheresGestorasMes','denominador'=>'totalGestoresMes','meta'=>0.425,'valor'=>array('mulheresGestorasMes'=>17,'totalGestoresMes'=>40)),
    array('id'=>14,'numerador'=>'gestoresEnquadradosMes','denominador'=>'totalGestoresMes','meta'=>0.35,'valor'=>array('gestoresEnquadradosMes'=>7,'totalGestoresMes'=>20)),
    array('id'=>15,'numerador'=>'empregadosConcluintesTrilha','denominador'=>'empregadosComFuncao','meta'=>0.90,'valor'=>array('empregadosConcluintesTrilha'=>90,'empregadosComFuncao'=>100)),
);
foreach ($ratioCases as $case) {
    $rule = array('indicadorId'=>$case['id'],'tipoCalculo'=>'percentual_direto','parametrosCalculo'=>array(
        'numeradorCampo'=>$case['numerador'],
        'denominadorCampo'=>$case['denominador'],
        'validarNumeradorAteDenominador'=>true,
        'arredondarResultadoAntesAtingimento'=>true,
        'casasDecimaisResultadoPercentual'=>2
    ));
    $launch = array('id'=>(string)$case['id'],'indicadorId'=>$case['id'],'ano'=>2027,'mes'=>1,'competencia'=>'2027-01',
        'metaReferencia'=>$case['meta'],'dados_entrada'=>$case['valor']);
    $calc = $service->calcular(array('id'=>$case['id'],'tipoCalculo'=>'percentual_direto'),$rule,$launch,array());
    backend_calc_ok($calc !== null && abs($calc['resultado_calculado'] - $case['meta']) < 0.000001, 'Percentual direto nao calculado no indicador ' . $case['id'] . '.');
    backend_calc_ok(abs($calc['percentual_atingido'] - 1.0) < 0.000001, 'Atingimento do percentual direto incorreto no indicador ' . $case['id'] . '.');
}

$rule4 = array('indicadorId'=>4,'tipoCalculo'=>'percentual_direto','parametrosCalculo'=>array(
    'numeradorCampo'=>'melhoriasEntreguesAcumuladas',
    'denominadorFixo'=>15,
    'validarNumeradorAteDenominador'=>true,
    'arredondarResultadoAntesAtingimento'=>true,
    'casasDecimaisResultadoPercentual'=>2
));
$launch4 = array('id'=>'4','indicadorId'=>4,'ano'=>2027,'mes'=>1,'competencia'=>'2027-01',
    'metaReferencia'=>0.4,'dados_entrada'=>array('melhoriasEntreguesAcumuladas'=>6));
$calc4 = $service->calcular(array('id'=>4,'tipoCalculo'=>'percentual_direto'),$rule4,$launch4,array());
backend_calc_ok($calc4 !== null && abs($calc4['resultado_calculado'] - 0.4) < 0.000001, 'Melhorias entregues nao calculadas.');
backend_calc_ok(abs($calc4['percentual_atingido'] - 1.0) < 0.000001, 'Atingimento de melhorias incorreto.');

$rule16 = array('indicadorId'=>16,'tipoCalculo'=>'valor_mensal','parametrosCalculo'=>array(
    'campoValor'=>'iniciativasApoiadasAcumuladas'
));
$launch16 = array('id'=>'16','indicadorId'=>16,'ano'=>2027,'mes'=>1,'competencia'=>'2027-01',
    'metaReferencia'=>4.0,'dados_entrada'=>array('iniciativasApoiadasAcumuladas'=>4));
$calc16 = $service->calcular(array('id'=>16,'tipoCalculo'=>'valor_mensal'),$rule16,$launch16,array());
backend_calc_ok($calc16 !== null && abs($calc16['resultado_calculado'] - 4.0) < 0.000001, 'Iniciativas socioambientais nao calculadas.');
backend_calc_ok(abs($calc16['percentual_atingido'] - 1.0) < 0.000001, 'Atingimento socioambiental incorreto.');

$rule26 = array('indicadorId'=>26,'tipoCalculo'=>'arrecadacao_base','parametrosCalculo'=>array());
$launch26 = array('id'=>'26','indicadorId'=>26,'ano'=>2027,'mes'=>1,'competencia'=>'2027-01',
    'metaReferencia'=>1558333333.33,'dados_entrada'=>array(
        'arrecadacaoBrutaPrognosticos'=>1600000000.0,
        'exclusoesAcumuladosEspeciais'=>41666666.67,
        'arrecadacaoBaseAnoAnterior'=>1480416666.66,
    ));
$calc26 = $service->calcular(array('id'=>26,'tipoCalculo'=>'arrecadacao_base'),$rule26,$launch26,array());
backend_calc_ok($calc26 !== null && abs($calc26['resultado_calculado'] - 1558333333.33) < 0.01, 'Arrecadacao de base nao calculada.');
backend_calc_ok(isset($calc26['variacao_percentual_ano_anterior']) && $calc26['variacao_percentual_ano_anterior'] > 0.05, 'Variacao anual da arrecadacao de base nao calculada.');

$rule24 = array('indicadorId'=>24,'tipoCalculo'=>'percentual_execucao_marcos','parametrosCalculo'=>array(
    'marcosPonderados'=>array(
        array('campo'=>'marco1','peso'=>0.75),
        array('campo'=>'marco2','peso'=>0.25),
    ),
));
$launch24 = array('id'=>'24','indicadorId'=>24,'ano'=>2027,'mes'=>6,'competencia'=>'2027-06',
    'metaReferencia'=>0.75,'dados_entrada'=>array('marco1'=>'Sim','marco2'=>'Não'));
$calc24 = $service->calcular(array('id'=>24,'tipoCalculo'=>'percentual_execucao_marcos'),$rule24,$launch24,array());
backend_calc_ok($calc24 !== null && abs($calc24['resultado_calculado'] - 0.75) < 0.000001, 'Marcos ponderados do indicador 24 incorretos.');
backend_calc_ok(abs($calc24['percentual_atingido'] - 1.0) < 0.000001, 'Atingimento dos marcos do indicador 24 incorreto.');

$rule28 = array('indicadorId'=>28,'tipoCalculo'=>'percentual_execucao_marcos','parametrosCalculo'=>array(
    'marcosPonderados'=>array(
        array('campo'=>'m1','peso'=>0.15),
        array('campo'=>'m2','peso'=>0.20),
        array('campo'=>'m3','peso'=>0.15),
        array('campo'=>'m4','peso'=>0.50,'grupo'=>'implantacao'),
        array('campo'=>'m5','peso'=>0.50,'grupo'=>'implantacao'),
    ),
));
$launch28 = array('id'=>'28','indicadorId'=>28,'ano'=>2027,'mes'=>12,'competencia'=>'2027-12',
    'metaReferencia'=>1.0,'dados_entrada'=>array(
        'm1'=>'Sim','m2'=>'Sim','m3'=>'Sim','m4'=>'Sim','m5'=>'Sim',
    ));
$calc28 = $service->calcular(array('id'=>28,'tipoCalculo'=>'percentual_execucao_marcos'),$rule28,$launch28,array());
backend_calc_ok($calc28 !== null && abs($calc28['resultado_calculado'] - 1.0) < 0.000001, 'M4 e M5 nao podem somar mais que 50%.');
$launch28SemBase = $launch28;
$launch28SemBase['dados_entrada'] = array('m1'=>'Não','m2'=>'Não','m3'=>'Não','m4'=>'Sim','m5'=>'Sim');
$calc28SemBase = $service->calcular(array('id'=>28,'tipoCalculo'=>'percentual_execucao_marcos'),$rule28,$launch28SemBase,array());
backend_calc_ok($calc28SemBase !== null && abs($calc28SemBase['resultado_calculado'] - 0.5) < 0.000001, 'M4 ou M5 deveria valer 50% isoladamente.');

$rule30 = array('indicadorId'=>30,'tipoCalculo'=>'eficiencia_processos_ceopl','parametrosCalculo'=>array(
    'universoElegivel'=>10,
    'percentualMinimoPropostas'=>0.5,
    'percentualMinimoImplantacoes'=>0.2,
    'pesoMapeamento'=>0.20,
    'pesoDiagnostico'=>0.25,
    'pesoPropostas'=>0.25,
    'pesoImplantacao'=>0.30,
));
$launch30 = array('id'=>'30','indicadorId'=>30,'ano'=>2027,'mes'=>12,'competencia'=>'2027-12',
    'metaReferencia'=>1.0,'dados_entrada'=>array(
        'processosMapeados'=>10,
        'processosDiagnosticados'=>10,
        'propostasMelhoriaValidadas'=>5,
        'melhoriasImplantadas'=>1,
    ));
$calc30 = $service->calcular(array('id'=>30,'tipoCalculo'=>'eficiencia_processos_ceopl'),$rule30,$launch30,array());
backend_calc_ok($calc30 !== null && abs($calc30['resultado_calculado'] - 1.0) < 0.000001, 'Eficiencia de processos completa deveria ser 100%.');
$launch30Cap = $launch30;
$launch30Cap['dados_entrada'] = array(
    'processosMapeados'=>10,
    'processosDiagnosticados'=>10,
    'propostasMelhoriaValidadas'=>20,
    'melhoriasImplantadas'=>5,
);
$calc30Cap = $service->calcular(array('id'=>30,'tipoCalculo'=>'eficiencia_processos_ceopl'),$rule30,$launch30Cap,array());
backend_calc_ok($calc30Cap !== null && abs($calc30Cap['resultado_calculado'] - 1.0) < 0.000001, 'Limites de 100% por componente nao foram aplicados.');
$launch30Metade = $launch30;
$launch30Metade['dados_entrada'] = array(
    'processosMapeados'=>5,
    'processosDiagnosticados'=>5,
    'propostasMelhoriaValidadas'=>3,
    'melhoriasImplantadas'=>0,
);
$calc30Metade = $service->calcular(array('id'=>30,'tipoCalculo'=>'eficiencia_processos_ceopl'),$rule30,$launch30Metade,array());
backend_calc_ok($calc30Metade !== null && abs($calc30Metade['resultado_calculado'] - (0.20 * 0.5 + 0.25 * 0.5 + 0.25 * 1.0)) < 0.000001, 'Calculo parcial de eficiencia de processos incorreto.');

echo "calculo-indicadores-backend.test.php: ok\n";
