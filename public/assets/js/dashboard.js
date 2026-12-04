(function () {
  const chartInstances = {};
  let state = {
    regras: [],
    user: null
  };

  const MONTH_ORDER = {
    Janeiro: 1,
    Fevereiro: 2,
    Março: 3,
    Abril: 4,
    Maio: 5,
    Junho: 6,
    Julho: 7,
    Agosto: 8,
    Setembro: 9,
    Outubro: 10,
    Novembro: 11,
    Dezembro: 12
  };

  function unique(values) {
    return [...new Set(values.filter(Boolean))];
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function limparNomeIndicador(nome) {
    return String(nome || "").replace(/^\s*\d+\.\s*/, "").trim();
  }

  function countBy(items, key) {
    return items.reduce((acc, item) => {
      const value = item[key] || "Não informado";
      acc[value] = (acc[value] || 0) + 1;
      return acc;
    }, {});
  }

  function average(values) {
    const valid = values
      .filter((value) => value !== null && value !== undefined && value !== "")
      .map(Number)
      .filter(Number.isFinite);
    if (!valid.length) return null;
    return valid.reduce((sum, value) => sum + value, 0) / valid.length;
  }

  function toFiniteNumber(value) {
    if (value === null || value === undefined || value === "") return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  function getAtingimento(lancamento) {
    const mensal = toFiniteNumber(lancamento.percentualAtingidoMensal);
    if (mensal !== null) return mensal;
    return toFiniteNumber(lancamento.percentualAtingido);
  }

  function hasAtingimento(lancamento) {
    return lancamento.status !== "Não iniciado" && getAtingimento(lancamento) !== null;
  }

  function indicatorMap(indicadores) {
    return Object.fromEntries(indicadores.map((item) => [item.id, item]));
  }

  function getRule(indicador, regras) {
    if (window.IndicatorFormulas && IndicatorFormulas.obterRegra) {
      return IndicatorFormulas.obterRegra(indicador, regras || []);
    }
    return (regras || []).find((regra) => Number(regra.indicadorId) === Number(indicador.id)) || null;
  }

  function getEntryDate(lancamento) {
    const camposEntrada = lancamento.camposEntrada || {};
    const dateValue = camposEntrada.dataBaseApuracao || camposEntrada.dataPesquisa || camposEntrada.dataApoio || camposEntrada.dataExecucao;
    if (!dateValue) return null;
    const timestamp = new Date(dateValue).getTime();
    return Number.isFinite(timestamp) ? timestamp : null;
  }

  function sortByOfficialCompetence(a, b) {
    const dateA = getEntryDate(a);
    const dateB = getEntryDate(b);
    if (dateA !== null && dateB !== null && dateA !== dateB) return dateA - dateB;
    if (dateA !== null && dateB === null) return 1;
    if (dateA === null && dateB !== null) return -1;
    if ((a.ano || 0) !== (b.ano || 0)) return (a.ano || 0) - (b.ano || 0);
    return (a.mes || 0) - (b.mes || 0);
  }

  function competencia(lancamento) {
    if (!lancamento) return null;
    return `${lancamento.nomeMes || lancamento.mes}/${lancamento.ano}`;
  }

  function competenciaCurta(lancamento) {
    const meses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    const mes = meses[(Number(lancamento.mes) || 1) - 1] || lancamento.nomeMes || lancamento.mes;
    return `${mes}/${lancamento.ano}`;
  }

  function hasValidLaunchData(lancamento) {
    return (
      lancamento.status !== "Não iniciado" &&
      (
        getAtingimento(lancamento) !== null ||
        toFiniteNumber(lancamento.resultadoMensal) !== null ||
        toFiniteNumber(lancamento.resultadoOficialAnual) !== null ||
        (lancamento.camposEntrada && Object.values(lancamento.camposEntrada).some((value) => value !== "" && value !== null && value !== undefined))
      )
    );
  }

  function isOfficialCompetence(indicator, launch, rule = null) {
    const closingMonths = rule?.parametrosCalculo?.mesesFechamentoTrimestral;
    if (Array.isArray(closingMonths) && closingMonths.length) {
      return closingMonths.includes(Number(launch?.mes));
    }
    return window.IndicatorPeriodicity?.isExpectedCompetence(indicator, launch) !== false;
  }

  function getOfficialPercent(lancamento, resultado, regra) {
    const periodBased = regra?.tipoCalculo === "plano_acao_por_elementos";
    const calculatedCandidates = periodBased
      ? [resultado?.percentualAtingidoAcumulado, resultado?.percentualAtingidoMensal, resultado?.percentualAtingidoAnual]
      : [resultado?.percentualAtingidoAnual, resultado?.percentualAtingidoAcumulado, resultado?.percentualAtingidoMensal];
    const calculated = calculatedCandidates.map(toFiniteNumber).find((value) => value !== null);
    if (calculated !== undefined) return calculated;
    const persistedCandidates = periodBased
      ? [lancamento.percentualAtingidoAcumulado, lancamento.percentualAtingidoMensal, lancamento.percentualAtingido, lancamento.percentualAtingidoAnual]
      : [lancamento.percentualAtingidoAnual, lancamento.percentualAtingidoAcumulado, lancamento.percentualAtingidoMensal, lancamento.percentualAtingido];
    return persistedCandidates.map(toFiniteNumber).find((value) => value !== null) ?? null;
  }

  function getOfficialResult(lancamento, resultado) {
    if (resultado && toFiniteNumber(resultado.acoesRealizadasAcumuladas) !== null) return toFiniteNumber(resultado.acoesRealizadasAcumuladas);
    if (resultado && toFiniteNumber(resultado.resultadoOficialAnual) !== null) return toFiniteNumber(resultado.resultadoOficialAnual);
    if (resultado && toFiniteNumber(resultado.resultadoAcumulado) !== null) return toFiniteNumber(resultado.resultadoAcumulado);
    if (resultado && toFiniteNumber(resultado.resultadoMensal) !== null) return toFiniteNumber(resultado.resultadoMensal);
    return [
      lancamento.resultadoOficialAnual,
      lancamento.resultadoAcumulado,
      lancamento.resultadoMensal,
      lancamento.realizadoMensal
    ].map(toFiniteNumber).find((value) => value !== null) ?? null;
  }

  function getOfficialMeta(regra, lancamento, resultado) {
    if (regra?.tipoCalculo === "soma_arrecadacao_total") {
      const metaAcumulada = toFiniteNumber(resultado?.metaAcumulada);
      if (metaAcumulada !== null) return metaAcumulada;
    }
    if (regra?.tipoCalculo === "melhorias_acumuladas") {
      const metaCalculada = window.IndicatorFormulas?.resolverMetaAprimoramento?.(regra, lancamento)?.metaPercentual;
      if (toFiniteNumber(metaCalculada) !== null) return toFiniteNumber(metaCalculada);
    }
    const metaCompetencia = toFiniteNumber(lancamento?.metaReferencia ?? lancamento?.metaMensal);
    if (metaCompetencia !== null) return metaCompetencia;
    if (regra?.tipoCalculo === "lucro_recorrente_mensal") {
      const metaCalculada = toFiniteNumber(resultado?.metaReferenciaMensal);
      if (metaCalculada !== null) return metaCalculada;
      const key = lancamento?.competencia || `${lancamento?.ano}-${String(lancamento?.mes).padStart(2, "0")}`;
      const curva = regra?.parametrosCalculo?.metasMensaisPorCompetencia || {};
      if (Object.prototype.hasOwnProperty.call(curva, key)) return toFiniteNumber(curva[key]);
      return toFiniteNumber(lancamento?.metaMensal ?? lancamento?.metaReferencia);
    }
    if (regra?.parametrosCalculo?.metaTipo === "curva_acumulada_por_competencia") {
      const metaCalculada = toFiniteNumber(resultado?.metaAcumulada ?? resultado?.metaReferenciaMensal);
      if (metaCalculada !== null) return metaCalculada;
      const key = lancamento?.competencia || `${lancamento?.ano}-${String(lancamento?.mes).padStart(2, "0")}`;
      const curva = regra.parametrosCalculo.metasAcumuladasPorCompetencia || {};
      return Object.prototype.hasOwnProperty.call(curva, key) ? toFiniteNumber(curva[key]) : null;
    }
    if (regra?.parametrosCalculo?.metaTipo === "curva_trimestral_acumulada") {
      const trimestre = lancamento?.trimestre || `${Math.ceil(Number(lancamento?.mes) / 3)}TRI/${lancamento?.ano || 2026}`;
      const target = regra.parametrosCalculo.curvaTrimestralAcumulada?.[trimestre] || {};
      if (regra?.tipoCalculo === "iniciativas_apoiadas") return toFiniteNumber(target.metaQuantidadeAcumulada);
      if (regra?.tipoCalculo === "plano_acao_por_elementos") return toFiniteNumber(target.metaElementosAcumulados);
      if (regra?.tipoCalculo === "execucao_acoes_propostas") return toFiniteNumber(target.metaAcoesRealizadasAcumuladas);
      return toFiniteNumber(target.metaValorAcumulado ?? target.metaPercentual ?? target.metaQuantidadeAcumulada ?? target.metaElementosAcumulados);
    }
    if (regra?.parametrosCalculo?.metaTipo === "curva_trimestral_percentual") {
      const trimestre = lancamento?.trimestre || `${Math.ceil(Number(lancamento?.mes) / 3)}TRI/${lancamento?.ano || 2026}`;
      return toFiniteNumber(regra.parametrosCalculo.curvaTrimestralPercentual?.[trimestre]?.metaPercentual);
    }
    if (regra?.parametrosCalculo?.metaTipo === "meta_oficial_trimestral_projeto") {
      const calculada = toFiniteNumber(resultado?.metaTrimestral);
      if (calculada !== null) return calculada;
      const trimestre = lancamento?.trimestre || `${Math.ceil(Number(lancamento?.mes) / 3)}TRI/${lancamento?.ano || 2026}`;
      const metas = regra.parametrosCalculo.metasTrimestraisOficiais || {};
      return Object.prototype.hasOwnProperty.call(metas, trimestre) ? toFiniteNumber(metas[trimestre]) : null;
    }
    if (regra?.parametrosCalculo?.metaTipo === "curva_trimestral_quantidade_cursos") {
      const trimestre = lancamento?.trimestre || `${Math.ceil(Number(lancamento?.mes) / 3)}TRI/${lancamento?.ano || 2026}`;
      return toFiniteNumber(regra.parametrosCalculo.curvaTrimestralCursos?.[trimestre]?.metaCobertura ?? regra.parametrosCalculo.metaCobertura ?? regra.metaAnualValor);
    }
    if (regra?.parametrosCalculo?.metaTipo === "cobertura_com_quantidade_minima_de_iniciativas") {
      const trimestre = lancamento?.trimestre || `${Math.ceil(Number(lancamento?.mes) / 3)}TRI/${lancamento?.ano || 2026}`;
      return toFiniteNumber(regra.parametrosCalculo.curvaJogoResponsavel2026?.[trimestre]?.metaCobertura ?? regra.parametrosCalculo.metaCobertura ?? regra.metaAnualValor);
    }
    if (regra?.tipoCalculo === "participacao_ecossistema_lotex") {
      const quarterMatch = String(lancamento?.trimestre || `${Math.ceil(Number(lancamento?.mes || 1) / 3)}TRI/${lancamento?.ano || 2026}`).match(/([1-4])\s*TRI/i);
      const quarterKey = quarterMatch ? `${quarterMatch[1]}TRI` : null;
      const officialTarget = quarterKey ? regra?.parametrosCalculo?.apresentacoesOficiaisTrimestrais?.[quarterKey]?.metaOficialReportada : null;
      if (toFiniteNumber(officialTarget) !== null) return toFiniteNumber(officialTarget);
      const competence = lancamento?.competencia || `${lancamento?.ano}-${String(lancamento?.mes).padStart(2, "0")}`;
      return toFiniteNumber(regra?.parametrosCalculo?.metasTecnicasPorCompetencia?.[competence] ?? lancamento?.metaReferencia ?? lancamento?.metaMensal);
    }
    if (regra?.tipoCalculo === "participacao_ecossistema_com_cenarios") {
      const quarterMatch = String(lancamento?.trimestre || `${Math.ceil(Number(lancamento?.mes || 1) / 3)}TRI/${lancamento?.ano || 2026}`).match(/([1-4])\s*TRI/i);
      const quarterKey = quarterMatch ? `${quarterMatch[1]}TRI` : "1TRI";
      const rawScenario = "lotex";
      const scenarioText = String(rawScenario).toLocaleLowerCase("pt-BR");
      const scenario = scenarioText.includes("lotex") && scenarioText.includes("marketplace")
        ? "lotex_marketplace"
        : "lotex";
      const metaPontosPercentuais = regra?.parametrosCalculo?.curvasCenarios?.[scenario]?.[quarterKey]?.meta2026;
      return metaPontosPercentuais === undefined ? null : metaPontosPercentuais / 100;
    }
    if (["baseline_com_meta_anual", "baseline_com_meta_anual_corrigida", "meta_absoluta_por_competencia"].includes(regra?.parametrosCalculo?.metaTipo)) {
      const key = lancamento?.competencia || `${lancamento?.ano}-${String(lancamento?.mes).padStart(2, "0")}`;
      const referencias = regra.parametrosCalculo.referenciasPorCompetencia || {};
      if (Object.prototype.hasOwnProperty.call(referencias, key)) return toFiniteNumber(referencias[key]);
      return toFiniteNumber(regra.parametrosCalculo.metaAnualMetodologica ?? regra.metaAnualValor);
    }
    if (regra?.tipoCalculo === "crescimento_rede_loterica_base_2025") {
      const key = lancamento?.competencia || `${lancamento?.ano}-${String(lancamento?.mes).padStart(2, "0")}`;
      return toFiniteNumber(
        resultado?.metaIndiceCrescimento ??
        lancamento?.metaReferencia ?? lancamento?.metaMensal ??
        regra?.parametrosCalculo?.metasPorCompetencia?.[key] ??
        regra?.parametrosCalculo?.metaIndice ?? regra?.metaAnualValor
      );
    }
    if (regra?.tipoCalculo === "crescimento_comparado_base_2025") {
      const metaIndice = toFiniteNumber(resultado?.metaIndiceCrescimento ?? regra?.parametrosCalculo?.metaIndice);
      if (metaIndice !== null) return metaIndice;
      const crescimentoMeta = toFiniteNumber(regra?.parametrosCalculo?.metaCrescimento);
      return 1 + (crescimentoMeta ?? 0.1);
    }
    return regra && regra.metaAnualValor !== null ? regra.metaAnualValor : lancamento?.metaMensal ?? null;
  }

  function selectOfficialLaunch(regra, lancamentosValidos) {
    const ordered = [...lancamentosValidos].sort(sortByOfficialCompetence);
    switch (regra && regra.tipoConsolidacao) {
      case "ultima_posicao":
      case "ultima_posicao_acumulada":
      case "soma_acumulada_no_ano":
      case "razao_acumulada_no_ano":
      case "media_mensal_acumulada":
      case "resultado_pesquisa_oficial":
      case "acumulado_por_acoes_concluidas":
      case "comparacao_acumulada_ano_anterior":
      default:
        return ordered[ordered.length - 1] || null;
    }
  }

  function isQuantitativePerformanceLaunch(regra, lancamento) {
    if (regra?.parametrosCalculo?.metaTipo === "meta_oficial_trimestral_projeto") {
      const field = regra.parametrosCalculo.campoPercentual || "percentualEvolucaoProjeto";
      const value = lancamento?.camposEntrada?.[field];
      return value !== null && value !== undefined && value !== "" && toFiniteNumber(value) !== null;
    }
    if (regra?.tipoCalculo === "melhorias_acumuladas") {
      return window.IndicatorFormulas?.resolverTipoPosicaoAprimoramento?.(lancamento) === "fechamento_quantitativo";
    }
    if (regra?.tipoCalculo === "cobertura_capacitacao") {
      return window.IndicatorFormulas?.resolverTipoPosicaoCapacitacao?.(lancamento) === "apuracao_quantitativa";
    }
    if (regra?.tipoCalculo === "nota_pesquisa_anual") {
      const campoNota = regra.parametrosCalculo?.campoNota || "notaClimaApurada";
      return [
        lancamento?.camposEntrada?.[campoNota],
        lancamento?.resultadoMensal,
        lancamento?.resultadoOficialAnual,
        lancamento?.resultadoOficial
      ].some((value) => toFiniteNumber(value) !== null);
    }
    if (regra?.tipoCalculo === "nota_pesquisa_nps") {
      const tipoPosicao = String(lancamento?.camposEntrada?.[regra.parametrosCalculo?.campoTipoPosicao || "tipoPosicaoNPS"] || "");
      if (tipoPosicao.startsWith("Acompanhamento") || tipoPosicao === "Revisão metodológica") return false;
      const campoNps = regra.parametrosCalculo?.campoNps || "npsApurado";
      const campoPromotores = regra.parametrosCalculo?.campoPromotores || "percentualPromotores";
      const campoDetratores = regra.parametrosCalculo?.campoDetratores || "percentualDetratores";
      const campoResultadoDocumental = regra.parametrosCalculo?.campoResultadoDocumental || "resultadoDocumentalNPS";
      const hasPromoters = toFiniteNumber(lancamento?.camposEntrada?.[campoPromotores]) !== null;
      const hasDetractors = toFiniteNumber(lancamento?.camposEntrada?.[campoDetratores]) !== null;
      if (hasPromoters || hasDetractors) return hasPromoters && hasDetractors;
      return [
        lancamento?.camposEntrada?.[campoNps],
        lancamento?.camposEntrada?.[campoResultadoDocumental]
      ].some((value) => toFiniteNumber(value) !== null);
    }
    return true;
  }

  function isOfficialAnnualResearchMeasurement(regra, lancamento) {
    if (regra?.tipoCalculo !== "nota_pesquisa_anual" || !lancamento) return false;
    if (window.IndicatorFormulas?.isMedicaoOficialPesquisaAnual) {
      return window.IndicatorFormulas.isMedicaoOficialPesquisaAnual(regra, lancamento);
    }
    const campoTipoPosicao = regra.parametrosCalculo?.campoTipoPosicao || "tipoPosicaoClima";
    const tipoPosicao = String(lancamento.camposEntrada?.[campoTipoPosicao] || "");
    return ["Pesquisa oficial", "Fechamento anual"].includes(tipoPosicao);
  }

  function reportedResultContext(lancamento) {
    if (!lancamento) return null;
    const quarter = lancamento.trimestre || `${Math.ceil(Number(lancamento.mes) / 3)}TRI/${lancamento.ano}`;
    return `Resultado oficial reportado no ${quarter}`;
  }

  function parseGovernancePayload(value) {
    if (!value) return null;
    if (typeof value === "object") return value;
    try { return JSON.parse(value); } catch (_) { return null; }
  }

  function hasCurrentTransactionalHomologation(lancamento, governance = {}) {
    if (!lancamento) return false;
    const launchId = String(lancamento.id);
    const currentVersion = Number(lancamento.versaoAtual ?? lancamento.versao ?? 1);
    const currentPositions = governance.governancaHomologacaoAtual || [];
    return currentPositions.some((item) => (
      String(item.lancamentoId ?? item.lancamento_id) === launchId &&
      Number(item.versao ?? item.versao_lancamento) === currentVersion
    ));
  }

  function resolveLatestQuantitativePosition(indicador, regra, lancamentosDoIndicador, governance = {}) {
    const source = lancamentosDoIndicador || [];
    const officialSource = source.filter((item) => (
      item.status === "Homologado" &&
      (regra?.exigirHomologacaoTransacionalVersaoAtual !== true || hasCurrentTransactionalHomologation(item, governance))
    ));
    const allHistoricalLaunches = source
      .filter(hasValidLaunchData)
      .sort(sortByOfficialCompetence);
    const allOperationalLaunches = allHistoricalLaunches
      .filter((launch) => isOfficialCompetence(indicador, launch, regra));
    const historicalLaunches = officialSource
      .filter(hasValidLaunchData)
      .sort(sortByOfficialCompetence);
    const operationalLaunches = historicalLaunches
      .filter((launch) => isOfficialCompetence(indicador, launch, regra));
    const quantitativeLaunches = operationalLaunches
      .filter((launch) => isQuantitativePerformanceLaunch(regra, launch));
    return {
      historicalLaunches,
      operationalLaunches,
      quantitativeLaunches,
      latestOfficialOperationalLaunch: operationalLaunches.at(-1) || null,
      latestOperationalLaunch: allOperationalLaunches.at(-1) || null,
      latestQuantitativeLaunch: selectOfficialLaunch(regra, quantitativeLaunches)
    };
  }

  function executiveCurrentSituation(regra, lancamento, resultadoCalculado = null) {
    if (!["nota_pesquisa_nps", "nota_pesquisa_anual", "melhorias_acumuladas", "projeto_marco_entrega"].includes(regra?.tipoCalculo) || !lancamento) return null;
    if (!isQuantitativePerformanceLaunch(regra, lancamento) && hasValidLaunchData(lancamento)) {
      return "Em acompanhamento";
    }
    return resultadoCalculado?.situacao || lancamento.situacaoCalculada || null;
  }

  function calcularResultadoPorMotor(indicador, regra, lancamentoOficial, lancamentosValidos) {
    if (!window.IndicatorFormulas || !IndicatorFormulas.calcularIndicador || !regra || !lancamentoOficial) return null;
    const lancamentosDoAno = lancamentosValidos
      .filter((item) => item.ano === lancamentoOficial.ano && item.mes <= lancamentoOficial.mes)
      .sort((a, b) => a.mes - b.mes);
    const resultado = IndicatorFormulas.calcularIndicador(indicador, regra, lancamentoOficial, lancamentosDoAno);
    return resultado && !resultado.erro ? resultado : null;
  }

  function obterResultadosMensais(indicador, regra, lancamentosDoIndicador) {
    const lancamentosValidos = (lancamentosDoIndicador || [])
      .filter((launch) => isOfficialCompetence(indicador, launch, regra))
      .filter(hasValidLaunchData)
      .sort(sortByOfficialCompetence);

    return lancamentosValidos.map((lancamento) => {
      const resultadoCalculado = calcularResultadoPorMotor(indicador, regra, lancamento, lancamentosValidos);
      const resultadoMensal = resultadoCalculado && toFiniteNumber(resultadoCalculado.resultadoMensal) !== null
        ? toFiniteNumber(resultadoCalculado.resultadoMensal)
        : toFiniteNumber(lancamento.resultadoMensal ?? lancamento.realizadoMensal);
      const percentualAtingido = resultadoCalculado && toFiniteNumber(resultadoCalculado.percentualAtingidoMensal) !== null
        ? toFiniteNumber(resultadoCalculado.percentualAtingidoMensal)
        : getAtingimento(lancamento);

      return {
        key: `${lancamento.ano}-${String(lancamento.mes).padStart(2, "0")}`,
        label: competenciaCurta(lancamento),
        mes: lancamento.mes,
        ano: lancamento.ano,
        resultado: resultadoMensal,
        percentualAtingido,
        status: lancamento.status,
        lancamento
      };
    });
  }

  function obterResultadoDashboard(indicador, regra, lancamentosDoIndicador, governance = {}) {
    const positionBased = ["nota_pesquisa_nps", "nota_pesquisa_anual", "melhorias_acumuladas", "projeto_marco_entrega"].includes(regra?.tipoCalculo);
    const researchBased = ["nota_pesquisa_nps", "nota_pesquisa_anual"].includes(regra?.tipoCalculo);
    const positions = resolveLatestQuantitativePosition(indicador, regra, lancamentosDoIndicador, governance);
    const lancamentosHistoricosValidos = positions.historicalLaunches;
    const lancamentosOperacionaisValidos = positions.operationalLaunches;
    const lancamentosValidos = positions.quantitativeLaunches;
    const resultadosMensais = obterResultadosMensais(indicador, regra, lancamentosDoIndicador);

    if (!lancamentosValidos.length) {
      const lancamentosOrdenados = [...(lancamentosDoIndicador || [])]
        .filter((launch) => isOfficialCompetence(indicador, launch, regra))
        .sort(sortByOfficialCompetence);
      const agora = new Date();
      const lancamentoCompetenciaAtual = lancamentosOrdenados.find((item) => (
        Number(item.ano) === agora.getFullYear() && Number(item.mes) === agora.getMonth() + 1
      ));
      const lancamentoAcao = lancamentoCompetenciaAtual || lancamentosOperacionaisValidos.at(-1) || lancamentosOrdenados.at(-1) || null;
      const lancamentoPosicaoOficial = positions.latestOfficialOperationalLaunch;
      const possuiAndamento = lancamentoAcao && lancamentoAcao.status !== "Não iniciado";
      const situacaoAtual = executiveCurrentSituation(regra, lancamentoAcao);
      const possuiPosicaoOficial = Boolean(
        lancamentoPosicaoOficial && lancamentoAcao?.status === "Homologado"
      );
      const situacaoOficial = possuiPosicaoOficial ? situacaoAtual : null;
      return {
        indicador,
        regra,
        resultado: null,
        percentualAtingido: null,
        competencia: possuiPosicaoOficial && possuiAndamento ? competencia(lancamentoAcao) : null,
        status: possuiPosicaoOficial ? lancamentoAcao.status : null,
        lancamento: null,
        lancamentoAcao,
        latestOperationalLaunch: lancamentoAcao,
        latestQuantitativeLaunch: null,
        possuiPosicaoOficial,
        competenciaAtual: possuiAndamento ? competencia(lancamentoAcao) : null,
        competenciaMedicao: null,
        competenciaMedicaoCurta: null,
        competenciaResultadoReportado: null,
        competenciaResultadoReportadoCurta: null,
        medicaoOficialPesquisa2026: false,
        resultadoOficialReportado: false,
        contextoResultadoOficial: null,
        statusAtual: lancamentoAcao?.status || "Não iniciado",
        meta: possuiPosicaoOficial ? getOfficialMeta(regra, lancamentoAcao, null) : null,
        situacaoAtual,
        situacaoOficial,
        situacaoCalculada: situacaoOficial || "Sem dados",
        resultadosMensais
      };
    }

    const lancamentoOficial = positions.latestQuantitativeLaunch;
    const lancamentoAcao = positions.latestOperationalLaunch || lancamentoOficial;
    const lancamentoPosicaoOficial = positions.latestOfficialOperationalLaunch || lancamentoOficial;
    const resultadoCalculado = calcularResultadoPorMotor(indicador, regra, lancamentoOficial, lancamentosHistoricosValidos);
    const resultadoOperacional = lancamentoAcao === lancamentoOficial
      ? resultadoCalculado
      : calcularResultadoPorMotor(indicador, regra, lancamentoAcao, lancamentosHistoricosValidos);
    const resultadoPosicaoOficial = lancamentoPosicaoOficial === lancamentoOficial
      ? resultadoCalculado
      : calcularResultadoPorMotor(indicador, regra, lancamentoPosicaoOficial, lancamentosHistoricosValidos);
    const percentualAtingidoTecnico = getOfficialPercent(lancamentoOficial, resultadoCalculado, regra);
    const resultadoTecnico = getOfficialResult(lancamentoOficial, resultadoCalculado);
    const metaTecnica = getOfficialMeta(regra, lancamentoOficial, resultadoCalculado);
    const trimestreOficial = lancamentoOficial.trimestre || `${Math.ceil(Number(lancamentoOficial.mes) / 3)}TRI/${lancamentoOficial.ano}`;
    const apresentacaoOficial = window.IndicatorFormulas?.obterApresentacaoOficialTrimestre?.(regra, trimestreOficial) || null;
    const resultadoReportado = toFiniteNumber(apresentacaoOficial?.resultadoOficialReportado);
    const atingimentoReportado = toFiniteNumber(apresentacaoOficial?.percentualAtingidoOficialReportado);
    const metaReportada = toFiniteNumber(apresentacaoOficial?.metaOficialReportada);
    const resultado = resultadoReportado ?? resultadoTecnico;
    const percentualAtingido = atingimentoReportado ?? percentualAtingidoTecnico;
    const meta = metaReportada ?? metaTecnica;
    const pesquisaAnual = regra?.tipoCalculo === "nota_pesquisa_anual";
    const medicaoOficialPesquisa2026 = pesquisaAnual
      ? isOfficialAnnualResearchMeasurement(regra, lancamentoOficial)
      : null;
    const resultadoOficialReportado = pesquisaAnual && !medicaoOficialPesquisa2026 && resultado !== null;
    const lancamentoMedicao = pesquisaAnual
      ? (medicaoOficialPesquisa2026 ? lancamentoOficial : null)
      : (researchBased ? lancamentoOficial : null);
    const situacaoAtual = executiveCurrentSituation(regra, lancamentoAcao, resultadoOperacional);
    const situacaoTecnica = executiveCurrentSituation(regra, lancamentoPosicaoOficial, resultadoPosicaoOficial)
      || (resultadoCalculado && resultadoCalculado.situacao)
      || lancamentoOficial.situacaoCalculada
      || null;
    const situacaoOficial = apresentacaoOficial?.situacaoOficial || situacaoTecnica;
    const investimentoSocioambiental = regra?.tipoCalculo === "investimento_socioambiental";
    const resultadoFinanceiro = investimentoSocioambiental
      ? toFiniteNumber(resultadoCalculado?.realizadoFinanceiro ?? resultadoTecnico)
      : null;
    const metaFinanceira = investimentoSocioambiental
      ? toFiniteNumber(resultadoCalculado?.metaFinanceira ?? metaTecnica)
      : null;
    const lucroLiquidoReferencia = investimentoSocioambiental
      ? toFiniteNumber(regra?.parametrosCalculo?.lucroLiquidoReferencia)
      : null;
    const resultadoPercentualOficial = investimentoSocioambiental
      ? toFiniteNumber(resultadoCalculado?.resultadoPercentualOficial)
        ?? (resultadoFinanceiro !== null && lucroLiquidoReferencia > 0
          ? resultadoFinanceiro / lucroLiquidoReferencia
          : null)
      : null;
    const metaPercentualCurva = investimentoSocioambiental
      ? toFiniteNumber(regra?.parametrosCalculo?.curvaTrimestralAcumulada?.[trimestreOficial]?.metaPercentualLucro)
      : null;
    const metaPercentual = investimentoSocioambiental
      ? toFiniteNumber(resultadoCalculado?.metaPercentual)
        ?? metaPercentualCurva
        ?? (metaFinanceira !== null && lucroLiquidoReferencia > 0
          ? metaFinanceira / lucroLiquidoReferencia
          : null)
      : null;

    return {
      indicador,
      regra,
      resultado,
      percentualAtingido,
      resultadoTecnico,
      percentualAtingidoTecnico,
      metaTecnica,
      apresentacaoOficialDocumental: Boolean(apresentacaoOficial),
      notaApresentacaoOficial: apresentacaoOficial?.observacao || null,
      competencia: competencia(lancamentoOficial),
      status: lancamentoOficial.status,
      lancamento: lancamentoOficial,
      lancamentoAcao,
      latestOperationalLaunch: lancamentoAcao,
      latestQuantitativeLaunch: lancamentoOficial,
      possuiPosicaoOficial: true,
      competenciaAtual: researchBased ? competencia(lancamentoAcao) : null,
      competenciaMedicao: lancamentoMedicao ? competencia(lancamentoMedicao) : null,
      competenciaMedicaoCurta: lancamentoMedicao ? competenciaCurta(lancamentoMedicao) : null,
      competenciaResultadoReportado: resultadoOficialReportado ? competencia(lancamentoOficial) : null,
      competenciaResultadoReportadoCurta: resultadoOficialReportado ? competenciaCurta(lancamentoOficial) : null,
      medicaoOficialPesquisa2026,
      resultadoOficialReportado,
      contextoResultadoOficial: resultadoOficialReportado ? reportedResultContext(lancamentoOficial) : null,
      statusAtual: positionBased ? lancamentoAcao.status : null,
      meta,
      resultadoFinanceiro,
      metaFinanceira,
      resultadoPercentualOficial,
      metaPercentual,
      dadosCalculados: resultadoCalculado,
      situacaoAtual,
      situacaoOficial,
      situacaoTecnica,
      situacaoCalculada: situacaoOficial,
      resultadosMensais
    };
  }

  function calcularResultadosOficiais(indicadores, lancamentos, regras, governance = {}) {
    return indicadores.map((indicador) => {
      const regra = getRule(indicador, regras);
      const lancamentosDoIndicador = lancamentos.filter(
        (item) => Number(item.indicadorId) === Number(indicador.id)
      );
      return obterResultadoDashboard(indicador, regra, lancamentosDoIndicador, governance);
    });
  }

  function hasOfficialPercent(item) {
    return item && toFiniteNumber(item.percentualAtingido) !== null;
  }

  function calcularDashboard({ indicadores, lancamentos, regras, homologacoes = [], historico = [], auditoria = [], governancaHomologacaoAtual = [] }) {
    const resultadosOficiais = calcularResultadosOficiais(indicadores, lancamentos, regras, { homologacoes, historico, auditoria, governancaHomologacaoAtual });
    const indicadoresComAtingimento = resultadosOficiais.filter(hasOfficialPercent);
    return {
      totalIndicadores: indicadores.length,
      indicadoresPEI: indicadores.filter((item) => item.plano === "PEI").length,
      indicadoresPN: indicadores.filter((item) => item.plano === "PN").length,
      homologados: lancamentos.filter((item) => item.status === "Homologado").length,
      pendentes: lancamentos.filter((item) => item.status === "Enviado para homologação").length,
      devolvidos: lancamentos.filter((item) => item.status === "Devolvido para ajuste").length,
      naoIniciados: lancamentos.filter((item) => item.status === "Não iniciado").length,
      atingimentoOficial: average(indicadoresComAtingimento.map((item) => item.percentualAtingido)),
      abaixoDe80: indicadoresComAtingimento.filter((item) => item.percentualAtingido < 0.8).length,
      resultadosOficiais,
      indicadoresComAtingimento
    };
  }

  function renderCards(resumo) {
    const cards = [
      ["Total de indicadores", resumo.totalIndicadores],
      ["Indicadores PEI", resumo.indicadoresPEI],
      ["Indicadores PN", resumo.indicadoresPN],
      ["Homologados", resumo.homologados],
      ["Pendentes", resumo.pendentes],
      ["Devolvidos", resumo.devolvidos],
      ["Não iniciados", resumo.naoIniciados],
      ["Atingimento oficial", Calculations.formatarPercentual(resumo.atingimentoOficial)],
      ["Abaixo de 80%", resumo.abaixoDe80]
    ];

    document.getElementById("summaryCards").innerHTML = cards.map(([label, value]) => (
      `<article class="summary-card"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`
    )).join("");
  }

  function chart(canvasId, config) {
    if (!window.Chart) return;
    if (chartInstances[canvasId]) {
      chartInstances[canvasId].destroy();
    }
    const canvas = document.getElementById(canvasId);
    if (canvas) {
      canvas.hidden = false;
      const message = canvas.parentElement.querySelector(`[data-empty-chart="${canvasId}"]`);
      if (message) message.hidden = true;
    }
    chartInstances[canvasId] = new Chart(document.getElementById(canvasId), config);
  }

  function renderChartMessage(canvasId, showEmpty, text = "Sem dados preenchidos para exibição.") {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    if (chartInstances[canvasId]) {
      chartInstances[canvasId].destroy();
      delete chartInstances[canvasId];
    }

    let message = canvas.parentElement.querySelector(`[data-empty-chart="${canvasId}"]`);
    if (!message) {
      message = document.createElement("p");
      message.className = "empty-state";
      message.dataset.emptyChart = canvasId;
      canvas.insertAdjacentElement("afterend", message);
    }

    message.textContent = text;
    canvas.hidden = showEmpty;
    message.hidden = !showEmpty;
  }

  function palette(size) {
    const colors = ["#2094ff", "#35d65b", "#31c4ff", "#ff9800", "#f9c846", "#91a7bd", "#2ea8ff", "#0dd4a6"];
    return Array.from({ length: size }, (_, index) => colors[index % colors.length]);
  }

  function percentAxisOptions() {
    return {
      beginAtZero: true,
      ticks: {
        callback: (value) => `${value}%`
      }
    };
  }

  function performanceByPilar(resultadosOficiais) {
    const buckets = {};
    resultadosOficiais.filter(hasOfficialPercent).forEach((resultado) => {
      const pilar = resultado.indicador.pilar || "Não informado";
      buckets[pilar] = buckets[pilar] || [];
      buckets[pilar].push(resultado.percentualAtingido);
    });

    return Object.entries(buckets).map(([pilar, values]) => ({
      pilar,
      percentual: average(values)
    }));
  }

  function monthlyEvolution(resultadosOficiais) {
    const buckets = {};
    resultadosOficiais.filter(hasOfficialPercent).forEach((resultado) => {
      const mes = resultado.lancamento && resultado.lancamento.nomeMes;
      if (!mes) return;
      buckets[mes] = buckets[mes] || [];
      buckets[mes].push(resultado.percentualAtingido);
    });

    return Object.entries(buckets)
      .map(([mes, values]) => ({ mes, percentual: average(values) }))
      .sort((a, b) => (MONTH_ORDER[a.mes] || 99) - (MONTH_ORDER[b.mes] || 99));
  }

  function performanceStatus(resultadosOficiais) {
    return resultadosOficiais.filter(hasOfficialPercent).reduce((acc, item) => {
      const percentual = item.percentualAtingido;
      const label = Calculations.calcularStatusDesempenho(percentual);
      acc[label] = (acc[label] || 0) + 1;
      return acc;
    }, {});
  }

  function ranking(resultadosOficiais) {
    return resultadosOficiais
      .filter(hasOfficialPercent)
      .sort((a, b) => b.percentualAtingido - a.percentualAtingido);
  }

  function renderCharts(indicadores, lancamentos, resumo) {
    if (!window.Chart) return;

    const resultadosOficiais = resumo.resultadosOficiais;
    const planoData = countBy(indicadores, "plano");
    const pilarData = countBy(indicadores, "pilar");
    const statusData = countBy(lancamentos, "status");
    const desempenhoPilar = performanceByPilar(resultadosOficiais);
    const evolucao = monthlyEvolution(resultadosOficiais);
    const desempenhoStatus = performanceStatus(resultadosOficiais);

    chart("chartPlano", {
      type: "doughnut",
      data: {
        labels: Object.keys(planoData),
        datasets: [{ data: Object.values(planoData), backgroundColor: palette(Object.keys(planoData).length) }]
      },
      options: { plugins: { legend: { position: "bottom" } } }
    });

    chart("chartPilar", {
      type: "bar",
      data: {
        labels: Object.keys(pilarData),
        datasets: [{ label: "Indicadores", data: Object.values(pilarData), backgroundColor: "#0f5b99" }]
      },
      options: { indexAxis: "y", plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true } } }
    });

    renderChartMessage("chartDesempenhoPilar", !desempenhoPilar.length, "Sem dados preenchidos para cálculo de desempenho oficial.");
    if (desempenhoPilar.length) chart("chartDesempenhoPilar", {
      type: "bar",
      data: {
        labels: desempenhoPilar.map((item) => item.pilar),
        datasets: [{
          label: "% atingimento oficial",
          data: desempenhoPilar.map((item) => Number((item.percentual * 100).toFixed(2))),
          backgroundColor: "#35d65b"
        }]
      },
      options: { indexAxis: "y", plugins: { legend: { display: false } }, scales: { x: percentAxisOptions() } }
    });

    renderChartMessage("chartEvolucao", !evolucao.length, "Sem dados de atingimento oficial para exibição.");
    if (evolucao.length) chart("chartEvolucao", {
      type: "line",
      data: {
        labels: evolucao.map((item) => item.mes),
        datasets: [{
          label: "% atingimento oficial",
          data: evolucao.map((item) => Number((item.percentual * 100).toFixed(2))),
          borderColor: "#31c4ff",
          backgroundColor: "rgba(49, 196, 255, 0.16)",
          fill: true,
          tension: 0.25
        }]
      },
      options: { scales: { y: percentAxisOptions() } }
    });

    chart("chartStatus", {
      type: "bar",
      data: {
        labels: Object.keys(statusData),
        datasets: [{ label: "Lançamentos", data: Object.values(statusData), backgroundColor: "#ff9800" }]
      },
      options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
    });

    const desempenhoStatusLabels = Object.keys(desempenhoStatus);
    renderChartMessage("chartDesempenhoStatus", !desempenhoStatusLabels.length, "Sem dados de desempenho oficial.");
    if (desempenhoStatusLabels.length) chart("chartDesempenhoStatus", {
      type: "doughnut",
      data: {
        labels: desempenhoStatusLabels,
        datasets: [{ data: Object.values(desempenhoStatus), backgroundColor: palette(desempenhoStatusLabels.length) }]
      },
      options: { plugins: { legend: { position: "bottom" } } }
    });
  }

  function officialSituation(resultado) {
    if (!resultado) return "Sem dados";
    if (resultado.possuiPosicaoOficial === false) return "Sem dados";
    if (resultado.situacaoOficial) {
      return window.Situations ? Situations.normalizarSituacao(resultado.situacaoOficial) : resultado.situacaoOficial;
    }
    if (resultado.situacaoAtual) {
      return window.Situations ? Situations.normalizarSituacao(resultado.situacaoAtual) : resultado.situacaoAtual;
    }
    if (!resultado.lancamento) return "Sem dados";
    if (resultado.situacaoCalculada) {
      return window.Situations ? Situations.normalizarSituacao(resultado.situacaoCalculada) : resultado.situacaoCalculada;
    }
    if (!hasOfficialPercent(resultado)) return "Em andamento";
    if (resultado.percentualAtingido >= 1) return "Atingido";
    return "Abaixo da meta";
  }

  function formatOfficialResult(resultado) {
    if (resultado?.regra?.tipoCalculo === "investimento_socioambiental") {
      return Calculations.formatarPercentual(resultado.resultadoPercentualOficial, 4, 4);
    }
    if (resultado?.regra?.parametrosCalculo?.metaTipo === "meta_oficial_trimestral_projeto") {
      return Calculations.formatarPercentual(resultado.resultado, 2);
    }
    if (resultado?.regra?.tipoCalculo === "execucao_acoes_propostas") {
      return Calculations.formatarValor(resultado.resultado, "quantidade");
    }
    return Calculations.formatarValor(resultado.resultado, resultado.regra && resultado.regra.unidadeMedida);
  }

  function formatOfficialMeta(resultado) {
    if (resultado?.regra?.tipoCalculo === "investimento_socioambiental") {
      return Calculations.formatarPercentual(resultado.metaPercentual, 2, 2);
    }
    if (resultado?.regra?.parametrosCalculo?.metaTipo === "meta_oficial_trimestral_projeto") {
      return Calculations.formatarPercentual(resultado.meta, 2);
    }
    if (resultado?.regra?.parametrosCalculo?.metaTipo === "curva_acumulada_por_competencia" && resultado.meta === null) {
      return "Pendente de curva orcamentaria";
    }
    if (resultado?.regra?.tipoCalculo === "execucao_acoes_propostas") {
      return Calculations.formatarValor(resultado.meta, "quantidade");
    }
    return Calculations.formatarValor(resultado.meta, resultado.regra && resultado.regra.unidadeMedida);
  }

  function badgeClass(status) {
    status = window.Situations ? Situations.normalizarSituacao(status) : status;
    if (status === "Homologado" || status === "Atingido" || status === "Superado") return "ok";
    if (status === "Devolvido para ajuste") return "danger";
    if (status === "Enviado para homologação" || status === "Abaixo da meta") return "warn";
    return "info";
  }

  function actionLink(label, page, lancamento, indicador, modifier = "") {
    const params = new URLSearchParams({ indicadorId: indicador.id });
    if (lancamento) params.set("lancamentoId", lancamento.id);
    if (modifier) params.set("acao", modifier);
    const target = window.AppRoutes ? window.AppRoutes.page(page, params) : `${page}?${params}`;
    return `<a class="secondary-action table-action dashboard-action" href="${target}">${label}</a>`;
  }

  function renderActions(item) {
    const perfil = state.user?.perfil;
    const lancamento = item.lancamentoAcao;
    const status = lancamento?.status || "Não iniciado";
    const actions = [actionLink("Visualizar", "indicadores", lancamento, item.indicador)];

    if (["Administrador", "Unidade Apuradora"].includes(perfil) && ["Não iniciado", "Em preenchimento", "Devolvido para ajuste", "Reaberto"].includes(status)) {
      actions.unshift(actionLink("Preencher", "lancamentos", lancamento, item.indicador));
    }
    if (["Administrador", "Diretoria Homologadora", "Consultor da Diretoria"].includes(perfil) && status === "Enviado para homologação") {
      actions.unshift(actionLink("Homologar", "homologacao", lancamento, item.indicador, "homologar"));
      actions.push(actionLink("Devolver", "homologacao", lancamento, item.indicador, "devolver"));
    }
    if (perfil === "Administrador" && status === "Homologado") {
      actions.unshift(actionLink("Reabrir", "homologacao", lancamento, item.indicador, "reabrir"));
    }

    return `<div class="row-actions dashboard-row-actions">${actions.join("")}</div>`;
  }

  function renderIndicatorRows(items) {
    return items.map((item) => {
      const situacao = officialSituation(item);
      const status = item.status || item.lancamento?.status || "Sem dados";
      const isPlataformaJogos = item.regra?.tipoCalculo === "projeto_marco_entrega";
      return `
        <tr>
          <td class="indicator-name">
            <span>${escapeHtml(limparNomeIndicador(item.indicador.indicador))}</span>
            ${isPlataformaJogos ? "<small>Acompanhamento 2026: evolução do MVP/projeto</small>" : ""}
          </td>
          <td>${escapeHtml(item.competencia || "-")}</td>
          <td class="official-value">${item.lancamento ? formatOfficialResult(item) : "-"}${isPlataformaJogos ? "<small>Evolução realizada do MVP</small>" : ""}</td>
          <td>${formatOfficialMeta(item)}${isPlataformaJogos ? "<small>Meta de evolução do MVP</small>" : ""}</td>
          <td>${hasOfficialPercent(item) ? Calculations.formatarPercentual(item.percentualAtingido) : "-"}${isPlataformaJogos ? "<small>% de atingimento da evolução prevista</small>" : ""}</td>
          <td><span class="badge ${badgeClass(situacao)}">${escapeHtml(situacao)}</span></td>
          <td><span class="badge ${badgeClass(status)}">${escapeHtml(status)}</span></td>
          <td>${renderActions(item)}</td>
        </tr>
      `;
    }).join("");
  }

  function renderStrategicPerformance(resultadosOficiais, ano) {
    const target = document.getElementById("strategicPerformance");
    const planOrder = ["PEI", "PN"];
    const orderedPlans = [
      ...planOrder.filter((plano) => resultadosOficiais.some((item) => item.indicador.plano === plano)),
      ...unique(resultadosOficiais.map((item) => item.indicador.plano)).filter((plano) => !planOrder.includes(plano))
    ];

    if (!resultadosOficiais.length) {
      target.innerHTML = '<div class="panel empty-state">Nenhum indicador encontrado para os filtros selecionados.</div>';
      return;
    }

    target.innerHTML = orderedPlans.map((plano) => {
      const planItems = resultadosOficiais
        .filter((item) => item.indicador.plano === plano)
        .sort((a, b) => (Number(a.indicador.numero) || a.indicador.id) - (Number(b.indicador.numero) || b.indicador.id));
      const pilares = unique(planItems.map((item) => item.indicador.pilar));

      return `
        <article class="strategic-plan strategic-plan-${String(plano).toLowerCase()}">
          <header class="strategic-plan-header">
            <div>
              <span>Plano estratégico</span>
              <h3>${escapeHtml(plano)} ${escapeHtml(ano)}</h3>
            </div>
            <strong>${planItems.length} indicador${planItems.length === 1 ? "" : "es"}</strong>
          </header>
          <div class="strategic-pillars">
            ${pilares.map((pilar, index) => {
              const items = planItems.filter((item) => item.indicador.pilar === pilar);
              return `
                <section class="strategic-pillar">
                  <header class="strategic-pillar-header">
                    <div>
                      <span>Pilar ${index + 1}</span>
                      <h4>${escapeHtml(pilar || "Não informado")}</h4>
                    </div>
                    <strong>${items.length}</strong>
                  </header>
                  <div class="table-wrap strategic-indicators-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Indicador</th>
                          <th>Última competência</th>
                          <th>Resultado oficial</th>
                          <th>Meta</th>
                          <th>Desempenho</th>
                          <th>Situação</th>
                          <th>Status</th>
                          <th>Ações</th>
                        </tr>
                      </thead>
                      <tbody>${renderIndicatorRows(items)}</tbody>
                    </table>
                  </div>
                </section>
              `;
            }).join("")}
          </div>
        </article>
      `;
    }).join("");
  }

  function logVerificacaoOperacional(lancamentos, label = "Base operacional") {
    if (!window.console || !console.table) return;
    console.table({
      escopo: label,
      totalLancamentos: lancamentos.length,
      homologados: lancamentos.filter((item) => item.status === "Homologado").length,
      enviados: lancamentos.filter((item) => item.status === "Enviado para homologação").length,
      devolvidos: lancamentos.filter((item) => item.status === "Devolvido para ajuste").length,
      naoIniciados: lancamentos.filter((item) => item.status === "Não iniciado").length,
      comAtingimento: lancamentos.filter(hasAtingimento).length
    });
  }

  function fillFilters(indicadores, lancamentos) {
    const filterValues = {
      ano: ["2026", ...unique(lancamentos.map((item) => String(item.ano)).filter((ano) => ano !== "2026"))],
      mes: ["Todos", ...unique(lancamentos.map((item) => item.nomeMes))],
      plano: ["Todos", ...unique(indicadores.map((item) => item.plano))],
      pilar: ["Todos", ...unique(indicadores.map((item) => item.pilar))],
      unidade: ["Todos", ...unique(indicadores.map((item) => item.unidadeApuradora))],
      diretoria: ["Todos", ...unique(indicadores.map((item) => item.diretoriaResponsavel))],
      status: ["Todos", ...unique(lancamentos.map((item) => item.status))]
    };

    document.querySelectorAll("[data-filter]").forEach((select) => {
      const key = select.dataset.filter;
      const currentValue = select.value;
      select.innerHTML = filterValues[key].map((value) => `<option>${escapeHtml(value)}</option>`).join("");
      if (filterValues[key].includes(currentValue)) {
        select.value = currentValue;
      }
    });
  }

  function applyFilters(indicadores, lancamentos) {
    const values = Object.fromEntries(
      [...document.querySelectorAll("[data-filter]")].map((select) => [select.dataset.filter, select.value])
    );

    const filteredIndicators = indicadores.filter((item) => (
      (!values.plano || values.plano === "Todos" || item.plano === values.plano) &&
      (!values.pilar || values.pilar === "Todos" || item.pilar === values.pilar) &&
      (!values.unidade || values.unidade === "Todos" || item.unidadeApuradora === values.unidade) &&
      (!values.diretoria || values.diretoria === "Todos" || item.diretoriaResponsavel === values.diretoria)
    ));

    const indicatorIds = new Set(filteredIndicators.map((item) => item.id));
    const competenceLaunches = lancamentos.filter((item) => (
      indicatorIds.has(item.indicadorId) &&
      (!values.ano || String(item.ano) === values.ano) &&
      (!values.mes || values.mes === "Todos" || item.nomeMes === values.mes)
    ));

    let visibleIndicators = filteredIndicators;
    if (values.status && values.status !== "Todos") {
      const preliminary = calcularDashboard({
        indicadores: filteredIndicators,
        lancamentos: competenceLaunches,
        regras: state.regras,
        homologacoes: state.homologacoes,
        historico: state.historico,
        governancaHomologacaoAtual: state.governancaHomologacaoAtual
      });
      const statusIds = new Set(preliminary.resultadosOficiais
        .filter((item) => (item.status || item.lancamento?.status || "Sem dados") === values.status)
        .map((item) => item.indicador.id));
      visibleIndicators = filteredIndicators.filter((item) => statusIds.has(item.id));
    }

    const visibleIds = new Set(visibleIndicators.map((item) => item.id));
    const filteredLaunches = competenceLaunches.filter((item) => visibleIds.has(item.indicadorId));
    const resumo = calcularDashboard({ indicadores: visibleIndicators, lancamentos: filteredLaunches, regras: state.regras, homologacoes: state.homologacoes, historico: state.historico, governancaHomologacaoAtual: state.governancaHomologacaoAtual });
    renderCards(resumo);
    renderCharts(visibleIndicators, filteredLaunches, resumo);
    renderStrategicPerformance(resumo.resultadosOficiais, values.ano || "2026");
  }

  async function init({ data, user }) {
    state = {
      regras: data.regrasIndicadores || [],
      homologacoes: data.homologacoes || [],
      historico: data.historico || data.auditoria || [],
      governancaHomologacaoAtual: data.governancaHomologacaoAtual || [],
      user
    };
    const indicadores = Auth.filterIndicatorsByUser(data.indicadores, user);
    const lancamentos = Auth.filterLaunchesByUser(data.lancamentos, data.indicadores, user);
    logVerificacaoOperacional(data.lancamentos, "global");
    logVerificacaoOperacional(lancamentos, user.perfil || "escopo atual");
    fillFilters(indicadores, lancamentos);
    document.querySelectorAll("[data-filter]").forEach((select) => {
      select.addEventListener("change", () => applyFilters(indicadores, lancamentos));
    });
    applyFilters(indicadores, lancamentos);
  }

  window.PageModules = window.PageModules || {};
  window.PageModules.dashboard = { init };
  window.StrategicResults = {
    calcularDashboard,
    calcularResultadosOficiais,
    resolveLatestQuantitativePosition,
    hasCurrentTransactionalHomologation,
    officialSituation,
    formatOfficialResult,
    formatOfficialMeta,
    hasOfficialPercent
  };
})();
