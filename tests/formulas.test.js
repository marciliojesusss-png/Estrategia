const assert = require("node:assert/strict");
const fs = require("node:fs");
require("../assets/js/ieo-recorrente.js");
const formulas = require("../assets/js/formulas.js");
const { loadBootstrapData } = require("./helpers/bootstrap-data");

function closeTo(actual, expected, tolerance = 0.0001) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${actual} to be close to ${expected}`);
}

const indicador = (id, nome = "Indicador") => ({ id, indicador: nome, unidadeMedida: "percentual" });

closeTo(formulas.normalizarPercentual("6,42"), 0.0642);
closeTo(formulas.normalizarPercentual(6.42), 0.0642);
closeTo(formulas.normalizarPercentual("14.03"), 0.1403);
closeTo(formulas.normalizarPercentual("10"), 0.1);
closeTo(formulas.normalizarPercentual("42,5"), 0.425);
closeTo(formulas.normalizarPercentual(0.0642), 0.0642);

const regraOfertas = {
  indicadorId: 1,
  tipoCalculo: "percentual_direto",
  tipoConsolidacao: "acumulado_por_competencia",
  unidadeMedida: "percentual",
  metaAnualValor: 0.1,
  parametrosCalculo: {
    numeradorCampo: "clientesUnicosComOfertaPersonalizadaCompetencia",
    denominadorCampo: "baseClientesAtivosCompetencia",
    metaReferencia: 0.1,
    validarNumeradorAteDenominador: false
  },
  camposEntrada: [
    { nome: "baseClientesAtivosCompetencia", obrigatorio: true },
    { nome: "clientesUnicosComOfertaPersonalizadaCompetencia", obrigatorio: true }
  ]
};

const ofertas = formulas.calcularIndicador(
  indicador(1, "Índice de Ofertas Personalizadas aos Clientes Ativos"),
  regraOfertas,
  { mes: 1, camposEntrada: { baseClientesAtivosCompetencia: 100000, clientesUnicosComOfertaPersonalizadaCompetencia: 20840 } },
  [{ mes: 1, camposEntrada: { baseClientesAtivosCompetencia: 100000, clientesUnicosComOfertaPersonalizadaCompetencia: 20840 } }]
);
closeTo(ofertas.resultadoMensal, 0.2084);
closeTo(ofertas.percentualAtingidoMensal, 2.084);
closeTo(ofertas.resultadoOficialAnual, 0.2084);
closeTo(ofertas.percentualAtingidoAnual, 2.084);
assert.equal(ofertas.resultadoMensalFormatado, "20,84%");
assert.equal(ofertas.percentualAtingidoMensalFormatado, "208,4%");

const ofertasAcimaDaBase = formulas.calcularIndicador(
  indicador(1, "Índice de Ofertas Personalizadas aos Clientes Ativos"),
  regraOfertas,
  { mes: 1, camposEntrada: { baseClientesAtivosCompetencia: 100000, clientesUnicosComOfertaPersonalizadaCompetencia: 120000 } },
  [{ mes: 1, camposEntrada: { baseClientesAtivosCompetencia: 100000, clientesUnicosComOfertaPersonalizadaCompetencia: 120000 } }]
);
closeTo(ofertasAcimaDaBase.resultadoMensal, 1.2);
closeTo(ofertasAcimaDaBase.percentualAtingidoMensal, 12);

const ofertasExemploUsuario = formulas.calcularIndicador(
  indicador(1, "Índice de Ofertas Personalizadas aos Clientes Ativos"),
  regraOfertas,
  { mes: 1, camposEntrada: { baseClientesAtivosCompetencia: 248005, clientesUnicosComOfertaPersonalizadaCompetencia: 636553 } },
  [{ mes: 1, camposEntrada: { baseClientesAtivosCompetencia: 248005, clientesUnicosComOfertaPersonalizadaCompetencia: 636553 } }]
);
closeTo(ofertasExemploUsuario.resultadoMensal, 636553 / 248005);
closeTo(ofertasExemploUsuario.percentualAtingidoMensal, (636553 / 248005) / 0.1);
assert.equal(ofertasExemploUsuario.resultadoMensalFormatado, "256,67%");
assert.equal(ofertasExemploUsuario.percentualAtingidoMensalFormatado, "2.566,69%");

const ofertasInforme1Tri = formulas.calcularIndicador(
  indicador(1, "Índice de Ofertas Personalizadas aos Clientes Ativos"),
  regraOfertas,
  { ano: 2026, mes: 3, competencia: "2026-03", camposEntrada: { baseClientesAtivosCompetencia: 2773599, clientesUnicosComOfertaPersonalizadaCompetencia: 1241587 } },
  [
    { ano: 2026, mes: 1, competencia: "2026-01", camposEntrada: {} },
    { ano: 2026, mes: 2, competencia: "2026-02", camposEntrada: {} },
    { ano: 2026, mes: 3, competencia: "2026-03", camposEntrada: { baseClientesAtivosCompetencia: 2773599, clientesUnicosComOfertaPersonalizadaCompetencia: 1241587 } }
  ]
);
closeTo(ofertasInforme1Tri.resultadoMensal, 1241587 / 2773599);
closeTo(ofertasInforme1Tri.percentualAtingidoMensal, (1241587 / 2773599) / 0.1);
assert.equal(ofertasInforme1Tri.resultadoMensalFormatado, "44,76%");
assert.equal(ofertasInforme1Tri.percentualAtingidoMensalFormatado, "447,64%");
assert.ok(ofertasInforme1Tri.percentualAtingidoMensal > 1);

const ofertasSemBase = formulas.calcularIndicador(
  indicador(1, "Índice de Ofertas Personalizadas aos Clientes Ativos"),
  regraOfertas,
  { mes: 1, camposEntrada: { baseClientesAtivosCompetencia: 0, clientesUnicosComOfertaPersonalizadaCompetencia: 100 } },
  [{ mes: 1, camposEntrada: { baseClientesAtivosCompetencia: 0, clientesUnicosComOfertaPersonalizadaCompetencia: 100 } }]
);
assert.equal(ofertasSemBase.statusCalculo, "erro");
assert.equal(ofertasSemBase.mensagem, "A base de clientes ativos deve ser maior que zero.");

const regraMulheresGestoras = {
  indicadorId: 13,
  tipoCalculo: "percentual_direto",
  tipoConsolidacao: "ultima_posicao",
  unidadeMedida: "percentual",
  metaAnualValor: 0.425,
  parametrosCalculo: {
    numeradorCampo: "mulheresGestorasMes",
    denominadorCampo: "totalGestoresMes",
    metaReferencia: 0.425
  },
  camposEntrada: [
    { nome: "mulheresGestorasMes", obrigatorio: true },
    { nome: "totalGestoresMes", obrigatorio: true },
    { nome: "dataBaseApuracao", obrigatorio: true }
  ]
};

const mulheresGestoras = formulas.calcularIndicador(
  indicador(13, "Mulheres Chefes de Unidade e Gestoras"),
  regraMulheresGestoras,
  { mes: 12, camposEntrada: { mulheresGestorasMes: 20, totalGestoresMes: 40, dataBaseApuracao: "2026-12-31" } },
  [{ mes: 12, camposEntrada: { mulheresGestorasMes: 20, totalGestoresMes: 40, dataBaseApuracao: "2026-12-31" } }]
);
closeTo(mulheresGestoras.resultadoMensal, 0.5);
closeTo(mulheresGestoras.percentualAtingidoMensal, 1.1764705882);
closeTo(mulheresGestoras.resultadoOficialAnual, 0.5);
closeTo(mulheresGestoras.percentualAtingidoAnual, 1.1764705882);
assert.equal(mulheresGestoras.resultadoMensalFormatado, "50%");
assert.equal(mulheresGestoras.percentualAtingidoMensalFormatado, "117,65%");

const mulheresGestorasSetembro = formulas.calcularIndicador(
  indicador(13, "Mulheres Chefes de Unidade e Gestoras"),
  regraMulheresGestoras,
  { mes: 9, camposEntrada: { mulheresGestorasMes: 20, totalGestoresMes: 46, dataBaseApuracao: "2026-09-30" } },
  [{ mes: 9, camposEntrada: { mulheresGestorasMes: 20, totalGestoresMes: 46, dataBaseApuracao: "2026-09-30" } }]
);
closeTo(mulheresGestorasSetembro.resultadoMensal, 20 / 46, 1e-12);
closeTo(mulheresGestorasSetembro.percentualAtingidoMensal, (20 / 46) / 0.425, 1e-12);

const mulheresGestorasNaMeta = formulas.calcularIndicador(
  indicador(13, "Mulheres Chefes de Unidade e Gestoras"),
  regraMulheresGestoras,
  { mes: 9, camposEntrada: { mulheresGestorasMes: 17, totalGestoresMes: 40, dataBaseApuracao: "2026-09-30" } },
  [{ mes: 9, camposEntrada: { mulheresGestorasMes: 17, totalGestoresMes: 40, dataBaseApuracao: "2026-09-30" } }]
);
closeTo(mulheresGestorasNaMeta.percentualAtingidoMensal, 1, 1e-12);

const mulheresGestorasSemResultado = formulas.calcularIndicador(
  indicador(13, "Mulheres Chefes de Unidade e Gestoras"),
  regraMulheresGestoras,
  { mes: 9, camposEntrada: {} },
  [{ mes: 9, camposEntrada: {} }]
);
assert.equal(mulheresGestorasSemResultado.percentualAtingidoMensal, null);
assert.equal(mulheresGestorasSemResultado.percentualAtingidoMensalFormatado, "-");

const mulheresGestorasParcial = formulas.calcularIndicador(
  indicador(13, "Mulheres Chefes de Unidade e Gestoras"),
  regraMulheresGestoras,
  { mes: 12, camposEntrada: { mulheresGestorasMes: 14, totalGestoresMes: 40, dataBaseApuracao: "2026-12-31" } },
  [{ mes: 12, camposEntrada: { mulheresGestorasMes: 14, totalGestoresMes: 40, dataBaseApuracao: "2026-12-31" } }]
);
closeTo(mulheresGestorasParcial.resultadoMensal, 0.35);
closeTo(mulheresGestorasParcial.percentualAtingidoMensal, 0.8235294118);
closeTo(mulheresGestorasParcial.resultadoOficialAnual, 0.35);
closeTo(mulheresGestorasParcial.percentualAtingidoAnual, 0.8235294118);
assert.equal(mulheresGestorasParcial.resultadoMensalFormatado, "35%");
assert.equal(mulheresGestorasParcial.percentualAtingidoMensalFormatado, "82,35%");

const mulheresGestorasInvalidas = formulas.calcularIndicador(
  indicador(13, "Mulheres Chefes de Unidade e Gestoras"),
  regraMulheresGestoras,
  { mes: 12, camposEntrada: { mulheresGestorasMes: 41, totalGestoresMes: 40, dataBaseApuracao: "2026-12-31" } },
  [{ mes: 12, camposEntrada: { mulheresGestorasMes: 41, totalGestoresMes: 40, dataBaseApuracao: "2026-12-31" } }]
);
assert.equal(mulheresGestorasInvalidas.erro, true);

const regraGestoresDiversidade = {
  indicadorId: 14,
  tipoCalculo: "percentual_direto",
  tipoConsolidacao: "ultima_posicao",
  unidadeMedida: "percentual",
  metaAnualValor: 0.35,
  parametrosCalculo: {
    numeradorCampo: "gestoresEnquadradosMes",
    denominadorCampo: "totalGestoresMes",
    metaReferencia: 0.35,
    arredondarResultadoAntesAtingimento: true,
    casasDecimaisResultadoPercentual: 2
  },
  camposEntrada: [
    { nome: "gestoresEnquadradosMes", obrigatorio: true },
    { nome: "totalGestoresMes", obrigatorio: true }
  ]
};

function calcularGestoresDiversidade(gestores, total) {
  const lancamento = { camposEntrada: { gestoresEnquadradosMes: gestores, totalGestoresMes: total } };
  return formulas.calcularIndicador(
    indicador(14, "Gestores Negros, Amarelos, Pardos ou Indígenas e/ou PcD"),
    regraGestoresDiversidade,
    lancamento,
    [lancamento]
  );
}

const gestoresDiversidadeMaio = calcularGestoresDiversidade(12, 45);
closeTo(gestoresDiversidadeMaio.resultadoMensal, 0.2667, 1e-12);
closeTo(gestoresDiversidadeMaio.percentualAtingidoMensal, 0.2667 / 0.35, 1e-12);
assert.equal(gestoresDiversidadeMaio.resultadoMensalFormatado, "26,67%");
assert.equal(gestoresDiversidadeMaio.percentualAtingidoMensalFormatado, "76,2%");

const gestoresDiversidadeJunho = calcularGestoresDiversidade(11, 46);
closeTo(gestoresDiversidadeJunho.resultadoMensal, 0.2391, 1e-12);
closeTo(gestoresDiversidadeJunho.percentualAtingidoMensal, 0.2391 / 0.35, 1e-12);
assert.equal(gestoresDiversidadeJunho.resultadoMensalFormatado, "23,91%");
assert.equal(gestoresDiversidadeJunho.percentualAtingidoMensalFormatado, "68,31%");

const gestoresDiversidadeJulho = calcularGestoresDiversidade(12, 46);
closeTo(gestoresDiversidadeJulho.resultadoMensal, 0.2609, 1e-12);
closeTo(gestoresDiversidadeJulho.percentualAtingidoMensal, 0.2609 / 0.35, 1e-12);
assert.equal(gestoresDiversidadeJulho.resultadoMensalFormatado, "26,09%");
assert.equal(gestoresDiversidadeJulho.percentualAtingidoMensalFormatado, "74,54%");

[
  [9, 33, 0.2727, 0.2727 / 0.35],
  [11, 42, 0.2619, 0.2619 / 0.35],
  [11, 43, 0.2558, 0.2558 / 0.35],
  [11, 43, 0.2558, 0.2558 / 0.35],
  [12, 45, 0.2667, 0.2667 / 0.35],
  [11, 46, 0.2391, 0.2391 / 0.35],
  [12, 46, 0.2609, 0.2609 / 0.35]
].forEach(([gestores, total, resultadoEsperado, atingimentoEsperado]) => {
  const calculado = calcularGestoresDiversidade(gestores, total);
  closeTo(calculado.resultadoMensal, resultadoEsperado, 1e-12);
  closeTo(calculado.percentualAtingidoMensal, atingimentoEsperado, 1e-12);
});

const mulheresGestorasSemArredondamentoIntermediario = formulas.calcularIndicador(
  indicador(13, "Mulheres Chefes de Unidade e Gestoras"),
  regraMulheresGestoras,
  { camposEntrada: { mulheresGestorasMes: 19, totalGestoresMes: 46, dataBaseApuracao: "2026-06-30" } },
  []
);
closeTo(mulheresGestorasSemArredondamentoIntermediario.resultadoMensal, 19 / 46, 1e-12);
closeTo(mulheresGestorasSemArredondamentoIntermediario.percentualAtingidoMensal, (19 / 46) / 0.425, 1e-12);
assert.equal(mulheresGestorasSemArredondamentoIntermediario.percentualAtingidoMensalFormatado, "97,19%");

const regraNps = {
  indicadorId: 2,
  tipoCalculo: "nota_pesquisa_nps",
  tipoConsolidacao: "resultado_pesquisa_ou_ultima_posicao",
  unidadeMedida: "pontos",
  metaAnualValor: 60,
  parametrosCalculo: {
    campoTipoPosicao: "tipoPosicaoNPS",
    campoNps: "npsApurado",
    campoPromotores: "percentualPromotores",
    campoDetratores: "percentualDetratores",
    campoMetaReferencia: "metaReferenciaCompetenciaNPS",
    metaTipo: "meta_absoluta_por_competencia",
    baselineNPS: 55,
    notaReferenciaNPS: 70,
    percentualReducaoGap: 0.20,
    metaAnualMetodologica: 60,
    metaVigenteNPS2026: 60,
    referenciasPorCompetencia: {
      "2026-01": 55, "2026-02": 55, "2026-03": 55,
      "2026-04": 58, "2026-05": 58,
      "2026-06": 60,
      "2026-07": 60, "2026-08": 60, "2026-09": 60,
      "2026-10": 60, "2026-11": 60, "2026-12": 60
    },
    sentidoMeta: "quanto_maior_melhor"
  },
  camposEntrada: [{ nome: "tipoPosicaoNPS", obrigatorio: true }]
};

const nps = formulas.calcularIndicador(
  indicador(2, "Índice de Satisfação de Clientes - NPS"),
  regraNps,
  { ano: 2026, mes: 3, competencia: "2026-03", metaMensal: 55, camposEntrada: { tipoPosicaoNPS: "Baseline", metaReferenciaCompetenciaNPS: 55, npsApurado: 55, dataBasePesquisaNPS: "2026-03-31", fontePesquisaNPS: "Informe" } },
  [{ ano: 2026, mes: 3, competencia: "2026-03", metaMensal: 55, camposEntrada: { tipoPosicaoNPS: "Baseline", metaReferenciaCompetenciaNPS: 55, npsApurado: 55 } }]
);
closeTo(nps.resultadoMensal, 55);
closeTo(nps.percentualAtingidoMensal, 1);
closeTo(nps.resultadoOficialAnual, 55);
closeTo(nps.percentualAtingidoAnual, 1);
assert.equal(nps.resultadoMensalFormatado, "55");
assert.equal(nps.percentualAtingidoMensalFormatado, "100%");
assert.equal(nps.metaReferenciaPeriodo, 55);
assert.equal(nps.metaAnualCorretaNPS, 60);
assert.equal(nps.situacao, "Atingido");
assert.equal(nps.origemNps, "legado");

const npsDetalhado = formulas.calcularIndicador(
  indicador(2, "Índice de Satisfação de Clientes - NPS"),
  regraNps,
  { ano: 2026, mes: 12, competencia: "2026-12", camposEntrada: { tipoPosicaoNPS: "Pesquisa oficial", percentualPromotores: 0.72, percentualDetratores: 0.12 } },
  [{ ano: 2026, mes: 12, competencia: "2026-12", camposEntrada: { tipoPosicaoNPS: "Pesquisa oficial", percentualPromotores: 0.72, percentualDetratores: 0.12 } }]
);
closeTo(npsDetalhado.resultadoMensal, 60);
closeTo(npsDetalhado.percentualAtingidoMensal, 1);
assert.equal(npsDetalhado.situacao, "Atingido");

const npsJunhoHistorico = formulas.calcularIndicador(
  indicador(2, "Índice de Satisfação de Clientes - NPS"),
  regraNps,
  { ano: 2026, mes: 6, competencia: "2026-06", camposEntrada: { tipoPosicaoNPS: "Pesquisa oficial", metaReferenciaCompetenciaNPS: 60, percentualPromotores: "72,63", percentualDetratores: "13,43", npsApurado: 61 } },
  []
);
assert.equal(npsJunhoHistorico.metaReferenciaPeriodo, 60);
closeTo(npsJunhoHistorico.resultadoMensal, 59.2);
closeTo(npsJunhoHistorico.percentualAtingidoMensal, 59.2 / 60);
assert.equal(npsJunhoHistorico.situacao, "Abaixo da meta");
assert.equal(npsJunhoHistorico.origemNps, "componentes_formula");
closeTo(npsJunhoHistorico.percentualPromotores, 0.7263);
closeTo(npsJunhoHistorico.percentualDetratores, 0.1343);

const npsComConfiguracaoCentralAntiga = formulas.calcularIndicador(
  indicador(2, "Índice de Satisfação de Clientes - NPS"),
  {
    ...regraNps,
    metaAnualValor: 58,
    parametrosCalculo: {
      ...regraNps.parametrosCalculo,
      metaAnualMetodologica: 58,
      metaVigenteNPS2026: 58,
      referenciasPorCompetencia: {}
    }
  },
  { ano: 2026, mes: 9, competencia: "2026-09", metaMensal: 58, camposEntrada: { tipoPosicaoNPS: "Pesquisa oficial", percentualPromotores: 0.72, percentualDetratores: 0.12 } },
  []
);
assert.equal(npsComConfiguracaoCentralAntiga.metaReferenciaPeriodo, 60, "a referência canônica do fechamento deve prevalecer sobre o legado 58");
assert.equal(npsComConfiguracaoCentralAntiga.metaAnualCorretaNPS, 60);
closeTo(npsComConfiguracaoCentralAntiga.percentualAtingidoMensal, 1);

const npsAbrilAcompanhamento = formulas.calcularIndicador(
  indicador(2, "Índice de Satisfação de Clientes - NPS"),
  regraNps,
  { ano: 2026, mes: 4, competencia: "2026-04", metaMensal: 58, camposEntrada: { tipoPosicaoNPS: "ultima_pesquisa_disponivel", metaReferenciaCompetenciaNPS: 58, resultadoDocumentalNPS: 55 } },
  []
);
assert.equal(npsAbrilAcompanhamento.metaReferenciaPeriodo, 58);
assert.equal(npsAbrilAcompanhamento.resultadoMensal, 55);
closeTo(npsAbrilAcompanhamento.percentualAtingidoMensal, 55 / 58);
assert.equal(npsAbrilAcompanhamento.situacao, "Abaixo da meta");

const npsSetembroVigente = formulas.calcularIndicador(
  indicador(2, "Índice de Satisfação de Clientes - NPS"),
  regraNps,
  { ano: 2026, mes: 9, competencia: "2026-09", camposEntrada: { tipoPosicaoNPS: "Pesquisa oficial", metaReferenciaCompetenciaNPS: 58, percentualPromotores: 0.715, percentualDetratores: 0.12 } },
  []
);
assert.equal(npsSetembroVigente.metaReferenciaPeriodo, 60);
closeTo(npsSetembroVigente.resultadoMensal, 59.5);
closeTo(npsSetembroVigente.percentualAtingidoMensal, 59.5 / 60);
assert.equal(npsSetembroVigente.situacao, "Abaixo da meta");

const npsSetembroAtingido = formulas.calcularIndicador(
  indicador(2, "Índice de Satisfação de Clientes - NPS"),
  regraNps,
  { ano: 2026, mes: 9, competencia: "2026-09", camposEntrada: { tipoPosicaoNPS: "Pesquisa oficial", percentualPromotores: 0.72, percentualDetratores: 0.12 } },
  []
);
closeTo(npsSetembroAtingido.resultadoMensal, 60);
assert.equal(npsSetembroAtingido.situacao, "Atingido");

const npsSomaInvalida = formulas.calcularIndicador(
  indicador(2, "Índice de Satisfação de Clientes - NPS"),
  regraNps,
  { ano: 2026, mes: 6, competencia: "2026-06", camposEntrada: { tipoPosicaoNPS: "Pesquisa oficial", percentualPromotores: 0.8, percentualDetratores: 0.3 } },
  []
);
assert.equal(npsSomaInvalida.erro, true);
assert.match(npsSomaInvalida.mensagem, /não pode superar 100%/);

const npsParcial = formulas.calcularIndicador(
  indicador(2, "Índice de Satisfação de Clientes - NPS"),
  regraNps,
  { ano: 2026, mes: 6, competencia: "2026-06", camposEntrada: { tipoPosicaoNPS: "Pesquisa oficial", percentualPromotores: 0.7263, npsApurado: 61 } },
  []
);
assert.equal(npsParcial.statusCalculo, "aguardando_dados");
assert.equal(npsParcial.resultadoMensal, null);
assert.match(npsParcial.mensagem, /detratores/);

const npsJulhoAcompanhamento = formulas.calcularIndicador(
  indicador(2, "Índice de Satisfação de Clientes - NPS"),
  regraNps,
  { ano: 2026, mes: 7, competencia: "2026-07", camposEntrada: { tipoPosicaoNPS: "ultima_pesquisa_disponivel", metaReferenciaCompetenciaNPS: 60, resultadoDocumentalNPS: 59.2 } },
  []
);
assert.equal(npsJulhoAcompanhamento.metaReferenciaPeriodo, 60);
assert.equal(npsJulhoAcompanhamento.resultadoMensal, 59.2);
closeTo(npsJulhoAcompanhamento.percentualAtingidoMensal, 59.2 / 60);
assert.equal(npsJulhoAcompanhamento.situacao, "Abaixo da meta");

const regraClimaOrganizacional = {
  indicadorId: 12,
  tipoCalculo: "nota_pesquisa_anual",
  tipoConsolidacao: "resultado_pesquisa_ou_ultima_posicao",
  unidadeMedida: "pontos",
  metaAnualValor: 60,
  parametrosCalculo: {
    campoTipoPosicao: "tipoPosicaoClima",
    campoMetaReferencia: "metaReferenciaClima",
    campoNota: "notaClimaApurada",
    metaTipo: "fixa_anual",
    metaReferencia: 60,
    sentidoMeta: "quanto_maior_melhor"
  },
  camposEntrada: [{ nome: "tipoPosicaoClima", obrigatorio: true }]
};

const climaAcompanhamento = formulas.calcularIndicador(
  indicador(12, "Clima Organizacional"),
  regraClimaOrganizacional,
  { ano: 2026, mes: 3, competencia: "2026-03", camposEntrada: { tipoPosicaoClima: "Acompanhamento", metaReferenciaClima: 60, notaClimaApurada: 60 } },
  [{ ano: 2026, mes: 3, competencia: "2026-03", camposEntrada: { tipoPosicaoClima: "Acompanhamento", metaReferenciaClima: 60, notaClimaApurada: 60 } }]
);
closeTo(climaAcompanhamento.resultadoMensal, 60);
closeTo(climaAcompanhamento.percentualAtingidoMensal, 1);
assert.equal(climaAcompanhamento.situacao, "Em acompanhamento");
assert.equal(climaAcompanhamento.medicaoOficialPesquisa2026, false);
assert.equal(climaAcompanhamento.resultadoOficialReportado, true);

const climaAcompanhamentoSemNota = formulas.calcularIndicador(
  indicador(12, "Clima Organizacional"),
  regraClimaOrganizacional,
  { ano: 2026, mes: 6, competencia: "2026-06", camposEntrada: { tipoPosicaoClima: "Acompanhamento", metaReferenciaClima: 60 } },
  []
);
assert.equal(climaAcompanhamentoSemNota.resultadoMensal, null);
assert.equal(climaAcompanhamentoSemNota.percentualAtingidoMensal, null);
assert.equal(climaAcompanhamentoSemNota.situacao, "Em acompanhamento");
assert.equal(climaAcompanhamentoSemNota.medicaoOficialPesquisa2026, false);
assert.equal(climaAcompanhamentoSemNota.resultadoOficialReportado, false);

const climaFechamentoAnual = formulas.calcularIndicador(
  indicador(12, "Clima Organizacional"),
  regraClimaOrganizacional,
  { ano: 2026, mes: 12, competencia: "2026-12", camposEntrada: { tipoPosicaoClima: "Fechamento anual", metaReferenciaClima: 60, notaClimaApurada: 61 } },
  [{ ano: 2026, mes: 12, competencia: "2026-12", camposEntrada: { tipoPosicaoClima: "Fechamento anual", metaReferenciaClima: 60, notaClimaApurada: 61 } }]
);
closeTo(climaFechamentoAnual.percentualAtingidoMensal, 61 / 60);
assert.equal(climaFechamentoAnual.situacao, "Atingido");
assert.equal(climaFechamentoAnual.medicaoOficialPesquisa2026, true);
assert.equal(climaFechamentoAnual.resultadoOficialReportado, false);

const regraCapacitacaoEmpregados = {
  indicadorId: 15,
  tipoCalculo: "cobertura_capacitacao",
  tipoConsolidacao: "ultima_posicao_acumulada",
  unidadeMedida: "percentual",
  metaAnualValor: 0.90,
  parametrosCalculo: {
    campoPublicoAlvo: "publicoAlvoElegivelCapacitacao",
    campoCapacitados: "empregadosCapacitadosCapacitacao",
    campoQuantidadeCursos: "quantidadeCursosMinimaCapacitacao",
    metaTipo: "curva_trimestral_quantidade_cursos",
    metaCobertura: 0.90,
    curvaTrimestralCursos: {
      "1TRI/2026": { metaCobertura: 0.90, quantidadeCursosMinima: 1, descricao: "90% do público-alvo com 01 curso concluído: Curso de Jogo Responsável" }
    },
    sentidoMeta: "quanto_maior_melhor"
  },
  camposEntrada: [
    { nome: "publicoAlvoElegivelCapacitacao", obrigatorio: true },
    { nome: "empregadosCapacitadosCapacitacao", obrigatorio: true }
  ]
};

const capacitacaoEmpregados = formulas.calcularIndicador(
  indicador(15, "Capacitação dos Empregados da CAIXA Loterias"),
  regraCapacitacaoEmpregados,
  { ano: 2026, mes: 3, trimestre: "1TRI/2026", camposEntrada: { tipoPosicaoCapacitacao: "apuracao_quantitativa", publicoAlvoElegivelCapacitacao: 151, empregadosCapacitadosCapacitacao: 137, quantidadeCursosMinimaCapacitacao: 1 } },
  [{ ano: 2026, mes: 3, trimestre: "1TRI/2026", camposEntrada: { tipoPosicaoCapacitacao: "apuracao_quantitativa", publicoAlvoElegivelCapacitacao: 151, empregadosCapacitadosCapacitacao: 137 } }]
);
closeTo(capacitacaoEmpregados.resultadoMensal, 137 / 151);
closeTo(capacitacaoEmpregados.percentualAtingidoMensal, 1);
closeTo(capacitacaoEmpregados.percentualAtingidoMatematico, (137 / 151) / 0.9);
assert.equal(capacitacaoEmpregados.quantidadeCursosMinimaCapacitacao, 1);
assert.equal(capacitacaoEmpregados.situacao, "Atingido");

const acompanhamentoCapacitacao = formulas.calcularIndicador(
  indicador(15, "Capacitação dos Empregados da CAIXA Loterias"),
  regraCapacitacaoEmpregados,
  {
    ano: 2026,
    mes: 4,
    trimestre: "2TRI/2026",
    status: "Em preenchimento",
    camposEntrada: {
      tipoPosicaoCapacitacao: "acompanhamento",
      acoesAcompanhamentoCapacitacao: "Concluído relatório técnico referente à Trilha de Desenvolvimento."
    }
  },
  []
);
assert.equal(acompanhamentoCapacitacao.erro, undefined);
assert.equal(acompanhamentoCapacitacao.resultadoMensal, null);
assert.equal(acompanhamentoCapacitacao.resultadoOficialAnual, null);
assert.equal(acompanhamentoCapacitacao.percentualAtingidoMensal, null);
assert.equal(acompanhamentoCapacitacao.percentualAtingidoAnual, null);
assert.equal(acompanhamentoCapacitacao.statusCalculo, "acompanhamento");
assert.equal(acompanhamentoCapacitacao.situacao, "Em acompanhamento");

const acompanhamentoCapacitacaoSemTexto = formulas.calcularIndicador(
  indicador(15, "Capacitação dos Empregados da CAIXA Loterias"),
  regraCapacitacaoEmpregados,
  { ano: 2026, mes: 5, trimestre: "2TRI/2026", camposEntrada: { tipoPosicaoCapacitacao: "acompanhamento" } },
  []
);
assert.equal(acompanhamentoCapacitacaoSemTexto.statusCalculo, "aguardando_dados");
assert.equal(acompanhamentoCapacitacaoSemTexto.resultadoMensal, null);

const capacitacaoEmpregadosJunho = formulas.calcularIndicador(
  indicador(15, "Capacitação dos Empregados da CAIXA Loterias"),
  {
    ...regraCapacitacaoEmpregados,
    parametrosCalculo: {
      ...regraCapacitacaoEmpregados.parametrosCalculo,
      curvaTrimestralCursos: {
        ...regraCapacitacaoEmpregados.parametrosCalculo.curvaTrimestralCursos,
        "2TRI/2026": { metaCobertura: 0.90, quantidadeCursosMinima: 2, descricao: "90% do público-alvo com 02 cursos concluídos acumulados" }
      }
    }
  },
  {
    ano: 2026,
    mes: 6,
    trimestre: "2TRI/2026",
    camposEntrada: {
      tipoPosicaoCapacitacao: "apuracao_quantitativa",
      publicoAlvoElegivelCapacitacao: 183,
      empregadosCapacitadosCapacitacao: 177,
      quantidadeCursosMinimaCapacitacao: 1
    }
  },
  []
);
closeTo(capacitacaoEmpregadosJunho.resultadoMensal, 177 / 183);
assert.equal(capacitacaoEmpregadosJunho.percentualAtingidoMensal, 1);
assert.equal(capacitacaoEmpregadosJunho.quantidadeCursosMinimaCapacitacao, 2);
assert.equal(capacitacaoEmpregadosJunho.situacao, "Atingido");

const componentesCapacitacao3Tri = [
  { curso: "Customer Experience", empregadosCapacitados: 163, publicoAlvoElegivel: 171 },
  { curso: "Ecossistema Negocial", empregadosCapacitados: 154, publicoAlvoElegivel: 171 }
];
const capacitacaoOficialSetembro = formulas.calcularIndicador(
  indicador(15, "Capacitação dos Empregados da CAIXA Loterias"),
  {
    ...regraCapacitacaoEmpregados,
    parametrosCalculo: {
      ...regraCapacitacaoEmpregados.parametrosCalculo,
      curvaTrimestralCursos: {
        ...regraCapacitacaoEmpregados.parametrosCalculo.curvaTrimestralCursos,
        "3TRI/2026": { metaCobertura: 0.90, quantidadeCursosMinima: 4, descricao: "90% do público-alvo com 04 cursos concluídos acumulados" }
      }
    }
  },
  {
    ano: 2026,
    mes: 9,
    trimestre: "3TRI/2026",
    metaReferencia: 0.90,
    camposEntrada: {
      tipoPosicaoCapacitacao: "apuracao_quantitativa",
      modoResultadoCapacitacao: "oficial_informado",
      resultadoOficialInformadoCapacitacao: 0.932,
      percentualAtingidoOficialCapacitacao: 1.0355,
      componentesResultadoCapacitacao: componentesCapacitacao3Tri,
      publicoAlvoElegivelCapacitacao: 999,
      empregadosCapacitadosCapacitacao: 1
    }
  },
  []
);
closeTo(capacitacaoOficialSetembro.resultadoMensal, 0.932);
closeTo(capacitacaoOficialSetembro.resultadoOficialAnual, 0.932);
closeTo(capacitacaoOficialSetembro.percentualAtingidoMensal, 1.0355);
closeTo(capacitacaoOficialSetembro.percentualAtingidoAnual, 1.0355);
assert.equal(capacitacaoOficialSetembro.resultadoMensalFormatado, "93,2%");
assert.equal(capacitacaoOficialSetembro.percentualAtingidoMensalFormatado, "103,55%");
assert.equal(capacitacaoOficialSetembro.situacao, "Superado");
assert.equal(capacitacaoOficialSetembro.quantidadeCursosMinimaCapacitacao, 4);
assert.equal(capacitacaoOficialSetembro.percentualAtingidoMatematico, null);
assert.equal(capacitacaoOficialSetembro.componentesResultadoCapacitacao.length, 2);
assert.equal(capacitacaoOficialSetembro.componentesResultadoCapacitacao[0].empregadosCapacitados, 163);
assert.equal(capacitacaoOficialSetembro.componentesResultadoCapacitacao[1].empregadosCapacitados, 154);
assert.notEqual(capacitacaoOficialSetembro.resultadoMensal, (163 + 154) / (171 + 171));
assert.notEqual(capacitacaoOficialSetembro.resultadoMensal, ((163 / 171) + (154 / 171)) / 2);

const curvaCapacitacao = capacitacaoOficialSetembro.quantidadeCursosMinimaCapacitacao;
assert.deepEqual(
  [1, 2, curvaCapacitacao, 5],
  [1, 2, 4, 5],
  "A curva metodológica 1/2/4/5 deve permanecer intacta"
);

assert.equal(formulas.resolverTipoPosicaoCapacitacao({
  status: "Homologado",
  camposEntrada: { publicoAlvoElegivelCapacitacao: 151, empregadosCapacitadosCapacitacao: 137 }
}), "apuracao_quantitativa");
assert.equal(formulas.resolverTipoPosicaoCapacitacao({
  status: "Homologado",
  camposEntrada: { fonteEvidenciaCapacitacao: "Informe trimestral de acompanhamento" }
}), "acompanhamento");

const regraDigitais = {
  indicadorId: 3,
  tipoCalculo: "crescimento_media_mensal",
  tipoConsolidacao: "ultima_posicao",
  unidadeMedida: "percentual",
  metaAnualValor: 0.28,
  parametrosCalculo: { qmaatuCampo: "qmaatu", qmaantCampo: "qmaant", metaCrescimento: 0.28 },
  camposEntrada: [
    { nome: "qmaatu", obrigatorio: true },
    { nome: "qmaant", obrigatorio: true },
    { nome: "dataBaseApuracao", obrigatorio: false }
  ]
};

const digitaisLancamentos = [
  { mes: 1, camposEntrada: { qmaatu: 2480052, qmaant: 1424272, dataBaseApuracao: "2026-01-31" } }
];
const digitais = formulas.calcularIndicador(
  indicador(3, "Índice de Clientes Ativos em Canais Digitais"),
  regraDigitais,
  digitaisLancamentos[0],
  digitaisLancamentos
);
closeTo(digitais.resultadoMensal, 2480052 / 1424272 - 1);
closeTo(digitais.percentualAtingidoMensal, (2480052 / 1424272 - 1) / 0.28);
closeTo(digitais.resultadoOficialAnual, 2480052 / 1424272 - 1);
closeTo(digitais.percentualAtingidoAnual, (2480052 / 1424272 - 1) / 0.28);
assert.equal(digitais.resultadoMensalFormatado, "74,13%");
assert.equal(digitais.percentualAtingidoMensalFormatado, "264,74%");

const digitaisSemBase = formulas.calcularIndicador(
  indicador(3, "Índice de Clientes Ativos em Canais Digitais"),
  regraDigitais,
  { mes: 1, camposEntrada: { qmaatu: 2480052, qmaant: 0 } },
  [{ mes: 1, camposEntrada: { qmaatu: 2480052, qmaant: 0 } }]
);
assert.equal(digitaisSemBase.erro, true);
assert.equal(digitaisSemBase.mensagem, "QMAANT deve ser maior que zero para cálculo do indicador.");

const regraAprimoramento = {
  indicadorId: 4,
  tipoCalculo: "melhorias_acumuladas",
  tipoConsolidacao: "quantidade_acumulada",
  unidadeMedida: "percentual",
  metaAnualValor: 0.25,
  parametrosCalculo: {
    campoTipoPosicao: "tipoPosicaoAprimoramento",
    campoPosicaoAcumulada: "melhoriasImplementadasAcumuladas",
    campoValor: "melhoriasImplementadasMes",
    campoValorLegado: "melhoriasEntreguesMes",
    totalMelhoriasPlano2026: 22,
    metaPercentualAnualAprimoramento: 0.25,
    metaMinimaMelhoriasAno: 6,
    metaTipo: "curva_trimestral_acumulada",
    curvaTrimestralAcumulada: {
      "1TRI/2026": { metaPercentual: 0.0454, metaQuantidadeAcumulada: 1 },
      "2TRI/2026": { metaPercentual: 0.1364, metaQuantidadeAcumulada: 3 },
      "3TRI/2026": { metaPercentual: 0.1818, metaQuantidadeAcumulada: 4 },
      "4TRI/2026": { metaPercentual: 0.25, metaQuantidadeAcumulada: 6 }
    },
    sentidoMeta: "quanto_maior_melhor"
  },
  camposEntrada: [
    { nome: "tipoPosicaoAprimoramento", obrigatorio: true },
    { nome: "melhoriasImplementadasMes", obrigatorio: false },
    { nome: "melhoriasImplementadasAcumuladas", obrigatorio: false, somenteLeitura: true },
    { nome: "descricaoMelhoriasMes", obrigatorio: false }
  ]
};

const melhoriasLancamentos = [
  { ano: 2026, mes: 1, status: "Homologado", camposEntrada: { melhoriasImplementadasMes: 0 } },
  { ano: 2026, mes: 2, status: "Homologado", camposEntrada: { melhoriasImplementadasMes: 0 } },
  { ano: 2026, mes: 3, status: "Homologado", camposEntrada: { melhoriasImplementadasMes: 1 } }
];
const melhorias = formulas.calcularIndicador(
  indicador(4, "Aprimoramento da Experiência do Cliente"),
  regraAprimoramento,
  melhoriasLancamentos[2],
  melhoriasLancamentos
);
closeTo(melhorias.resultadoMensal, 1 / 22);
closeTo(melhorias.resultadoAcumulado, 1 / 22);
closeTo(melhorias.resultadoOficialAnual, 1 / 22);
closeTo(melhorias.percentualAtingidoMensal, 1);
closeTo(melhorias.percentualAtingidoAnual, 1);
assert.equal(melhorias.resultadoMensalFormatado, "4,55%");
assert.equal(melhorias.percentualAtingidoMensalFormatado, "100%");
assert.equal(melhorias.melhoriasEntreguesAcumuladas, 1);
assert.equal(melhorias.melhoriasImplementadasAcumuladas, 1);
assert.equal(melhorias.percentualPlanoExecutadoCalculado > 0.0454, true);
assert.equal(melhorias.situacao, "Atingido");

const melhoriasAcimaDoPlano = formulas.calcularIndicador(
  indicador(4, "Aprimoramento da Experiência do Cliente"),
  regraAprimoramento,
  { ano: 2026, mes: 6, camposEntrada: { melhoriasImplementadasMes: 12 } },
  [
    { ano: 2026, mes: 3, camposEntrada: { melhoriasImplementadasMes: 11 } },
    { ano: 2026, mes: 6, camposEntrada: { melhoriasImplementadasMes: 12 } }
  ]
);
assert.equal(melhoriasAcimaDoPlano.erro, true);
assert.equal(melhoriasAcimaDoPlano.mensagem, "A posição acumulada não pode ser maior que 22, a base de melhorias mapeadas.");

const aprimoramentoAcompanhamento = formulas.calcularIndicador(
  indicador(4, "Aprimoramento da Experiência do Cliente"),
  regraAprimoramento,
  { ano: 2026, mes: 4, camposEntrada: { tipoPosicaoAprimoramento: "acompanhamento" } },
  melhoriasLancamentos
);
assert.equal(aprimoramentoAcompanhamento.statusCalculo, "acompanhamento");
assert.equal(aprimoramentoAcompanhamento.resultadoMensal, null);
assert.equal(aprimoramentoAcompanhamento.percentualAtingidoMensal, null);
assert.equal(aprimoramentoAcompanhamento.situacao, "Em acompanhamento");

const aprimoramentoPosicoes2Tri = [
  ...melhoriasLancamentos,
  { ano: 2026, mes: 4, status: "Homologado", camposEntrada: { tipoPosicaoAprimoramento: "acompanhamento" } },
  { ano: 2026, mes: 5, status: "Homologado", camposEntrada: { tipoPosicaoAprimoramento: "acompanhamento" } },
  { ano: 2026, mes: 6, status: "Homologado", camposEntrada: { tipoPosicaoAprimoramento: "fechamento_quantitativo", melhoriasImplementadasMes: 3 } }
];
const aprimoramentoJunho = formulas.calcularIndicador(
  indicador(4, "Aprimoramento da Experiência do Cliente"),
  regraAprimoramento,
  aprimoramentoPosicoes2Tri.at(-1),
  aprimoramentoPosicoes2Tri
);
closeTo(aprimoramentoJunho.resultadoMensal, 4 / 22);
closeTo(aprimoramentoJunho.metaTrimestral, 3 / 22);
closeTo(aprimoramentoJunho.percentualAtingidoMensal, 4 / 3);
assert.equal(aprimoramentoJunho.resultadoMensalFormatado, "18,18%");
assert.equal(aprimoramentoJunho.percentualAtingidoMensalFormatado, "133,33%");
assert.equal(aprimoramentoJunho.melhoriasImplementadasAcumuladasAnterior, 1);
assert.equal(aprimoramentoJunho.novasMelhoriasPeriodo, 3);
assert.equal(aprimoramentoJunho.melhoriasImplementadasAcumuladas, 4);
assert.equal(aprimoramentoJunho.situacao, "Atingido");

const aprimoramentoSetembro = formulas.calcularIndicador(
  indicador(4, "Aprimoramento da Experiência do Cliente"),
  regraAprimoramento,
  { ano: 2026, mes: 9, camposEntrada: { tipoPosicaoAprimoramento: "fechamento_quantitativo", melhoriasImplementadasMes: 2 } },
  [
    ...aprimoramentoPosicoes2Tri,
    { ano: 2026, mes: 9, camposEntrada: { tipoPosicaoAprimoramento: "fechamento_quantitativo", melhoriasImplementadasMes: 2 } }
  ]
);
closeTo(aprimoramentoSetembro.resultadoMensal, 6 / 22);
assert.equal(aprimoramentoSetembro.melhoriasImplementadasAcumuladas, 6);

const aprimoramentoDecrescente = formulas.calcularIndicador(
  indicador(4, "Aprimoramento da Experiência do Cliente"),
  regraAprimoramento,
  { ano: 2026, mes: 6, camposEntrada: { tipoPosicaoAprimoramento: "fechamento_quantitativo", melhoriasImplementadasAcumuladas: 0 } },
  [...melhoriasLancamentos, { ano: 2026, mes: 6, camposEntrada: { tipoPosicaoAprimoramento: "fechamento_quantitativo", melhoriasImplementadasAcumuladas: 0 } }]
);
assert.equal(aprimoramentoDecrescente.erro, true);
assert.equal(aprimoramentoDecrescente.mensagem, "A posição acumulada não pode ser inferior à última posição quantitativa registrada.");

const aprimoramentoLimite = formulas.calcularIndicador(
  indicador(4, "Aprimoramento da Experiência do Cliente"),
  regraAprimoramento,
  { ano: 2026, mes: 6, camposEntrada: { tipoPosicaoAprimoramento: "fechamento_quantitativo", melhoriasImplementadasMes: 2 } },
  [
    { ano: 2026, mes: 3, camposEntrada: { tipoPosicaoAprimoramento: "fechamento_quantitativo", melhoriasImplementadasAcumuladas: 21 } },
    { ano: 2026, mes: 6, camposEntrada: { tipoPosicaoAprimoramento: "fechamento_quantitativo", melhoriasImplementadasMes: 2 } }
  ]
);
assert.equal(aprimoramentoLimite.erro, true);

const aprimoramentoCompatibilidadeAcumulada = formulas.calcularIndicador(
  indicador(4, "Aprimoramento da Experiência do Cliente"),
  regraAprimoramento,
  { ano: 2026, mes: 6, camposEntrada: { tipoPosicaoAprimoramento: "fechamento_quantitativo", melhoriasImplementadasAcumuladas: 4 } },
  [...melhoriasLancamentos, { ano: 2026, mes: 6, camposEntrada: { tipoPosicaoAprimoramento: "fechamento_quantitativo", melhoriasImplementadasAcumuladas: 4 } }]
);
assert.equal(aprimoramentoCompatibilidadeAcumulada.melhoriasImplementadasAcumuladas, 4);
assert.equal(aprimoramentoCompatibilidadeAcumulada.fonteCalculoAprimoramento, "posicao_absoluta_compatibilidade");

const aprimoramentoDuplaFonte = formulas.calcularIndicador(
  indicador(4, "Aprimoramento da Experiência do Cliente"),
  regraAprimoramento,
  { ano: 2026, mes: 6, camposEntrada: { tipoPosicaoAprimoramento: "fechamento_quantitativo", melhoriasImplementadasMes: 3, melhoriasImplementadasAcumuladas: 4 } },
  [...melhoriasLancamentos, { ano: 2026, mes: 6, camposEntrada: { tipoPosicaoAprimoramento: "fechamento_quantitativo", melhoriasImplementadasMes: 3, melhoriasImplementadasAcumuladas: 4 } }]
);
assert.equal(aprimoramentoDuplaFonte.melhoriasImplementadasAcumuladas, 4);
assert.equal(aprimoramentoDuplaFonte.fonteCalculoAprimoramento, "incremento_periodo");

const aprimoramentoAposPosicaoAbsoluta = formulas.calcularIndicador(
  indicador(4, "Aprimoramento da Experiência do Cliente"),
  regraAprimoramento,
  { ano: 2026, mes: 9, camposEntrada: { tipoPosicaoAprimoramento: "fechamento_quantitativo", melhoriasImplementadasMes: 2 } },
  [
    { ano: 2026, mes: 3, camposEntrada: { tipoPosicaoAprimoramento: "fechamento_quantitativo", melhoriasImplementadasMes: 1 } },
    { ano: 2026, mes: 6, camposEntrada: { tipoPosicaoAprimoramento: "fechamento_quantitativo", melhoriasImplementadasAcumuladas: 4 } },
    { ano: 2026, mes: 9, camposEntrada: { tipoPosicaoAprimoramento: "fechamento_quantitativo", melhoriasImplementadasMes: 2 } }
  ]
);
assert.equal(aprimoramentoAposPosicaoAbsoluta.melhoriasImplementadasAcumuladas, 6);

const aprimoramentoZeroIncremental = formulas.calcularIndicador(
  indicador(4, "Aprimoramento da Experiência do Cliente"),
  regraAprimoramento,
  { ano: 2026, mes: 6, camposEntrada: { tipoPosicaoAprimoramento: "fechamento_quantitativo", melhoriasImplementadasMes: 0 } },
  [...melhoriasLancamentos, { ano: 2026, mes: 6, camposEntrada: { tipoPosicaoAprimoramento: "fechamento_quantitativo", melhoriasImplementadasMes: 0 } }]
);
assert.equal(aprimoramentoZeroIncremental.erro, undefined);
assert.equal(aprimoramentoZeroIncremental.melhoriasImplementadasAcumuladas, 1);

const aprimoramentoLegado = formulas.calcularIndicador(
  indicador(4, "Aprimoramento da Experiência do Cliente"),
  regraAprimoramento,
  { ano: 2026, mes: 3, camposEntrada: { melhoriasEntreguesMes: 1 } },
  [{ ano: 2026, mes: 3, camposEntrada: { melhoriasEntreguesMes: 1 } }]
);
assert.equal(aprimoramentoLegado.melhoriasImplementadasAcumuladas, 1);
assert.equal(aprimoramentoLegado.resultadoMensalFormatado, "4,55%");

const regraGgr = {
  indicadorId: 5,
  tipoCalculo: "ggr_formula",
  tipoConsolidacao: "acumulado_por_soma_mensal",
  unidadeMedida: "moeda",
  metaAnualValor: 15600000000,
  parametrosCalculo: {
    campoArrecadacao: "arrecadacaoTotalMes",
    campoPremios: "premiosAPagarMes",
    metaTipo: "curva_acumulada_por_competencia",
    metasAcumuladasPorCompetencia: {
      "2026-01": 1056593039,
      "2026-02": 1997659493,
      "2026-03": 3070246140.78,
      "2026-12": 15600000000
    }
  },
  camposEntrada: [
    { nome: "arrecadacaoTotalMes", obrigatorio: true },
    { nome: "premiosAPagarMes", obrigatorio: true }
  ]
};

const ggr = formulas.calcularIndicador(
  indicador(5, "Gross Gaming Revenue (GGR)"),
  regraGgr,
  { ano: 2026, mes: 1, competencia: "2026-01", camposEntrada: { arrecadacaoTotalMes: 1900000000, premiosAPagarMes: 843406961.43 } },
  [{ ano: 2026, mes: 1, competencia: "2026-01", camposEntrada: { arrecadacaoTotalMes: 1900000000, premiosAPagarMes: 843406961.43 } }]
);
closeTo(ggr.resultadoMensal, 1056593038.57);
closeTo(ggr.ggrCalculadoMes, 1056593038.57);
closeTo(ggr.percentualAtingidoMensal, 1056593038.57 / 1056593039);
closeTo(ggr.resultadoOficialAnual, 1056593038.57);
closeTo(ggr.percentualAtingidoAnual, 1056593038.57 / 1056593039);
assert.equal(ggr.resultadoMensalFormatado, "R$\u00a01.056.593.038,57");
assert.equal(ggr.percentualAtingidoMensalFormatado, "100%");

const ggrSemPremios = formulas.calcularIndicador(
  indicador(5, "Gross Gaming Revenue (GGR)"),
  regraGgr,
  { ano: 2026, mes: 1, competencia: "2026-01", camposEntrada: { arrecadacaoTotalMes: 1900000000 } },
  [{ ano: 2026, mes: 1, competencia: "2026-01", camposEntrada: { arrecadacaoTotalMes: 1900000000 } }]
);
assert.equal(ggrSemPremios.statusCalculo, "aguardando_dados");
assert.equal(ggrSemPremios.mensagem, "Dados insuficientes para cálculo.");

const regraLucroLiquido = {
  indicadorId: 7,
  tipoCalculo: "lucro_recorrente_mensal",
  tipoConsolidacao: "ultima_posicao_mensal_homologada",
  unidadeMedida: "moeda",
  metaAnualValor: 1209000000.00,
  parametrosCalculo: {
    campoValorMensal: "lucroLiquidoRecorrenteCompetencia",
    campoValorAcumuladoLegado: "lucroLiquidoRecorrenteAcumulado",
    metaTipo: "curva_mensal_por_competencia",
    metasMensaisPorCompetencia: {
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
    }
  },
  camposEntrada: [{ nome: "lucroLiquidoRecorrenteCompetencia", obrigatorio: true }]
};
const historicoLucro = [
  { ano: 2026, mes: 1, competencia: "2026-01", camposEntrada: { lucroLiquidoRecorrenteAcumulado: 119377680.03 } },
  { ano: 2026, mes: 2, competencia: "2026-02", camposEntrada: { lucroLiquidoRecorrenteAcumulado: 222011430.58 } },
  { ano: 2026, mes: 3, competencia: "2026-03", camposEntrada: { lucroLiquidoRecorrenteAcumulado: 336321887.69 } }
];
const lucroJaneiro = formulas.calcularIndicador(
  indicador(7, "Lucro Liquido Recorrente"),
  regraLucroLiquido,
  historicoLucro[0],
  historicoLucro
);
closeTo(lucroJaneiro.percentualAtingidoMensal, 119377680.03 / 89555555.56);
assert.equal(lucroJaneiro.situacao, "Atingido");
assert.equal(lucroJaneiro.resultadoMensal, 119377680.03);
const lucroMarco = formulas.calcularIndicador(
  indicador(7, "Lucro Liquido Recorrente"),
  regraLucroLiquido,
  historicoLucro[2],
  historicoLucro
);
closeTo(lucroMarco.resultadoMensal, 114310457.11);
closeTo(lucroMarco.percentualAtingidoMensal, 114310457.11 / 89555555.56);
closeTo(lucroMarco.resultadoOficialAnual, 114310457.11);
closeTo(lucroMarco.resultadoAcumulado, 336321887.69);
closeTo(lucroMarco.metaAcumulada, 268666666.67);

const lucroAbaixoDaMeta = formulas.calcularIndicador(
  indicador(7, "Lucro Liquido Recorrente"),
  regraLucroLiquido,
  { ano: 2026, mes: 6, competencia: "2026-06", camposEntrada: { lucroLiquidoRecorrenteCompetencia: 80000000 } },
  [{ ano: 2026, mes: 6, competencia: "2026-06", camposEntrada: { lucroLiquidoRecorrenteCompetencia: 80000000 } }]
);
closeTo(lucroAbaixoDaMeta.percentualAtingidoMensal, 80000000 / 89555555.55);
assert.equal(lucroAbaixoDaMeta.situacao, "Abaixo da meta");

const lucroMensalPrioritario = formulas.calcularIndicador(
  indicador(7, "Lucro Liquido Recorrente"),
  regraLucroLiquido,
  {
    ano: 2026,
    mes: 2,
    competencia: "2026-02",
    camposEntrada: {
      lucroLiquidoRecorrenteCompetencia: 100000000,
      lucroLiquidoRecorrenteAcumulado: 999999999
    }
  },
  [{ ano: 2026, mes: 1, competencia: "2026-01", camposEntrada: { lucroLiquidoRecorrenteAcumulado: 119377680.03 } }]
);
assert.equal(lucroMensalPrioritario.resultadoMensal, 100000000, "O campo mensal explícito deve prevalecer sobre o acumulado legado");
assert.equal(lucroMensalPrioritario.situacao, "Atingido");

const janeiroForte = { ano: 2026, mes: 1, competencia: "2026-01", camposEntrada: { lucroLiquidoRecorrenteCompetencia: 179111111.12 } };
const fevereiroFraco = { ano: 2026, mes: 2, competencia: "2026-02", camposEntrada: { lucroLiquidoRecorrenteCompetencia: 71644444.44 } };
const lucroFevereiroFraco = formulas.calcularIndicador(
  indicador(7, "Lucro Liquido Recorrente"),
  regraLucroLiquido,
  fevereiroFraco,
  [janeiroForte, fevereiroFraco]
);
closeTo(lucroFevereiroFraco.percentualAtingidoMensal, 0.8);
assert.equal(lucroFevereiroFraco.situacao, "Abaixo da meta");
assert.ok(lucroFevereiroFraco.percentualAtingidoAcumulado > 1, "O mês forte anterior mantém o acumulado acima da curva");

const janeiroFraco = { ano: 2026, mes: 1, competencia: "2026-01", camposEntrada: { lucroLiquidoRecorrenteCompetencia: 10000000 } };
const fevereiroForte = { ano: 2026, mes: 2, competencia: "2026-02", camposEntrada: { lucroLiquidoRecorrenteCompetencia: 100000000 } };
const lucroFevereiroForte = formulas.calcularIndicador(
  indicador(7, "Lucro Liquido Recorrente"),
  regraLucroLiquido,
  fevereiroForte,
  [janeiroFraco, fevereiroForte]
);
assert.ok(lucroFevereiroForte.percentualAtingidoAcumulado < 1, "O acumulado permanece abaixo da curva");
assert.ok(lucroFevereiroForte.percentualAtingidoMensal > 1, "O resultado do mês supera a meta mensal");
assert.equal(lucroFevereiroForte.situacao, "Atingido");

const resultadosJanJun = [119377680.03, 102633750.55, 114310457.11, 111802634.71, 114547512.59, 108526486.50]
  .map((value, index) => ({
    ano: 2026,
    mes: index + 1,
    competencia: `2026-${String(index + 1).padStart(2, "0")}`,
    camposEntrada: { lucroLiquidoRecorrenteCompetencia: value }
  }));
const lucroJunho = formulas.calcularIndicador(
  indicador(7, "Lucro Liquido Recorrente"),
  regraLucroLiquido,
  resultadosJanJun[5],
  resultadosJanJun
);
closeTo(lucroJunho.resultadoMensal, 108526486.50);
closeTo(lucroJunho.metaReferenciaMensal, 89555555.55);
closeTo(lucroJunho.percentualAtingidoMensal, 108526486.50 / 89555555.55);
closeTo(lucroJunho.resultadoAcumulado, 671198521.49);
closeTo(lucroJunho.metaAcumulada, 537333333.33);
assert.equal(lucroJunho.situacao, "Atingido");

const somaMetaAnualLucro = Object.values(regraLucroLiquido.parametrosCalculo.metasMensaisPorCompetencia)
  .reduce((sum, value) => sum + Math.round(value * 100), 0) / 100;
assert.equal(somaMetaAnualLucro, 1209000000.00, "a curva mensal oficial deve fechar com a meta anual");
assert.equal(regraLucroLiquido.metaAnualValor, 1209000000.00, "a meta anual oficial deve ser independente da curva mensal");
assert.equal(somaMetaAnualLucro, regraLucroLiquido.metaAnualValor);

const lucroComLacunaLegada = formulas.calcularIndicador(
  indicador(7, "Lucro Liquido Recorrente"),
  regraLucroLiquido,
  { ano: 2026, mes: 5, competencia: "2026-05", camposEntrada: { lucroLiquidoRecorrenteAcumulado: 562672034.99 } },
  [
    { ano: 2026, mes: 3, competencia: "2026-03", camposEntrada: { lucroLiquidoRecorrenteAcumulado: 336321887.69 } },
    { ano: 2026, mes: 5, competencia: "2026-05", camposEntrada: { lucroLiquidoRecorrenteAcumulado: 562672034.99 } }
  ]
);
assert.equal(lucroComLacunaLegada.erro, true);
assert.equal(lucroComLacunaLegada.resultadoMensal, null);
const regraPix = {
  indicadorId: 9,
  tipoCalculo: "razao_pix",
  tipoConsolidacao: "razao_acumulada_no_ano",
  unidadeMedida: "percentual",
  metaAnualValor: 0.65,
  parametrosCalculo: {
    campoNumerador: "arrecadacaoPixMes",
    campoDenominador: "arrecadacaoTotalCanaisEletronicosMes"
  },
  camposEntrada: [
    { nome: "arrecadacaoPixMes", obrigatorio: true },
    { nome: "arrecadacaoTotalCanaisEletronicosMes", obrigatorio: false }
  ]
};

const regraCanaisDigitais = {
  indicadorId: 8,
  tipoCalculo: "razao_canais_digitais",
  tipoConsolidacao: "razao_acumulada_no_periodo",
  unidadeMedida: "percentual",
  metaAnualValor: 0.2805,
  parametrosCalculo: {
    campoNumerador: "arrecadacaoCanaisEletronicosMes",
    campoDenominador: "arrecadacaoTotalProdutosLoteriasMes",
    metaReferencia: 0.2805
  },
  camposEntrada: [
    { nome: "arrecadacaoCanaisEletronicosMes", obrigatorio: true },
    { nome: "arrecadacaoTotalProdutosLoteriasMes", obrigatorio: true }
  ]
};
const canaisDigitaisLancamentos = [
  { mes: 1, camposEntrada: { arrecadacaoCanaisEletronicosMes: "R$ 590.000.000,00", arrecadacaoTotalProdutosLoteriasMes: "1.990.000.000,00" } },
  { mes: 2, camposEntrada: { arrecadacaoCanaisEletronicosMes: "590.000.000,00", arrecadacaoTotalProdutosLoteriasMes: "1.990.000.000,00" } },
  { mes: 3, camposEntrada: { arrecadacaoCanaisEletronicosMes: "590.200.000,00", arrecadacaoTotalProdutosLoteriasMes: "1.986.900.000,00" } }
];
const canaisDigitaisTri = formulas.calcularIndicador(
  indicador(8, "Vendas Provenientes de Canais Digitais"),
  regraCanaisDigitais,
  canaisDigitaisLancamentos[2],
  canaisDigitaisLancamentos
);
closeTo(canaisDigitaisTri.resultadoAcumulado, 1770200000 / 5966900000);
closeTo(canaisDigitaisTri.percentualAtingidoAcumulado, (1770200000 / 5966900000) / 0.2805);
assert.equal(canaisDigitaisTri.resultadoAcumuladoFormatado, "29,67%");
assert.equal(canaisDigitaisTri.situacao, "Atingido");
assert.equal(canaisDigitaisTri.canaisEletronicosAcumulado, 1770200000);
assert.equal(canaisDigitaisTri.produtosLoteriasAcumulado, 5966900000);

const canaisDigitaisSemDenominador = formulas.calcularIndicador(
  indicador(8, "Vendas Provenientes de Canais Digitais"),
  regraCanaisDigitais,
  { mes: 1, camposEntrada: { arrecadacaoCanaisEletronicosMes: 590000000 } },
  [{ mes: 1, camposEntrada: { arrecadacaoCanaisEletronicosMes: 590000000 } }]
);
assert.equal(canaisDigitaisSemDenominador.statusCalculo, "aguardando_dados");
assert.match(canaisDigitaisSemDenominador.mensagem, /produtos de loterias/);

const pixLancamentos = [
  { mes: 1, camposEntrada: { arrecadacaoPixMes: "R$ 411.428.638,26", arrecadacaoTotalCanaisEletronicosMes: "625.000.000,00" } },
  { mes: 2, camposEntrada: { arrecadacaoPixMes: "356.327.813,95", arrecadacaoTotalCanaisEletronicosMes: "R$ 525.000.000,00" } },
  { mes: 3, camposEntrada: { arrecadacaoPixMes: "359.270.143,40", arrecadacaoTotalCanaisEletronicosMes: "536.100.000,00" } }
];
const pixJaneiro = formulas.calcularIndicador(indicador(9, "Vendas com Meio de Pagamento PIX"), regraPix, pixLancamentos[0], pixLancamentos.slice(0, 1));
closeTo(pixJaneiro.resultadoMensal, 411428638.26 / 625000000);
closeTo(pixJaneiro.resultadoAcumulado, 411428638.26 / 625000000);
closeTo(pixJaneiro.percentualAtingidoMensal, (411428638.26 / 625000000) / 0.65);
assert.equal(pixJaneiro.resultadoMensalFormatado, "65,83%");

const pixMarco = formulas.calcularIndicador(indicador(9, "Vendas com Meio de Pagamento PIX"), regraPix, pixLancamentos[2], pixLancamentos);
closeTo(pixMarco.resultadoMensal, 359270143.4 / 536100000);
closeTo(pixMarco.resultadoAcumulado, 1127026595.61 / 1686100000);
closeTo(pixMarco.percentualAtingidoAcumulado, (1127026595.61 / 1686100000) / 0.65);
assert.equal(pixMarco.resultadoAcumuladoFormatado, "66,84%");
assert.equal(pixMarco.resultadoMensalFormatado, "67,02%");

const pixSemDenominador = formulas.calcularIndicador(
  indicador(9, "Vendas com Meio de Pagamento PIX"),
  regraPix,
  { mes: 1, camposEntrada: { arrecadacaoPixMes: 411428638.26 } },
  [{ mes: 1, camposEntrada: { arrecadacaoPixMes: 411428638.26 } }]
);
assert.equal(pixSemDenominador.erro, undefined);
assert.equal(pixSemDenominador.statusCalculo, "aguardando_dados");
assert.equal(pixSemDenominador.resultadoMensal, null);

const regraIeo = {
  indicadorId: 6,
  tipoCalculo: "indice_inverso",
  tipoConsolidacao: "ultima_posicao_acumulada",
  unidadeMedida: "percentual",
  metaAnualValor: 0.1403,
  parametrosCalculo: {
    campoDespesaPessoal: "despesaPessoalMes",
    campoDespesasAdministrativas: "despesasAdministrativasMes",
    campoReceitasLiquidas: "receitasLiquidasMes",
    campoIeoInformado: "ieoApuradoInformado",
    campoPercentualOficial: "percentualAtingidoOficialInformado",
    metaTipo: "curva_acumulada_por_competencia",
    metasAcumuladasPorCompetencia: {
      "2026-01": null,
      "2026-02": null,
      "2026-03": 0.1441,
      "2026-12": 0.1403
    },
    sentidoMeta: "quanto_menor_melhor"
  },
  camposEntrada: [
    { nome: "despesaPessoalMes", obrigatorio: false },
    { nome: "despesasAdministrativasMes", obrigatorio: false },
    { nome: "receitasLiquidasMes", obrigatorio: false },
    { nome: "ieoApuradoInformado", obrigatorio: false },
    { nome: "percentualAtingidoOficialInformado", obrigatorio: false }
  ]
};

const ieo = formulas.calcularIndicador(
  indicador(6, "IEO Recorrente"),
  regraIeo,
  { ano: 2026, mes: 3, competencia: "2026-03", camposEntrada: { ieoApuradoInformado: 0.108, percentualAtingidoOficialInformado: 104.22 } },
  [{ ano: 2026, mes: 3, competencia: "2026-03", camposEntrada: { ieoApuradoInformado: 0.108, percentualAtingidoOficialInformado: 104.22 } }]
);
closeTo(ieo.resultadoMensal, 0.108);
closeTo(ieo.resultadoOficialAnual, 0.108);
closeTo(ieo.percentualAtingidoMensal, 1 - ((0.108 - 0.1441) / (1 - 0.1441)));
assert.equal(ieo.resultadoMensalFormatado, "10,8%");
assert.equal(ieo.resultadoOficialAnualFormatado, "10,8%");
assert.equal(ieo.situacao, "Atingido");

const ieoCalculado = formulas.calcularIndicador(
  indicador(6, "IEO Recorrente"),
  regraIeo,
  { ano: 2026, mes: 3, competencia: "2026-03", camposEntrada: { despesaPessoalMes: 60, despesasAdministrativasMes: 48, receitasLiquidasMes: 1000 } },
  [{ ano: 2026, mes: 3, competencia: "2026-03", camposEntrada: { despesaPessoalMes: 60, despesasAdministrativasMes: 48, receitasLiquidasMes: 1000 } }]
);
closeTo(ieoCalculado.resultadoMensal, 0.108);
closeTo(ieoCalculado.percentualAtingidoMensal, 1 - ((0.108 - 0.1441) / (1 - 0.1441)));
assert.equal(ieoCalculado.situacao, "Atingido");

const ieoJaneiroSemMeta = formulas.calcularIndicador(
  indicador(6, "IEO Recorrente"),
  regraIeo,
  {
    ano: 2026,
    mes: 1,
    competencia: "2026-01",
    camposEntrada: {
      despesaPessoalMes: 5700000,
      despesasAdministrativasMes: 8655120,
      receitasLiquidasMes: 223600000
    }
  },
  [{
    ano: 2026,
    mes: 1,
    competencia: "2026-01",
    camposEntrada: {
      despesaPessoalMes: 5700000,
      despesasAdministrativasMes: 8655120,
      receitasLiquidasMes: 223600000
    }
  }]
);
closeTo(ieoJaneiroSemMeta.resultadoMensal, 0.0642);
assert.equal(ieoJaneiroSemMeta.resultadoMensalFormatado, "6,42%");
closeTo(ieoJaneiroSemMeta.percentualAtingidoMensal, 1 - ((0.0642 - 0.1449) / (1 - 0.1449)));
assert.equal(ieoJaneiroSemMeta.situacao, "Atingido");
assert.equal(ieoJaneiroSemMeta.metaReferencia, 0.1449);

const ieoAbaixo = formulas.calcularIndicador(
  indicador(6, "IEO Recorrente"),
  regraIeo,
  { ano: 2026, mes: 3, competencia: "2026-03", camposEntrada: { ieoApuradoInformado: 0.16 } },
  [{ ano: 2026, mes: 3, competencia: "2026-03", camposEntrada: { ieoApuradoInformado: 0.16 } }]
);
assert.equal(ieoAbaixo.situacao, "Abaixo da meta");

const ieoAbaixoMetaBaixo = formulas.calcularIndicador(
  indicador(6, "IEO Recorrente"),
  regraIeo,
  { ano: 2026, mes: 3, competencia: "2026-03", camposEntrada: { ieoApuradoInformado: 0.18 } },
  [{ ano: 2026, mes: 3, competencia: "2026-03", camposEntrada: { ieoApuradoInformado: 0.18 } }]
);
assert.equal(ieoAbaixoMetaBaixo.situacao, "Abaixo da meta");

const ieoSemDenominador = formulas.calcularIndicador(
  indicador(6, "IEO Recorrente"),
  regraIeo,
  { ano: 2026, mes: 3, competencia: "2026-03", camposEntrada: { despesaPessoalMes: 60, despesasAdministrativasMes: 48 } },
  [{ ano: 2026, mes: 3, competencia: "2026-03", camposEntrada: { despesaPessoalMes: 60, despesasAdministrativasMes: 48 } }]
);
assert.equal(ieoSemDenominador.statusCalculo, "aguardando_dados");
assert.equal(ieoSemDenominador.mensagem, "Dados insuficientes para cálculo.");

const regraEcossistema = {
  indicadorId: 22,
  tipoCalculo: "crescimento_comparado_base_2025",
  tipoConsolidacao: "acumulado_periodo_equivalente",
  unidadeMedida: "percentual",
  metaAnualValor: 1.1,
  parametrosCalculo: {
    campoValor2026Mes: "arrecadacaoEcossistemaMes2026",
    campoValor2026Acumulado: "arrecadacaoEcossistemaAcumulada2026",
    campoBase2025PeriodoEquivalente: "arrecadacaoEcossistema2025PeriodoEquivalente",
    campoBase2025Acumulada: "arrecadacaoEcossistema2025Acumulada",
    campoNumerador: "arrecadacaoEcossistemaMes2026",
    campoNumerador2025: "arrecadacaoEcossistema2025PeriodoEquivalente",
    metaCrescimento: 0.1,
    metaIndice: 1.1
  },
  camposEntrada: [
    { nome: "arrecadacaoEcossistema2025PeriodoEquivalente", obrigatorio: true },
    { nome: "arrecadacaoEcossistemaMes2026", obrigatorio: true },
    { nome: "arrecadacaoEcossistemaAcumulada2026", obrigatorio: false },
    { nome: "descricaoComposicaoEcossistema", obrigatorio: false },
    { nome: "fonteEvidenciaEcossistema", obrigatorio: false },
    { nome: "observacaoArea", obrigatorio: false }
  ]
};

const lancamentosEcossistema = [
  { mes: 1, status: "Homologado", camposEntrada: { arrecadacaoEcossistema2025PeriodoEquivalente: 10000000, arrecadacaoEcossistemaMes2026: 12000000 } },
  { mes: 2, status: "Homologado", camposEntrada: { arrecadacaoEcossistema2025PeriodoEquivalente: 12000000, arrecadacaoEcossistemaMes2026: 13000000 } },
  { mes: 3, status: "Homologado", camposEntrada: { arrecadacaoEcossistema2025PeriodoEquivalente: 13000000, arrecadacaoEcossistemaMes2026: 14000000 } }
];
const ecossistema = formulas.calcularIndicador(
  indicador(22, "Arrecadação Gerada com o Ecossistema"),
  regraEcossistema,
  lancamentosEcossistema[2],
  lancamentosEcossistema
);
closeTo(ecossistema.baseReferencia2025Periodo, 35000000);
closeTo(ecossistema.realizado2026Periodo, 39000000);
closeTo(ecossistema.metaCalculada2026, 38500000);
closeTo(ecossistema.indiceEmRelacaoA2025, 39000000 / 35000000);
closeTo(ecossistema.resultadoMensal, 39000000 / 35000000);
closeTo(ecossistema.resultadoOficialAnual, 39000000 / 35000000);
closeTo(ecossistema.crescimentoVs2025, (39000000 / 35000000) - 1);
closeTo(ecossistema.percentualAtingidoMensal, 39000000 / 38500000);
assert.equal(ecossistema.situacao, "Atingido");
assert.equal(ecossistema.realizado2026PeriodoFormatado.replace(/\u00a0/g, " "), "R$ 39.000.000,00");

const ecossistemaSemReferencia = formulas.calcularIndicador(
  indicador(22, "Arrecadação Gerada com o Ecossistema"),
  regraEcossistema,
  { mes: 1, camposEntrada: { arrecadacaoEcossistemaMes2026: 1000000 } },
  [{ mes: 1, camposEntrada: { arrecadacaoEcossistemaMes2026: 1000000 } }]
);
assert.equal(ecossistemaSemReferencia.erro, true);
assert.equal(ecossistemaSemReferencia.mensagem, "Preencha os campos obrigatórios: arrecadacaoEcossistema2025PeriodoEquivalente.");

const ecossistemaBaseZero = formulas.calcularIndicador(
  indicador(22, "Arrecadação Gerada com o Ecossistema"),
  regraEcossistema,
  { mes: 1, camposEntrada: { arrecadacaoEcossistema2025PeriodoEquivalente: 0, arrecadacaoEcossistemaMes2026: 1000000 } },
  [{ mes: 1, camposEntrada: { arrecadacaoEcossistema2025PeriodoEquivalente: 0, arrecadacaoEcossistemaMes2026: 1000000 } }]
);
assert.equal(ecossistemaBaseZero.erro, true);
assert.equal(ecossistemaBaseZero.mensagem, "Dados insuficientes: informe a base de referência de 2025 para o período equivalente.");

const regraEcossistemaCenarios = {
  indicadorId: 22,
  tipoCalculo: "participacao_ecossistema_com_cenarios",
  tipoConsolidacao: "ultima_posicao",
  unidadeMedida: "percentual",
  metaAnualValor: 0.10,
  parametrosCalculo: {
    campoCenario: "cenarioApuracaoEcossistema",
    campoNumerador: "arrecadacaoViaEcossistema",
    campoDenominador: "arrecadacaoTotal",
    cenarioOficialResumoExecutivo: "lotex_marketplace",
    cenarios: [
      { value: "lotex", label: "Lotex" },
      { value: "lotex_marketplace", label: "Lotex + Marketplace" }
    ],
    curvasCenarios: {
      lotex: {
        "1TRI": { referencia2025: 0.90, meta2026: 0.99 },
        "2TRI": { referencia2025: 0.78, meta2026: 0.86 },
        "3TRI": { referencia2025: 0.74, meta2026: 0.81 },
        "4TRI": { referencia2025: 0.65, meta2026: 0.72 }
      },
      lotex_marketplace: {
        "1TRI": { referencia2025: 3.42, meta2026: 3.76 },
        "2TRI": { referencia2025: 3.27, meta2026: 3.60 },
        "3TRI": { referencia2025: 3.32, meta2026: 3.65 },
        "4TRI": { referencia2025: 3.46, meta2026: 3.80 }
      }
    }
  },
  camposEntrada: [
    { nome: "cenarioApuracaoEcossistema", obrigatorio: true },
    { nome: "arrecadacaoViaEcossistema", obrigatorio: true },
    { nome: "arrecadacaoTotal", obrigatorio: true }
  ]
};

const ecossistemaLotex1Tri = formulas.calcularIndicador(
  indicador(22, "Arrecadação Gerada com o Ecossistema"),
  regraEcossistemaCenarios,
  { ano: 2026, mes: 3, trimestre: "1TRI/2026", camposEntrada: { cenarioApuracaoEcossistema: "lotex", arrecadacaoViaEcossistema: 39800000, arrecadacaoTotal: 5966900000 } },
  []
);
closeTo(ecossistemaLotex1Tri.referencia2025Trimestre, 0.009);
closeTo(ecossistemaLotex1Tri.metaTrimestral2026, 0.0099);
closeTo(ecossistemaLotex1Tri.resultadoCalculado, 39800000 / 5966900000);
closeTo(ecossistemaLotex1Tri.percentualAtingidoMensal, (39800000 / 5966900000) / 0.0099);
assert.equal(ecossistemaLotex1Tri.cenarioApuracaoEcossistemaLabel, "Lotex");
assert.equal(ecossistemaLotex1Tri.situacao, "Abaixo da meta");

const ecossistemaMarketplace1Tri = formulas.calcularIndicador(
  indicador(22, "Arrecadação Gerada com o Ecossistema"),
  regraEcossistemaCenarios,
  { ano: 2026, mes: 3, trimestre: "1TRI/2026", camposEntrada: { cenarioApuracaoEcossistema: "lotex_marketplace", arrecadacaoViaEcossistema: 242300000, arrecadacaoTotal: 5966900000 } },
  []
);
assert.equal(ecossistemaMarketplace1Tri.erro, true);
assert.match(ecossistemaMarketplace1Tri.mensagem, /cenário combinado é apenas histórico/i);

const regraRedeLoterica = {
  indicadorId: 23,
  tipoCalculo: "crescimento_rede_loterica_base_2025",
  tipoConsolidacao: "acumulado_periodo_equivalente",
  unidadeMedida: "percentual",
  metaAnualValor: 1.02,
  parametrosCalculo: {
    campoValor2026Mes: "arrecadacaoRedeLotericaMes2026",
    campoValor2026Acumulado: "arrecadacaoRedeLotericaAcumulada2026",
    campoBase2025PeriodoEquivalente: "arrecadacaoRedeLoterica2025PeriodoEquivalente",
    campoBase2025Acumulada: "arrecadacaoRedeLoterica2025Acumulada",
    metaIndice: 1.02,
    mesesFechamentoTrimestral: [3, 6, 9, 12]
  },
  camposEntrada: [
    { nome: "arrecadacaoRedeLoterica2025PeriodoEquivalente", obrigatorio: false },
    { nome: "arrecadacaoRedeLotericaMes2026", obrigatorio: false },
    { nome: "arrecadacaoRedeLotericaAcumulada2026", obrigatorio: false },
    { nome: "resultadoDocumentalRedeLoterica", obrigatorio: false }
  ]
};

const lancamentosRedeLoterica = [
  { mes: 1, status: "Homologado", camposEntrada: { arrecadacaoRedeLoterica2025PeriodoEquivalente: 1000000000, arrecadacaoRedeLotericaMes2026: 1030000000 } },
  { mes: 2, status: "Homologado", camposEntrada: { arrecadacaoRedeLoterica2025PeriodoEquivalente: 950000000, arrecadacaoRedeLotericaMes2026: 980000000 } },
  { mes: 3, status: "Homologado", camposEntrada: { arrecadacaoRedeLoterica2025PeriodoEquivalente: 1050000000, arrecadacaoRedeLotericaMes2026: 1080000000 } }
];
const redeLoterica = formulas.calcularIndicador(
  indicador(23, "Participação da Rede Lotérica nos Negócios"),
  regraRedeLoterica,
  lancamentosRedeLoterica[2],
  lancamentosRedeLoterica
);
closeTo(redeLoterica.baseReferencia2025Periodo, 3000000000);
closeTo(redeLoterica.realizado2026Periodo, 3090000000);
closeTo(redeLoterica.metaIndiceCrescimento, 1.02);
closeTo(redeLoterica.indiceEmRelacaoA2025, 1.03);
closeTo(redeLoterica.crescimentoVs2025, 0.03);
closeTo(redeLoterica.percentualAtingidoMensal, 1.03 / 1.02);
assert.equal(redeLoterica.situacao, "Atingido");

const redeLotericaBaseZero = formulas.calcularIndicador(
  indicador(23, "Participação da Rede Lotérica nos Negócios"),
  regraRedeLoterica,
  { mes: 1, camposEntrada: { arrecadacaoRedeLoterica2025PeriodoEquivalente: 0, arrecadacaoRedeLotericaMes2026: 1000000 } },
  [{ mes: 1, camposEntrada: { arrecadacaoRedeLoterica2025PeriodoEquivalente: 0, arrecadacaoRedeLotericaMes2026: 1000000 } }]
);
assert.equal(redeLotericaBaseZero.erro, true);
assert.match(redeLotericaBaseZero.mensagem, /maior que zero/);

const fechamentoRede = (mes, meta, resultado, atingimentoOficial, escala, fonte) => formulas.calcularIndicador(
  indicador(23, "Participação da Rede Lotérica nos Negócios da CAIXA Loterias"),
  regraRedeLoterica,
  { ano: 2026, mes, metaReferencia: meta, camposEntrada: {
    resultadoDocumentalRedeLoterica: resultado,
    percentualAtingidoOficialRedeLoterica: atingimentoOficial,
    tipoPosicaoRedeLoterica: "fechamento_trimestral",
    fonteResultadoRedeLoterica: fonte,
    escalaResultadoDocumentalRedeLoterica: escala
  } },
  []
);

const redeMar = fechamentoRede(3, 1.005, 0.0057, 1.1386, "incremento", "Informe 0029");
closeTo(redeMar.metaIndiceCrescimento, 1.005);
closeTo(redeMar.indiceEmRelacaoA2025, 1.0057);
closeTo(redeMar.percentualAtingidoTecnico, 1.0057 / 1.005);
closeTo(redeMar.percentualAtingidoOficialRedeLoterica, 1.1386);
assert.equal(redeMar.situacao, "Atingido");

const redeJun = fechamentoRede(6, 1.01, 0.988, 0.9784, "indice", "Informe 0056");
closeTo(redeJun.percentualAtingidoTecnico, 0.988 / 1.01);
closeTo(redeJun.percentualAtingidoOficialRedeLoterica, 0.9784);
assert.equal(redeJun.situacao, "Abaixo da meta");

const redeSet = fechamentoRede(9, 1.015, 0.9816, 0.9671, "indice", "Informe 0078");
closeTo(redeSet.percentualAtingidoTecnico, 0.9816 / 1.015);
assert.equal(redeSet.situacao, "Abaixo da meta");

const redeDez = formulas.calcularIndicador(
  indicador(23, "Participação da Rede Lotérica nos Negócios da CAIXA Loterias"),
  regraRedeLoterica,
  { ano: 2026, mes: 12, metaReferencia: 1.02, camposEntrada: {} },
  []
);
assert.equal(redeDez.metaIndiceCrescimento, 1.02);
assert.equal(redeDez.resultadoMensal, null);
assert.equal(redeDez.percentualAtingidoMensal, null);
assert.equal(redeDez.situacao, null);

const regraRepasseSocial = {
  indicadorId: 17,
  tipoCalculo: "valor_financeiro_acumulado",
  tipoConsolidacao: "ultima_posicao_acumulada",
  unidadeMedida: "moeda",
  metaAnualValor: 10400000000,
  parametrosCalculo: {
    valorAcumuladoCampo: "repasseSocialAcumuladoCompetencia",
    metaTipo: "curva_acumulada_por_competencia",
    metasAcumuladasPorCompetencia: {
      "2026-01": 737118539.30,
      "2026-02": 1394613495.00,
      "2026-03": 2142991572.00,
      "2026-12": 10452751135.00
    },
    sentidoMeta: "quanto_maior_melhor"
  },
  camposEntrada: [{ nome: "repasseSocialAcumuladoCompetencia", obrigatorio: true }]
};
const repasseMarco = formulas.calcularIndicador(
  indicador(17, "Repasse Social", "moeda"),
  regraRepasseSocial,
  { ano: 2026, mes: 3, competencia: "2026-03", camposEntrada: { repasseSocialAcumuladoCompetencia: 2253033146.00 } },
  [
    { ano: 2026, mes: 1, competencia: "2026-01", camposEntrada: { repasseSocialAcumuladoCompetencia: 769496203.10 } },
    { ano: 2026, mes: 2, competencia: "2026-02", camposEntrada: { repasseSocialAcumuladoCompetencia: 1506381391.00 } },
    { ano: 2026, mes: 3, competencia: "2026-03", camposEntrada: { repasseSocialAcumuladoCompetencia: 2253033146.00 } }
  ]
);
closeTo(repasseMarco.resultadoMensal, 2253033146.00);
closeTo(repasseMarco.resultadoOficialAnual, 2253033146.00);
closeTo(repasseMarco.percentualAtingidoMensal, 2253033146.00 / 2142991572.00);
assert.equal(repasseMarco.situacao, "Atingido");

const regraCapacidadeTic = {
  indicadorId: 11,
  tipoCalculo: "marco_projeto_percentual",
  tipoConsolidacao: "ultima_posicao_trimestral",
  unidadeMedida: "percentual",
  metaAnualValor: 1,
  parametrosCalculo: {
    campoStatus: "marcoAlcancadoTIC",
    campoPercentual: "percentualRealizadoTIC",
    metaTipo: "curva_trimestral_percentual",
    mesesFechamentoTrimestral: [3, 6, 9, 12],
    curvaTrimestralPercentual: {
      "1TRI/2026": { metaPercentual: 0.35, marcoEsperado: "Realização de Consulta Pública de Informações - RFI" },
      "2TRI/2026": { metaPercentual: 0.70, marcoEsperado: "Realização de Consulta Pública de Propostas - RFP" },
      "3TRI/2026": { metaPercentual: 0.85, marcoEsperado: "Iniciação da Fase Seleção" },
      "4TRI/2026": { metaPercentual: 1.00, marcoEsperado: "Contrato assinado com fornecedor" }
    },
    marcosCapacidadeTIC: [
      { label: "Não iniciado", percentual: 0 },
      { label: "Consulta Pública de Informações - RFI realizada", percentual: 0.35 },
      { label: "Consulta Pública de Propostas - RFP realizada", percentual: 0.70 },
      { label: "Fase de Seleção iniciada", percentual: 0.85 },
      { label: "Contrato assinado com fornecedor", percentual: 1.00 }
    ]
  },
  camposEntrada: [{ nome: "marcoAlcancadoTIC", obrigatorio: true }]
};
const capacidadeTic = formulas.calcularIndicador(
  indicador(11, "Ampliar Capacidade de Desenvolvimento de Soluções de TIC"),
  regraCapacidadeTic,
  { ano: 2026, mes: 3, trimestre: "1TRI/2026", camposEntrada: { marcoAlcancadoTIC: "Consulta Pública de Informações - RFI realizada" } },
  []
);
closeTo(capacidadeTic.resultadoMensal, 0.35);
closeTo(capacidadeTic.percentualAtingidoMensal, 1);
assert.equal(capacidadeTic.marcoEsperadoTrimestre, "Realização de Consulta Pública de Informações - RFI");
assert.equal(capacidadeTic.situacao, "Atingido");

const capacidadeTicAcompanhamento = formulas.calcularIndicador(
  indicador(11, "Ampliar Capacidade de Desenvolvimento de Soluções de TIC"),
  regraCapacidadeTic,
  { ano: 2026, mes: 8, trimestre: "3TRI/2026", camposEntrada: { marcoAlcancadoTIC: "Contrato assinado com fornecedor", percentualRealizadoTIC: 1 } },
  []
);
assert.equal(capacidadeTicAcompanhamento.resultadoMensal, null);
assert.equal(capacidadeTicAcompanhamento.percentualAtingidoMensal, null);
assert.equal(capacidadeTicAcompanhamento.metaReferenciaTrimestre, 0.85);
assert.equal(capacidadeTicAcompanhamento.percentualAcompanhamentoTIC, 1);
assert.equal(capacidadeTicAcompanhamento.tipoPosicaoTIC, "acompanhamento");
assert.equal(capacidadeTicAcompanhamento.situacao, "Em acompanhamento");

const regraPlataformaJogos = {
  indicadorId: 10,
  tipoCalculo: "projeto_marco_entrega",
  tipoConsolidacao: "ultima_posicao_trimestral",
  unidadeMedida: "percentual",
  metaAnualValor: null,
  parametrosCalculo: {
    campoMarco: "marcoAtualPlataformaJogos",
    campoStatus: "statusProjetoPlataformaJogos",
    campoPercentual: "percentualEvolucaoPlataformaJogos",
    metaTipo: "meta_oficial_trimestral_projeto",
    metasTrimestraisOficiais: {
      "1TRI/2026": null,
      "2TRI/2026": 1 / 3,
      "3TRI/2026": 0.67,
      "4TRI/2026": 1
    },
    mesesFechamentoTrimestral: [3, 6, 9, 12],
    sentidoMeta: "quanto_maior_melhor",
    metaAnualMarco: "Piloto/MVP da Plataforma de Jogos",
    marcoConcluido: "Piloto/MVP concluído",
    statusConcluido: "Piloto/MVP concluído"
  },
  camposEntrada: [
    { nome: "marcoAtualPlataformaJogos", obrigatorio: true },
    { nome: "statusProjetoPlataformaJogos", obrigatorio: true }
  ]
};
const plataformaJogos1Tri = formulas.calcularIndicador(
  indicador(10, "Share da Plataforma de Jogos"),
  regraPlataformaJogos,
  {
    ano: 2026,
    mes: 3,
    trimestre: "1TRI/2026",
    camposEntrada: {
      marcoAtualPlataformaJogos: "Sprints iniciais executadas",
      statusProjetoPlataformaJogos: "Em andamento",
      descricaoAndamentoPlataformaJogos: "Projeto em andamento."
    }
  },
  []
);
assert.equal(plataformaJogos1Tri.resultadoMensal, null);
assert.equal(plataformaJogos1Tri.percentualAtingidoMensal, null);
assert.equal(plataformaJogos1Tri.desempenhoNaoAplicavel, true);
assert.equal(plataformaJogos1Tri.metaTrimestral, null);
assert.equal(plataformaJogos1Tri.situacao, "Em acompanhamento");

const plataformaJogos2Tri = formulas.calcularIndicador(
  indicador(10, "Share da Plataforma de Jogos"),
  regraPlataformaJogos,
  {
    ano: 2026,
    mes: 6,
    trimestre: "2TRI/2026",
    camposEntrada: {
      marcoAtualPlataformaJogos: "Registro de Aposta finalizado em ambiente de desenvolvimento",
      statusProjetoPlataformaJogos: "Piloto/MVP em desenvolvimento",
      percentualEvolucaoPlataformaJogos: 0.10
    }
  },
  []
);
closeTo(plataformaJogos2Tri.resultadoMensal, 0.10);
closeTo(plataformaJogos2Tri.metaTrimestral, 1 / 3);
closeTo(plataformaJogos2Tri.percentualAtingidoMensal, 0.30);
assert.equal(plataformaJogos2Tri.resultadoMensalFormatado, "10,00%");
assert.equal(plataformaJogos2Tri.percentualAtingidoMensalFormatado, "30,00%");
assert.equal(plataformaJogos2Tri.situacao, "Abaixo da meta");

const plataformaJogosAcompanhamento3Tri = formulas.calcularIndicador(
  indicador(10, "Share da Plataforma de Jogos"),
  regraPlataformaJogos,
  {
    ano: 2026,
    mes: 7,
    trimestre: "3TRI/2026",
    camposEntrada: {
      marcoAtualPlataformaJogos: "Desenvolvimento do MVP em acompanhamento",
      statusProjetoPlataformaJogos: "Piloto/MVP em desenvolvimento"
    }
  },
  []
);
assert.equal(plataformaJogosAcompanhamento3Tri.resultadoMensal, null);
closeTo(plataformaJogosAcompanhamento3Tri.metaTrimestral, 0.67);
assert.equal(plataformaJogosAcompanhamento3Tri.percentualAtingidoMensal, null);
assert.equal(plataformaJogosAcompanhamento3Tri.situacao, "Em acompanhamento");

const plataformaJogosFechamento3Tri = formulas.calcularIndicador(
  indicador(10, "Share da Plataforma de Jogos"),
  regraPlataformaJogos,
  {
    ano: 2026,
    mes: 9,
    trimestre: "3TRI/2026",
    camposEntrada: {
      marcoAtualPlataformaJogos: "Evolução acumulada do MVP no 3TRI",
      statusProjetoPlataformaJogos: "Piloto/MVP em desenvolvimento",
      percentualEvolucaoPlataformaJogos: 0.38
    }
  },
  []
);
closeTo(plataformaJogosFechamento3Tri.metaTrimestral, 0.67);
closeTo(plataformaJogosFechamento3Tri.resultadoMensal, 0.38);
closeTo(plataformaJogosFechamento3Tri.percentualAtingidoMensal, 0.38 / 0.67);
assert.equal(plataformaJogosFechamento3Tri.percentualAtingidoMensalFormatado, "56,72%");
assert.equal(plataformaJogosFechamento3Tri.situacao, "Abaixo da meta");

for (const percentualInvalido of [-1, 101]) {
  const invalido = formulas.calcularIndicador(
    indicador(10, "Share da Plataforma de Jogos"),
    regraPlataformaJogos,
    {
      ano: 2026,
      mes: 6,
      camposEntrada: {
        marcoAtualPlataformaJogos: "Registro de Aposta finalizado em ambiente de desenvolvimento",
        statusProjetoPlataformaJogos: "Piloto/MVP em desenvolvimento",
        percentualEvolucaoPlataformaJogos: percentualInvalido
      }
    },
    []
  );
  assert.equal(invalido.erro, true);
}

const regraPrincipiosJogoResponsavel = {
  indicadorId: 18,
  tipoCalculo: "plano_acao_por_elementos",
  tipoConsolidacao: "elementos_acumulados",
  unidadeMedida: "quantidade",
  metaAnualValor: 10,
  parametrosCalculo: {
    campoElemento: "elementoRGF",
    campoStatus: "statusAcao",
    metaTipo: "curva_trimestral_acumulada",
    curvaTrimestralAcumulada: {
      "1TRI/2026": { metaElementosAcumulados: 1 },
      "2TRI/2026": { metaElementosAcumulados: 2 },
      "3TRI/2026": { metaElementosAcumulados: 5 },
      "4TRI/2026": { metaElementosAcumulados: 10 }
    },
    statusQueContam: ["Concluída", "Homologada"]
  },
  camposEntrada: [
    { nome: "elementoRGF", obrigatorio: true },
    { nome: "acaoExecutada", obrigatorio: true },
    { nome: "statusAcao", obrigatorio: true }
  ]
};
const principiosJogoResponsavel = formulas.calcularIndicador(
  indicador(18, "Princípios de Jogo Responsável"),
  regraPrincipiosJogoResponsavel,
  { ano: 2026, mes: 3, trimestre: "1TRI/2026", camposEntrada: { elementoRGF: "Envolvimento das partes interessadas", acaoExecutada: "Instituição do Fórum de Jogo Responsável", statusAcao: "Concluída" } },
  [
    { ano: 2026, mes: 1, trimestre: "1TRI/2026", camposEntrada: { elementoRGF: "Pesquisa", acaoExecutada: "Ação em elaboração", statusAcao: "Em andamento" } },
    { ano: 2026, mes: 2, trimestre: "1TRI/2026", camposEntrada: { elementoRGF: "Envolvimento das partes interessadas", acaoExecutada: "Preparação do fórum", statusAcao: "Concluída" } },
    { ano: 2026, mes: 3, trimestre: "1TRI/2026", camposEntrada: { elementoRGF: "Envolvimento das partes interessadas", acaoExecutada: "Instituição do Fórum de Jogo Responsável", statusAcao: "Concluída" } }
  ]
);
assert.equal(principiosJogoResponsavel.resultadoMensal, 1);
assert.equal(principiosJogoResponsavel.elementosAtendidosAcumulados, 1);
assert.deepEqual(principiosJogoResponsavel.elementosAtendidos, ["Envolvimento das partes interessadas"]);
closeTo(principiosJogoResponsavel.percentualAtingidoMensal, 1);
closeTo(principiosJogoResponsavel.percentualAtingidoAcumulado, 1);
closeTo(principiosJogoResponsavel.percentualAtingidoAnual, 0.1);
closeTo(principiosJogoResponsavel.percentualAtingidoMetaTrimestral, 1);
closeTo(principiosJogoResponsavel.percentualAtingidoMetaAnual, 0.1);
assert.equal(principiosJogoResponsavel.situacao, "Atingido");

function calcularPrincipiosNoTrimestre(trimestre, elementos) {
  const meses = trimestre === "2TRI/2026" ? [3, 6] : trimestre === "3TRI/2026" ? [3, 6, 7, 8, 9] : [3, 6, 7, 8, 9, 10, 11, 12, 12, 12];
  const lancamentos = elementos.map((elemento, index) => ({
    ano: 2026,
    mes: meses[index],
    trimestre: index === elementos.length - 1 ? trimestre : `${Math.ceil(meses[index] / 3)}TRI/2026`,
    camposEntrada: { elementoRGF: elemento, acaoExecutada: `Ação ${index + 1}`, statusAcao: "Concluída" }
  }));
  return formulas.calcularIndicador(
    indicador(18, "Princípios de Jogo Responsável"),
    regraPrincipiosJogoResponsavel,
    lancamentos.at(-1),
    lancamentos
  );
}

const principios2Tri = calcularPrincipiosNoTrimestre("2TRI/2026", ["Elemento 1", "Elemento 2"]);
assert.equal(principios2Tri.resultadoMensal, 2);
assert.equal(principios2Tri.resultadoOficialAnual, 2);
assert.equal(principios2Tri.metaTrimestral, 2);
assert.equal(principios2Tri.metaAnual, 10);
closeTo(principios2Tri.percentualAtingidoMensal, 1);
closeTo(principios2Tri.percentualAtingidoAcumulado, 1);
closeTo(principios2Tri.percentualAtingidoAnual, 0.2);
assert.equal(principios2Tri.situacao, "Atingido");

const principios3TriAbaixo = calcularPrincipiosNoTrimestre("3TRI/2026", ["Elemento 1", "Elemento 2", "Elemento 3", "Elemento 4"]);
assert.equal(principios3TriAbaixo.resultadoMensal, 4);
assert.equal(principios3TriAbaixo.metaTrimestral, 5);
closeTo(principios3TriAbaixo.percentualAtingidoMensal, 0.8);
closeTo(principios3TriAbaixo.percentualAtingidoAcumulado, 0.8);
closeTo(principios3TriAbaixo.percentualAtingidoAnual, 0.4);
assert.equal(principios3TriAbaixo.situacao, "Abaixo da meta");

const principios3TriAtingido = calcularPrincipiosNoTrimestre("3TRI/2026", ["Elemento 1", "Elemento 2", "Elemento 3", "Elemento 4", "Elemento 5"]);
closeTo(principios3TriAtingido.percentualAtingidoMensal, 1);
closeTo(principios3TriAtingido.percentualAtingidoAnual, 0.5);
assert.equal(principios3TriAtingido.situacao, "Atingido");

const principios3TriColecao = formulas.calcularIndicador(
  indicador(18, "Princípios de Jogo Responsável"),
  regraPrincipiosJogoResponsavel,
  {
    ano: 2026,
    mes: 9,
    trimestre: "3TRI/2026",
    metaReferencia: 5,
    camposEntrada: {
      elementosRGFAtendidos: [
        { elemento: "Pesquisa", status: "Concluída" },
        { elemento: "Programa para empregados", status: "Homologada" },
        { elemento: "Programa para revendedores", status: "Concluída" },
        { elemento: "Desenho para jogos", status: "Concluída" },
        { elemento: "Canais de jogos remotos", status: "Concluída" },
        { elemento: "Orientação ao jogador para tratamento", status: "Concluída" },
        { elemento: "Envolvimento das partes interessadas", status: "Concluída" },
        { elemento: "Relatório de medições e riscos", status: "Concluída" },
        { elemento: " pesquisa ", status: "CONCLUIDA" },
        { elemento: "Educação do jogador", status: "Em andamento" }
      ]
    }
  },
  [
    { ano: 2026, mes: 3, camposEntrada: { elementoRGF: "Envolvimento das partes interessadas", statusAcao: "Concluída", acaoExecutada: "Fórum" } },
    { ano: 2026, mes: 6, camposEntrada: { elementoRGF: "Orientação ao jogador para tratamento", statusAcao: "Concluída", acaoExecutada: "Revisão" } },
    {
      ano: 2026,
      mes: 9,
      trimestre: "3TRI/2026",
      metaReferencia: 5,
      camposEntrada: {
        elementosRGFAtendidos: [
          { elemento: "Pesquisa", status: "Concluída" },
          { elemento: "Programa para empregados", status: "Homologada" },
          { elemento: "Programa para revendedores", status: "Concluída" },
          { elemento: "Desenho para jogos", status: "Concluída" },
          { elemento: "Canais de jogos remotos", status: "Concluída" },
          { elemento: "Orientação ao jogador para tratamento", status: "Concluída" },
          { elemento: "Envolvimento das partes interessadas", status: "Concluída" },
          { elemento: "Relatório de medições e riscos", status: "Concluída" },
          { elemento: " pesquisa ", status: "CONCLUIDA" },
          { elemento: "Educação do jogador", status: "Em andamento" }
        ]
      }
    }
  ]
);
assert.equal(principios3TriColecao.resultadoMensal, 8);
assert.equal(principios3TriColecao.resultadoAcumulado, 8);
assert.equal(principios3TriColecao.metaTrimestral, 5);
assert.equal(principios3TriColecao.elementosAtendidos.length, 8);
closeTo(principios3TriColecao.percentualAtingidoMensal, 1.6);
closeTo(principios3TriColecao.percentualAtingidoAcumulado, 1.6);
assert.equal(principios3TriColecao.situacao, "Superado");

const principios4Tri = calcularPrincipiosNoTrimestre("4TRI/2026", ["Elemento 1", "Elemento 2", "Elemento 3", "Elemento 4", "Elemento 5", "Elemento 6", "Elemento 7", "Elemento 8", "Elemento 9", "Elemento 10"]);
closeTo(principios4Tri.percentualAtingidoMensal, 1);
closeTo(principios4Tri.percentualAtingidoAnual, 1);
assert.equal(principios4Tri.situacao, "Atingido");

const regraApoioSocioambiental = {
  indicadorId: 16,
  tipoCalculo: "iniciativas_apoiadas",
  tipoConsolidacao: "iniciativas_acumuladas",
  unidadeMedida: "quantidade",
  metaAnualValor: 2,
  parametrosCalculo: {
    campoNome: "nomeIniciativaSocioambiental",
    campoStatus: "statusIniciativaSocioambiental",
    campoDataApoio: "dataApoioIniciativa",
    statusQueConta: "Apoiada/realizada",
    metaTipo: "curva_trimestral_acumulada",
    curvaTrimestralAcumulada: {
      "1TRI/2026": { metaPercentual: 0, metaQuantidadeAcumulada: 0 },
      "2TRI/2026": { metaPercentual: 0.5, metaQuantidadeAcumulada: 1 },
      "3TRI/2026": { metaPercentual: 0.5, metaQuantidadeAcumulada: 1 },
      "4TRI/2026": { metaPercentual: 1, metaQuantidadeAcumulada: 2 }
    },
    sentidoMeta: "quanto_maior_melhor"
  },
  camposEntrada: [
    { nome: "nomeIniciativaSocioambiental", obrigatorio: true },
    { nome: "statusIniciativaSocioambiental", obrigatorio: true }
  ]
};
const apoioSocioambiental1Tri = formulas.calcularIndicador(
  indicador(16, "Apoio ao Desenvolvimento Socioambiental"),
  regraApoioSocioambiental,
  {
    ano: 2026,
    mes: 3,
    trimestre: "1TRI/2026",
    camposEntrada: {
      nomeIniciativaSocioambiental: "Projeto socioambiental em prospecção",
      statusIniciativaSocioambiental: "Em prospecção",
      descricaoAndamentoSocioambiental: "Projetos em fase de prospecção e estruturação."
    }
  },
  [
    { ano: 2026, mes: 1, trimestre: "1TRI/2026", camposEntrada: { nomeIniciativaSocioambiental: "Projeto socioambiental em prospecção", statusIniciativaSocioambiental: "Em prospecção" } },
    { ano: 2026, mes: 2, trimestre: "1TRI/2026", camposEntrada: { nomeIniciativaSocioambiental: "Projeto socioambiental em prospecção", statusIniciativaSocioambiental: "Em estruturação" } },
    { ano: 2026, mes: 3, trimestre: "1TRI/2026", camposEntrada: { nomeIniciativaSocioambiental: "Projeto socioambiental em prospecção", statusIniciativaSocioambiental: "Em prospecção" } }
  ]
);
assert.equal(apoioSocioambiental1Tri.resultadoMensal, 0);
assert.equal(apoioSocioambiental1Tri.iniciativasApoiadasAcumuladas, 0);
assert.equal(apoioSocioambiental1Tri.percentualAtingidoMensal, null);
assert.equal(apoioSocioambiental1Tri.situacao, "Em prospecção/estruturação");
assert.equal(apoioSocioambiental1Tri.statusCalculo, "sem_meta_periodo");

const apoioSocioambientalAbril = formulas.calcularIndicador(
  indicador(16, "Apoio ao Desenvolvimento Socioambiental"),
  regraApoioSocioambiental,
  {
    ano: 2026,
    mes: 4,
    trimestre: "2TRI/2026",
    camposEntrada: { nomeIniciativaSocioambiental: "", statusIniciativaSocioambiental: "Em prospecção" }
  },
  [
    { ano: 2026, mes: 4, trimestre: "2TRI/2026", camposEntrada: { nomeIniciativaSocioambiental: "", statusIniciativaSocioambiental: "Em prospecção" } }
  ]
);
assert.notEqual(apoioSocioambientalAbril.erro, true);
assert.equal(apoioSocioambientalAbril.resultadoMensal, 0);
assert.equal(apoioSocioambientalAbril.iniciativasApoiadasAcumuladas, 0);
closeTo(apoioSocioambientalAbril.percentualAtingidoMensal, 0);
assert.equal(apoioSocioambientalAbril.situacao, "Em acompanhamento");

const apoioSocioambientalMaio = formulas.calcularIndicador(
  indicador(16, "Apoio ao Desenvolvimento Socioambiental"),
  regraApoioSocioambiental,
  {
    ano: 2026,
    mes: 5,
    trimestre: "2TRI/2026",
    camposEntrada: { nomeIniciativaSocioambiental: "", statusIniciativaSocioambiental: "Em prospecção" }
  },
  [
    { ano: 2026, mes: 4, trimestre: "2TRI/2026", camposEntrada: { nomeIniciativaSocioambiental: "", statusIniciativaSocioambiental: "Em prospecção" } },
    { ano: 2026, mes: 5, trimestre: "2TRI/2026", camposEntrada: { nomeIniciativaSocioambiental: "", statusIniciativaSocioambiental: "Em prospecção" } }
  ]
);
assert.notEqual(apoioSocioambientalMaio.erro, true);
assert.equal(apoioSocioambientalMaio.resultadoMensal, 0);
assert.equal(apoioSocioambientalMaio.iniciativasApoiadasAcumuladas, 0);
closeTo(apoioSocioambientalMaio.percentualAtingidoMensal, 0);
assert.equal(apoioSocioambientalMaio.situacao, "Em acompanhamento");

const apoioSocioambientalJunhoSemEntrega = formulas.calcularIndicador(
  indicador(16, "Apoio ao Desenvolvimento Socioambiental"),
  regraApoioSocioambiental,
  {
    ano: 2026,
    mes: 6,
    trimestre: "2TRI/2026",
    camposEntrada: { nomeIniciativaSocioambiental: "", statusIniciativaSocioambiental: "Em prospecção" }
  },
  [
    { ano: 2026, mes: 4, trimestre: "2TRI/2026", camposEntrada: { nomeIniciativaSocioambiental: "", statusIniciativaSocioambiental: "Em prospecção" } },
    { ano: 2026, mes: 5, trimestre: "2TRI/2026", camposEntrada: { nomeIniciativaSocioambiental: "", statusIniciativaSocioambiental: "Em prospecção" } },
    { ano: 2026, mes: 6, trimestre: "2TRI/2026", camposEntrada: { nomeIniciativaSocioambiental: "", statusIniciativaSocioambiental: "Em prospecção" } }
  ]
);
assert.equal(apoioSocioambientalJunhoSemEntrega.metaTrimestral, 1);
assert.equal(apoioSocioambientalJunhoSemEntrega.resultadoMensal, 0);
assert.equal(apoioSocioambientalJunhoSemEntrega.iniciativasApoiadasAcumuladas, 0);
closeTo(apoioSocioambientalJunhoSemEntrega.percentualAtingidoMensal, 0);
assert.equal(apoioSocioambientalJunhoSemEntrega.situacao, "Abaixo da meta");

const apoioSocioambiental2Tri = formulas.calcularIndicador(
  indicador(16, "Apoio ao Desenvolvimento Socioambiental"),
  regraApoioSocioambiental,
  {
    ano: 2026,
    mes: 6,
    trimestre: "2TRI/2026",
    camposEntrada: {
      nomeIniciativaSocioambiental: "Projeto socioambiental teste",
      statusIniciativaSocioambiental: "Apoiada/realizada",
      dataApoioIniciativa: "2026-06-17"
    }
  },
  [
    { ano: 2026, mes: 3, trimestre: "1TRI/2026", camposEntrada: { nomeIniciativaSocioambiental: "Projeto socioambiental em prospecção", statusIniciativaSocioambiental: "Em prospecção" } },
    { ano: 2026, mes: 4, trimestre: "2TRI/2026", camposEntrada: { nomeIniciativaSocioambiental: "Projeto socioambiental teste", statusIniciativaSocioambiental: "Em prospecção" } },
    { ano: 2026, mes: 5, trimestre: "2TRI/2026", camposEntrada: { nomeIniciativaSocioambiental: "Projeto socioambiental teste", statusIniciativaSocioambiental: "Em rito de governança" } },
    { ano: 2026, mes: 6, trimestre: "2TRI/2026", camposEntrada: { nomeIniciativaSocioambiental: "Projeto socioambiental teste", statusIniciativaSocioambiental: "Apoiada/realizada", dataApoioIniciativa: "2026-06-17" } }
  ]
);
assert.equal(apoioSocioambiental2Tri.resultadoMensal, 1);
assert.equal(apoioSocioambiental2Tri.iniciativasApoiadasAcumuladas, 1);
closeTo(apoioSocioambiental2Tri.percentualAtingidoMensal, 1);
assert.equal(apoioSocioambiental2Tri.situacao, "Atingido");

const apoioSemNome = formulas.calcularIndicador(
  indicador(16, "Apoio ao Desenvolvimento Socioambiental"),
  regraApoioSocioambiental,
  { ano: 2026, mes: 6, trimestre: "2TRI/2026", camposEntrada: { nomeIniciativaSocioambiental: "", statusIniciativaSocioambiental: "Apoiada/realizada", dataApoioIniciativa: "2026-06-17" } },
  []
);
assert.equal(apoioSemNome.erro, true);
assert.equal(apoioSemNome.mensagem, "Informe o nome da iniciativa apoiada/realizada.");

const apoioSemData = formulas.calcularIndicador(
  indicador(16, "Apoio ao Desenvolvimento Socioambiental"),
  regraApoioSocioambiental,
  { ano: 2026, mes: 6, trimestre: "2TRI/2026", camposEntrada: { nomeIniciativaSocioambiental: "Projeto socioambiental teste", statusIniciativaSocioambiental: "Apoiada/realizada", dataApoioIniciativa: "" } },
  []
);
assert.equal(apoioSemData.erro, true);
assert.equal(apoioSemData.mensagem, "Informe a data de apoio/realização da iniciativa.");

const apoioSocioambientalJulhoAtrasado = formulas.calcularIndicador(
  indicador(16, "Apoio ao Desenvolvimento Socioambiental"),
  regraApoioSocioambiental,
  { ano: 2026, mes: 7, trimestre: "3TRI/2026", camposEntrada: { nomeIniciativaSocioambiental: "", statusIniciativaSocioambiental: "Em prospecção" } },
  [
    { ano: 2026, mes: 6, trimestre: "2TRI/2026", camposEntrada: { nomeIniciativaSocioambiental: "", statusIniciativaSocioambiental: "Em prospecção" } },
    { ano: 2026, mes: 7, trimestre: "3TRI/2026", camposEntrada: { nomeIniciativaSocioambiental: "", statusIniciativaSocioambiental: "Em prospecção" } }
  ]
);
assert.equal(apoioSocioambientalJulhoAtrasado.situacao, "Abaixo da meta");

const regraIncentivoSocioambiental = {
  indicadorId: 19,
  tipoCalculo: "investimento_socioambiental",
  tipoConsolidacao: "valor_acumulado",
  unidadeMedida: "moeda",
  metaAnualValor: 4307854.94,
  parametrosCalculo: {
    campoStatus: "statusProjetoIncentivoSocioambiental",
    campoValorMes: "valorInvestidoMes",
    campoValorAcumulado: "valorInvestidoAcumuladoCompetencia",
    statusQueConta: "Investimento realizado",
    metaTipo: "curva_trimestral_acumulada",
    lucroLiquidoReferencia: 1305410587.78,
    mesesFechamentoTrimestral: [3, 6, 9, 12],
    curvaTrimestralAcumulada: {
      "1TRI/2026": { metaPercentualLucro: 0, metaValorAcumulado: 0 },
      "2TRI/2026": { metaPercentualLucro: 0.0005, metaValorAcumulado: 652705.29 },
      "3TRI/2026": { metaPercentualLucro: 0.001, metaValorAcumulado: 1305410.59 },
      "4TRI/2026": { metaPercentualLucro: 0.0033, metaValorAcumulado: 4307854.94 }
    },
    sentidoMeta: "quanto_maior_melhor"
  },
  camposEntrada: [
    { nome: "nomeProjetoIncentivoSocioambiental", obrigatorio: true },
    { nome: "statusProjetoIncentivoSocioambiental", obrigatorio: true }
  ]
};
const incentivo1Tri = formulas.calcularIndicador(
  indicador(19, "Incentivo Socioambiental"),
  regraIncentivoSocioambiental,
  {
    ano: 2026,
    mes: 3,
    trimestre: "1TRI/2026",
    camposEntrada: {
      nomeProjetoIncentivoSocioambiental: "Projeto de impacto socioambiental em prospecção",
      statusProjetoIncentivoSocioambiental: "Em prospecção",
      valorInvestidoMes: 0
    }
  },
  [
    { ano: 2026, mes: 1, trimestre: "1TRI/2026", camposEntrada: { nomeProjetoIncentivoSocioambiental: "Projeto", statusProjetoIncentivoSocioambiental: "Em prospecção", valorInvestidoMes: 0 } },
    { ano: 2026, mes: 2, trimestre: "1TRI/2026", camposEntrada: { nomeProjetoIncentivoSocioambiental: "Projeto", statusProjetoIncentivoSocioambiental: "Em estruturação", valorInvestidoMes: 0 } },
    { ano: 2026, mes: 3, trimestre: "1TRI/2026", camposEntrada: { nomeProjetoIncentivoSocioambiental: "Projeto", statusProjetoIncentivoSocioambiental: "Em prospecção", valorInvestidoMes: 0 } }
  ]
);
assert.equal(incentivo1Tri.resultadoMensal, 0);
assert.equal(incentivo1Tri.percentualAtingidoMensal, null);
assert.equal(incentivo1Tri.statusCalculo, "sem_meta_periodo");
assert.equal(incentivo1Tri.situacao, "Em prospecção/estruturação");

const incentivo2Tri = formulas.calcularIndicador(
  indicador(19, "Incentivo Socioambiental"),
  regraIncentivoSocioambiental,
  {
    ano: 2026,
    mes: 6,
    trimestre: "2TRI/2026",
    camposEntrada: {
      nomeProjetoIncentivoSocioambiental: "Projeto de impacto socioambiental apoiado",
      statusProjetoIncentivoSocioambiental: "Investimento realizado",
      valorInvestidoMes: 652705.29
    }
  },
  [
    { ano: 2026, mes: 3, trimestre: "1TRI/2026", camposEntrada: { nomeProjetoIncentivoSocioambiental: "Projeto", statusProjetoIncentivoSocioambiental: "Em prospecção", valorInvestidoMes: 0 } },
    { ano: 2026, mes: 6, trimestre: "2TRI/2026", camposEntrada: { nomeProjetoIncentivoSocioambiental: "Projeto de impacto socioambiental apoiado", statusProjetoIncentivoSocioambiental: "Investimento realizado", valorInvestidoMes: 652705.29 } }
  ]
);
assert.equal(incentivo2Tri.resultadoMensal, 652705.29);
closeTo(incentivo2Tri.percentualAtingidoMensal, 1);
assert.equal(incentivo2Tri.situacao, "Atingido");

const lancamentosIncentivo3Tri = [
  { ano: 2026, mes: 7, trimestre: "3TRI/2026", camposEntrada: { nomeProjetoIncentivoSocioambiental: "Brasil Ladies Cup 2026", statusProjetoIncentivoSocioambiental: "Investimento realizado", valorInvestidoMes: 190000, valorInvestidoAcumuladoCompetencia: 190000 } },
  { ano: 2026, mes: 8, trimestre: "3TRI/2026", camposEntrada: { nomeProjetoIncentivoSocioambiental: "Brasil Ladies Cup 2026", statusProjetoIncentivoSocioambiental: "Investimento realizado", valorInvestidoMes: 0, valorInvestidoAcumuladoCompetencia: 190000 } },
  { ano: 2026, mes: 9, trimestre: "3TRI/2026", camposEntrada: { nomeProjetoIncentivoSocioambiental: "Brasil Ladies Cup 2026", statusProjetoIncentivoSocioambiental: "Investimento realizado", valorInvestidoMes: 0, valorInvestidoAcumuladoCompetencia: 190000 } }
];
const incentivo3Tri = formulas.calcularIndicador(
  indicador(19, "Incentivo Socioambiental"),
  regraIncentivoSocioambiental,
  lancamentosIncentivo3Tri[2],
  lancamentosIncentivo3Tri
);
assert.equal(incentivo3Tri.resultadoMensal, 190000);
assert.equal(incentivo3Tri.realizadoFinanceiro, 190000);
assert.equal(incentivo3Tri.metaFinanceira, 1305410.59);
assert.equal(incentivo3Tri.metaPercentual, 0.001);
closeTo(incentivo3Tri.resultadoPercentualOficial, 190000 / 1305410587.78, 0.000000000001);
closeTo(incentivo3Tri.percentualAtingimento, 190000 / 1305410.59, 0.000000000001);
assert.notEqual(incentivo3Tri.resultadoPercentualOficial, incentivo3Tri.percentualAtingimento);
assert.equal(incentivo3Tri.resultadoPercentualOficialFormatado, "0,0146%");
assert.equal(lancamentosIncentivo3Tri.reduce((total, item) => total + item.camposEntrada.valorInvestidoMes, 0), 190000);
assert.equal(incentivo3Tri.valorInvestidoAcumuladoAteCompetencia, 190000);
assert.equal(incentivo3Tri.situacao, "Abaixo da meta");

const incentivo4Tri = formulas.calcularIndicador(
  indicador(19, "Incentivo Socioambiental"),
  regraIncentivoSocioambiental,
  {
    ano: 2026,
    mes: 12,
    trimestre: "4TRI/2026",
    camposEntrada: {
      nomeProjetoIncentivoSocioambiental: "Carteira anual de iniciativas",
      statusProjetoIncentivoSocioambiental: "Investimento realizado",
      valorInvestidoMes: 4307854.94,
      valorInvestidoAcumuladoCompetencia: 4307854.94
    }
  },
  [{
    ano: 2026,
    mes: 12,
    trimestre: "4TRI/2026",
    camposEntrada: {
      nomeProjetoIncentivoSocioambiental: "Carteira anual de iniciativas",
      statusProjetoIncentivoSocioambiental: "Investimento realizado",
      valorInvestidoMes: 4307854.94,
      valorInvestidoAcumuladoCompetencia: 4307854.94
    }
  }]
);
assert.equal(incentivo4Tri.metaFinanceira, 4307854.94);
assert.equal(incentivo4Tri.realizadoFinanceiro, 4307854.94);
closeTo(incentivo4Tri.percentualAtingimento, 1);
assert.equal(incentivo4Tri.situacao, "Atingido");

const regraVisibilidadeRepasses = {
  indicadorId: 20,
  tipoCalculo: "execucao_acoes_propostas",
  tipoConsolidacao: "acoes_realizadas_acumuladas",
  unidadeMedida: "percentual",
  metaAnualValor: 1,
  parametrosCalculo: {
    campoAcao: "acaoPropostaVisibilidade",
    campoStatus: "statusAcaoVisibilidade",
    statusQueConta: "Publicada/realizada",
    totalAcoesPropostas: 2,
    metaTipo: "curva_trimestral_acumulada",
    curvaTrimestralAcumulada: {
      "1TRI/2026": { metaPercentual: 0, metaAcoesRealizadasAcumuladas: 0 },
      "2TRI/2026": { metaPercentual: 0.5, metaAcoesRealizadasAcumuladas: 1 },
      "3TRI/2026": { metaPercentual: 0.5, metaAcoesRealizadasAcumuladas: 1 },
      "4TRI/2026": { metaPercentual: 1, metaAcoesRealizadasAcumuladas: 2 }
    },
    acoesPropostasVisibilidade: [
      { id: "relatorio_sorte_em_numeros_2025", nome: "Publicar relatório institucional A Sorte em Números 2025" },
      { id: "campanha_repasses_sociais", nome: "Realizar campanha publicitária exclusiva" }
    ],
    sentidoMeta: "quanto_maior_melhor"
  },
  camposEntrada: [
    { nome: "acaoPropostaVisibilidade", obrigatorio: true },
    { nome: "statusAcaoVisibilidade", obrigatorio: true }
  ]
};
const visibilidade1Tri = formulas.calcularIndicador(
  indicador(20, "Visibilidade dos Repasses Sociais das Loterias CAIXA"),
  regraVisibilidadeRepasses,
  {
    ano: 2026,
    mes: 3,
    trimestre: "1TRI/2026",
    camposEntrada: {
      acaoPropostaVisibilidade: "relatorio_sorte_em_numeros_2025",
      statusAcaoVisibilidade: "Em homologação",
      etapaAtualVisibilidade: "Diagramação e layout concluídos; relatório em homologação prévia à publicação"
    }
  },
  [
    { ano: 2026, mes: 1, trimestre: "1TRI/2026", camposEntrada: { acaoPropostaVisibilidade: "relatorio_sorte_em_numeros_2025", statusAcaoVisibilidade: "Em elaboração" } },
    { ano: 2026, mes: 2, trimestre: "1TRI/2026", camposEntrada: { acaoPropostaVisibilidade: "relatorio_sorte_em_numeros_2025", statusAcaoVisibilidade: "Em elaboração" } },
    { ano: 2026, mes: 3, trimestre: "1TRI/2026", camposEntrada: { acaoPropostaVisibilidade: "relatorio_sorte_em_numeros_2025", statusAcaoVisibilidade: "Em homologação" } }
  ]
);
assert.equal(visibilidade1Tri.resultadoMensal, 0);
assert.equal(visibilidade1Tri.acoesRealizadasAcumuladas, 0);
assert.equal(visibilidade1Tri.percentualAtingidoMensal, null);
assert.equal(visibilidade1Tri.statusCalculo, "sem_meta_periodo");
assert.equal(visibilidade1Tri.situacao, "Em elaboração/homologação");

const visibilidadeAbril = formulas.calcularIndicador(
  indicador(20, "Visibilidade dos Repasses Sociais das Loterias CAIXA"),
  regraVisibilidadeRepasses,
  {
    ano: 2026,
    mes: 4,
    trimestre: "2TRI/2026",
    camposEntrada: {
      acaoPropostaVisibilidade: "relatorio_sorte_em_numeros_2025",
      statusAcaoVisibilidade: "Em elaboração"
    }
  },
  [
    { ano: 2026, mes: 4, trimestre: "2TRI/2026", camposEntrada: { acaoPropostaVisibilidade: "relatorio_sorte_em_numeros_2025", statusAcaoVisibilidade: "Em elaboração" } }
  ]
);
closeTo(visibilidadeAbril.metaPercentualTrimestral, 0.5);
assert.equal(visibilidadeAbril.metaAcoesRealizadasAcumuladas, 1);
assert.equal(visibilidadeAbril.acoesRealizadasAcumuladas, 0);
closeTo(visibilidadeAbril.resultadoMensal, 0);
closeTo(visibilidadeAbril.percentualAtingidoMensal, 0);
assert.equal(visibilidadeAbril.situacao, "Em acompanhamento");

const visibilidadeMaio = formulas.calcularIndicador(
  indicador(20, "Visibilidade dos Repasses Sociais das Loterias CAIXA"),
  regraVisibilidadeRepasses,
  {
    ano: 2026,
    mes: 5,
    trimestre: "2TRI/2026",
    camposEntrada: {
      acaoPropostaVisibilidade: "relatorio_sorte_em_numeros_2025",
      statusAcaoVisibilidade: "Em homologação"
    }
  },
  [
    { ano: 2026, mes: 4, trimestre: "2TRI/2026", camposEntrada: { acaoPropostaVisibilidade: "relatorio_sorte_em_numeros_2025", statusAcaoVisibilidade: "Em elaboração" } },
    { ano: 2026, mes: 5, trimestre: "2TRI/2026", camposEntrada: { acaoPropostaVisibilidade: "relatorio_sorte_em_numeros_2025", statusAcaoVisibilidade: "Em homologação" } }
  ]
);
closeTo(visibilidadeMaio.metaPercentualTrimestral, 0.5);
assert.equal(visibilidadeMaio.metaAcoesRealizadasAcumuladas, 1);
assert.equal(visibilidadeMaio.acoesRealizadasAcumuladas, 0);
closeTo(visibilidadeMaio.resultadoMensal, 0);
closeTo(visibilidadeMaio.percentualAtingidoMensal, 0);
assert.equal(visibilidadeMaio.situacao, "Em acompanhamento");

const visibilidade2Tri = formulas.calcularIndicador(
  indicador(20, "Visibilidade dos Repasses Sociais das Loterias CAIXA"),
  regraVisibilidadeRepasses,
  {
    ano: 2026,
    mes: 6,
    trimestre: "2TRI/2026",
    camposEntrada: {
      acaoPropostaVisibilidade: "relatorio_sorte_em_numeros_2025",
      statusAcaoVisibilidade: "Publicada/realizada",
      dataConclusaoVisibilidade: "2026-06-17"
    }
  },
  [
    { ano: 2026, mes: 3, trimestre: "1TRI/2026", camposEntrada: { acaoPropostaVisibilidade: "relatorio_sorte_em_numeros_2025", statusAcaoVisibilidade: "Em homologação" } },
    { ano: 2026, mes: 4, trimestre: "2TRI/2026", camposEntrada: { acaoPropostaVisibilidade: "relatorio_sorte_em_numeros_2025", statusAcaoVisibilidade: "Em elaboração" } },
    { ano: 2026, mes: 5, trimestre: "2TRI/2026", camposEntrada: { acaoPropostaVisibilidade: "relatorio_sorte_em_numeros_2025", statusAcaoVisibilidade: "Em homologação" } },
    { ano: 2026, mes: 6, trimestre: "2TRI/2026", camposEntrada: { acaoPropostaVisibilidade: "relatorio_sorte_em_numeros_2025", statusAcaoVisibilidade: "Publicada/realizada" } }
  ]
);
closeTo(visibilidade2Tri.resultadoMensal, 0.5);
assert.equal(visibilidade2Tri.acoesRealizadasAcumuladas, 1);
assert.equal(visibilidade2Tri.totalAcoesPropostasVisibilidade, 2);
assert.equal(visibilidade2Tri.metaAcoesRealizadasAcumuladas, 1);
closeTo(visibilidade2Tri.metaPercentualTrimestral, 0.5);
closeTo(visibilidade2Tri.percentualAtingidoMensal, 1);
assert.equal(visibilidade2Tri.situacao, "Atingido");

const visibilidadeJunhoSemEntrega = formulas.calcularIndicador(
  indicador(20, "Visibilidade dos Repasses Sociais das Loterias CAIXA"),
  regraVisibilidadeRepasses,
  {
    ano: 2026,
    mes: 6,
    trimestre: "2TRI/2026",
    camposEntrada: {
      acaoPropostaVisibilidade: "relatorio_sorte_em_numeros_2025",
      statusAcaoVisibilidade: "Em homologação"
    }
  },
  [
    { ano: 2026, mes: 4, trimestre: "2TRI/2026", camposEntrada: { acaoPropostaVisibilidade: "relatorio_sorte_em_numeros_2025", statusAcaoVisibilidade: "Em elaboração" } },
    { ano: 2026, mes: 5, trimestre: "2TRI/2026", camposEntrada: { acaoPropostaVisibilidade: "relatorio_sorte_em_numeros_2025", statusAcaoVisibilidade: "Em homologação" } },
    { ano: 2026, mes: 6, trimestre: "2TRI/2026", camposEntrada: { acaoPropostaVisibilidade: "relatorio_sorte_em_numeros_2025", statusAcaoVisibilidade: "Em homologação" } }
  ]
);
assert.equal(visibilidadeJunhoSemEntrega.acoesRealizadasAcumuladas, 0);
closeTo(visibilidadeJunhoSemEntrega.percentualAtingidoMensal, 0);
assert.equal(visibilidadeJunhoSemEntrega.situacao, "Abaixo da meta");

const regraJogoResponsavelCapacitacao = {
  indicadorId: 21,
  tipoCalculo: "cobertura_capacitacao_jogo_responsavel",
  tipoConsolidacao: "ultima_posicao_acumulada",
  unidadeMedida: "percentual",
  metaAnualValor: 0.90,
  parametrosCalculo: {
    campoPublicoAlvo: "publicoAlvoElegivelJR",
    campoCapacitados: "empregadosCapacitadosJR",
    campoQuantidadeMinima: "quantidadeMinimaIniciativasJR",
    metaTipo: "cobertura_com_quantidade_minima_de_iniciativas",
    metaCobertura: 0.90,
    mesesFechamentoTrimestral: [3, 6, 9, 12],
    curvaJogoResponsavel2026: {
      "1TRI/2026": {
        metaCobertura: 0.90,
        quantidadeMinimaIniciativas: 1,
        descricao: "90% do público-alvo com pelo menos 1 ação de disseminação concluída"
      },
      "2TRI/2026": {
        metaCobertura: 0.90,
        quantidadeMinimaIniciativas: 2,
        descricao: "90% do público-alvo com pelo menos 2 iniciativas concluídas"
      }
    },
    apresentacoesOficiaisTrimestrais: {
      "2TRI/2026": {
        metaIntermediariaAplicavel: false,
        metaOficialReportada: 0,
        resultadoOficialReportado: 0.6685,
        percentualAtingidoOficialReportado: 0.6685,
        situacaoOficial: "No prazo",
        observacao: "Sem meta intermediária vinculante no período."
      }
    }
  },
  camposEntrada: [
    { nome: "publicoAlvoElegivelJR", obrigatorio: true },
    { nome: "empregadosCapacitadosJR", obrigatorio: true }
  ]
};
const jogoResponsavel1Tri = formulas.calcularIndicador(
  indicador(21, "Jogo Responsável 2026 (Capacitação e Disseminação)"),
  regraJogoResponsavelCapacitacao,
  {
    ano: 2026,
    mes: 3,
    trimestre: "1TRI/2026",
    camposEntrada: {
      publicoAlvoElegivelJR: 151,
      empregadosCapacitadosJR: 137,
      quantidadeMinimaIniciativasJR: 1,
      iniciativasConsideradasJR: "Ação de disseminação de Jogo Responsável na Universidade CAIXA"
    }
  },
  []
);
closeTo(jogoResponsavel1Tri.resultadoMensal, 137 / 151);
closeTo(jogoResponsavel1Tri.percentualAtingidoMensal, (137 / 151) / 0.90);
assert.equal(jogoResponsavel1Tri.percentualAtingidoMensalFormatado, "100,81%");
assert.equal(jogoResponsavel1Tri.quantidadeMinimaIniciativasJR, 1);
assert.equal(jogoResponsavel1Tri.situacao, "Atingido");

const jogoResponsavelNaMeta = formulas.calcularIndicador(
  indicador(21, "Jogo Responsável 2026 (Capacitação e Disseminação)"),
  regraJogoResponsavelCapacitacao,
  {
    ano: 2026,
    mes: 3,
    trimestre: "1TRI/2026",
    metaReferencia: 0.90,
    camposEntrada: {
      publicoAlvoElegivelJR: 100,
      empregadosCapacitadosJR: 90,
      quantidadeMinimaIniciativasJR: 1
    }
  },
  []
);
closeTo(jogoResponsavelNaMeta.percentualAtingidoMensal, 1);
assert.equal(jogoResponsavelNaMeta.percentualAtingidoMensalFormatado, "100%");

const jogoResponsavelJunho = formulas.calcularIndicador(
  indicador(21, "Jogo Responsável 2026 (Capacitação e Disseminação)"),
  regraJogoResponsavelCapacitacao,
  {
    ano: 2026,
    mes: 6,
    trimestre: "2TRI/2026",
    metaReferencia: 0.90,
    camposEntrada: {
      publicoAlvoElegivelJR: 184,
      empregadosCapacitadosJR: 123,
      quantidadeMinimaIniciativasJR: 2
    }
  },
  []
);
closeTo(jogoResponsavelJunho.resultadoMensal, 123 / 184);
closeTo(jogoResponsavelJunho.percentualAtingidoMensal, (123 / 184) / 0.90);
assert.equal(jogoResponsavelJunho.percentualAtingidoMensalFormatado, "74,28%");
assert.equal(jogoResponsavelJunho.situacao, "Abaixo da meta");

const jogoResponsavelSetembro = formulas.calcularIndicador(
  indicador(21, "Jogo Responsável 2026 (Capacitação e Disseminação)"),
  regraJogoResponsavelCapacitacao,
  {
    ano: 2026,
    mes: 9,
    trimestre: "3TRI/2026",
    metaReferencia: 0.90,
    camposEntrada: {
      publicoAlvoElegivelJR: 171,
      empregadosCapacitadosJR: 99,
      quantidadeMinimaIniciativasJR: 2
    }
  },
  []
);
closeTo(jogoResponsavelSetembro.resultadoMensal, 99 / 171);
closeTo(jogoResponsavelSetembro.percentualAtingidoMensal, (99 / 171) / 0.90);
assert.equal(jogoResponsavelSetembro.resultadoMensalFormatado, "57,89%");
assert.equal(jogoResponsavelSetembro.percentualAtingidoMensalFormatado, "64,33%");
assert.equal(jogoResponsavelSetembro.situacao, "Abaixo da meta");

const jogoResponsavelSemResultado = formulas.calcularIndicador(
  indicador(21, "Jogo Responsável 2026 (Capacitação e Disseminação)"),
  regraJogoResponsavelCapacitacao,
  { ano: 2026, mes: 9, trimestre: "3TRI/2026", metaReferencia: 0.90, camposEntrada: {} },
  []
);
assert.equal(jogoResponsavelSemResultado.percentualAtingidoMensal, null);
assert.equal(jogoResponsavelSemResultado.percentualAtingidoMensalFormatado, "-");
assert.deepEqual(
  formulas.obterApresentacaoOficialTrimestre(regraJogoResponsavelCapacitacao, "2TRI/2026"),
  regraJogoResponsavelCapacitacao.parametrosCalculo.apresentacoesOficiaisTrimestrais["2TRI/2026"]
);
assert.equal(formulas.obterApresentacaoOficialTrimestre(regraJogoResponsavelCapacitacao, "1TRI/2026"), null);

const bootstrapData = loadBootstrapData();
const regras = bootstrapData.regrasIndicadores;
const regraCapacitacaoBootstrap = regras.find((regra) => regra.indicadorId === 15);
assert.deepEqual(
  ["1TRI/2026", "2TRI/2026", "3TRI/2026", "4TRI/2026"].map((trimestre) => (
    regraCapacitacaoBootstrap.parametrosCalculo.curvaTrimestralCursos[trimestre].quantidadeCursosMinima
  )),
  [1, 2, 4, 5]
);
assert.equal(regraCapacitacaoBootstrap.parametrosCalculo.campoModoResultado, "modoResultadoCapacitacao");
const setembroCapacitacaoBootstrap = bootstrapData.lancamentos.find((item) => item.id === 177);
const marcoCapacitacaoBootstrap = bootstrapData.lancamentos.find((item) => item.id === 171);
const julhoCapacitacaoBootstrap = bootstrapData.lancamentos.find((item) => item.id === 175);
const agostoCapacitacaoBootstrap = bootstrapData.lancamentos.find((item) => item.id === 176);
assert.equal(marcoCapacitacaoBootstrap.status, "Homologado");
assert.equal(marcoCapacitacaoBootstrap.camposEntrada.empregadosCapacitadosCapacitacao, 137);
assert.equal(marcoCapacitacaoBootstrap.camposEntrada.publicoAlvoElegivelCapacitacao, 151);
assert.equal(julhoCapacitacaoBootstrap.status, "Não iniciado");
assert.deepEqual(julhoCapacitacaoBootstrap.camposEntrada, {});
assert.equal(agostoCapacitacaoBootstrap.status, "Não iniciado");
assert.deepEqual(agostoCapacitacaoBootstrap.camposEntrada, {});
assert.equal(setembroCapacitacaoBootstrap.status, "Em preenchimento");
assert.equal(setembroCapacitacaoBootstrap.camposEntrada.modoResultadoCapacitacao, "oficial_informado");
assert.equal(setembroCapacitacaoBootstrap.resultadoMensal, 0.932);
assert.equal(setembroCapacitacaoBootstrap.percentualAtingido, 1.0355);
assert.equal(setembroCapacitacaoBootstrap.situacaoCalculada, "Superado");

const regraRepasseSocialBootstrap = regras.find((regra) => regra.indicadorId === 17);
assert.deepEqual(regraRepasseSocialBootstrap.parametrosCalculo.mesesFechamentoTrimestral, [3, 6, 9, 12]);
assert.equal(regraRepasseSocialBootstrap.parametrosCalculo.priorizarMetaCurvaConfigurada, true);
assert.equal(regraRepasseSocialBootstrap.parametrosCalculo.metasAcumuladasPorCompetencia["2026-06"], 4545104157.26);
assert.equal(regraRepasseSocialBootstrap.parametrosCalculo.metasAcumuladasPorCompetencia["2026-07"], 5335136942.72);
assert.equal(regraRepasseSocialBootstrap.parametrosCalculo.metasAcumuladasPorCompetencia["2026-08"], 6121095220.48);
assert.equal(regraRepasseSocialBootstrap.parametrosCalculo.metasAcumuladasPorCompetencia["2026-09"], 7165115749.39);

const junhoRepasseSocial = {
  indicadorId: 17,
  ano: 2026,
  mes: 6,
  competencia: "2026-06",
  metaReferencia: 4545104157,
  camposEntrada: { repasseSocialAcumuladoCompetencia: 4615037076.03 }
};
const calculoJunhoRepasseSocial = formulas.calcularIndicador(
  { id: 17, indicador: "Repasse Social", unidadeMedida: "moeda" },
  regraRepasseSocialBootstrap,
  junhoRepasseSocial,
  [junhoRepasseSocial]
);
assert.equal(calculoJunhoRepasseSocial.resultadoAcumulado, 4615037076.03);
assert.equal(calculoJunhoRepasseSocial.metaAcumulada, 4545104157.26);
closeTo(calculoJunhoRepasseSocial.percentualAtingidoMensal, 4615037076.03 / 4545104157.26, 1e-12);
assert.equal(calculoJunhoRepasseSocial.percentualAtingidoMensalFormatado, "101,54%");

const julhoRepasseSocial = {
  indicadorId: 17,
  ano: 2026,
  mes: 7,
  competencia: "2026-07",
  metaReferencia: 5335136942.72,
  camposEntrada: { repasseSocialAcumuladoCompetencia: 5374023216.12, dataBaseApuracao: "2026-07-31" }
};
const calculoJulhoRepasseSocial = formulas.calcularIndicador(
  { id: 17, indicador: "Repasse Social", unidadeMedida: "moeda" },
  regraRepasseSocialBootstrap,
  julhoRepasseSocial,
  [junhoRepasseSocial, julhoRepasseSocial]
);
assert.equal(calculoJulhoRepasseSocial.resultadoMensal, 5374023216.12);
assert.equal(calculoJulhoRepasseSocial.resultadoAcumulado, 5374023216.12);
assert.equal(calculoJulhoRepasseSocial.metaAcumulada, 5335136942.72);
closeTo(calculoJulhoRepasseSocial.percentualAtingidoMensal, 5374023216.12 / 5335136942.72, 1e-12);
assert.equal(calculoJulhoRepasseSocial.percentualAtingidoMensalFormatado, "100,73%");
assert.equal(calculoJulhoRepasseSocial.situacao, "Atingido");

const agostoRepasseSocial = {
  indicadorId: 17,
  ano: 2026,
  mes: 8,
  competencia: "2026-08",
  metaReferencia: 6121095220.48,
  camposEntrada: { repasseSocialAcumuladoCompetencia: 6147750537.47, dataBaseApuracao: "2026-08-31" }
};
const calculoAgostoRepasseSocial = formulas.calcularIndicador(
  { id: 17, indicador: "Repasse Social", unidadeMedida: "moeda" },
  regraRepasseSocialBootstrap,
  agostoRepasseSocial,
  [junhoRepasseSocial, julhoRepasseSocial, agostoRepasseSocial]
);
assert.equal(calculoAgostoRepasseSocial.resultadoMensal, 6147750537.47);
assert.equal(calculoAgostoRepasseSocial.resultadoAcumulado, 6147750537.47);
assert.equal(calculoAgostoRepasseSocial.metaAcumulada, 6121095220.48);
closeTo(calculoAgostoRepasseSocial.percentualAtingidoMensal, 6147750537.47 / 6121095220.48, 1e-12);
assert.equal(calculoAgostoRepasseSocial.percentualAtingidoMensalFormatado, "100,44%");
assert.equal(calculoAgostoRepasseSocial.situacao, "Atingido");

const setembroRepasseSocial = {
  indicadorId: 17,
  ano: 2026,
  mes: 9,
  competencia: "2026-09",
  metaReferencia: 7165115749.39,
  camposEntrada: { repasseSocialAcumuladoCompetencia: 7095683438.69, dataBaseApuracao: "2026-09-30" }
};
const calculoSetembroRepasseSocial = formulas.calcularIndicador(
  { id: 17, indicador: "Repasse Social", unidadeMedida: "moeda" },
  regraRepasseSocialBootstrap,
  setembroRepasseSocial,
  [setembroRepasseSocial]
);
assert.equal(calculoSetembroRepasseSocial.resultadoMensal, 7095683438.69);
assert.equal(calculoSetembroRepasseSocial.resultadoAcumulado, 7095683438.69);
assert.equal(calculoSetembroRepasseSocial.metaAcumulada, 7165115749.39);
closeTo(calculoSetembroRepasseSocial.percentualAtingidoMensal, 7095683438.69 / 7165115749.39, 1e-12);
assert.equal(calculoSetembroRepasseSocial.percentualAtingidoMensalFormatado, "99,03%");
assert.equal(calculoSetembroRepasseSocial.situacao, "Abaixo da meta");

const julhoRepasseSocialBootstrap = bootstrapData.lancamentos.find((item) => item.id === 199);
const agostoRepasseSocialBootstrap = bootstrapData.lancamentos.find((item) => item.id === 200);
const setembroRepasseSocialBootstrap = bootstrapData.lancamentos.find((item) => item.id === 201);
assert.equal(julhoRepasseSocialBootstrap.status, "Em preenchimento");
assert.equal(julhoRepasseSocialBootstrap.camposEntrada.repasseSocialAcumuladoCompetencia, 5374023216.12);
assert.equal(julhoRepasseSocialBootstrap.resultadoMensal, 5374023216.12);
assert.equal(julhoRepasseSocialBootstrap.situacaoCalculada, "Atingido");
assert.equal(agostoRepasseSocialBootstrap.status, "Em preenchimento");
assert.equal(agostoRepasseSocialBootstrap.camposEntrada.repasseSocialAcumuladoCompetencia, 6147750537.47);
assert.equal(agostoRepasseSocialBootstrap.resultadoMensal, 6147750537.47);
assert.equal(agostoRepasseSocialBootstrap.situacaoCalculada, "Atingido");
assert.equal(setembroRepasseSocialBootstrap.status, "Em preenchimento");
assert.equal(setembroRepasseSocialBootstrap.resultadoMensal, 7095683438.69);
assert.equal(setembroRepasseSocialBootstrap.situacaoCalculada, "Abaixo da meta");

const amostras = {
  1: { baseClientesAtivosCompetencia: 1000, clientesUnicosComOfertaPersonalizadaCompetencia: 100 },
  2: { tipoPosicaoNPS: "Fechamento anual", metaReferenciaCompetenciaNPS: 58, npsApurado: 58, dataBasePesquisaNPS: "2026-12-31", fontePesquisaNPS: "Relatorio oficial" },
  3: { qmaatu: 2480052, qmaant: 1424272, dataBaseApuracao: "2026-01-31" },
  4: { melhoriasImplementadasMes: 6, descricaoMelhoriasMes: "Melhorias executadas", evidenciaMelhoriasMes: "Informe" },
  5: { arrecadacaoTotalMes: 1900000000, premiosAPagarMes: 843406961.43 },
  6: { despesasGeraisAdministrativasMes: 100, despesasServicosPagamentosMes: 50, outrasDespesasOperacionaisMes: 30, receitasOperacionaisMes: 1000, despesasTributosMes: 100 },
  7: { lucroLiquidoRecorrenteCompetencia: 223888888.89 },
  8: { arrecadacaoCanaisEletronicosMes: 15, arrecadacaoTotalProdutosLoteriasMes: 100 },
  9: { arrecadacaoPixMes: 411428638.26, arrecadacaoTotalCanaisEletronicosMes: 600000000 },
  10: { marcoAtualPlataformaJogos: "Registro de Aposta finalizado em ambiente de desenvolvimento", statusProjetoPlataformaJogos: "Piloto/MVP em desenvolvimento", percentualEvolucaoPlataformaJogos: 0.10, descricaoAndamentoPlataformaJogos: "Projeto em desenvolvimento", evidenciaPlataformaJogos: "Termo" },
  11: { marcoAlcancadoTIC: "Contrato assinado com fornecedor", percentualRealizadoTIC: 1, descricaoAndamentoTIC: "Contrato assinado", evidenciaTIC: "Termo" },
  12: { tipoPosicaoClima: "Fechamento anual", metaReferenciaClima: 60, notaClimaApurada: 60, dataBasePesquisaClima: "2026-12-01", fonteEvidenciaClima: "Relatorio oficial" },
  13: { mulheresGestorasMes: 425, totalGestoresMes: 1000, dataBaseApuracao: "2026-12-31" },
  14: { gestoresEnquadradosMes: 350, totalGestoresMes: 1000, dataBaseApuracao: "2026-12-31" },
  15: { publicoAlvoElegivelCapacitacao: 1000, empregadosCapacitadosCapacitacao: 900, quantidadeCursosMinimaCapacitacao: 5, cursosConsideradosCapacitacao: "Trilha completa" },
  16: { nomeIniciativaSocioambiental: "1ª iniciativa socioambiental apoiada", tipoIniciativaSocioambiental: "Parceria", statusIniciativaSocioambiental: "Apoiada/realizada", dataApoioIniciativa: "2026-12-01", descricaoAndamentoSocioambiental: "Apoiada", evidenciaIniciativaSocioambiental: "Documento", observacaoArea: "Validado" },
  17: { repasseSocialAcumuladoCompetencia: 10452751135, dataBaseApuracao: "2026-12-31" },
  18: { elementoRGF: "Pesquisa", acaoExecutada: "Acao", descricaoAcao: "Descricao", statusAcao: "Concluída", dataConclusao: "2026-12-01", evidenciaAcao: "Evidencia" },
  19: { nomeProjetoIncentivoSocioambiental: "Projeto apoiado", statusProjetoIncentivoSocioambiental: "Investimento realizado", valorInvestidoAcumuladoCompetencia: 4307854.94, evidenciaIncentivoSocioambiental: "Documento" },
  20: { acaoPropostaVisibilidade: "campanha_repasses_sociais", statusAcaoVisibilidade: "Publicada/realizada" },
  21: { publicoAlvoElegivelJR: 1000, empregadosCapacitadosJR: 900, quantidadeMinimaIniciativasJR: 2, iniciativasConsideradasJR: "Duas iniciativas concluídas" },
  22: { arrTotal2025: 26612476457, arrEcoLotex2025: 173831435.50, arrEcoMarketplace2025: 746339639.03, arrTotal2026: 27000000000, arrEcoLotex2026: 180000000, arrEcoMarketplace2026: 750000000, tipoPosicaoEcossistema: "fechamento_trimestral" },
  23: { arrecadacaoRedeLoterica2025Acumulada: 1000000000, arrecadacaoRedeLotericaAcumulada2026: 1030000000 }
};

assert.equal(regras.length, 23);
assert.equal(new Set(regras.map((regra) => regra.indicadorId)).size, 23);
for (const regra of regras) {
  const lancamento = {
    ...([6, 7].includes(regra.indicadorId) ? { ano: 2026, competencia: "2026-12" } : {}),
    mes: 12,
    metaMensal: regra.indicadorId === 5 ? 15600000000 : undefined,
    camposEntrada: amostras[regra.indicadorId]
  };
  const resultado = formulas.calcularIndicador(indicador(regra.indicadorId, regra.nome), regra, lancamento, [lancamento]);
  assert.equal(resultado.erro, undefined, `Regra ${regra.indicadorId} não deveria falhar: ${resultado.mensagem}`);
  if (regra.indicadorId === 10) {
    closeTo(resultado.percentualAtingidoMensal, 0.10);
    assert.equal(resultado.resultadoMensal, 0.10);
    assert.equal(resultado.situacao, "Abaixo da meta");
  } else {
    assert.notEqual(resultado.percentualAtingidoMensal, null, `Regra ${regra.indicadorId} sem percentual mensal`);
  }
}


const regraArrecadacaoTotal = {
  indicadorId: 25,
  tipoCalculo: "soma_arrecadacao_total",
  unidadeMedida: "moeda",
  parametrosCalculo: {
    camposSomados: ["arrecadacaoLoteriasTradicionais", "arrecadacaoJogosInstantaneos"]
  },
  camposEntrada: []
};
const arrecadacaoTotal = formulas.calcularIndicador(
  indicador(25, "Arrecadação Total"),
  regraArrecadacaoTotal,
  {
    mes: 1,
    metaReferencia: 2337500000,
    camposEntrada: {
      arrecadacaoLoteriasTradicionais: 1500000000,
      arrecadacaoJogosInstantaneos: 837500000
    }
  },
  []
);
closeTo(arrecadacaoTotal.resultadoMensal, 2337500000);
closeTo(arrecadacaoTotal.percentualAtingidoMensal, 1);

const regraPush = {
  indicadorId: 29,
  tipoCalculo: "taxa_conversao_push",
  unidadeMedida: "percentual",
  parametrosCalculo: {},
  camposEntrada: []
};
const push = formulas.calcularIndicador(
  indicador(29, "Taxa de Conversão de Ofertas de Push"),
  regraPush,
  {
    mes: 1,
    metaReferencia: 0.015,
    camposEntrada: {
      conversaoGrupoTratamento: "2,03",
      conversaoGrupoControle: "2,00"
    }
  },
  []
);
closeTo(push.resultadoMensal, 0.015);
closeTo(push.percentualAtingidoMensal, 1);

const regraWla = {
  indicadorId: 31,
  tipoCalculo: "percentual_conclusao_iniciativas",
  unidadeMedida: "percentual",
  parametrosCalculo: { totalIniciativasMapeadas: 8 },
  camposEntrada: []
};
const wla = formulas.calcularIndicador(
  indicador(31, "Iniciativas rumo ao Nível 4 da WLA"),
  regraWla,
  {
    mes: 1,
    metaReferencia: 0.75,
    camposEntrada: { iniciativasConcluidas: 6, iniciativasMapeadas: 8 }
  },
  []
);
closeTo(wla.resultadoMensal, 0.75);
closeTo(wla.percentualAtingidoMensal, 1);


const regraArrecadacaoBase = {
  indicadorId: 26,
  tipoCalculo: "arrecadacao_base",
  unidadeMedida: "moeda",
  parametrosCalculo: {},
  camposEntrada: []
};
const arrecadacaoBase = formulas.calcularIndicador(
  indicador(26, "Arrecadação de Base"),
  regraArrecadacaoBase,
  {
    mes: 1,
    metaReferencia: 1558333333.33,
    camposEntrada: {
      arrecadacaoBrutaPrognosticos: 1600000000,
      exclusoesAcumuladosEspeciais: 41666666.67,
      arrecadacaoBaseAnoAnterior: 1480416666.66
    }
  },
  []
);
closeTo(arrecadacaoBase.resultadoMensal, 1558333333.33, 1);
closeTo(arrecadacaoBase.percentualAtingidoMensal, 1);
assert.ok(arrecadacaoBase.variacaoPercentualAnoAnterior > 0.05);

const regraMarcos = {
  indicadorId: 24,
  tipoCalculo: "percentual_execucao_marcos",
  unidadeMedida: "percentual",
  parametrosCalculo: {},
  camposEntrada: []
};
const marcos = formulas.calcularIndicador(
  indicador(24, "Inovação em Desenvolvimento de TI"),
  regraMarcos,
  {
    mes: 1,
    metaReferencia: 0.125,
    camposEntrada: { percentualExecucao: "12,5" }
  },
  []
);
closeTo(marcos.resultadoMensal, 0.125);
closeTo(marcos.percentualAtingidoMensal, 1);

const regraMarcos24 = {
  indicadorId: 24,
  tipoCalculo: "percentual_execucao_marcos",
  unidadeMedida: "percentual",
  parametrosCalculo: {
    marcosPonderados: [
      { campo: "marco1SemestrePlataformaProdutoNovo", peso: 0.75 },
      { campo: "marco2SemestreMigracaoProduto", peso: 0.25 }
    ]
  },
  camposEntrada: [
    { nome: "marco1SemestrePlataformaProdutoNovo", rotulo: "Marco 1S", tipo: "selecao", obrigatorio: true },
    { nome: "marco2SemestreMigracaoProduto", rotulo: "Marco 2S", tipo: "selecao", obrigatorio: true }
  ]
};
const marcos24 = formulas.calcularIndicador(
  indicador(24, "Inovação em Desenvolvimento de TI"),
  regraMarcos24,
  {
    mes: 6,
    metaReferencia: 0.75,
    camposEntrada: {
      marco1SemestrePlataformaProdutoNovo: "Sim",
      marco2SemestreMigracaoProduto: "Não"
    }
  },
  []
);
closeTo(marcos24.resultadoMensal, 0.75);
closeTo(marcos24.percentualAtingidoMensal, 1);
const marcos24Incompleto = formulas.calcularIndicador(
  indicador(24, "Inovação em Desenvolvimento de TI"),
  regraMarcos24,
  { mes: 6, metaReferencia: 0.75, camposEntrada: { marco1SemestrePlataformaProdutoNovo: "Sim" } },
  []
);
assert.equal(marcos24Incompleto.statusCalculo, "erro");

const regraMarcos28 = {
  indicadorId: 28,
  tipoCalculo: "percentual_execucao_marcos",
  unidadeMedida: "percentual",
  parametrosCalculo: {
    marcosPonderados: [
      { campo: "marcoM1PesquisaReferenciasConcluida", peso: 0.15 },
      { campo: "marcoM2DiagnosticoConcluido", peso: 0.20 },
      { campo: "marcoM3OportunidadesPriorizadas", peso: 0.15 },
      { campo: "marcoM4MelhoriasImplantadas", peso: 0.50, grupo: "implantacao" },
      { campo: "marcoM5NovoApp", peso: 0.50, grupo: "implantacao" }
    ]
  },
  camposEntrada: [
    "marcoM1PesquisaReferenciasConcluida",
    "marcoM2DiagnosticoConcluido",
    "marcoM3OportunidadesPriorizadas",
    "marcoM4MelhoriasImplantadas",
    "marcoM5NovoApp"
  ].map((nome) => ({ nome, rotulo: nome, tipo: "selecao", obrigatorio: true }))
};
const marcos28Completos = formulas.calcularIndicador(
  indicador(28, "Inovação do Canal Digital de Loterias"),
  regraMarcos28,
  {
    mes: 12,
    metaReferencia: 1,
    camposEntrada: {
      marcoM1PesquisaReferenciasConcluida: "Sim",
      marcoM2DiagnosticoConcluido: "Sim",
      marcoM3OportunidadesPriorizadas: "Sim",
      marcoM4MelhoriasImplantadas: "Sim",
      marcoM5NovoApp: "Sim"
    }
  },
  []
);
closeTo(marcos28Completos.resultadoMensal, 1);
closeTo(marcos28Completos.percentualAtingidoMensal, 1);
const marcos28Alternativo = formulas.calcularIndicador(
  indicador(28, "Inovação do Canal Digital de Loterias"),
  regraMarcos28,
  {
    mes: 6,
    metaReferencia: 0.5,
    camposEntrada: {
      marcoM1PesquisaReferenciasConcluida: "Não",
      marcoM2DiagnosticoConcluido: "Não",
      marcoM3OportunidadesPriorizadas: "Não",
      marcoM4MelhoriasImplantadas: "Sim",
      marcoM5NovoApp: "Sim"
    }
  },
  []
);
closeTo(marcos28Alternativo.resultadoMensal, 0.5);
closeTo(marcos28Alternativo.percentualAtingidoMensal, 1);

const regraEficiencia30 = {
  indicadorId: 30,
  tipoCalculo: "eficiencia_processos_ceopl",
  unidadeMedida: "percentual",
  parametrosCalculo: {
    universoElegivel: 10,
    percentualMinimoPropostas: 0.5,
    percentualMinimoImplantacoes: 0.2,
    pesoMapeamento: 0.20,
    pesoDiagnostico: 0.25,
    pesoPropostas: 0.25,
    pesoImplantacao: 0.30
  },
  camposEntrada: [
    { nome: "processosMapeados", rotulo: "Mapeados", tipo: "inteiro", obrigatorio: true },
    { nome: "processosDiagnosticados", rotulo: "Diagnosticados", tipo: "inteiro", obrigatorio: true },
    { nome: "propostasMelhoriaValidadas", rotulo: "Propostas", tipo: "inteiro", obrigatorio: true },
    { nome: "melhoriasImplantadas", rotulo: "Implantadas", tipo: "inteiro", obrigatorio: true }
  ]
};
const eficiencia30Completa = formulas.calcularIndicador(
  indicador(30, "Eficiência de Processos"),
  regraEficiencia30,
  {
    mes: 12,
    metaReferencia: 1,
    camposEntrada: {
      processosMapeados: 10,
      processosDiagnosticados: 10,
      propostasMelhoriaValidadas: 5,
      melhoriasImplantadas: 1
    }
  },
  []
);
closeTo(eficiencia30Completa.resultadoMensal, 1);
closeTo(eficiencia30Completa.percentualAtingidoMensal, 1);
const eficiencia30Caps = formulas.calcularIndicador(
  indicador(30, "Eficiência de Processos"),
  regraEficiencia30,
  {
    mes: 12,
    metaReferencia: 1,
    camposEntrada: {
      processosMapeados: 12,
      processosDiagnosticados: 12,
      propostasMelhoriaValidadas: 20,
      melhoriasImplantadas: 5
    }
  },
  []
);
closeTo(eficiencia30Caps.resultadoMensal, 1);
const eficiencia30Parcial = formulas.calcularIndicador(
  indicador(30, "Eficiência de Processos"),
  regraEficiencia30,
  {
    mes: 6,
    metaReferencia: 0.5,
    camposEntrada: {
      processosMapeados: 5,
      processosDiagnosticados: 5,
      propostasMelhoriaValidadas: 3,
      melhoriasImplantadas: 0
    }
  },
  []
);
closeTo(eficiencia30Parcial.resultadoMensal, 0.475);
closeTo(eficiencia30Parcial.percentualAtingidoMensal, 0.95);
closeTo(eficiencia30Parcial.componentesPercentuais.M1, 0.5);
closeTo(eficiencia30Parcial.componentesPercentuais.M3, 1);

const regraClientesAtivos = {
  indicadorId: 3,
  tipoCalculo: "clientes_ativos_digitais",
  unidadeMedida: "inteiro",
  parametrosCalculo: {},
  camposEntrada: [
    { nome: "mediaMovel12MesesClientesAtivos", rotulo: "Média móvel 12 meses", tipo: "inteiro", obrigatorio: true },
    { nome: "mediaMovel12MesesAnoAnterior", rotulo: "Média móvel 12 meses ano anterior", tipo: "inteiro", obrigatorio: true }
  ]
};
const clientesAtivos = formulas.calcularIndicador(
  indicador(3, "Clientes Ativos em Canais Digitais"),
  regraClientesAtivos,
  {
    mes: 10,
    metaReferencia: 3810000,
    camposEntrada: {
      mediaMovel12MesesClientesAtivos: "3.810.000",
      mediaMovel12MesesAnoAnterior: "3.463.636"
    }
  },
  []
);
closeTo(clientesAtivos.resultadoMensal, 3810000);
closeTo(clientesAtivos.percentualAtingidoMensal, 1);
closeTo(clientesAtivos.variacaoPercentualAnoAnterior, 0.1, 0.0001);
const clientesAtivosSemAnterior = formulas.calcularIndicador(
  indicador(3, "Clientes Ativos em Canais Digitais"),
  regraClientesAtivos,
  {
    mes: 10,
    metaReferencia: 3810000,
    camposEntrada: { mediaMovel12MesesClientesAtivos: "3.810.000" }
  },
  []
);
assert.equal(clientesAtivosSemAnterior.statusCalculo, "erro");

const regraEcossistema2027 = {
  indicadorId: 22,
  tipoCalculo: "arrecadacao_ecossistema",
  unidadeMedida: "moeda",
  parametrosCalculo: {
    camposSomados: [
      "arrecadacaoEcossistemaLotex",
      "arrecadacaoEcossistemaNovosJogos",
      "arrecadacaoEcossistemaCanais",
      "arrecadacaoEcossistemaLoteriasEstaduais",
      "arrecadacaoEcossistemaOutras"
    ]
  },
  camposEntrada: []
};
const ecossistema2027 = formulas.calcularIndicador(
  indicador(22, "Arrecadação via Ecossistema"),
  regraEcossistema2027,
  {
    mes: 1,
    metaReferencia: 13125000,
    camposEntrada: {
      arrecadacaoEcossistemaLotex: "5.000.000,00",
      arrecadacaoEcossistemaNovosJogos: "3.125.000,00",
      arrecadacaoEcossistemaCanais: "2.500.000,00",
      arrecadacaoEcossistemaLoteriasEstaduais: "1.500.000,00",
      arrecadacaoEcossistemaOutras: "1.000.000,00"
    }
  },
  []
);
closeTo(ecossistema2027.resultadoMensal, 13125000);
closeTo(ecossistema2027.percentualAtingidoMensal, 1);

const ecossistemaSemComponentes = formulas.calcularIndicador(
  indicador(22, "Arrecadação via Ecossistema"),
  regraEcossistema2027,
  { mes: 1, metaReferencia: 13125000, camposEntrada: {} },
  []
);
assert.equal(ecossistemaSemComponentes.statusCalculo, "erro");


const regraNps2027 = {
  indicadorId: 2,
  tipoCalculo: "nps_percentuais",
  unidadeMedida: "pontos",
  parametrosCalculo: {},
  camposEntrada: [
    { nome: "percentualPromotores", rotulo: "Promotores", tipo: "percentual", obrigatorio: true },
    { nome: "percentualDetratores", rotulo: "Detratores", tipo: "percentual", obrigatorio: true }
  ]
};
const nps2027 = formulas.calcularIndicador(
  indicador(2, "NPS"),
  regraNps2027,
  { mes: 1, metaReferencia: 61, camposEntrada: { percentualPromotores: "45", percentualDetratores: "20" } },
  []
);
closeTo(nps2027.resultadoMensal, 25);
closeTo(nps2027.percentualAtingidoMensal, 25 / 61);

const regraIeo2027 = {
  indicadorId: 6,
  tipoCalculo: "indice_eficiencia_operacional",
  unidadeMedida: "percentual",
  parametrosCalculo: {},
  camposEntrada: [
    { nome: "despesasGeraisAdministrativasMes", rotulo: "G&A", tipo: "moeda", obrigatorio: true },
    { nome: "despesasServicosPagamentosMes", rotulo: "Serviços", tipo: "moeda", obrigatorio: true },
    { nome: "outrasDespesasOperacionaisMes", rotulo: "Outras", tipo: "moeda", obrigatorio: true },
    { nome: "receitasOperacionaisMes", rotulo: "Receitas", tipo: "moeda", obrigatorio: true },
    { nome: "despesasTributosMes", rotulo: "Tributos", tipo: "moeda", obrigatorio: true }
  ]
};
const ieo2027 = formulas.calcularIndicador(
  indicador(6, "IEO"),
  regraIeo2027,
  {
    mes: 1,
    metaReferencia: 0.25,
    camposEntrada: {
      despesasGeraisAdministrativasMes: 100,
      despesasServicosPagamentosMes: 50,
      outrasDespesasOperacionaisMes: 25,
      receitasOperacionaisMes: 800,
      despesasTributosMes: 100
    }
  },
  []
);
closeTo(ieo2027.resultadoMensal, 0.25);
closeTo(ieo2027.percentualAtingidoMensal, 1);

const regraLucro2027 = {
  indicadorId: 7,
  tipoCalculo: "valor_mensal",
  unidadeMedida: "moeda",
  parametrosCalculo: {},
  camposEntrada: [
    { nome: "lucroLiquidoRecorrenteMes", rotulo: "Lucro", tipo: "moeda", obrigatorio: true }
  ]
};
const lucro2027 = formulas.calcularIndicador(
  indicador(7, "Lucro Líquido Recorrente"),
  regraLucro2027,
  { mes: 1, metaReferencia: 128333333.33, camposEntrada: { lucroLiquidoRecorrenteMes: "128.333.333,33" } },
  []
);
closeTo(lucro2027.resultadoMensal, 128333333.33, 0.01);
closeTo(lucro2027.percentualAtingidoMensal, 1);

const regraMulheres2027 = {
  indicadorId: 13,
  tipoCalculo: "percentual_direto",
  unidadeMedida: "percentual",
  parametrosCalculo: {
    numeradorCampo: "mulheresGestorasMes",
    denominadorCampo: "totalGestoresMes",
    validarNumeradorAteDenominador: true,
    arredondarResultadoAntesAtingimento: true,
    casasDecimaisResultadoPercentual: 2
  },
  camposEntrada: [
    { nome: "mulheresGestorasMes", rotulo: "Mulheres", tipo: "inteiro", obrigatorio: true },
    { nome: "totalGestoresMes", rotulo: "Total", tipo: "inteiro", obrigatorio: true }
  ]
};
const mulheres2027 = formulas.calcularIndicador(
  indicador(13, "Mulheres Gestoras"),
  regraMulheres2027,
  { mes: 1, metaReferencia: 0.425, camposEntrada: { mulheresGestorasMes: 17, totalGestoresMes: 40 } },
  []
);
closeTo(mulheres2027.resultadoMensal, 0.425);
closeTo(mulheres2027.percentualAtingidoMensal, 1);

const regraCapacitacao2027 = {
  indicadorId: 15,
  tipoCalculo: "percentual_direto",
  unidadeMedida: "percentual",
  parametrosCalculo: {
    numeradorCampo: "empregadosConcluintesTrilha",
    denominadorCampo: "empregadosComFuncao",
    validarNumeradorAteDenominador: true,
    arredondarResultadoAntesAtingimento: true,
    casasDecimaisResultadoPercentual: 2
  },
  camposEntrada: [
    { nome: "empregadosConcluintesTrilha", rotulo: "Concluintes", tipo: "inteiro", obrigatorio: true },
    { nome: "empregadosComFuncao", rotulo: "Total", tipo: "inteiro", obrigatorio: true }
  ]
};
const capacitacao2027 = formulas.calcularIndicador(
  indicador(15, "Capacitação dos Empregados"),
  regraCapacitacao2027,
  { mes: 1, metaReferencia: 0.9, camposEntrada: { empregadosConcluintesTrilha: 90, empregadosComFuncao: 100 } },
  []
);
closeTo(capacitacao2027.resultadoMensal, 0.9);
closeTo(capacitacao2027.percentualAtingidoMensal, 1);


const regraMelhorias2027 = {
  indicadorId: 4,
  tipoCalculo: "percentual_direto",
  unidadeMedida: "percentual",
  parametrosCalculo: {
    numeradorCampo: "melhoriasEntreguesAcumuladas",
    denominadorFixo: 15,
    validarNumeradorAteDenominador: true,
    arredondarResultadoAntesAtingimento: true,
    casasDecimaisResultadoPercentual: 2
  },
  camposEntrada: [
    { nome: "melhoriasEntreguesAcumuladas", rotulo: "Melhorias entregues", tipo: "inteiro", obrigatorio: true }
  ]
};
const melhorias2027 = formulas.calcularIndicador(
  indicador(4, "Aprimoramento da Experiência do Cliente"),
  regraMelhorias2027,
  { mes: 12, metaReferencia: 0.4, camposEntrada: { melhoriasEntreguesAcumuladas: 6 } },
  []
);
closeTo(melhorias2027.resultadoMensal, 0.4);
closeTo(melhorias2027.percentualAtingidoMensal, 1);
const melhorias2027Curva1T = formulas.calcularIndicador(
  indicador(4, "Aprimoramento da Experiência do Cliente"),
  regraMelhorias2027,
  { mes: 3, metaReferencia: 0.0666666667, camposEntrada: { melhoriasEntreguesAcumuladas: 1 } },
  []
);
closeTo(melhorias2027Curva1T.resultadoMensal, 0.0667);
closeTo(melhorias2027Curva1T.percentualAtingidoMensal, 1, 0.001);

const regraSocioambiental2027 = {
  indicadorId: 16,
  tipoCalculo: "valor_mensal",
  unidadeMedida: "inteiro",
  parametrosCalculo: { campoValor: "iniciativasApoiadasAcumuladas" },
  camposEntrada: [
    { nome: "iniciativasApoiadasAcumuladas", rotulo: "Iniciativas apoiadas", tipo: "inteiro", obrigatorio: true }
  ]
};
const socioambiental2027 = formulas.calcularIndicador(
  indicador(16, "Apoio ao Desenvolvimento Socioambiental"),
  regraSocioambiental2027,
  { mes: 1, metaReferencia: 4, camposEntrada: { iniciativasApoiadasAcumuladas: 4 } },
  []
);
closeTo(socioambiental2027.resultadoMensal, 4);
closeTo(socioambiental2027.percentualAtingidoMensal, 1);


const ieo2027Melhor = formulas.calcularIndicador(
  indicador(6, "IEO"),
  regraIeo2027,
  {
    mes: 2,
    metaReferencia: 0.2355,
    camposEntrada: {
      despesasGeraisAdministrativasMes: 99,
      despesasServicosPagamentosMes: 66,
      outrasDespesasOperacionaisMes: 33,
      receitasOperacionaisMes: 1000,
      despesasTributosMes: 100
    }
  },
  []
);
closeTo(ieo2027Melhor.resultadoMensal, 0.22);
assert.ok(ieo2027Melhor.percentualAtingidoMensal > 1);
assert.equal(ieo2027Melhor.situacao, "Atingido");

const arrecadacaoJaneiro = {
  id: "25-jan", indicadorId: 25, ano: 2027, mes: 1, competencia: "2027-01",
  metaReferencia: 2337500000,
  camposEntrada: {
    arrecadacaoLoteriasTradicionais: 1500000000,
    arrecadacaoJogosInstantaneos: 837500000
  }
};
const arrecadacaoFevereiro = {
  id: "25-fev", indicadorId: 25, ano: 2027, mes: 2, competencia: "2027-02",
  metaReferencia: 2337500000,
  camposEntrada: {
    arrecadacaoLoteriasTradicionais: 1500000000,
    arrecadacaoJogosInstantaneos: 837500000
  }
};
const arrecadacaoTotalAcumulada = formulas.calcularIndicador(
  indicador(25, "Arrecadação Total"),
  regraArrecadacaoTotal,
  arrecadacaoFevereiro,
  [arrecadacaoJaneiro, arrecadacaoFevereiro]
);
closeTo(arrecadacaoTotalAcumulada.resultadoOficialAnual, 4675000000);
closeTo(arrecadacaoTotalAcumulada.metaAcumulada, 4675000000);
closeTo(arrecadacaoTotalAcumulada.percentualAtingidoAcumulado, 1);

console.log("Testes de fórmulas OK");


