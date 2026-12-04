<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>CAIXA Loterias | Resumo Executivo</title>
  <link rel="stylesheet" href="/assets/css/styles.css?v=APP-VERSION-001-TEMAS-001">
  <script src="<?= APP_BASE_PATH ?>/assets/vendor/chart.umd.min.js?v=4.4.7" defer></script>
  <script src="<?= APP_BASE_PATH ?>/assets/js/currency.js?v=PERSISTENCIA-CENTRAL-008" defer></script>
  <script src="<?= APP_BASE_PATH ?>/assets/js/ieo-recorrente.js?v=INDICADOR06-CONFERENCIA-001" defer></script>
  <script src="<?= APP_BASE_PATH ?>/assets/js/lucro-recorrente.js?v=METAS-OFICIAIS-003" defer></script>
  <script src="<?= APP_BASE_PATH ?>/assets/js/situations.js?v=PERSISTENCIA-CENTRAL-008" defer></script>
  <script src="<?= APP_BASE_PATH ?>/assets/js/auth.js?v=GOVERNANCA-CA-001-GRUPOS-AUDITOR-001" defer></script>
  <script src="<?= APP_BASE_PATH ?>/assets/js/calculations.js?v=PLATAFORMA-JOGOS-001" defer></script>
  <script src="<?= APP_BASE_PATH ?>/assets/js/formulas.js?v=INDICADOR21-ATINGIMENTO-001" defer></script>
  <script src="<?= APP_BASE_PATH ?>/assets/js/indicator-periodicity.js?v=PERIODICIDADE-TRIMESTRAL-001" defer></script>
  <script src="<?= APP_BASE_PATH ?>/assets/js/quarterly.js?v=METAS-OFICIAIS-002" defer></script>
  <script src="<?= APP_BASE_PATH ?>/assets/js/prazo-apuracao.js?v=PRAZOS-APURACAO-001" defer></script>
  <script src="<?= APP_BASE_PATH ?>/assets/js/dataStore.js?v=GOVERNANCA-CA-001-GRUPOS-AUDITOR-001" defer></script>
  <script src="<?= APP_BASE_PATH ?>/assets/js/dashboard.js?v=IND19-INSTITUCIONAL-002" defer></script>
  <script src="<?= APP_BASE_PATH ?>/assets/js/indicator-evolution.js?v=EVOLUCAO-INDICADORES-002" defer></script>
  <script src="<?= APP_BASE_PATH ?>/assets/js/executiveSummary.js?v=EVOLUCAO-INDICADORES-002" defer></script>
  <script src="<?= APP_BASE_PATH ?>/assets/js/app.js?v=APP-VERSION-001-GRUPOS-AUDITOR-001-TEMAS-001" defer></script>
</head>
<body data-page="resumoExecutivo">
  <div class="app-shell">
    <header id="appHeader" class="topbar"></header>
    <nav id="appNav" class="sidebar"></nav>
    <main class="content executive-content">
      <section class="page-heading executive-heading">
        <div>
          <p class="eyebrow">#INTERNO.CAIXA</p>
          <p class="eyebrow">Visão gerencial</p>
          <h1>Resumo Executivo</h1>
          <p>Leitura consolidada do desempenho oficial dos indicadores estratégicos.</p>
        </div>
        <a class="secondary-action executive-detail-link" href="/indicadores">Ver catálogo de indicadores</a>
      </section>

      <section id="executiveViewScope" class="executive-view-scope" aria-labelledby="executiveViewScopeTitle" hidden>
        <div class="executive-view-scope__heading">
          <strong id="executiveViewScopeTitle">Escopo da visão</strong>
          <span id="executiveViewScopeNote" aria-live="polite"></span>
        </div>
        <div class="executive-view-scope__options" role="group" aria-label="Selecionar escopo de visualização">
          <button class="executive-view-scope__option" type="button" data-executive-view-scope="own" aria-pressed="false"><span data-own-scope-label>Meu escopo</span></button>
          <button class="executive-view-scope__option" type="button" data-executive-view-scope="general" aria-pressed="false">Escopo geral — <span data-general-indicator-count>23</span> indicadores</button>
        </div>
      </section>

      <section class="filters executive-filters" aria-label="Filtros do resumo executivo">
        <label>Período <select data-executive-filter="periodo"></select></label>
        <label>Plano <select data-executive-filter="plano"></select></label>
        <label>Pilar <select data-executive-filter="pilar"></select></label>
        <label>Unidade apuradora <select data-executive-filter="unidade"></select></label>
        <label>Diretoria responsável <select data-executive-filter="diretoria"></select></label>
        <label>Status <select data-executive-filter="status"></select></label>
        <label>Situação <select data-executive-filter="situacao"></select></label>
        <label>Competência <select data-executive-filter="competencia"></select></label>
      </section>

      <section id="executiveCards" class="executive-summary-grid" aria-label="Indicadores gerais"></section>

      <section id="mandalaEstrategica2027" class="panel mandala-2027" data-ano="2027" aria-labelledby="mandala2027Title">
        <div class="section-heading executive-section-heading">
          <div>
            <p class="eyebrow">Mandala estratégica</p>
            <h2 id="mandala2027Title">Mandala CAIXA Loterias: 4 pilares e 7 objetivos</h2>
            <p class="section-subtitle">Acompanhe o atingimento por pilar e clique em um setor para filtrar os indicadores.</p>
          </div>
          <span class="mandala-2027__badge">2027</span>
        </div>

        <div class="mandala-2027__layout">
          <div class="mandala-2027__chart" id="mandala2027Chart">
            <svg viewBox="0 0 560 560" role="group" aria-labelledby="mandala2027SvgTitle">
              <title id="mandala2027SvgTitle">Mandala interativa CAIXA Loterias 2027 com o atingimento dos quatro pilares</title>

              <path class="mandala-2027__sector mandala-2027__sector--market" data-mandala-pillar="Mercado &amp; Clientes" role="button" tabindex="0" aria-pressed="false" d="M 280 50 A 230 230 0 0 1 510 280 L 400 280 A 120 120 0 0 0 280 160 Z" fill="#1118e8" stroke="#ffffff" stroke-width="4"/>
              <path class="mandala-2027__sector mandala-2027__sector--people" data-mandala-pillar="Pessoas &amp; Cultura" role="button" tabindex="0" aria-pressed="false" d="M 510 280 A 230 230 0 0 1 280 510 L 280 400 A 120 120 0 0 0 400 280 Z" fill="#f28c28" stroke="#ffffff" stroke-width="4"/>
              <path class="mandala-2027__sector mandala-2027__sector--performance" data-mandala-pillar="Resultado, Operação &amp; Performance" role="button" tabindex="0" aria-pressed="false" d="M 280 510 A 230 230 0 0 1 50 280 L 160 280 A 120 120 0 0 0 280 400 Z" fill="#0b2a6f" stroke="#ffffff" stroke-width="4"/>
              <path class="mandala-2027__sector mandala-2027__sector--integrity" data-mandala-pillar="Integridade &amp; Sustentabilidade" role="button" tabindex="0" aria-pressed="false" d="M 50 280 A 230 230 0 0 1 280 50 L 280 160 A 120 120 0 0 0 160 280 Z" fill="#dbe4f3" stroke="#ffffff" stroke-width="4"/>

              <path class="mandala-2027__sector-progress" data-mandala-progress="Mercado &amp; Clientes" d="" fill="none" stroke="#91a7bd" stroke-width="9" stroke-linecap="round"/>
              <path class="mandala-2027__sector-progress" data-mandala-progress="Pessoas &amp; Cultura" d="" fill="none" stroke="#91a7bd" stroke-width="9" stroke-linecap="round"/>
              <path class="mandala-2027__sector-progress" data-mandala-progress="Resultado, Operação &amp; Performance" d="" fill="none" stroke="#91a7bd" stroke-width="9" stroke-linecap="round"/>
              <path class="mandala-2027__sector-progress" data-mandala-progress="Integridade &amp; Sustentabilidade" d="" fill="none" stroke="#91a7bd" stroke-width="9" stroke-linecap="round"/>

              <circle cx="280" cy="280" r="118" fill="#ffffff" stroke="#0b2a6f" stroke-width="3"/>
              <text x="280" y="270" text-anchor="middle" class="mandala-2027__center-brand">CAIXA</text>
              <text x="280" y="294" text-anchor="middle" class="mandala-2027__center-sub">Loterias</text>

              <text x="390" y="145" text-anchor="middle" class="mandala-2027__sector-title">
                <tspan x="390" dy="0">Mercado &amp;</tspan>
                <tspan x="390" dy="18">Clientes</tspan>
              </text>
              <text x="405" y="395" text-anchor="middle" class="mandala-2027__sector-title mandala-2027__sector-title--dark">
                <tspan x="405" dy="0">Pessoas &amp;</tspan>
                <tspan x="405" dy="18">Cultura</tspan>
              </text>
              <text x="160" y="370" text-anchor="middle" class="mandala-2027__sector-title">
                <tspan x="160" dy="0">Resultado,</tspan>
                <tspan x="160" dy="16">Operação &amp;</tspan>
                <tspan x="160" dy="16">Performance</tspan>
              </text>
              <text x="160" y="142" text-anchor="middle" class="mandala-2027__sector-title mandala-2027__sector-title--dark">
                <tspan x="160" dy="0">Integridade &amp;</tspan>
                <tspan x="160" dy="18">Sustentabilidade</tspan>
              </text>

              <text x="390" y="194" text-anchor="middle" class="mandala-2027__sector-percent" data-mandala-sector-percent="Mercado &amp; Clientes">--%</text>
              <text x="405" y="448" text-anchor="middle" class="mandala-2027__sector-percent" data-mandala-sector-percent="Pessoas &amp; Cultura">--%</text>
              <text x="160" y="438" text-anchor="middle" class="mandala-2027__sector-percent" data-mandala-sector-percent="Resultado, Operação &amp; Performance">--%</text>
              <text x="160" y="194" text-anchor="middle" class="mandala-2027__sector-percent" data-mandala-sector-percent="Integridade &amp; Sustentabilidade">--%</text>

              <g class="mandala-2027__numbers">
                <g><circle cx="343" cy="43" r="16" fill="#ffffff" stroke="#0b2a6f" stroke-width="2"/><text x="343" y="48" text-anchor="middle">1</text></g>
                <g><circle cx="510" cy="196" r="16" fill="#ffffff" stroke="#0b2a6f" stroke-width="2"/><text x="510" y="201" text-anchor="middle">2</text></g>
                <g><circle cx="481" cy="420" r="16" fill="#ffffff" stroke="#0b2a6f" stroke-width="2"/><text x="481" y="425" text-anchor="middle">3</text></g>
                <g><circle cx="322" cy="521" r="16" fill="#ffffff" stroke="#0b2a6f" stroke-width="2"/><text x="322" y="526" text-anchor="middle">4</text></g>
                <g><circle cx="158" cy="492" r="16" fill="#ffffff" stroke="#0b2a6f" stroke-width="2"/><text x="158" y="497" text-anchor="middle">5</text></g>
                <g><circle cx="50" cy="364" r="16" fill="#ffffff" stroke="#0b2a6f" stroke-width="2"/><text x="50" y="369" text-anchor="middle">6</text></g>
                <g><circle cx="92" cy="122" r="16" fill="#ffffff" stroke="#0b2a6f" stroke-width="2"/><text x="92" y="127" text-anchor="middle">7</text></g>
              </g>
            </svg>
            <p class="mandala-2027__hint">O anel externo indica o percentual de indicadores com meta atingida no período. Clique em um setor ou pilar para filtrar.</p>
            <div class="mandala-2027__status-legend" aria-label="Legenda de atingimento da mandala">
              <span><i class="is-ok"></i>Meta atingida</span>
              <span><i class="is-attention"></i>Abaixo da meta</span>
              <span><i class="is-progress"></i>Em acompanhamento</span>
              <span><i class="is-neutral"></i>Sem dados</span>
            </div>
          </div>

          <div class="mandala-2027__legend">
            <article class="mandala-2027__pillar mandala-2027__pillar--market" data-mandala-pillar="Mercado &amp; Clientes" role="button" tabindex="0" aria-pressed="false">
              <header>
                <span class="mandala-2027__pillar-label">Pilar</span>
                <div class="mandala-2027__pillar-heading">
                  <h3>Mercado &amp; Clientes</h3>
                  <span class="mandala-2027__pillar-score"><strong data-mandala-legend-percent>--%</strong><small data-mandala-status>Sem dados</small></span>
                </div>
              </header>
              <div class="mandala-2027__pillar-bar" aria-hidden="true"><span data-mandala-bar></span></div>
              <p class="mandala-2027__pillar-count" data-mandala-count>Sem dados no período</p>
              <ol>
                <li><span class="mandala-2027__objective-number">1</span><span>Expansão Phygital e Capilaridade de Canais</span></li>
                <li><span class="mandala-2027__objective-number">2</span><span>Ecossistema &amp; Parcerias Estratégicas</span></li>
              </ol>
            </article>

            <article class="mandala-2027__pillar mandala-2027__pillar--people" data-mandala-pillar="Pessoas &amp; Cultura" role="button" tabindex="0" aria-pressed="false">
              <header>
                <span class="mandala-2027__pillar-label">Pilar</span>
                <div class="mandala-2027__pillar-heading">
                  <h3>Pessoas &amp; Cultura</h3>
                  <span class="mandala-2027__pillar-score"><strong data-mandala-legend-percent>--%</strong><small data-mandala-status>Sem dados</small></span>
                </div>
              </header>
              <div class="mandala-2027__pillar-bar" aria-hidden="true"><span data-mandala-bar></span></div>
              <p class="mandala-2027__pillar-count" data-mandala-count>Sem dados no período</p>
              <ol>
                <li><span class="mandala-2027__objective-number">3</span><span>Cultura Ágil e Alinhamento Institucional</span></li>
              </ol>
            </article>

            <article class="mandala-2027__pillar mandala-2027__pillar--performance" data-mandala-pillar="Resultado, Operação &amp; Performance" role="button" tabindex="0" aria-pressed="false">
              <header>
                <span class="mandala-2027__pillar-label">Pilar</span>
                <div class="mandala-2027__pillar-heading">
                  <h3>Resultado, Operação &amp; Performance</h3>
                  <span class="mandala-2027__pillar-score"><strong data-mandala-legend-percent>--%</strong><small data-mandala-status>Sem dados</small></span>
                </div>
              </header>
              <div class="mandala-2027__pillar-bar" aria-hidden="true"><span data-mandala-bar></span></div>
              <p class="mandala-2027__pillar-count" data-mandala-count>Sem dados no período</p>
              <ol>
                <li><span class="mandala-2027__objective-number">4</span><span>Modernização Tecnológica e Inteligência de Dados</span></li>
                <li><span class="mandala-2027__objective-number">5</span><span>Performance Comercial e Intencionalidade de Vendas</span></li>
                <li><span class="mandala-2027__objective-number">6</span><span>Eficiência Operacional</span></li>
              </ol>
            </article>

            <article class="mandala-2027__pillar mandala-2027__pillar--integrity" data-mandala-pillar="Integridade &amp; Sustentabilidade" role="button" tabindex="0" aria-pressed="false">
              <header>
                <span class="mandala-2027__pillar-label">Pilar</span>
                <div class="mandala-2027__pillar-heading">
                  <h3>Integridade &amp; Sustentabilidade</h3>
                  <span class="mandala-2027__pillar-score"><strong data-mandala-legend-percent>--%</strong><small data-mandala-status>Sem dados</small></span>
                </div>
              </header>
              <div class="mandala-2027__pillar-bar" aria-hidden="true"><span data-mandala-bar></span></div>
              <p class="mandala-2027__pillar-count" data-mandala-count>Sem dados no período</p>
              <ol>
                <li><span class="mandala-2027__objective-number">7</span><span>Jogo Responsável &amp; Impacto Social</span></li>
              </ol>
            </article>
          </div>
        </div>
      </section>

      <section id="executivePerformanceMap" class="panel executive-performance-map-panel" aria-labelledby="executivePerformanceMapTitle">
        <div class="section-heading executive-section-heading">
          <div>
            <p class="eyebrow">Mapa de desempenho</p>
            <h2 id="executivePerformanceMapTitle">Mapa de Desempenho dos Indicadores</h2>
          </div>
          <div class="executive-performance-legend" aria-label="Legenda do mapa de desempenho">
            <span class="legend-verde">Verde <strong>Meta atingida</strong></span>
            <span class="legend-amarelo">Amarelo <strong>Atenção</strong></span>
            <span class="legend-vermelho">Vermelho <strong>Crítico</strong></span>
            <span class="legend-azul">Azul neutro <strong>Em acompanhamento</strong></span>
            <span class="legend-cinza">Cinza <strong>Sem dados</strong></span>
          </div>
        </div>
        <div id="executivePerformanceMapEmpty" class="empty-state" hidden>Nenhum indicador encontrado para os filtros selecionados.</div>
        <div id="executivePerformanceMapGroups" class="executive-performance-map-groups" aria-label="Mapa visual dos indicadores"></div>
      </section>

      <section id="executiveEvolutionPanel" class="panel indicator-evolution-panel executive-evolution-panel" aria-labelledby="executiveEvolutionTitle">
        <div class="section-heading executive-section-heading indicator-evolution-heading">
          <div>
            <p class="eyebrow">Evolução do indicador</p>
            <h2 id="executiveEvolutionTitle">Meta x Realizado</h2>
            <p class="section-subtitle">Selecione um indicador para acompanhar sua evolução oficial.</p>
          </div>
          <div class="indicator-evolution-controls">
            <label>Indicador
              <select id="executiveEvolutionIndicator" aria-label="Indicador do gráfico de evolução"></select>
            </label>
            <label>Ano
              <select id="executiveEvolutionYear" aria-label="Ano do gráfico de evolução"></select>
            </label>
          </div>
        </div>
        <div class="indicator-evolution-chart-wrap">
          <canvas id="executiveEvolutionChart" height="320"></canvas>
          <p id="executiveEvolutionEmpty" class="empty-state" hidden></p>
          <div id="executiveEvolutionTimeline" class="indicator-evolution-timeline" hidden></div>
        </div>
      </section>

      <section class="painel-pilares" aria-label="Análise por pilar">
        <div class="panel executive-gauges-panel painel-pilares__gauges" aria-labelledby="pillarGaugesTitle">
        <div class="section-heading executive-section-heading">
          <div>
            <p class="eyebrow">Desempenho por Pilar</p>
            <h2 id="pillarGaugesTitle">Percentual de indicadores atingidos</h2>
          </div>
        </div>
          <div id="executivePillarGauges" class="gauges-pilares-grid" aria-label="Percentual de indicadores atingidos por pilar"></div>
        </div>

        <div class="panel executive-chart-panel painel-pilares__grafico" aria-labelledby="pillarChartTitle">
        <div class="section-heading executive-section-heading">
          <div>
            <p class="eyebrow">Distribuição das situações</p>
            <h2 id="pillarChartTitle">Indicadores por Pilar</h2>
          </div>
        </div>
        <div id="executiveChartEmpty" class="empty-state" hidden>Não há indicadores para os filtros selecionados.</div>
          <canvas id="executivePillarChart" height="250"></canvas>
        </div>
      </section>

      <section class="panel executive-table-panel" aria-labelledby="executiveTableTitle">
        <div class="section-heading executive-section-heading">
          <div>
            <p class="eyebrow">Posição consolidada</p>
            <h2 id="executiveTableTitle">Tabela executiva</h2>
          </div>
          <strong id="executiveResultCount" class="result-count"></strong>
        </div>
        <div id="executiveChartFilterBanner" class="executive-chart-filter-banner" hidden>
          <span id="executiveChartFilterText"></span>
          <span class="executive-active-filter-actions">
            <button id="clearExecutiveSummaryCardFilter" class="secondary-action table-action" type="button" hidden>Limpar filtro</button>
            <button id="clearExecutiveIndicatorFilter" class="secondary-action table-action" type="button" hidden>Limpar filtro</button>
            <button id="clearExecutiveChartFilter" class="secondary-action table-action" type="button" hidden>Limpar filtro do gráfico</button>
          </span>
        </div>
        <div class="table-wrap executive-table-wrap">
          <table class="tabela-executiva">
            <thead>
              <tr>
                <th>Plano</th>
                <th>Pilar</th>
                <th>Indicador</th>
                <th>Última competência</th>
                <th>Meta</th>
                <th>Resultado oficial</th>
                <th>Situação</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody id="executiveTable"></tbody>
          </table>
        </div>
      </section>
    </main>
  </div>
</body>
</html>
