const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');
const dataStore = fs.readFileSync(path.join(root, 'assets', 'js', 'dataStore.js'), 'utf8');
assert.doesNotMatch(dataStore, /pathname\?\.endsWith\("\.php"\)/);
assert.match(dataStore, /Boolean\(window\.CAIXA_LOTERIAS_AUTH_USER\)/);
assert.match(dataStore, /governancaHomologacaoAtual/);
const indicatorsScript = fs.readFileSync(path.join(root, 'assets', 'js', 'indicators.js'), 'utf8');
assert.match(indicatorsScript, /governancaHomologacaoAtual/);
const institutionalDetailService = fs.readFileSync(path.join(root, 'app', 'services', 'IndicadorConsultaInstitucionalService.php'), 'utf8');
assert.match(institutionalDetailService, /governancaHomologacaoAtual/);

const appShell = fs.readFileSync(path.join(root, 'assets', 'js', 'app.js'), 'utf8');
assert.match(appShell, /yearPreferenceSelect/);
assert.match(appShell, /CAIXA_LOTERIAS_ANO_URLS/);
const executiveSummary = fs.readFileSync(path.join(root, 'assets', 'js', 'executiveSummary.js'), 'utf8');
assert.match(executiveSummary, /orderedPillars/);
assert.doesNotMatch(executiveSummary, /PILLAR_ORDER\.filter/);
const quarterlyView = fs.readFileSync(path.join(root, 'assets', 'js', 'quarterlyView.js'), 'utf8');
assert.match(quarterlyView, /orderedPillars/);
const reports = fs.readFileSync(path.join(root, 'assets', 'js', 'reports.js'), 'utf8');
assert.match(reports, /ANO_REFERENCIA/);

const summary = fs.readFileSync(path.join(root, 'views', 'frontend', 'resumo-executivo.php'), 'utf8');
assert.match(summary, /\/assets\/vendor\/chart\.umd\.min\.js/);
assert.doesNotMatch(summary, /cdn\.jsdelivr\.net/);
assert.doesNotMatch(summary, /mandalaEstrategica2027/);

const frontendTemplate = fs.readFileSync(path.join(root, 'templates', 'frontend.php'), 'utf8');
assert.match(frontendTemplate, /preg_replace_callback/);
assert.match(frontendTemplate, /assets\/\(\?:css\|js\)/);
assert.match(frontendTemplate, /hash_file\('sha256', \$assetPath\)/);
assert.doesNotMatch(frontendTemplate, /AUTH-CORPORATIVA-002/);

const publicIndicators = fs.readFileSync(path.join(root, 'public', 'indicadores.php'), 'utf8');
assert.match(publicIndicators, /\$isDetailView/);
assert.match(publicIndicators, /Auth::requirePermission\('indicadores', 'visualizar'\)/);
assert.match(publicIndicators, /Auth::requirePagePermission\('indicadores', 'visualizar'\)/);

const publicReports = fs.readFileSync(path.join(root, 'public', 'relatorios.php'), 'utf8');
const reportsApi = fs.readFileSync(path.join(root, 'api', 'relatorios.php'), 'utf8');
const publicIndex = fs.readFileSync(path.join(root, 'public', 'index.php'), 'utf8');
const consolidatedController = fs.readFileSync(path.join(root, 'app', 'controllers', 'RelatorioApiController.php'), 'utf8');
assert.match(publicReports, /Auth::requirePagePermission\('relatorios', 'visualizar'\)/);
assert.match(publicReports, /\$_GET\['tipo'\]\s*===\s*'governanca'/);
assert.match(publicReports, /\$activeProfile\s*!==\s*'administrador'/);
assert.match(publicReports, /http_response_code\(403\)/);
assert.match(reportsApi, /Auth::requireApiProfiles\(array\('administrador'\)\)/);
assert.match(publicIndex, /\$router->get\('\/api\/relatorios\/consolidado'/);
assert.match(publicIndex, /\$router->get\('\/api\/relatorios\/indicador\/\{id\}'/);
assert.match(publicIndex, /\$router->get\('\/api\/relatorios\/governanca'/);
assert.match(consolidatedController, /Auth::requirePermission\('relatorios', 'visualizar', true\)/);
assert.match(consolidatedController, /Cache-Control: private, no-store/);
assert.match(consolidatedController, /function indicador\(\$id\)/);
assert.match(consolidatedController, /RelatorioIndicadorService/);
assert.match(consolidatedController, /RelatorioGovernancaService/);
assert.match(consolidatedController, /function governanca\(\)/);
assert.match(consolidatedController, /unset\(\$filters\['route'\]\)/);
assert.match(consolidatedController, /UnexpectedValueException[\s\S]*403/);

function hash(file) { return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'); }
for (const directory of ['css', 'js', 'img', 'vendor']) {
  const source = path.join(root, 'assets', directory);
  if (!fs.existsSync(source)) continue;
  for (const name of fs.readdirSync(source)) {
    const sourceFile = path.join(source, name);
    if (!fs.statSync(sourceFile).isFile()) continue;
    const publicFile = path.join(root, 'public', 'assets', directory, name);
    assert.equal(fs.existsSync(publicFile), true, `asset publico ausente: ${directory}/${name}`);
    assert.equal(hash(sourceFile), hash(publicFile), `asset dessincronizado: ${directory}/${name}`);
  }
}

console.log('Testes de rotas backend e assets OK');
