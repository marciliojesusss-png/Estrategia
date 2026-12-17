<?php
declare(strict_types=1);

/**
 * Carga fictícia do ciclo 2027 para testes da aplicação.
 *
 * ATENÇÃO: este script grava somente no banco Estrategia_2027.
 * Ele recusa executar em qualquer outro banco. Use --force para substituir
 * uma carga fictícia anterior; isso apaga homologações, snapshots e resultados
 * existentes no ciclo 2027.
 *
 * Uso:
 *   php database/sqlserver/2027/seed-dados-ficticios-2027.php
 *   php database/sqlserver/2027/seed-dados-ficticios-2027.php --force
 */

putenv('APP_ENV=local');
putenv('APP_ANO_REFERENCIA=2027');
putenv('DB_CONNECTION=sqlsrv');
putenv('SQLSERVER_DATABASE=Estrategia_2027');
putenv('DB_DATABASE=Estrategia_2027');

require_once __DIR__ . '/../../../app/bootstrap.php';
require_once __DIR__ . '/../../../app/core/Database.php';
require_once __DIR__ . '/../../../app/services/CalculoIndicadoresService.php';

if (!defined('SQLSERVER_DATABASE') || SQLSERVER_DATABASE !== 'Estrategia_2027') {
    fwrite(STDERR, "Este script so pode ser executado no banco Estrategia_2027.\n");
    exit(1);
}

$force = in_array('--force', $argv ?? array(), true);
$db = Database::getConnection();

$existing = (int) $db->query("SELECT COUNT(*) FROM dbo.lancamentos WHERE resultado_calculado IS NOT NULL OR status <> N'Não iniciado'")->fetchColumn();
if ($existing > 0 && !$force) {
    fwrite(STDERR, "O banco 2027 ja possui dados. Execute com --force para substituir a carga ficticia.\n");
    exit(2);
}

$indicators = $db->query("SELECT id, nome, plano, pilar, unidade_apuradora, diretoria_responsavel FROM dbo.indicadores WHERE ativo = 1 ORDER BY CAST(id AS INT)")->fetchAll();
$rulesJson = $db->query("SELECT valor_json FROM dbo.configuracoes WHERE chave = N'regrasIndicadores'")->fetchColumn();
$rules = json_decode((string) $rulesJson, true);
$metasJson = $db->query("SELECT valor_json FROM dbo.configuracoes WHERE chave = N'metas'")->fetchColumn();
$metas = json_decode((string) $metasJson, true);

if (!is_array($rules) || count($rules) !== 20 || !is_array($metas)) {
    fwrite(STDERR, "Catalogo 2027 incompleto: regras ou metas ausentes.\n");
    exit(3);
}

$rulesById = array();
foreach ($rules as $rule) {
    $rulesById[(int) $rule['indicadorId']] = $rule;
}

$metasByKey = array();
foreach ($metas as $meta) {
    $key = (int) $meta['indicadorId'] . '-' . (int) $meta['mes'];
    $metasByKey[$key] = (float) str_replace(',', '.', (string) $meta['metaMensal']);
}

$launches = $db->query("SELECT id, indicador_id, mes, meta_referencia FROM dbo.lancamentos WHERE ano = 2027 ORDER BY CAST(indicador_id AS INT), mes")->fetchAll();
$launchByKey = array();
foreach ($launches as $launch) {
    $launchByKey[(int) $launch['indicador_id'] . '-' . (int) $launch['mes']] = $launch;
}

$unitUser = array(
    // Unidades preenchedoras vinculadas em 13-vincula-unidades-preenchedoras-2027.sql.
    'SUCOL' => 'TESTE_DICOT',
    'SUNEG' => 'TESTE_DICOT',
    'SULOT' => 'TESTE_DICOT',
    'DILOT' => 'TESTE_DILOT',
    'SUCTF' => 'TESTE_SUCTF',
    'SURCI' => 'TESTE_DICOT',
    // Chaves legadas do MVP, mantidas para bases anteriores à vinculação.
    'UAP-CLIENTES-MVP' => 'TESTE_MVP_CLIENTES',
    'UAP-COMERCIAL-MVP' => 'TESTE_MVP_COMERCIAL',
    'UAP-ECOSSISTEMA-MVP' => 'TESTE_MVP_ECOSSISTEMA',
    'UAP-INTEGRIDADE-MVP' => 'TESTE_MVP_INTEGRIDADE',
    'UAP-OPERACOES-MVP' => 'TESTE_MVP_OPERACOES',
    'UAP-PESSOAS-MVP' => 'TESTE_MVP_PESSOAS',
    'UAP-TECNOLOGIA-MVP' => 'TESTE_MVP_TECNOLOGIA',
);
$directorateHomologator = array(
    'DIFIR' => 'C161443',
    'DICOT' => 'TESTE_MVP_HOM_RESULTADO',
    'DILOT' => 'TESTE_MVP_HOM_PESSOAS',
    'DICRI' => 'TESTE_MVP_HOM_INTEGRIDADE',
    // Chaves legadas do MVP, mantidas para bases anteriores à vinculação das homologadoras.
    'DIR-MERCADO-MVP' => 'TESTE_MVP_HOM_MERCADO',
    'DIR-RESULTADO-MVP' => 'TESTE_MVP_HOM_RESULTADO',
    'DIR-PESSOAS-MVP' => 'TESTE_MVP_HOM_PESSOAS',
    'DIR-INTEGRIDADE-MVP' => 'TESTE_MVP_HOM_INTEGRIDADE',
);

$factors = array(0.94, 1.02, 0.97, 1.05, 0.99, 1.03, 0.96, 1.01, 1.04, 0.98, 1.02, 1.00);
$improvements = array(0, 0, 1, 1, 2, 3, 3, 3, 4, 4, 5, 6);
$initiatives = array(0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 4, 4);
$wlaCompleted = array(5, 6, 6, 6, 6, 6, 7, 6, 7, 6, 7, 8);
$gptwScores = array(60, 61, 62, 63, 64, 63, 62, 61, 63, 64, 63, 62);

function formatoDecimal($valor)
{
    if ($valor === null || $valor === '') return null;
    if (!is_numeric($valor)) return (string) $valor;
    $numero = (float) $valor;
    $escala = abs($numero) >= 10000 ? 2 : 12;
    $formatado = number_format($numero, $escala, '.', '');
    $formatado = rtrim(rtrim($formatado, '0'), '.');
    return $formatado === '-0' ? '0' : $formatado;
}

function buildInputs(int $id, int $month, float $meta, array $factors, array $improvements, array $initiatives, array $wlaCompleted): array
{
    $factor = $factors[($month - 1) % 12];
    $inputs = array();

    if ($id === 2) {
        $desired = round($meta * $factor, 2);
        $detratores = 0.20;
        $promotores = min(1.0, max(0.0, $desired / 100 + $detratores));
        return array(
            'percentualPromotores' => $promotores,
            'percentualDetratores' => $detratores,
            'dataBasePesquisa' => '2027-12-31',
            'fontePesquisa' => 'Pesquisa ficticia de teste',
        );
    }

    if ($id === 3) {
        return array(
            'mediaMovel12MesesClientesAtivos' => (int) round($meta * $factor),
            'mediaMovel12MesesAnoAnterior' => (int) round($meta * 0.92),
            'dataBaseApuracao' => '2027-12-31',
        );
    }

    if ($id === 4) {
        return array('melhoriasEntreguesAcumuladas' => $improvements[$month - 1]);
    }

    if ($id === 6) {
        $desired = round($meta * $factor, 6);
        $receitas = 1000000000.00;
        $tributos = 100000000.00;
        $denominador = $receitas - $tributos;
        $despesas = round($desired * $denominador, 2);
        $ga = round($despesas * 0.45, 2);
        $servicos = round($despesas * 0.30, 2);
        $outras = round($despesas - $ga - $servicos, 2);
        return array(
            'despesasGeraisAdministrativasMes' => $ga,
            'despesasServicosPagamentosMes' => $servicos,
            'outrasDespesasOperacionaisMes' => $outras,
            'receitasOperacionaisMes' => $receitas,
            'despesasTributosMes' => $tributos,
        );
    }

    if ($id === 7) {
        return array('lucroLiquidoRecorrenteMes' => round($meta * $factor, 2));
    }

    if ($id === 13 || $id === 14) {
        $total = 100;
        $numerador = (int) max(0, min($total, round($meta * $factor * $total)));
        return array(
            $id === 13 ? 'mulheresGestorasMes' : 'gestoresEnquadradosMes' => $numerador,
            'totalGestoresMes' => $total,
            'dataBaseApuracao' => '2027-12-31',
        );
    }

    if ($id === 15) {
        $total = 1000;
        $numerador = (int) max(0, min($total, round($meta * $factor * $total)));
        return array(
            'empregadosConcluintesTrilha' => $numerador,
            'empregadosComFuncao' => $total,
            'dataBaseApuracao' => '2027-12-31',
        );
    }

    if ($id === 16) {
        return array(
            'iniciativasApoiadasAcumuladas' => $initiatives[$month - 1],
            'descricaoIniciativas' => 'Iniciativas ficticias de teste',
        );
    }

    if ($id === 22) {
        $total = round($meta * $factor, 2);
        $values = array(
            'arrecadacaoEcossistemaLotex' => round($total * 0.40, 2),
            'arrecadacaoEcossistemaNovosJogos' => round($total * 0.25, 2),
            'arrecadacaoEcossistemaCanais' => round($total * 0.15, 2),
            'arrecadacaoEcossistemaLoteriasEstaduais' => round($total * 0.10, 2),
        );
        $values['arrecadacaoEcossistemaOutras'] = round($total - array_sum($values), 2);
        return $values;
    }

    if ($id === 24) {
        return array(
            'marco1SemestrePlataformaProdutoNovo' => $month >= 6 ? 'Sim' : 'Não',
            'marco2SemestreMigracaoProduto' => $month >= 11 ? 'Sim' : 'Não',
        );
    }

    if ($id === 25) {
        $total = round($meta * $factor, 2);
        $values = array(
            'arrecadacaoLoteriasTradicionais' => round($total * 0.42, 2),
            'arrecadacaoJogosInstantaneos' => round($total * 0.20, 2),
            'arrecadacaoApostasEsportivas' => round($total * 0.18, 2),
            'arrecadacaoLoteriasEstaduais' => round($total * 0.10, 2),
        );
        $values['outrasArrecadacoes'] = round($total - array_sum($values), 2);
        return $values;
    }

    if ($id === 26) {
        $desired = round($meta * $factor, 2);
        $bruta = round($desired * 1.03, 2);
        return array(
            'arrecadacaoBrutaPrognosticos' => $bruta,
            'exclusoesAcumuladosEspeciais' => round($bruta - $desired, 2),
            'arrecadacaoBaseAnoAnterior' => round($meta * 0.95, 2),
        );
    }

    if ($id === 27) {
        return array('marcoContratacaoParceriaOportunidade' => $month >= 9 ? 'Sim' : 'Não');
    }

    if ($id === 28) {
        return array(
            'marcoM1PesquisaReferenciasConcluida' => $month >= 2 ? 'Sim' : 'Não',
            'marcoM2DiagnosticoConcluido' => $month >= 4 ? 'Sim' : 'Não',
            'marcoM3OportunidadesPriorizadas' => $month >= 6 ? 'Sim' : 'Não',
            'marcoM4MelhoriasImplantadas' => $month >= 9 ? 'Sim' : 'Não',
            'marcoM5NovoApp' => 'Não',
        );
    }

    if ($id === 30) {
        $mapped = array(1, 2, 3, 4, 5, 6, 7, 8, 10, 10, 10, 10);
        $diagnosed = array(0, 1, 2, 3, 4, 5, 6, 7, 10, 10, 10, 10);
        $proposals = array(0, 0, 0, 0, 1, 2, 2, 3, 5, 5, 5, 5);
        $implemented = array(0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1);
        return array(
            'processosMapeados' => $mapped[$month - 1],
            'processosDiagnosticados' => $diagnosed[$month - 1],
            'propostasMelhoriaValidadas' => $proposals[$month - 1],
            'melhoriasImplantadas' => $implemented[$month - 1],
        );
    }

    if ($id === 29) {
        $control = 0.02;
        $desired = $meta * $factor;
        return array(
            'conversaoGrupoTratamento' => round($control * (1 + $desired), 6),
            'conversaoGrupoControle' => $control,
        );
    }

    if ($id === 31) {
        return array(
            'iniciativasConcluidas' => $wlaCompleted[$month - 1],
            'iniciativasMapeadas' => 8,
        );
    }

    return $inputs;
}

$db->beginTransaction();
try {
    $db->exec("DELETE FROM dbo.lancamentos_resultados_homologados");
    $db->exec("DELETE FROM dbo.homologacoes");
    $db->exec("DELETE FROM dbo.auditoria WHERE entidade_id LIKE N'2027-%' OR entidade_id = N'seed-2027'");
    $db->exec("UPDATE dbo.lancamentos SET dados_entrada_json = N'[]', resultado_calculado = NULL, resultado_oficial = NULL, percentual_atingido = NULL, situacao = N'Sem dados', status = N'Não iniciado', observacao_unidade = NULL, referencia_evidencia = NULL, evidencia_id = NULL, versao_atual = 1, usuario_responsavel = NULL, updated_at = CONVERT(NVARCHAR(40), SYSDATETIME(), 126) WHERE ano = 2027");

    $update = $db->prepare("UPDATE dbo.lancamentos SET dados_entrada_json = :dados, resultado_calculado = :calculado, resultado_oficial = :oficial, percentual_atingido = :percentual, situacao = :situacao, status = :status, observacao_unidade = :observacao, versao_atual = 1, usuario_responsavel = :usuario, updated_at = :updated WHERE id = :id");
    $insertHomologation = $db->prepare("INSERT INTO dbo.homologacoes (id, lancamento_id, acao, status_anterior, status_novo, justificativa, usuario, perfil_usuario, data_acao, created_at) VALUES (:id, :lancamento, :acao, :anterior, :novo, :justificativa, :usuario, :perfil, :data, :created)");
    $insertSnapshot = $db->prepare("INSERT INTO dbo.lancamentos_resultados_homologados (lancamento_id, versao_lancamento, indicador_id, competencia, meta_oficial, resultado_calculado, resultado_oficial, percentual_atingido, situacao, origem_resultado, versao_formula, detalhes_json, homologado_por, homologado_em, created_at) VALUES (:lancamento, 1, :indicador, :competencia, :meta, :calculado, :oficial, :percentual, :situacao, :origem, :versao, :detalhes, :homologador, :homologado_em, :created)");
    $insertAudit = $db->prepare("INSERT INTO dbo.auditoria (id, entidade, entidade_id, acao, descricao, dados_anteriores_json, dados_novos_json, usuario, perfil_usuario, data_acao, created_at) VALUES (:id, N'homologacoes', :lancamento, N'homologacao_lancamento', N'Carga ficticia para testes da aplicacao', NULL, :dados, :usuario, N'Diretoria Homologadora', :data, :created)");

    $calculator = new CalculoIndicadoresService();
    $counts = array('homologados' => 0, 'enviados' => 0, 'preenchimento' => 0, 'nao_iniciados' => 0, 'snapshots' => 0);

    foreach ($indicators as $indicator) {
        $id = (int) $indicator['id'];
        $rule = $rulesById[$id] ?? null;
        if (!is_array($rule)) {
            throw new RuntimeException('Regra ausente para o indicador ' . $id . '.');
        }
        $unitUserMatricula = $unitUser[$indicator['unidade_apuradora']] ?? 'TESTE_MVP_COMERCIAL';
        $homologator = $directorateHomologator[$indicator['diretoria_responsavel']] ?? 'TESTE_MVP_HOM_RESULTADO';

        for ($month = 1; $month <= 12; $month++) {
            $launch = $launchByKey[$id . '-' . $month] ?? null;
            if (!$launch) {
                throw new RuntimeException('Competencia ausente: ' . $id . '-' . $month . '.');
            }
            $launchId = (string) $launch['id'];
            $meta = (float) $launch['meta_referencia'];

            if ($month === 12) {
                $counts['nao_iniciados']++;
                continue;
            }

            $status = $month <= 9 ? 'Homologado' : ($month === 10 ? 'Enviado para homologacao' : 'Em preenchimento');
            $inputs = array();
            $calculado = null;
            $oficial = null;
            $percentual = null;
            $situacao = 'Sem dados';
            $origem = 'manual_homologado';

            if ($id === 12) {
                $calculado = (float) $gptwScores[$month - 1];
                $oficial = $calculado;
                $percentual = $meta > 0 ? $calculado / $meta : null;
                $situacao = $percentual !== null && $percentual >= 1 ? 'Atingido' : 'Abaixo da meta';
            } elseif ($id === 18) {
                $calculado = $month < 7 ? 2.0 : 3.0;
                $oficial = $calculado;
                $percentual = $meta > 0 ? $calculado / $meta : null;
                $situacao = $percentual !== null && $percentual >= 1 ? 'Atingido' : 'Abaixo da meta';
            } else {
                $inputs = buildInputs($id, $month, $meta, $factors, $improvements, $initiatives, $wlaCompleted);
                $launchForCalc = array(
                    'id' => $launchId,
                    'indicadorId' => $id,
                    'ano' => 2027,
                    'mes' => $month,
                    'competencia' => sprintf('2027-%02d', $month),
                    'metaReferencia' => $meta,
                    'dados_entrada' => $inputs,
                );
                $result = $calculator->calcular(
                    array('id' => $id, 'tipoCalculo' => $rule['tipoCalculo']),
                    $rule,
                    $launchForCalc,
                    array()
                );
                if (!is_array($result)) {
                    throw new RuntimeException('Calculo nulo para ' . $id . '-' . $month . '.');
                }
                $calculado = $result['resultado_calculado'];
                $oficial = $result['resultado_oficial'];
                $percentual = $result['percentual_atingido'];
                $situacao = $result['situacao'];
                $origem = 'calculado_backend';
            }

            $submission = (new DateTimeImmutable('2027-01-05 10:00:00'))->modify('+' . $month . ' months');
            $approval = $submission->modify('+10 days');
            $updatedAt = $submission->format('c');

            $update->execute(array(
                ':dados' => $inputs === array() ? '[]' : json_encode($inputs, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                ':calculado' => formatoDecimal($calculado),
                ':oficial' => formatoDecimal($oficial),
                ':percentual' => formatoDecimal($percentual),
                ':situacao' => $situacao,
                ':status' => $status,
                ':observacao' => 'Carga ficticia para testes da aplicacao',
                ':usuario' => $unitUserMatricula,
                ':updated' => $updatedAt,
                ':id' => $launchId,
            ));

            if ($month <= 10) {
                $insertHomologation->execute(array(
                    ':id' => 'seed-sub-' . $launchId,
                    ':lancamento' => $launchId,
                    ':acao' => 'submissao_lancamento',
                    ':anterior' => 'Em preenchimento',
                    ':novo' => 'Enviado para homologacao',
                    ':justificativa' => 'Carga ficticia para testes da aplicacao',
                    ':usuario' => $unitUserMatricula,
                    ':perfil' => 'Unidade Apuradora',
                    ':data' => $submission->format('c'),
                    ':created' => $submission->format('c'),
                ));
                if ($month === 10) {
                    $counts['enviados']++;
                }
            }

            if ($month <= 9) {
                $insertHomologation->execute(array(
                    ':id' => 'seed-hom-' . $launchId,
                    ':lancamento' => $launchId,
                    ':acao' => 'homologacao_lancamento',
                    ':anterior' => 'Enviado para homologacao',
                    ':novo' => 'Homologado',
                    ':justificativa' => 'Carga ficticia para testes da aplicacao',
                    ':usuario' => $homologator,
                    ':perfil' => 'Diretoria Homologadora',
                    ':data' => $approval->format('c'),
                    ':created' => $approval->format('c'),
                ));
                $insertSnapshot->execute(array(
                    ':lancamento' => $launchId,
                    ':indicador' => (string) $id,
                    ':competencia' => sprintf('2027-%02d', $month),
                    ':meta' => formatoDecimal($meta),
                    ':calculado' => formatoDecimal($calculado),
                    ':oficial' => formatoDecimal($oficial),
                    ':percentual' => formatoDecimal($percentual),
                    ':situacao' => $situacao,
                    ':origem' => $origem,
                    ':versao' => $origem === 'calculado_backend' ? CalculoIndicadoresService::FORMULA_VERSION : 'seed-2027.1',
                    ':detalhes' => json_encode(array('fonte' => 'seed_dados_ficticios_2027'), JSON_UNESCAPED_UNICODE),
                    ':homologador' => $homologator,
                    ':homologado_em' => $approval->format('c'),
                    ':created' => $approval->format('c'),
                ));
                $insertAudit->execute(array(
                    ':id' => 'seed-audit-hom-' . $launchId,
                    ':lancamento' => $launchId,
                    ':dados' => json_encode(array(
                        'lancamento' => array('id' => $launchId, 'versaoAtual' => 1, 'status' => 'Homologado'),
                        'justificativa' => 'Carga ficticia para testes da aplicacao',
                    ), JSON_UNESCAPED_UNICODE),
                    ':usuario' => $homologator,
                    ':data' => $approval->format('c'),
                    ':created' => $approval->format('c'),
                ));
                $counts['homologados']++;
                $counts['snapshots']++;
            } elseif ($month === 11) {
                $counts['preenchimento']++;
            }
        }
    }

    $db->prepare("INSERT INTO dbo.auditoria (id, entidade, entidade_id, acao, descricao, dados_anteriores_json, dados_novos_json, usuario, perfil_usuario, data_acao, created_at) VALUES (:id, N'lancamentos', N'seed-2027', N'seed_dados_ficticios', N'Carga ficticia para testes da aplicacao', NULL, :dados, N'SEED', N'Administrador', :data, :created)")
        ->execute(array(
            ':id' => 'seed-2027-' . date('YmdHis'),
            ':dados' => json_encode($counts, JSON_UNESCAPED_UNICODE),
            ':data' => (new DateTimeImmutable())->format('c'),
            ':created' => (new DateTimeImmutable())->format('c'),
        ));

    $db->commit();
} catch (Throwable $error) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    fwrite(STDERR, 'Falha ao gerar carga ficticia: ' . $error->getMessage() . "\n");
    exit(4);
}

echo "Carga ficticia 2027 gerada com sucesso.\n";
echo 'Homologados: ' . $counts['homologados'] . PHP_EOL;
echo 'Enviados para homologacao: ' . $counts['enviados'] . PHP_EOL;
echo 'Em preenchimento: ' . $counts['preenchimento'] . PHP_EOL;
echo 'Nao iniciados: ' . $counts['nao_iniciados'] . PHP_EOL;
echo 'Snapshots: ' . $counts['snapshots'] . PHP_EOL;
