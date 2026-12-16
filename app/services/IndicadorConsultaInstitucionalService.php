<?php
declare(strict_types=1);

require_once __DIR__ . '/../repositories/ConfiguracoesRepository.php';
require_once __DIR__ . '/../repositories/IndicadoresRepository.php';
require_once __DIR__ . '/../repositories/LancamentosRepository.php';
require_once __DIR__ . '/../auth/Auth.php';
require_once __DIR__ . '/../auth/AccessPolicy.php';
require_once __DIR__ . '/ResumoExecutivoDadosService.php';

final class IndicadorConsultaInstitucionalService
{
    private $db;
    private $configuracoes;
    private $indicadores;
    private $lancamentos;

    public function __construct($db)
    {
        $this->db = $db;
        $this->configuracoes = new ConfiguracoesRepository($db);
        $this->indicadores = new IndicadoresRepository($db);
        $this->lancamentos = new LancamentosRepository($db);
    }

    public function detalhe($id, array $user): array
    {
        $indicador = $this->indicadores->find($id);
        if (!$indicador || empty($indicador['ativo'])) {
            throw new OutOfBoundsException('Indicador nao encontrado ou indisponivel.');
        }

        $profile = Auth::normalizeProfile(isset($user['perfil']) ? $user['perfil'] : '');
        if (!self::permiteDetalheGeral($user, $indicador)) {
            throw new UnexpectedValueException('Indicador fora do escopo autorizado.');
        }

        $scopeAllows = AccessPolicy::scopeAllows($user, $indicador);
        $operationalScope = in_array($profile, array('administrador', 'auditor_caixa'), true) || (
            in_array($profile, array('homologador', 'consultor_diretoria', 'unidade_apuradora'), true) && $scopeAllows
        );
        $institutionalReadOnly = $profile === 'usuario_companhia';
        $auditorReadOnly = $profile === 'auditor_caixa';

        $launches = $this->lancamentos->all(array('indicadorId' => $id));
        if ($institutionalReadOnly) {
            $launches = array_values(array_map(
                array($this, 'sanitizeInstitutionalLaunch'),
                array_filter($launches, static function ($launch) {
                    return isset($launch['status']) && $launch['status'] === 'Homologado';
                })
            ));
        }

        $rules = array_values(array_filter(
            $this->configuracoes->get('regrasIndicadores', array()),
            static function ($rule) use ($id) {
                return is_array($rule) && (string) ($rule['indicadorId'] ?? '') === (string) $id;
            }
        ));

        return array(
            'indicador' => $indicador,
            'lancamentos' => $launches,
            'governancaHomologacaoAtual' => (new ResumoExecutivoDadosService($this->db))
                ->governancaHomologacaoAtualParaLancamentos($launches),
            'regrasIndicadores' => $rules,
            'consulta' => array(
                'escopo' => 'geral',
                'institucional' => $institutionalReadOnly,
                'somenteLeitura' => $institutionalReadOnly || $auditorReadOnly,
                'dentroEscopoOperacional' => $operationalScope,
                'somenteHomologados' => $institutionalReadOnly,
            ),
            'fonte' => self::fonteDetalhe(
                (string) $this->db->getAttribute(PDO::ATTR_DRIVER_NAME),
                defined('SQLSERVER_DATABASE') ? SQLSERVER_DATABASE : '',
                $institutionalReadOnly
            ),
        );
    }

    public static function permiteDetalheGeral(array $user, array $indicador): bool
    {
        $profile = Auth::normalizeProfile(isset($user['perfil']) ? $user['perfil'] : '');
        if (in_array($profile, array('administrador', 'usuario_companhia', 'auditor_caixa'), true)) return true;

        // Regra funcional deliberada: Consultor da Diretoria possui as mesmas
        // prerrogativas operacionais do Homologador nesta fase.
        if (!in_array($profile, array('homologador', 'consultor_diretoria', 'unidade_apuradora'), true)) {
            return false;
        }
        return AccessPolicy::scopeAllows($user, $indicador);
    }

    public static function fonteDetalhe($driver, $database, bool $institutionalReadOnly): array
    {
        if ($institutionalReadOnly) {
            return array('tipo' => 'institucional');
        }
        $fonte = array(
            'tipo' => 'banco_central',
            'driver' => (string) $driver,
        );
        $fonte['banco'] = (string) $database;
        return $fonte;
    }

    private function sanitizeInstitutionalLaunch(array $launch): array
    {
        $restrictedEvidence = !empty($launch['evidenciaId']) || !empty($launch['referenciaEvidencia']);
        $inputs = isset($launch['camposEntrada']) && is_array($launch['camposEntrada'])
            ? $launch['camposEntrada']
            : array();

        foreach (array_keys($inputs) as $key) {
            if ($this->isRestrictedDocumentField($key)) {
                $value = $inputs[$key];
                $hasValue = is_array($value) ? count($value) > 0 : ($value !== null && trim((string) $value) !== '');
                $restrictedEvidence = $restrictedEvidence || $hasValue;
                unset($inputs[$key]);
            }
        }

        $launch['camposEntrada'] = $inputs;
        $launch['evidenciasRestritas'] = $restrictedEvidence;
        unset(
            $launch['evidenciaId'],
            $launch['referenciaEvidencia'],
            $launch['arquivoEvidencia'],
            $launch['linkEvidencia'],
            $launch['evidencia'],
            $launch['usuarioResponsavel']
        );
        return $launch;
    }

    private function isRestrictedDocumentField($key): bool
    {
        $value = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', (string) $key);
        $normalized = strtolower($value === false ? (string) $key : $value);
        foreach (array('evidencia', 'arquivo', 'anexo', 'documento', 'link', 'fonte') as $fragment) {
            if (strpos($normalized, $fragment) !== false) return true;
        }
        return false;
    }
}
