(function () {
  const CONSULTABLE_NON_OFFICIAL_STATUSES = new Set(["Homologado", "Retificado", "Reaberto"]);
  const ACTIONABLE_STATUS = "Enviado para homologacao";
  const ACTIONABLE_STATUS_LABEL = "Enviado para homologação";

  let state = {
    data: null,
    user: null,
    indicadores: [],
    lancamentos: [],
    homologacoes: [],
    solicitacoesReabertura: [],
    evidenciasPorLancamento: {},
    evidenciasHistoricasPorLancamento: {},
    reopenPolicies: {},
    consistencyByLaunch: {},
    selectedId: null
  };

  function unique(values) {
    return [...new Set(values.filter(Boolean))];
  }

  function cleanIndicatorName(value) {
    return String(value || "").replace(/^\s*\d+\s*[.\-–—]\s*/, "").trim();
  }

  function indicatorFilterOptions(lancamentos, indicadores = state.indicadores) {
    const availableIds = new Set(lancamentos.map((item) => String(item.indicadorId)));
    return indicadores
      .filter((item) => availableIds.has(String(item.id)))
      .sort((left, right) => {
        const leftNumber = Number(left.numero ?? left.id);
        const rightNumber = Number(right.numero ?? right.id);
        if (Number.isFinite(leftNumber) && Number.isFinite(rightNumber) && leftNumber !== rightNumber) {
          return leftNumber - rightNumber;
        }
        return cleanIndicatorName(left.indicador).localeCompare(cleanIndicatorName(right.indicador), "pt-BR");
      })
      .map((item) => {
        const number = Number(item.numero ?? item.id);
        const officialNumber = Number.isFinite(number) ? String(number).padStart(2, "0") : String(item.numero || item.id);
        return { value: String(item.id), label: `${officialNumber} - ${cleanIndicatorName(item.indicador)}` };
      });
  }

  function allIndicatorFilterLabel(user, count) {
    if (["Diretoria Homologadora", "Consultor da Diretoria"].includes(user?.perfil) && user.diretoriaResponsavel) {
      return `Todos os indicadores da ${user.diretoriaResponsavel} (${count})`;
    }
    if (user?.perfil === "Unidade Apuradora" && user.unidadeApuradora) {
      return `Todos os indicadores da unidade ${user.unidadeApuradora} (${count})`;
    }
    return `Todos os indicadores (${count})`;
  }

  function isOfficialApprovalCompetence(launch, indicators = state.indicadores) {
    const byId = Object.fromEntries((indicators || []).map((indicator) => [String(indicator.id), indicator]));
    const indicator = byId[String(launch?.indicadorId)];
    return Boolean(indicator)
      && window.IndicatorPeriodicity?.isExpectedCompetence(indicator, launch) !== false;
  }

  function isConsultableHistoricalLaunch(launch) {
    return CONSULTABLE_NON_OFFICIAL_STATUSES.has(String(launch?.status || ""));
  }

  function normalizeApprovalStatus(status) {
    const value = String(status || "").trim();
    return value === ACTIONABLE_STATUS_LABEL ? ACTIONABLE_STATUS : value;
  }

  function isActionableStatus(status) {
    return normalizeApprovalStatus(status) === ACTIONABLE_STATUS;
  }

  function approvalStatusLabel(status) {
    return isActionableStatus(status) ? ACTIONABLE_STATUS_LABEL : String(status || "");
  }

  function homologationVisibleLaunches(launches, indicators) {
    return (launches || []).filter((launch) => {
      return isOfficialApprovalCompetence(launch, indicators) || isConsultableHistoricalLaunch(launch);
    });
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function resizeAreaObservation(field) {
    if (!field) return;
    field.style.height = "auto";
    field.style.height = `${Math.max(field.scrollHeight, 180)}px`;
  }

  function launchDocumentation(regra, lancamento) {
    if (window.DocumentationFields) return DocumentationFields.resolve(regra, lancamento);
    return {
      reference: lancamento?.referenciaEvidencia || lancamento?.linkEvidencia || "",
      observation: lancamento?.observacaoArea || ""
    };
  }

  function badgeClass(status) {
    if (status === "Homologado") return "ok";
    if (status === "Devolvido para ajuste") return "danger";
    if (isActionableStatus(status)) return "warn";
    return "info";
  }

  function showMessage(message, type = "info") {
    const target = document.getElementById("approvalMessage");
    target.className = `notice ${type}`;
    target.textContent = message;
    target.hidden = false;
  }

  function showActionFeedback(message, type = "success") {
    if (window.ActionFeedback?.show("approvalActionFeedback", message, type)) return;
    showMessage(message, type === "error" ? "danger" : type === "warning" ? "warning" : "info");
  }

  function clearActionFeedback() {
    window.ActionFeedback?.clear("approvalActionFeedback");
  }

  async function apiJson(path, options = {}) {
    const csrfToken = window.Auth?.getCurrentUser?.()?.csrfToken || window.CAIXA_LOTERIAS_AUTH_USER?.csrfToken || "";
    const target = window.appUrl ? window.appUrl(path) : path;
    const response = await fetch(target, {
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
        ...(options.headers || {})
      },
      ...options
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.sucesso === false || payload.ok === false) {
      throw new Error(payload.mensagem || payload.error || `Falha na API (${response.status}).`);
    }
    return Object.prototype.hasOwnProperty.call(payload, "dados") ? payload.dados : payload;
  }

  function getIndicatorMap() {
    return Object.fromEntries(state.indicadores.map((item) => [item.id, item]));
  }

  function getRule(indicador) {
    return window.IndicatorFormulas ? window.IndicatorFormulas.obterRegra(indicador, state.data.regrasIndicadores || []) : null;
  }

  function appUrl(path) {
    return typeof window.appUrl === "function" ? window.appUrl(path) : path;
  }

  function visibleEvidenceUser(value) {
    const user = String(value || "").trim();
    return /^MIGRACAO\s*-\s*\d{8}$/i.test(user) ? "" : user;
  }

  function renderApprovalEvidenceList(lancamento) {
    const target = document.getElementById("approvalEvidenceList");
    const items = state.evidenciasPorLancamento[String(lancamento.id)] || [];
    if (!items.length) {
      target.innerHTML = '<p class="evidence-empty">Nenhum arquivo anexado.</p>';
      renderApprovalHistoricalEvidenceList(lancamento);
      return;
    }
    target.innerHTML = items.map((item) => `
      <article class="evidence-item">
        <div class="evidence-item-icon" aria-hidden="true">📎</div>
        <div class="evidence-item-content">
          <strong>${escapeHtml(item.nomeArquivo)}</strong>
          ${item.descricao ? `<p>${escapeHtml(item.descricao)}</p>` : ""}
          ${visibleEvidenceUser(item.usuario) ? `<small>${escapeHtml(visibleEvidenceUser(item.usuario))}</small>` : ""}
        </div>
        <div class="evidence-item-actions">
          <a class="secondary-action" href="${escapeHtml(appUrl(`evidencias/${encodeURIComponent(item.id)}/download`))}">Baixar</a>
        </div>
      </article>
    `).join("");

    renderApprovalHistoricalEvidenceList(lancamento);
  }

  function renderApprovalHistoricalEvidenceList(lancamento) {
    const wrapper = document.getElementById("approvalEvidenceHistoryWrapper");
    const target = document.getElementById("approvalEvidenceHistoryList");
    if (!wrapper || !target) return;
    const items = state.evidenciasHistoricasPorLancamento[String(lancamento.id)] || [];
    wrapper.hidden = !items.length;
    target.innerHTML = items.map((item) => `
      <article class="evidence-item">
        <div class="evidence-item-icon" aria-hidden="true">&#128206;</div>
        <div class="evidence-item-content">
          <strong>Versão ${escapeHtml(item.versaoLancamento)} — ${escapeHtml(item.nomeArquivo)}</strong>
          ${item.descricao ? `<p>${escapeHtml(item.descricao)}</p>` : ""}
          ${visibleEvidenceUser(item.usuario) ? `<small>${escapeHtml(visibleEvidenceUser(item.usuario))}</small>` : ""}
        </div>
        <div class="evidence-item-actions">
          <a class="secondary-action" href="${escapeHtml(appUrl(`evidencias/${encodeURIComponent(item.id)}/download`))}">Baixar</a>
        </div>
      </article>
    `).join("");
  }

  async function loadApprovalEvidences(lancamento) {
    document.getElementById("approvalEvidenceList").innerHTML = '<p class="evidence-empty">Carregando anexos...</p>';
    try {
      const [items, historicalItems] = await Promise.all([
        apiJson(`api/lancamentos/${encodeURIComponent(lancamento.id)}/evidencias`, { method: "GET" }),
        apiJson(`api/lancamentos/${encodeURIComponent(lancamento.id)}/evidencias/historico`, { method: "GET" })
      ]);
      state.evidenciasPorLancamento[String(lancamento.id)] = Array.isArray(items) ? items : [];
      state.evidenciasHistoricasPorLancamento[String(lancamento.id)] = Array.isArray(historicalItems) ? historicalItems : [];
      if (String(state.selectedId) === String(lancamento.id)) renderApprovalEvidenceList(lancamento);
    } catch (error) {
      document.getElementById("approvalEvidenceList").innerHTML = `<p class="evidence-empty">${escapeHtml(error.message)}</p>`;
    }
  }

  function launchForDisplay(indicador, lancamento, regra) {
    if (Number(indicador?.id) === 6 && window.IeoRecorrente) {
      return window.IeoRecorrente.normalizarLancamentoParaExibicao(lancamento, regra);
    }
    if (!["nota_pesquisa_nps", "melhorias_acumuladas", "lucro_recorrente_mensal"].includes(regra?.tipoCalculo) || !window.IndicatorFormulas) return lancamento;

    const scope = state.lancamentos.filter((item) => (
      Number(item.indicadorId) === Number(indicador.id) &&
      Number(item.ano) === Number(lancamento.ano) &&
      Number(item.mes) <= Number(lancamento.mes)
    ));
    const calculated = window.IndicatorFormulas.calcularIndicador(indicador, regra, lancamento, scope);
    if (!calculated || calculated.statusCalculo === "erro") return lancamento;
    return {
      ...lancamento,
      resultadoMensal: calculated.resultadoMensal,
      realizadoMensal: calculated.resultadoMensal,
      resultadoAcumulado: calculated.resultadoAcumulado,
      percentualAtingido: calculated.percentualAtingidoMensal,
      percentualAtingidoAcumulado: calculated.percentualAtingidoAcumulado,
      situacaoCalculada: calculated.situacao || lancamento.situacaoCalculada,
      __npsCalculation: regra.tipoCalculo === "nota_pesquisa_nps" ? calculated : null,
      __indicatorCalculation: calculated
    };
  }

  function getSelectedLaunch() {
    return state.lancamentos.find((item) => String(item.id) === String(state.selectedId));
  }

  function isAdmin() {
    return state.user?.perfil === "Administrador";
  }

  function isDirectoryReviewer() {
    return ["Diretoria Homologadora", "Consultor da Diretoria"].includes(state.user?.perfil);
  }

  function isUnitReader(user = state.user) {
    return user?.perfilCodigo === "unidade_apuradora" || user?.perfil === "Unidade Apuradora";
  }

  function isOriginalAdministrator(user = state.user) {
    return String(user?.perfilOriginalCodigo || "").trim().toLowerCase() === "administrador";
  }

  function normalizeIdentity(value) {
    return String(value || "").trim().toUpperCase().split(/[\\/]/).pop();
  }

  function isOwnLaunch(lancamento, user = state.user) {
    const current = normalizeIdentity(user?.matricula || user?.id);
    return Boolean(current) && current === normalizeIdentity(lancamento?.usuarioResponsavel || lancamento?.preenchidoPor);
  }

  function independentReviewAllowed(lancamento, user = state.user) {
    return isOriginalAdministrator(user) || !isOwnLaunch(lancamento, user);
  }

  function canApproveOrReturn(lancamento, user = state.user, indicators = state.indicadores) {
    return lancamento
      && isActionableStatus(lancamento.status)
      && isOfficialApprovalCompetence(lancamento, indicators)
      && ["Administrador", "Diretoria Homologadora", "Consultor da Diretoria"].includes(user?.perfil)
      && independentReviewAllowed(lancamento, user);
  }

  function canAct(lancamento) {
    return canApproveOrReturn(lancamento);
  }

  function canReopen(lancamento) {
    return Boolean(lancamento && lancamento.status === "Homologado" && state.reopenPolicies?.[String(lancamento.id)]?.permitida);
  }

  function isHomologador() {
    return isDirectoryReviewer();
  }

  function pendingReopenRequest(lancamento) {
    if (!lancamento) return null;
    const formalRequest = state.solicitacoesReabertura.find((item) => (
      String(item.lancamentoId) === String(lancamento.id) &&
      item.statusSolicitacao === "Pendente"
    ));
    if (formalRequest) return formalRequest;
    return lancamento.solicitacaoReabertura?.status === "Pendente"
      ? {
          id: lancamento.solicitacaoReabertura.solicitacaoId || `legacy-${lancamento.id}`,
          lancamentoId: lancamento.id,
          statusSolicitacao: "Pendente"
        }
      : null;
  }

  function canRequestReopen(lancamento) {
    return false;
  }

  async function loadReopenPolicy(lancamento) {
    if (isUnitReader()) return;
    if (!lancamento || lancamento.status !== "Homologado") return;
    const id = String(lancamento.id);
    state.reopenPolicies[id] = { permitida: false, carregando: true, mensagem: "Verificando a janela de reabertura..." };
    if (String(state.selectedId) === id) renderPanel({ suppressGeneralNotice: true });
    try {
      state.reopenPolicies[id] = await apiJson(`api/lancamentos/${encodeURIComponent(id)}/reabertura`, { method: "GET" });
    } catch (error) {
      state.reopenPolicies[id] = { permitida: false, excepcional: false, mensagem: error.message || "Não foi possível verificar a janela de reabertura." };
    }
    if (String(state.selectedId) === id) renderPanel();
  }

  function fillFilters(lancamentos) {
    const indicatorOptions = indicatorFilterOptions(lancamentos);
    const options = {
      mes: ["Todos", ...unique(lancamentos.map((item) => item.nomeMes))].map((value) => ({ value, label: value })),
      status: ["Todos", ...unique(lancamentos.map((item) => item.status))].map((value) => ({ value, label: approvalStatusLabel(value) })),
      indicador: [
        { value: "", label: allIndicatorFilterLabel(state.user, indicatorOptions.length) },
        ...indicatorOptions
      ]
    };

    document.querySelectorAll("[data-filter]").forEach((select) => {
      const currentValue = select.value;
      const availableOptions = options[select.dataset.filter] || [];
      select.innerHTML = availableOptions.map((option) => (
        `<option value="${escapeHtml(option.value)}">${escapeHtml(option.label)}</option>`
      )).join("");
      if (availableOptions.some((option) => option.value === currentValue)) {
        select.value = currentValue;
      }
    });
  }

  function filterLaunches(lancamentos, values) {
    return lancamentos.filter((item) => (
      (values.mes === "Todos" || item.nomeMes === values.mes) &&
      (values.status === "Todos" || item.status === values.status) &&
      (!values.indicador || String(item.indicadorId) === String(values.indicador))
    ));
  }

  function getFilteredLaunches() {
    const values = Object.fromEntries(
      [...document.querySelectorAll("[data-filter]")].map((select) => [select.dataset.filter, select.value])
    );
    return filterLaunches(state.lancamentos, values);
  }

  function renderTable(lancamentos) {
    const target = document.getElementById("homologacaoTable");
    const porId = getIndicatorMap();

    if (!lancamentos.length) {
      target.innerHTML = '<tr><td colspan="8">Nenhum lançamento disponível para os filtros selecionados.</td></tr>';
      return;
    }

    target.innerHTML = lancamentos.map((item) => {
      const indicador = porId[item.indicadorId];
      const regra = indicador ? getRule(indicador) : null;
      const displayItem = launchForDisplay(indicador, item, regra);
      return `
        <tr>
          <td>${escapeHtml(indicador ? indicador.indicador : item.indicadorId)}</td>
          <td>${escapeHtml(indicador ? indicador.unidadeApuradora || "Não informado" : "-")}</td>
          <td>${escapeHtml(indicador ? indicador.diretoriaResponsavel || "Não informado" : "-")}</td>
          <td>${escapeHtml(item.nomeMes)}/${escapeHtml(item.ano)}</td>
          <td>${Calculations.formatarValor(displayItem.resultadoMensal ?? displayItem.realizadoMensal, regra && regra.unidadeMedida)}</td>
          <td>${Calculations.formatarPercentual(displayItem.percentualAtingido)}</td>
          <td><span class="badge ${badgeClass(item.status)}">${escapeHtml(approvalStatusLabel(item.status))}</span></td>
          <td><button class="secondary-action table-action" type="button" data-id="${item.id}">${canAct(item) ? "Analisar" : "Consultar"}</button></td>
        </tr>
      `;
    }).join("");
  }

  function renderReference(indicador, lancamento) {
    const regra = getRule(indicador);
    const documentation = launchDocumentation(regra, lancamento);
    const displayLaunch = launchForDisplay(indicador, lancamento, regra);
    const npsCalculation = displayLaunch.__npsCalculation || null;
    const isNps = regra?.tipoCalculo === "nota_pesquisa_nps";
    const indicatorCalculation = displayLaunch.__indicatorCalculation || null;
    const metodologiaIeo = Number(indicador?.id) === 6
      ? window.IeoRecorrente?.getMetodologiaIeoPorCompetencia?.(lancamento)
      : null;
    const metodologiaIeoCa = metodologiaIeo?.codigo === "ca_agosto_2026";
    const componentesIeo = metodologiaIeo
      ? (window.IeoRecorrente?.getCamposEntrada?.(lancamento) || []).map((field) => [
        field.rotulo,
        Calculations.formatarValor(lancamento.camposEntrada?.[field.nome], field.tipo)
      ])
      : [];
    const componentesInteiros = metodologiaIeo
      ? []
      : (regra?.camposEntrada || [])
        .filter(() => !isNps)
        .filter((field) => field.tipo === "inteiro")
        .filter((field) => !(regra?.tipoCalculo === "melhorias_acumuladas" && ["melhoriasImplementadasMes", "melhoriasImplementadasAcumuladas"].includes(field.nome)))
        .filter((field) => {
          const value = lancamento.camposEntrada?.[field.nome];
          return value !== null && value !== undefined && value !== "";
        })
        .map((field) => [
          field.rotulo || field.nome,
          Calculations.formatarInteiroBR(lancamento.camposEntrada[field.nome])
        ]);
    const componentesMarcos = Array.isArray(regra?.parametrosCalculo?.marcosPonderados)
      ? regra.parametrosCalculo.marcosPonderados.map((marco) => {
        const valor = lancamento.camposEntrada?.[marco.campo];
        const situacao = valor === "Sim"
          ? "Concluído"
          : (valor === "Não" ? "Não concluído" : (valor || "-"));
        return [marco.descricao || marco.campo, situacao];
      })
      : [];
    const tipoCapacitacao = regra?.tipoCalculo === "cobertura_capacitacao"
      ? window.IndicatorFormulas?.resolverTipoPosicaoCapacitacao?.(lancamento)
      : null;
    const modoCapacitacao = tipoCapacitacao === "apuracao_quantitativa"
      ? window.IndicatorFormulas?.resolverModoResultadoCapacitacao?.(lancamento)
      : null;
    const componentesCapacitacao = modoCapacitacao === "oficial_informado"
      ? (lancamento.camposEntrada?.componentesResultadoCapacitacao || []).map((componente) => [
        `Componente — ${componente.curso || "Curso"}`,
        `${Calculations.formatarInteiroBR(componente.empregadosCapacitados)} de ${Calculations.formatarInteiroBR(componente.publicoAlvoElegivel)} empregados elegíveis`
      ])
      : [];
    const detalhesCapacitacao = tipoCapacitacao ? [
      ["Tipo da posição", tipoCapacitacao === "acompanhamento" ? "Acompanhamento sem nova medição" : "Apuração quantitativa"],
      ...(modoCapacitacao ? [["Modo do resultado", modoCapacitacao === "oficial_informado" ? "Resultado oficial informado" : "Calculado a partir de capacitados / elegíveis"]] : []),
      ...(modoCapacitacao === "oficial_informado" ? [
        ["Resultado oficial informado", Calculations.formatarPercentual(indicatorCalculation?.resultadoOficialInformadoCapacitacao)],
        ["% atingido oficial informado", Calculations.formatarPercentual(indicatorCalculation?.percentualAtingidoOficialCapacitacao)],
        ["Critério trimestral", `${Calculations.formatarInteiroBR(indicatorCalculation?.quantidadeCursosMinimaCapacitacao)} cursos acumulados`],
        ...componentesCapacitacao
      ] : []),
      ...(tipoCapacitacao === "acompanhamento" ? [
        ["Ações realizadas / andamento", lancamento.camposEntrada?.acoesAcompanhamentoCapacitacao || "-", true]
      ] : []),
      ["Data-base da posição", lancamento.camposEntrada?.dataBaseApuracaoCapacitacao || "-"],
      ["Fonte/evidência informada", documentation.reference || "-"],
      ["Situação", tipoCapacitacao === "acompanhamento" ? "Em acompanhamento" : displayLaunch.situacaoCalculada || "-"]
    ] : [];
    const tipoAprimoramento = regra?.tipoCalculo === "melhorias_acumuladas"
      ? window.IndicatorFormulas?.resolverTipoPosicaoAprimoramento?.(lancamento)
      : null;
    const detalhesAprimoramento = tipoAprimoramento ? [
      ["Tipo da posição", tipoAprimoramento === "acompanhamento" ? "Acompanhamento" : "Fechamento quantitativo"],
      ["Posição acumulada anterior", Calculations.formatarInteiroBR(indicatorCalculation?.melhoriasImplementadasAcumuladasAnterior)],
      ["Novas melhorias no período", Calculations.formatarInteiroBR(indicatorCalculation?.novasMelhoriasPeriodo)],
      ["Melhorias implementadas acumuladas", Calculations.formatarInteiroBR(indicatorCalculation?.melhoriasImplementadasAcumuladas)],
      ["Base de melhorias mapeadas", Calculations.formatarInteiroBR(indicatorCalculation?.totalMelhoriasPlano2026 ?? regra?.parametrosCalculo?.totalMelhoriasPlano2026)],
      ["Meta do período", Calculations.formatarValor(indicatorCalculation?.metaTrimestral, "percentual")],
      ["Quantidade-meta acumulada", Calculations.formatarInteiroBR(indicatorCalculation?.metaQuantidadeTrimestral)],
      ["Descrição das melhorias implementadas no período", lancamento.camposEntrada?.descricaoMelhoriasMes || "-", true],
      ["Situação", indicatorCalculation?.situacao || displayLaunch.situacaoCalculada || "-"]
    ] : [];
    const isPlataformaJogos = regra?.parametrosCalculo?.metaTipo === "meta_oficial_trimestral_projeto";
    const detalhesPlataformaJogos = isPlataformaJogos ? [
      ["Meta anual", indicatorCalculation?.metaAnualMarco || indicador.metaAnualDescricao || "Piloto ou MVP da Plataforma de Jogos", true],
      ["Status do projeto", lancamento.camposEntrada?.statusProjetoPlataformaJogos || "-"],
      ["Marco/etapa atual", lancamento.camposEntrada?.marcoAtualPlataformaJogos || "-", true],
      ["Descrição do andamento", lancamento.camposEntrada?.descricaoAndamentoPlataformaJogos || "-", true],
      ["Situação", indicatorCalculation?.situacao || displayLaunch.situacaoCalculada || "-"]
    ] : [];
    const formatOptionalNpsPercentage = (value) => {
      if (value === null || value === undefined || value === "") return "Não informado";
      const normalized = window.IndicatorFormulas?.normalizarPercentual?.(value) ?? value;
      return Calculations.formatarPercentual(normalized);
    };
    const formatOptionalNpsPoints = (value) => (
      value === null || value === undefined || value === ""
        ? "Não informado"
        : Calculations.formatarValor(value, "pontos")
    );
    const componentesNps = isNps ? [
      ["Tipo da posição", lancamento.camposEntrada?.tipoPosicaoNPS || "-"],
      ["Meta da competência", formatOptionalNpsPoints(npsCalculation?.metaReferenciaPeriodo ?? lancamento.camposEntrada?.metaReferenciaCompetenciaNPS ?? lancamento.metaMensal)],
      ["% Promotores", formatOptionalNpsPercentage(lancamento.camposEntrada?.percentualPromotores)],
      ["% Detratores", formatOptionalNpsPercentage(lancamento.camposEntrada?.percentualDetratores)],
      ["NPS calculado", npsCalculation?.origemNps === "componentes_formula" ? formatOptionalNpsPoints(npsCalculation.npsCalculado) : "Não informado"],
      ["Resultado documental NPS", formatOptionalNpsPoints(lancamento.camposEntrada?.resultadoDocumentalNPS)],
      ["Data-base da pesquisa", lancamento.camposEntrada?.dataBasePesquisaNPS || "-"],
      ["Fonte documental", lancamento.camposEntrada?.fontePesquisaNPS || documentation.reference || "-"]
    ] : [];
    const resumoNps = isNps ? [
      ["Resultado NPS", Calculations.formatarValor(displayLaunch.resultadoMensal ?? displayLaunch.realizadoMensal, "pontos")],
      ["Atingimento", Calculations.formatarPercentual(displayLaunch.percentualAtingido)],
      ["Situação", displayLaunch.situacaoCalculada || "-"]
    ] : [];
    const elementosRgf = regra?.tipoCalculo === "plano_acao_por_elementos"
      ? (Array.isArray(lancamento.camposEntrada?.elementosRGFAtendidos) && lancamento.camposEntrada.elementosRGFAtendidos.length
        ? lancamento.camposEntrada.elementosRGFAtendidos
        : lancamento.camposEntrada?.elementoRGF
          ? [{
            elemento: lancamento.camposEntrada.elementoRGF,
            status: lancamento.camposEntrada.statusAcao,
            acao: lancamento.camposEntrada.acaoExecutada,
            data: lancamento.camposEntrada.dataConclusao,
            evidencia: lancamento.camposEntrada.evidenciaAcao
          }]
          : [])
      : [];
    const detalhesRgf = elementosRgf.flatMap((item, index) => [
      [`Elemento RGF/WLA ${index + 1}`, item?.elemento || "-"],
      [`Status do elemento ${index + 1}`, item?.status || "-"],
      ...(item?.acao ? [[`Ação/descrição ${index + 1}`, item.acao, true]] : []),
      ...(item?.data ? [[`Data ${index + 1}`, item.data]] : []),
      ...(item?.evidencia ? [[`Referência textual ${index + 1}`, item.evidencia, true]] : [])
    ]);
    const metaOficialCompetencia = window.DataStore?.resolveMeta?.(
      lancamento?.indicadorId,
      lancamento?.ano,
      lancamento?.mes,
      state.data?.metas || [],
      lancamento?.metaReferencia ?? lancamento?.metaMensal ?? null
    );
    const metaPercentualAcoesPropostas = Calculations.resolverMetaPercentualAcoesPropostas?.(regra, lancamento);
    const metaReferencia = metaPercentualAcoesPropostas !== null && metaPercentualAcoesPropostas !== undefined
      ? Calculations.formatarPercentual(metaPercentualAcoesPropostas)
      : metaOficialCompetencia !== null && metaOficialCompetencia !== undefined && Number.isFinite(Number(metaOficialCompetencia))
      ? Calculations.formatarValor(Number(metaOficialCompetencia), regra && regra.unidadeMedida)
      : isPlataformaJogos
      ? Calculations.formatarPercentual(indicatorCalculation?.metaTrimestral, 2)
      : regra?.tipoCalculo === "melhorias_acumuladas"
      ? Calculations.formatarValor(indicatorCalculation?.metaTrimestral, "percentual")
      : regra?.tipoCalculo === "nota_pesquisa_nps"
      ? Calculations.formatarValor(npsCalculation?.metaReferenciaPeriodo ?? lancamento.metaMensal, "pontos")
      : regra?.parametrosCalculo?.metaTipo === "curva_acumulada_por_competencia"
      ? (() => {
        const key = lancamento?.competencia || `${lancamento?.ano}-${String(lancamento?.mes).padStart(2, "0")}`;
        const curva = regra.parametrosCalculo.metasAcumuladasPorCompetencia || {};
        return Object.prototype.hasOwnProperty.call(curva, key) && curva[key] !== null
          ? Calculations.formatarValor(curva[key], regra.unidadeMedida)
          : "Pendente de curva orcamentaria";
      })()
      : Calculations.formatarValor(regra && regra.metaAnualValor !== null ? regra.metaAnualValor : lancamento.metaMensal, regra && regra.unidadeMedida);
    document.getElementById("approvalReference").innerHTML = [
      ["Plano", indicador.plano],
      ["Pilar", indicador.pilar],
      ["Unidade apuradora", indicador.unidadeApuradora || "Não informado"],
      ["Diretoria responsável", indicador.diretoriaResponsavel || "Não informado"],
      ["Mês/Ano", `${lancamento.nomeMes}/${lancamento.ano}`],
      ...(!isNps ? [
        ["Meta de referência", metaReferencia],
        [metodologiaIeoCa ? "IEO calculado da competência" : regra?.tipoCalculo === "melhorias_acumuladas" ? "Resultado da posição" : isPlataformaJogos ? "Evolução oficial do projeto" : "Realizado mensal", isPlataformaJogos ? Calculations.formatarPercentual(displayLaunch.resultadoMensal ?? displayLaunch.realizadoMensal, 2) : Calculations.formatarValor(displayLaunch.resultadoMensal ?? displayLaunch.realizadoMensal, regra && regra.unidadeMedida)],
        ["Percentual atingido", Calculations.formatarPercentual(displayLaunch.percentualAtingido, isPlataformaJogos ? 2 : 0)],
        ...(!metodologiaIeoCa && !isPlataformaJogos ? [
          ["Resultado acumulado", Calculations.formatarValor(displayLaunch.resultadoAcumulado, regra && regra.unidadeMedida)],
          ["Percentual acumulado", Calculations.formatarPercentual(displayLaunch.percentualAtingidoAcumulado)]
        ] : [])
      ] : []),
      ["Tipo de cálculo", indicador.tipoCalculo],
      ["Métrica/Fórmula", metodologiaIeo?.formula || indicador.metrica, true],
      ...(metodologiaIeo ? [["Metodologia vigente", metodologiaIeo.descricao, true]] : []),
      ...componentesIeo,
      ...componentesNps,
      ...resumoNps,
      ...detalhesRgf,
      ...componentesMarcos,
      ...componentesInteiros,
      ...detalhesAprimoramento,
      ...detalhesPlataformaJogos,
      ...detalhesCapacitacao
    ].map(([label, value, full]) => `
      <article class="detail-item ${full ? "full-span" : ""}">
        <span>${escapeHtml(label)}</span>
        <p>${escapeHtml(value)}</p>
      </article>
    `).join("");
  }

  function setActionState(lancamento) {
    const actionable = canAct(lancamento);
    const consistency = state.consistencyByLaunch?.[String(lancamento.id)];
    const reopenable = canReopen(lancamento);
    const policy = state.reopenPolicies?.[String(lancamento.id)];
    const decisionProfile = isAdmin() || isDirectoryReviewer();
    const approveButton = document.getElementById("approveButton");
    const returnButton = document.getElementById("returnButton");
    const reopenButton = document.getElementById("reopenButton");
    document.getElementById("approvalObservacaoDiretoria").disabled = !actionable;
    document.getElementById("approvalDecisionField").hidden = !decisionProfile;
    approveButton.hidden = !decisionProfile;
    returnButton.hidden = !decisionProfile;
    approveButton.disabled = !actionable || !consistency || consistency.valido === false;
    approveButton.title = consistency?.valido === false
      ? "Homologação bloqueada: os valores persistidos divergem do cálculo oficial."
      : (!consistency && actionable ? "Aguardando conferência de consistência." : "");
    returnButton.disabled = !actionable;
    reopenButton.hidden = !decisionProfile;
    reopenButton.textContent = policy?.carregando ? "Verificando reabertura..." : "Reabrir para edição";
    reopenButton.disabled = !reopenable;
    reopenButton.title = reopenable ? "" : (policy?.mensagem || "Reabertura indisponível.");
  }

  function configureApprovalAccessMode() {
    const readOnly = isUnitReader();
    document.getElementById("approvalPageEyebrow").textContent = readOnly ? "Acompanhamento da unidade" : "Validação da diretoria";
    document.getElementById("approvalPageTitle").textContent = readOnly ? "Histórico de Homologações" : "Homologação";
    document.getElementById("approvalPageDescription").textContent = readOnly
      ? "Histórico e acompanhamento dos lançamentos da própria unidade, sem ações de decisão."
      : "Validação dos lançamentos, histórico de ações e rastreabilidade.";
    document.getElementById("approvalReadOnlyNotice").hidden = !readOnly;
    document.getElementById("approvalActionsHeader").textContent = readOnly ? "Consulta" : "Ações";
    document.getElementById("initiativeApprovalTab").hidden = readOnly;
    document.getElementById("indicatorApprovalTab").textContent = readOnly ? "Histórico de indicadores" : "Indicadores";
  }

  function renderPanel(options = {}) {
    const lancamento = getSelectedLaunch();
    const indicador = lancamento && getIndicatorMap()[lancamento.indicadorId];
    const regra = indicador && getRule(indicador);
    const panel = document.getElementById("approvalPanel");

    if (!lancamento || !indicador) {
      panel.hidden = true;
      return;
    }

    panel.hidden = false;
    document.getElementById("approvalTitle").textContent = `${indicador.indicador} - ${lancamento.nomeMes}/${lancamento.ano}`;
    const badge = document.getElementById("approvalStatusBadge");
    badge.textContent = approvalStatusLabel(lancamento.status);
    badge.className = `badge ${badgeClass(lancamento.status)}`;
    const consistencyNotice = document.getElementById("approvalConsistency");
    const consistency = state.consistencyByLaunch?.[String(lancamento.id)];
    consistencyNotice.hidden = false;
    if (!consistency) {
      consistencyNotice.className = "notice info full-span";
      consistencyNotice.textContent = "Conferindo os valores persistidos com o cálculo oficial do backend...";
    } else if (consistency.valido && consistency.cobertura) {
      consistencyNotice.className = "notice success full-span";
      consistencyNotice.textContent = `Consistência validada pelo backend (${consistency.versaoFormula}).`;
    } else if (consistency.valido) {
      consistencyNotice.className = "notice warning full-span";
      consistencyNotice.textContent = consistency.mensagem;
    } else {
      const fields = (consistency.divergencias || []).map((item) => item.rotulo || item.campo).join(", ");
      consistencyNotice.className = "notice danger full-span";
      consistencyNotice.textContent = `${consistency.mensagem}${fields ? ` Campos: ${fields}.` : ""}`;
    }
    document.getElementById("approvalLaunchId").value = lancamento.id;
    const documentation = launchDocumentation(regra, lancamento);
    const observationField = document.getElementById("approvalObservacaoArea");
    observationField.value = documentation.observation;
    resizeAreaObservation(observationField);
    document.getElementById("approvalEvidenceReference").textContent = documentation.reference || "Não informada.";
    const legacyJustification = document.getElementById("legacyApprovalJustification");
    const legacyText = String(lancamento.justificativa || "").trim();
    legacyJustification.hidden = !legacyText;
    document.getElementById("legacyApprovalJustificationText").textContent = legacyText;
    renderApprovalEvidenceList(lancamento);
    loadApprovalEvidences(lancamento);
    document.getElementById("approvalObservacaoDiretoria").value = lancamento.observacaoDiretoria || "";
    renderReference(indicador, lancamento);
    setActionState(lancamento);

    if (!options.suppressGeneralNotice && isUnitReader()) {
      showMessage("Histórico / acompanhamento somente leitura. A Unidade Apuradora não possui ações de homologação nesta tela.", "info");
    } else if (!options.suppressGeneralNotice && lancamento.status === "Homologado") {
      const policy = state.reopenPolicies?.[String(lancamento.id)];
      showMessage(
        policy?.mensagem || "Verificando a janela de reabertura no servidor...",
        policy?.permitida && !policy?.excepcional ? "info" : "warning"
      );
    } else if (!options.suppressGeneralNotice && !isOriginalAdministrator() && isOwnLaunch(lancamento) && isActionableStatus(lancamento.status)) {
      showMessage("Homologação não permitida. Você participou do preenchimento ou envio deste lançamento e ele deve ser analisado por outro usuário autorizado.", "warning");
    } else if (!options.suppressGeneralNotice && !canAct(lancamento)) {
      showMessage(`Lançamento com status "${approvalStatusLabel(lancamento.status)}" está disponível apenas para consulta.`, "warning");
    }
  }

  function reopenRequestTypes() {
    return [
      "Correção de valor lançado",
      "Correção de evidência",
      "Correção de observação",
      "Correção de status",
      "Ajuste metodológico",
      "Outro"
    ];
  }

  function ensureReopenRequestDialog() {
    let dialog = document.getElementById("reopenRequestDialog");
    if (dialog) return dialog;
    document.body.insertAdjacentHTML("beforeend", `
      <dialog id="reopenRequestDialog" class="app-modal">
        <form id="reopenRequestForm" class="editor-form" method="dialog">
          <div class="detail-header full-span">
            <div>
              <p class="eyebrow">Solicitação formal</p>
              <h2>Solicitar reabertura do lançamento</h2>
            </div>
          </div>
          <label>Indicador
            <input id="reopenRequestIndicator" type="text" readonly>
          </label>
          <label>Competência
            <input id="reopenRequestCompetence" type="text" readonly>
          </label>
          <label>Situação atual
            <input id="reopenRequestSituation" type="text" readonly>
          </label>
          <label>Status atual
            <input id="reopenRequestStatus" type="text" readonly>
          </label>
          <label class="full-span">Tipo de ajuste necessário
            <select id="reopenRequestType" required>
              ${reopenRequestTypes().map((type) => `<option>${escapeHtml(type)}</option>`).join("")}
            </select>
          </label>
          <label class="full-span">Justificativa da solicitação
            <textarea id="reopenRequestJustification" rows="4" required></textarea>
          </label>
          <label class="full-span">Observação complementar
            <textarea id="reopenRequestObservation" rows="3"></textarea>
          </label>
          <div class="form-actions full-span">
            <button id="submitReopenRequestButton" class="primary-action" type="submit">Enviar solicitação</button>
            <button class="secondary-action" type="button" data-close-reopen-request>Cancelar</button>
          </div>
        </form>
      </dialog>
    `);
    dialog = document.getElementById("reopenRequestDialog");
    dialog.querySelector("[data-close-reopen-request]").addEventListener("click", () => dialog.close());
    dialog.querySelector("#reopenRequestForm").addEventListener("submit", (event) => {
      event.preventDefault();
      submitReopenRequest();
    });
    return dialog;
  }

  function openReopenRequestDialog() {
    const lancamento = getSelectedLaunch();
    const indicador = lancamento && getIndicatorMap()[lancamento.indicadorId];
    if (!lancamento || !indicador || !canRequestReopen(lancamento)) return;
    const dialog = ensureReopenRequestDialog();
    document.getElementById("reopenRequestIndicator").value = indicador.indicador || lancamento.indicadorId;
    document.getElementById("reopenRequestCompetence").value = lancamento.competencia || `${lancamento.nomeMes}/${lancamento.ano}`;
    document.getElementById("reopenRequestSituation").value = lancamento.situacaoCalculada || "-";
    document.getElementById("reopenRequestStatus").value = lancamento.status;
    document.getElementById("reopenRequestType").value = "Correção de valor lançado";
    document.getElementById("reopenRequestJustification").value = "";
    document.getElementById("reopenRequestObservation").value = "";
    dialog.showModal();
  }

  async function submitReopenRequest() {
    const lancamento = getSelectedLaunch();
    if (!lancamento || !canRequestReopen(lancamento)) {
      showMessage("Ja existe uma solicitacao de reabertura pendente para este lancamento.", "warning");
      return;
    }

    const justificativa = document.getElementById("reopenRequestJustification").value.trim();
    if (!justificativa) {
      showMessage("Informe a justificativa da solicitacao.", "warning");
      return;
    }

    const submitButton = document.getElementById("submitReopenRequestButton");
    if (submitButton) submitButton.disabled = true;
    clearActionFeedback();
    try {
      const result = await apiJson("api/solicitacoes-reabertura", {
        method: "POST",
        body: JSON.stringify({
          action: "criar",
          lancamentoId: lancamento.id,
          indicadorId: lancamento.indicadorId,
          competencia: lancamento.competencia || `${lancamento.ano}-${String(lancamento.mes).padStart(2, "0")}`,
          tipoAjuste: document.getElementById("reopenRequestType").value,
          justificativa,
          observacaoComplementar: document.getElementById("reopenRequestObservation").value.trim()
        })
      });
      const createdRequest = result.solicitacao || result;
      state.solicitacoesReabertura = [...state.solicitacoesReabertura, createdRequest];
      state.data.solicitacoesReabertura = state.solicitacoesReabertura;
      document.getElementById("reopenRequestDialog").close();
      refresh();
      state.selectedId = lancamento.id;
      renderPanel({ suppressGeneralNotice: true });
      showActionFeedback("Solicitação de reabertura enviada com sucesso.");
    } catch (error) {
      showActionFeedback(error.message || "Não foi possível solicitar a reabertura.", "error");
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  }

  function applyOfficialLaunch(updated) {
    state.lancamentos = state.lancamentos.map((item) => (
      String(item.id) === String(updated.id) ? { ...item, ...updated } : item
    ));
    state.data.lancamentos = state.data.lancamentos.map((item) => (
      String(item.id) === String(updated.id) ? { ...item, ...updated } : item
    ));
  }

  function setDecisionBusy(busy) {
    if (!busy) {
      const lancamento = getSelectedLaunch();
      if (lancamento) {
        setActionState(lancamento);
        return;
      }
    }
    ["approveButton", "returnButton", "reopenButton"].forEach((id) => {
      const button = document.getElementById(id);
      if (button) button.disabled = busy;
    });
  }

  async function reloadOfficialLaunch(id, fallback, observation = "") {
    try {
      const detail = await apiJson(`api/homologacoes/${encodeURIComponent(id)}`, { method: "GET" });
      return { ...(detail.lancamento || fallback), observacaoDiretoria: observation };
    } catch (_error) {
      return { ...fallback, observacaoDiretoria: observation };
    }
  }

  async function loadConsistency(lancamento) {
    if (!lancamento) return;
    try {
      const detail = await apiJson(`api/homologacoes/${encodeURIComponent(lancamento.id)}`, { method: "GET" });
      state.consistencyByLaunch[String(lancamento.id)] = detail.validacaoConsistencia || {
        valido: false, cobertura: false, mensagem: "Conferência de consistência indisponível.", divergencias: []
      };
    } catch (error) {
      state.consistencyByLaunch[String(lancamento.id)] = {
        valido: false, cobertura: false, mensagem: error.message || "Falha na conferência de consistência.", divergencias: []
      };
    }
    if (String(state.selectedId) === String(lancamento.id)) renderPanel({ suppressGeneralNotice: true });
  }

  async function persistDecision(action) {
    const lancamento = getSelectedLaunch();
    if (!lancamento || !canAct(lancamento)) return;

    const observacaoDiretoria = document.getElementById("approvalObservacaoDiretoria").value.trim();
    if (action === "return" && !observacaoDiretoria) {
      showMessage("A devolução para ajuste exige observação da diretoria.", "warning");
      return;
    }

    if (action === "return" && observacaoDiretoria.length < 5) {
      showMessage("A observação da devolução deve ter pelo menos 5 caracteres.", "warning");
      return;
    }

    clearActionFeedback();
    setDecisionBusy(true);
    try {
      const endpoint = action === "approve"
        ? `api/homologacoes/${encodeURIComponent(lancamento.id)}/aprovar`
        : `api/homologacoes/${encodeURIComponent(lancamento.id)}/rejeitar`;
      const body = action === "approve"
        ? { observacaoDiretoria }
        : { justificativa: observacaoDiretoria };
      const confirmed = await apiJson(endpoint, {
        method: "POST",
        body: JSON.stringify(body)
      });
      const updated = await reloadOfficialLaunch(lancamento.id, confirmed, observacaoDiretoria);
      applyOfficialLaunch(updated);
      refresh();
      state.selectedId = updated.id;
      renderPanel({ suppressGeneralNotice: true });
      showActionFeedback(
        action === "approve"
          ? "Lançamento homologado com sucesso."
          : "Lançamento devolvido para ajuste com sucesso."
      );
    } catch (error) {
      showActionFeedback(
        error.message || (action === "approve"
          ? "Não foi possível homologar o lançamento."
          : "Não foi possível devolver o lançamento para ajuste."),
        "error"
      );
    } finally {
      setDecisionBusy(false);
    }
  }

  function ensureReopenLaunchDialog() {
    let dialog = document.getElementById("reopenLaunchDialog");
    if (dialog) return dialog;
    document.body.insertAdjacentHTML("beforeend", `
      <dialog id="reopenLaunchDialog" class="app-modal">
        <form id="reopenLaunchForm" class="editor-form" method="dialog">
          <div class="detail-header full-span">
            <div>
              <p class="eyebrow">Governança</p>
              <h2>Reabrir lançamento para edição</h2>
            </div>
          </div>
          <p class="full-span">Informe o motivo da reabertura.</p>
          <div id="reopenLaunchExceptionalWarning" class="notice warning full-span" hidden>
            Este período já foi fechado para apresentação ao Conselho de Administração. A reabertura poderá gerar divergência em relação aos dados oficialmente encaminhados.
          </div>
          <label class="full-span">Justificativa da reabertura
            <textarea id="reopenLaunchJustification" rows="4" required></textarea>
          </label>
          <div class="form-actions full-span">
            <button class="secondary-action" type="button" data-close-reopen-launch>Cancelar</button>
            <button id="confirmReopenLaunchButton" class="primary-action" type="submit">Confirmar reabertura</button>
          </div>
        </form>
      </dialog>
    `);
    dialog = document.getElementById("reopenLaunchDialog");
    const clear = () => { document.getElementById("reopenLaunchJustification").value = ""; };
    dialog.querySelector("[data-close-reopen-launch]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", clear);
    dialog.querySelector("#reopenLaunchForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const justification = document.getElementById("reopenLaunchJustification").value.trim();
      if (!justification) {
        showMessage("A justificativa da reabertura é obrigatória.", "warning");
        return;
      }
      reopenLaunch(justification);
    });
    return dialog;
  }

  function openReopenLaunchDialog() {
    const lancamento = getSelectedLaunch();
    if (!lancamento || !canReopen(lancamento)) {
      const policy = lancamento && state.reopenPolicies?.[String(lancamento.id)];
      showMessage(policy?.mensagem || "Reabertura indisponível.", "warning");
      return;
    }
    const policy = state.reopenPolicies?.[String(lancamento.id)];
    const dialog = ensureReopenLaunchDialog();
    document.getElementById("reopenLaunchJustification").value = "";
    document.getElementById("reopenLaunchExceptionalWarning").hidden = !policy?.excepcional;
    dialog.showModal();
  }

  async function reopenLaunch(justification) {
    const lancamento = getSelectedLaunch();
    if (!lancamento || !canReopen(lancamento)) return;
    justification = String(justification || "").trim();
    if (!justification) {
      showMessage("A justificativa da reabertura é obrigatória.", "warning");
      return;
    }

    clearActionFeedback();
    setDecisionBusy(true);
    try {
      const updated = await apiJson(`api/lancamentos/${encodeURIComponent(lancamento.id)}/reabrir`, {
        method: "POST",
        body: JSON.stringify({ justificativa: justification })
      });
      applyOfficialLaunch(updated);
      document.getElementById("reopenLaunchDialog")?.close();
      delete state.reopenPolicies[String(lancamento.id)];
      refresh();
      state.selectedId = updated.id;
      renderPanel({ suppressGeneralNotice: true });
      showActionFeedback("Lançamento reaberto para edição com sucesso.");
    } catch (error) {
      showActionFeedback(error.message || "Não foi possível reabrir o lançamento para edição.", "error");
    } finally {
      setDecisionBusy(false);
    }
  }

  function refresh() {
    fillFilters(state.lancamentos);
    renderTable(getFilteredLaunches());
  }

  function bindEvents() {
    document.querySelectorAll("[data-filter]").forEach((select) => {
      select.addEventListener("change", () => renderTable(getFilteredLaunches()));
    });

    document.getElementById("homologacaoTable").addEventListener("click", (event) => {
      const button = event.target.closest("button[data-id]");
      if (!button) return;
      state.selectedId = button.dataset.id;
      clearActionFeedback();
      renderPanel();
      loadConsistency(getSelectedLaunch());
      if (!isUnitReader()) loadReopenPolicy(getSelectedLaunch());
      document.getElementById("approvalPanel").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    document.getElementById("approveButton").addEventListener("click", () => persistDecision("approve"));
    document.getElementById("returnButton").addEventListener("click", () => persistDecision("return"));
    document.getElementById("reopenButton").addEventListener("click", () => {
      openReopenLaunchDialog();
    });
    document.getElementById("closeApprovalButton").addEventListener("click", () => {
      state.selectedId = null;
      clearActionFeedback();
      document.getElementById("approvalPanel").hidden = true;
    });
  }

  async function init({ data, user }) {
    state = {
      data,
      user,
      indicadores: Auth.filterIndicatorsByUser(data.indicadores, user),
      lancamentos: homologationVisibleLaunches(
        Auth.filterLaunchesByUser(data.lancamentos, data.indicadores, user),
        data.indicadores
      ),
      homologacoes: data.homologacoes,
      solicitacoesReabertura: data.solicitacoesReabertura || [],
      evidenciasPorLancamento: {},
      evidenciasHistoricasPorLancamento: {},
      reopenPolicies: {},
      consistencyByLaunch: {},
      selectedId: null
    };

    configureApprovalAccessMode();
    bindEvents();
    refresh();

    const requestedId = new URLSearchParams(window.location.search).get("lancamentoId");
    if (requestedId && state.lancamentos.some((item) => String(item.id) === String(requestedId))) {
      state.selectedId = requestedId;
      renderPanel();
      loadConsistency(getSelectedLaunch());
      if (!isUnitReader()) loadReopenPolicy(getSelectedLaunch());
      document.getElementById("approvalPanel").scrollIntoView({ block: "start" });
    }
  }

  window.PageModules = window.PageModules || {};
  window.PageModules.homologacao = { init };
  window.__APPROVALS_FILTER_TEST_INTERNALS__ = {
    indicatorFilterOptions,
    allIndicatorFilterLabel,
    filterLaunches,
    homologationVisibleLaunches,
    isOfficialApprovalCompetence,
    isConsultableHistoricalLaunch,
    normalizeApprovalStatus,
    isActionableStatus,
    approvalStatusLabel,
    isOriginalAdministrator,
    isOwnLaunch,
    independentReviewAllowed,
    canApproveOrReturn,
    isUnitReader
  };
})();
