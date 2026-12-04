(function (root) {
  "use strict";

  const INDICADOR_LUCRO_RECORRENTE_ID = 7;
  const META_ANUAL_LUCRO_RECORRENTE_2026 = 1209000000.00;
  const CAMPO_MENSAL = "lucroLiquidoRecorrenteCompetencia";
  const CAMPO_ACUMULADO_LEGADO = "lucroLiquidoRecorrenteAcumulado";

  const METAS_MENSAIS_2026 = Object.freeze({
    "2026-01": 89555555.56,
    "2026-02": 89555555.55,
    "2026-03": 89555555.56,
    "2026-04": 89555555.55,
    "2026-05": 89555555.56,
    "2026-06": 89555555.55,
    "2026-07": 89555555.56,
    "2026-08": 89555555.55,
    "2026-09": 89555555.56,
    "2026-10": 89555555.56,
    "2026-11": 89555555.55,
    "2026-12": 223888888.89
  });

  const METAS_ACUMULADAS_2026 = Object.freeze(Object.entries(METAS_MENSAIS_2026)
    .reduce((curve, [competence, monthlyTarget]) => {
      const previous = Object.values(curve).at(-1) || 0;
      curve[competence] = (Math.round(previous * 100) + Math.round(monthlyTarget * 100)) / 100;
      return curve;
    }, {}));

  function isIndicador7(value) {
    return Number(value && (value.indicadorId ?? value.id)) === INDICADOR_LUCRO_RECORRENTE_ID;
  }

  function competencia(item) {
    return item?.competencia || `${item?.ano}-${String(item?.mes).padStart(2, "0")}`;
  }

  function ajustarIndicador(indicador) {
    if (!isIndicador7(indicador)) return indicador;
    if (indicador.tipoCalculo && indicador.tipoCalculo !== "lucro_recorrente_mensal") return indicador;
    return Object.assign({}, indicador, {
      periodicidade: "Mensal",
      tipoCalculo: "lucro_recorrente_mensal",
      tipoConsolidacao: "ultima_posicao_mensal_homologada",
      unidadeMedida: "moeda",
      metaAnualDescricao: "R$ 1.209.000.000,00",
      metrica: "Lucro líquido recorrente da competência / meta da competência"
    });
  }

  function ajustarRegra(regra) {
    if (!regra || Number(regra.indicadorId) !== INDICADOR_LUCRO_RECORRENTE_ID) return regra;
    if (regra.tipoCalculo && regra.tipoCalculo !== "lucro_recorrente_mensal") return regra;
    return Object.assign({}, regra, {
      tipoCalculo: "lucro_recorrente_mensal",
      tipoConsolidacao: "ultima_posicao_mensal_homologada",
      unidadeMedida: "moeda",
      metaAnualValor: META_ANUAL_LUCRO_RECORRENTE_2026,
      parametrosCalculo: Object.assign({}, regra.parametrosCalculo || {}, {
        campoValorMensal: CAMPO_MENSAL,
        campoValorAcumuladoLegado: CAMPO_ACUMULADO_LEGADO,
        metaTipo: "curva_mensal_por_competencia",
        metasMensaisPorCompetencia: Object.assign({}, METAS_MENSAIS_2026),
        metasAcumuladasPorCompetencia: Object.assign({}, METAS_ACUMULADAS_2026),
        sentidoMeta: "quanto_maior_melhor"
      }),
      camposEntrada: [{
        nome: CAMPO_MENSAL,
        rotulo: "Lucro líquido recorrente da competência",
        tipo: "moeda",
        obrigatorio: true
      }],
      camposEntradaLegados: [
        ...(regra.camposEntradaLegados || []).filter((field) => field?.nome !== CAMPO_ACUMULADO_LEGADO),
        {
          nome: CAMPO_ACUMULADO_LEGADO,
          rotulo: "Lucro líquido recorrente acumulado até a competência",
          tipo: "moeda"
        }
      ],
      campoResultadoPrincipal: "resultadoMensal",
      campoPercentualAtingido: "percentualAtingidoMensal",
      resultadoOficial: "ultima_posicao_mensal_homologada"
    });
  }

  function normalizarMeta(meta) {
    if (!meta || Number(meta.indicadorId) !== INDICADOR_LUCRO_RECORRENTE_ID || Number(meta.ano) !== 2026) return meta;
    const key = competencia(meta);
    return Object.assign({}, meta, {
      metaMensal: meta.metaMensal ?? METAS_MENSAIS_2026[key],
      fonte: meta.fonte || "curva_mensal_lucro_liquido_recorrente_2026"
    });
  }

  function normalizarLancamento(lancamento) {
    if (!lancamento || Number(lancamento.indicadorId) !== INDICADOR_LUCRO_RECORRENTE_ID || Number(lancamento.ano) !== 2026) return lancamento;
    const key = competencia(lancamento);
    const metaMensal = lancamento.metaReferencia ?? lancamento.metaMensal ?? METAS_MENSAIS_2026[key];
    if (metaMensal === undefined) return lancamento;
    return Object.assign({}, lancamento, {
      metaMensal,
      metaReferencia: metaMensal,
      metaAcumulada: METAS_ACUMULADAS_2026[key],
      metaAnualDescricao: "R$ 1.209.000.000,00"
    });
  }

  function normalizarDados(data) {
    if (!data || typeof data !== "object") return data;
    return Object.assign({}, data, {
      indicadores: Array.isArray(data.indicadores)
        ? data.indicadores.map(ajustarIndicador)
        : data.indicadores,
      regrasIndicadores: Array.isArray(data.regrasIndicadores)
        ? data.regrasIndicadores.map(ajustarRegra)
        : data.regrasIndicadores,
      metas: Array.isArray(data.metas) ? data.metas.map(normalizarMeta) : data.metas,
      lancamentos: Array.isArray(data.lancamentos)
        ? data.lancamentos.map(normalizarLancamento)
        : data.lancamentos
    });
  }

  function instalarCorrecao() {
    if (!root.IndicatorFormulas || root.IndicatorFormulas.__lucroRecorrenteMensal2026) return false;
    const originalObterRegra = root.IndicatorFormulas.obterRegra;
    root.IndicatorFormulas.obterRegra = function (indicador, regras) {
      return ajustarRegra(originalObterRegra.call(this, ajustarIndicador(indicador), regras));
    };
    root.IndicatorFormulas.__lucroRecorrenteMensal2026 = true;
    return true;
  }

  const api = {
    INDICADOR_LUCRO_RECORRENTE_ID,
    META_ANUAL_LUCRO_RECORRENTE_2026,
    CAMPO_MENSAL,
    CAMPO_ACUMULADO_LEGADO,
    METAS_MENSAIS_2026,
    METAS_ACUMULADAS_2026,
    ajustarIndicador,
    ajustarRegra,
    normalizarMeta,
    normalizarLancamento,
    normalizarDados,
    instalarCorrecao
  };

  root.LucroRecorrente = api;
  instalarCorrecao();

  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
