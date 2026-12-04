# Especificação dos indicadores 2027 — MVP

**Status:** especificação de trabalho para o MVP 2027, sem implementação automática nesta etapa  
**Data:** 04/12/2026  
**Branch:** `startse`

## Objetivo

Registrar, para cada um dos 20 indicadores de 2027, a fórmula, a unidade, a meta de 2027,
os campos de entrada previstos e a situação do cálculo. Nesta etapa, todos os indicadores
usam preenchimento manual (`manual_homologado`) e evidência anexada.

## Premissas

- Unidades e diretorias são fictícias (`-MVP`).
- O preenchimento é manual pela unidade apuradora.
- A evidência é um documento anexado.
- A periodicidade é mensal.
- As metas mensais são provisórias e foram distribuídas a partir das metas anuais da apresentação.
- Os cálculos automáticos estão habilitados para 10 indicadores; os demais seguem em preenchimento manual no MVP.

## Cálculos automáticos implementados no MVP

Os indicadores **2, 3, 4, 6, 7, 13, 14, 15, 16, 22, 24, 25, 26, 27, 28, 29, 30 e 31** já possuem cálculo automático no backend e no frontend.
Os indicadores **12 (GPTW)** e **18 (RGF-WLA)** continuam com preenchimento manual nesta etapa.

## Estratégia de metas provisórias

- Indicadores de percentual, nota ou nível: a meta anual é repetida em todos os meses.
- Indicadores financeiros anuais: a meta anual foi dividida por 12.
- Clientes Ativos: usada a distribuição trimestral da apresentação (3,15 / 3,58 / 3,68 / 3,81 mi).
- Inovação em Desenvolvimento de TI: 75% no 1º semestre e 25% no 2º, distribuídos mensalmente.
- Indicadores de marcos: distribuídos linearmente (1/12 por mês) apenas como referência provisória.
- Todas as metas estão marcadas com `fonte = MVP - distribuicao provisoria`.

## Quadro dos indicadores

| ID | Plano | Indicador | Fórmula | Unidade | Meta 2027 | Campos de entrada | Cálculo |
|---:|---|---|---|---|---|---|---|
| 3 | PEI | Clientes Ativos em Canais Digitais | (Média móvel de 12 meses de clientes ativos no digital ÷ mesma média um ano antes − 1) × 100; a meta de 2027 é expressa em quantidade de clientes ativos (3,81 mi). | Clientes ativos (média móvel de 12 meses) e % sobre o ano anterior | 3,81 mi | Clientes ativos no digital no mês; mesma média de 12 meses do ano anterior; memória de cálculo. | Automático no MVP |
| 2 | PEI | Índice de Satisfação de Clientes (NPS) | % promotores − % detratores | Pontos (−100 a 100) | 61 | % de promotores; % de detratores; NPS calculado; data-base e fonte da pesquisa. | Automático no MVP |
| 22 | PEI | Arrecadação via Ecossistema | 2027: arrecadação via ecossistema no ano (R$); 2028–2031: (arrecadação no ano ÷ arrecadação no ano anterior − 1) × 100 | R$ (2027) e % (2028–2031) | R$ 157,5 mi | Arrecadação via ecossistema no mês; composição por LOTEX, novos jogos, canais e loterias estaduais. | Automático no MVP |
| 12 | PEI | Clima Organizacional (GPTW) | Média geral da pesquisa GPTW (metodologia Index) | Média geral | 62 | Nota média da pesquisa GPTW; data-base e fonte. | Manual no MVP |
| 24 | PEI | Inovação em Desenvolvimento de TI | (Etapa realizada ÷ etapa prevista) × 100, com pesos por etapa no ano | % | Lançar a plataforma com um novo produto de prognóstico numérico e migrar um produto do portfólio atual (75% no 1S e 25% no 2S) | Etapa/fase concluída; peso da etapa; evidência do marco; percentual do semestre. | Automático no MVP |
| 25 | PEI | Arrecadação Total | Soma da arrecadação de todos os produtos de loterias no ano (R$) | R$ bilhões | R$ 28,05 bi | Arrecadação total do mês por produto; soma dos produtos. | Automático no MVP |
| 26 | PEI | Arrecadação de Base | Arrecadação por concurso dos prognósticos numéricos, esportivos e especiais, excluindo concursos acumulados acima da normalidade de cada modalidade e concursos especiais, comparada ao ano anterior. | R$ bilhões | R$ 18,7 bi | Arrecadação por concurso; quantidade de acumulados por modalidade; exclusões de concursos especiais. | Automático no MVP |
| 6 | PEI | Índice de Eficiência Operacional (IEO) | (Desp. G&A + serviços de pagamento + outras desp. operacionais) ÷ (receitas operacionais − tributos) × 100 | % | ≤ 23,55% | Despesas G&A; serviços de pagamento; outras despesas operacionais; receitas operacionais; tributos. | Automático no MVP |
| 7 | PEI | Lucro Líquido Recorrente | Lucro líquido do exercício, excluídos os itens não recorrentes | R$ bilhões | R$ 1,54 bi | Lucro líquido do mês; itens não recorrentes excluídos. | Automático no MVP |
| 18 | PEI | Princípios de Jogo Responsável (RGF-WLA) | Nível de certificação RGF (Responsible Gaming Framework) obtido junto à World Lottery Association | Nível de certificação | Nível 3 | Nível RGF-WLA obtido; evidência da certificação. | Manual no MVP |
| 4 | PN | Aprimoramento da Experiência do Cliente | (Melhorias entregues ÷ total de melhorias definidas para o ano) × 100 | % das melhorias definidas | 40% (6 de 15 ações) | Melhorias entregues; total de melhorias definidas; lista das 15 ações; aceite. | Automático no MVP |
| 27 | PN | Ampliação da Capacidade de Novos Negócios | (Etapa realizada ÷ etapa prevista) × 100 | % | Uma contratação, parceria ou oportunidade de negócio em 2027 | Etapa realizada; etapa prevista; evidência da contratação, parceria ou oportunidade. | Automático no MVP |
| 13 | PN | Mulheres Gestoras | (Mulheres gestoras ÷ total de gestores) × 100, apurado mensalmente | % | 40% | Mulheres gestoras; total de gestores; data-base. | Automático no MVP |
| 14 | PN | Diversidade na Gestão | (Gestores pretos, pardos, amarelos ou indígenas e/ou PcD ÷ total de gestores) × 100, apurado mensalmente | % | 30% | Gestores pretos, pardos, amarelos, indígenas e/ou PcD; total de gestores; data-base. | Automático no MVP |
| 15 | PN | Capacitação dos Empregados | (Empregados com função que concluíram a Trilha de Desenvolvimento ÷ total de empregados com função) × 100 | % | 90% | Empregados com função; concluintes da trilha de desenvolvimento. | Automático no MVP |
| 28 | PN | Inovação do Canal Digital de Loterias | M1 benchmark 15% + M2 diagnóstico 20% + M3 oportunidades 15% + M4 pelo menos 2 melhorias 25% OU M5 novo app 25% | % ponderado dos marcos | Benchmark, diagnóstico e oportunidades concluídos; pelo menos 2 melhorias implantadas ou novo app | Marcos M1 a M5; pesos; evidências de benchmark, diagnóstico, oportunidades, melhorias ou novo app. | Automático no MVP |
| 29 | PN | Taxa de Conversão de Ofertas de Push | (Conversão de quem recebeu a oferta − conversão do grupo de controle) ÷ conversão do grupo de controle × 100 | % de conversão incremental sobre o grupo de controle | 1,5% de conversão incremental | Conversão do grupo de tratamento; conversão do grupo de controle; tamanho dos grupos. | Automático no MVP |
| 30 | PN | Eficiência de Processos | M1 mapeamento 20% + M2 diagnóstico 25% + M3 propostas de melhoria ≥ 50% 25% + M4 melhorias implantadas ≥ 20% 30% | % ponderado dos marcos | Mapear e diagnosticar os processos críticos da CEOPL; propostas para ≥ 50%; implantar ≥ 20% | Marcos M1 a M4; processos mapeados; propostas; melhorias implantadas. | Automático no MVP |
| 31 | PN | Iniciativas rumo ao Nível 4 da WLA | (Iniciativas concluídas ÷ iniciativas mapeadas) × 100, com pesos iguais | % | 75% (6 de 8 iniciativas) | Iniciativas concluídas; iniciativas mapeadas (8); evidências de conclusão. | Automático no MVP |
| 16 | PN | Apoio ao Desenvolvimento Socioambiental | Nº de iniciativas socioambientais apoiadas no ano | Nº de iniciativas | 4 iniciativas | Iniciativas socioambientais apoiadas; setor e região; evidência. | Automático no MVP |

## Observações por indicador

### 3 — Clientes Ativos em Canais Digitais

- **Objetivo:** 1 — Expansão Phygital e Capilaridade de Canais
- **Unidade:** UAP-CLIENTES-MVP / DIR-MERCADO-MVP
- **Fórmula:** (Média móvel de 12 meses de clientes ativos no digital ÷ mesma média um ano antes − 1) × 100; a meta de 2027 é expressa em quantidade de clientes ativos (3,81 mi).
- **Meta 2027:** 3,81 mi
- **Campos:** Clientes ativos no digital no mês; mesma média de 12 meses do ano anterior; memória de cálculo.
- **Observação:** A fórmula da apresentação é de variação percentual, mas a meta é de quantidade. Decidir qual valor será o resultado oficial e qual será a referência.

### 2 — Índice de Satisfação de Clientes (NPS)

- **Objetivo:** 1 — Expansão Phygital e Capilaridade de Canais
- **Unidade:** UAP-CLIENTES-MVP / DIR-MERCADO-MVP
- **Fórmula:** % promotores − % detratores
- **Meta 2027:** 61
- **Campos:** % de promotores; % de detratores; NPS calculado; data-base e fonte da pesquisa.
- **Observação:** O site é a principal alavanca para chegar a 61 em 2027.

### 22 — Arrecadação via Ecossistema

- **Objetivo:** 2 — Ecossistema & Parcerias Estratégicas
- **Unidade:** UAP-ECOSSISTEMA-MVP / DIR-MERCADO-MVP
- **Fórmula:** 2027: arrecadação via ecossistema no ano (R$); 2028–2031: (arrecadação no ano ÷ arrecadação no ano anterior − 1) × 100
- **Meta 2027:** R$ 157,5 mi
- **Campos:** Arrecadação via ecossistema no mês; composição por LOTEX, novos jogos, canais e loterias estaduais.
- **Observação:** Em 2027 a métrica é valor absoluto; a partir de 2028 passa a ser crescimento percentual.

### 12 — Clima Organizacional (GPTW)

- **Objetivo:** 3 — Cultura Ágil e Alinhamento Institucional
- **Unidade:** UAP-PESSOAS-MVP / DIR-PESSOAS-MVP
- **Fórmula:** Média geral da pesquisa GPTW (metodologia Index)
- **Meta 2027:** 62
- **Campos:** Nota média da pesquisa GPTW; data-base e fonte.
- **Observação:** Sem observação adicional.

### 24 — Inovação em Desenvolvimento de TI

- **Objetivo:** 4 — Modernização Tecnológica e Inteligência de Dados
- **Unidade:** UAP-TECNOLOGIA-MVP / DIR-RESULTADO-MVP
- **Fórmula:** (Etapa realizada ÷ etapa prevista) × 100, com pesos por etapa no ano
- **Meta 2027:** Lançar a plataforma com um novo produto de prognóstico numérico e migrar um produto do portfólio atual (75% no 1S e 25% no 2S)
- **Campos:** Etapa/fase concluída; peso da etapa; evidência do marco; percentual do semestre.
- **Observação:** Requer estrutura de marcos, pesos e evidências por etapa.

### 25 — Arrecadação Total

- **Objetivo:** 5 — Performance Comercial e Intencionalidade de Vendas
- **Unidade:** UAP-COMERCIAL-MVP / DIR-RESULTADO-MVP
- **Fórmula:** Soma da arrecadação de todos os produtos de loterias no ano (R$)
- **Meta 2027:** R$ 28,05 bi
- **Campos:** Arrecadação total do mês por produto; soma dos produtos.
- **Observação:** Principal métrica de resultado; sujeita a cláusula de revisão.

### 26 — Arrecadação de Base

- **Objetivo:** 5 — Performance Comercial e Intencionalidade de Vendas
- **Unidade:** UAP-COMERCIAL-MVP / DIR-RESULTADO-MVP
- **Fórmula:** Arrecadação por concurso dos prognósticos numéricos, esportivos e especiais, excluindo concursos acumulados acima da normalidade de cada modalidade e concursos especiais, comparada ao ano anterior.
- **Meta 2027:** R$ 18,7 bi
- **Campos:** Arrecadação por concurso; quantidade de acumulados por modalidade; exclusões de concursos especiais.
- **Observação:** Maior esforço de cálculo e validação de regra de negócio; depende de base por concurso.

### 6 — Índice de Eficiência Operacional (IEO)

- **Objetivo:** 6 — Eficiência Operacional
- **Unidade:** UAP-OPERACOES-MVP / DIR-RESULTADO-MVP
- **Fórmula:** (Desp. G&A + serviços de pagamento + outras desp. operacionais) ÷ (receitas operacionais − tributos) × 100
- **Meta 2027:** ≤ 23,55%
- **Campos:** Despesas G&A; serviços de pagamento; outras despesas operacionais; receitas operacionais; tributos.
- **Observação:** Fórmula alinhada à da CAIXA.

### 7 — Lucro Líquido Recorrente

- **Objetivo:** 6 — Eficiência Operacional
- **Unidade:** UAP-OPERACOES-MVP / DIR-RESULTADO-MVP
- **Fórmula:** Lucro líquido do exercício, excluídos os itens não recorrentes
- **Meta 2027:** R$ 1,54 bi
- **Campos:** Lucro líquido do mês; itens não recorrentes excluídos.
- **Observação:** Cenário base 2026: R$ 1,31 bi.

### 18 — Princípios de Jogo Responsável (RGF-WLA)

- **Objetivo:** 7 — Jogo Responsável & Impacto Social
- **Unidade:** UAP-INTEGRIDADE-MVP / DIR-INTEGRIDADE-MVP
- **Fórmula:** Nível de certificação RGF (Responsible Gaming Framework) obtido junto à World Lottery Association
- **Meta 2027:** Nível 3
- **Campos:** Nível RGF-WLA obtido; evidência da certificação.
- **Observação:** Sem observação adicional.

### 4 — Aprimoramento da Experiência do Cliente

- **Objetivo:** 1 — Expansão Phygital e Capilaridade de Canais
- **Unidade:** UAP-CLIENTES-MVP / DIR-MERCADO-MVP
- **Fórmula:** (Melhorias entregues ÷ total de melhorias definidas para o ano) × 100
- **Meta 2027:** 40% (6 de 15 ações)
- **Campos:** Melhorias entregues; total de melhorias definidas; lista das 15 ações; aceite.
- **Observação:** Atualizar a lista de ações e a distribuição trimestral.

### 27 — Ampliação da Capacidade de Novos Negócios

- **Objetivo:** 2 — Ecossistema & Parcerias Estratégicas
- **Unidade:** UAP-ECOSSISTEMA-MVP / DIR-MERCADO-MVP
- **Fórmula:** (Etapa realizada ÷ etapa prevista) × 100
- **Meta 2027:** Uma contratação, parceria ou oportunidade de negócio em 2027
- **Campos:** Etapa realizada; etapa prevista; evidência da contratação, parceria ou oportunidade.
- **Observação:** Definir os marcos e o peso de cada etapa.

### 13 — Mulheres Gestoras

- **Objetivo:** 3 — Cultura Ágil e Alinhamento Institucional
- **Unidade:** UAP-PESSOAS-MVP / DIR-PESSOAS-MVP
- **Fórmula:** (Mulheres gestoras ÷ total de gestores) × 100, apurado mensalmente
- **Meta 2027:** 40%
- **Campos:** Mulheres gestoras; total de gestores; data-base.
- **Observação:** Resultado de out/26: 44,44% (20 de 45 gestores).

### 14 — Diversidade na Gestão

- **Objetivo:** 3 — Cultura Ágil e Alinhamento Institucional
- **Unidade:** UAP-PESSOAS-MVP / DIR-PESSOAS-MVP
- **Fórmula:** (Gestores pretos, pardos, amarelos ou indígenas e/ou PcD ÷ total de gestores) × 100, apurado mensalmente
- **Meta 2027:** 30%
- **Campos:** Gestores pretos, pardos, amarelos, indígenas e/ou PcD; total de gestores; data-base.
- **Observação:** Resultado de out/26: 26,67% (12 de 45 gestores).

### 15 — Capacitação dos Empregados

- **Objetivo:** 3 — Cultura Ágil e Alinhamento Institucional
- **Unidade:** UAP-PESSOAS-MVP / DIR-PESSOAS-MVP
- **Fórmula:** (Empregados com função que concluíram a Trilha de Desenvolvimento ÷ total de empregados com função) × 100
- **Meta 2027:** 90%
- **Campos:** Empregados com função; concluintes da trilha de desenvolvimento.
- **Observação:** Manutenção da meta do PN 2026.

### 28 — Inovação do Canal Digital de Loterias

- **Objetivo:** 4 — Modernização Tecnológica e Inteligência de Dados
- **Unidade:** UAP-TECNOLOGIA-MVP / DIR-RESULTADO-MVP
- **Fórmula:** M1 benchmark 15% + M2 diagnóstico 20% + M3 oportunidades 15% + M4 pelo menos 2 melhorias 25% OU M5 novo app 25%
- **Meta 2027:** Benchmark, diagnóstico e oportunidades concluídos; pelo menos 2 melhorias implantadas ou novo app
- **Campos:** Marcos M1 a M5; pesos; evidências de benchmark, diagnóstico, oportunidades, melhorias ou novo app.
- **Observação:** Indicador estruturado de PDI; escopo inclui app atual, Portal Loterias Online e Internet Banking/Super App.

### 29 — Taxa de Conversão de Ofertas de Push

- **Objetivo:** 5 — Performance Comercial e Intencionalidade de Vendas
- **Unidade:** UAP-COMERCIAL-MVP / DIR-RESULTADO-MVP
- **Fórmula:** (Conversão de quem recebeu a oferta − conversão do grupo de controle) ÷ conversão do grupo de controle × 100
- **Meta 2027:** 1,5% de conversão incremental
- **Campos:** Conversão do grupo de tratamento; conversão do grupo de controle; tamanho dos grupos.
- **Observação:** Muda de alcance de envios para eficácia de conversão; o indicador anterior chegou a 837% de atingimento em 2026.

### 30 — Eficiência de Processos

- **Objetivo:** 6 — Eficiência Operacional
- **Unidade:** UAP-OPERACOES-MVP / DIR-RESULTADO-MVP
- **Fórmula:** M1 mapeamento 20% + M2 diagnóstico 25% + M3 propostas de melhoria ≥ 50% 25% + M4 melhorias implantadas ≥ 20% 30%
- **Meta 2027:** Mapear e diagnosticar os processos críticos da CEOPL; propostas para ≥ 50%; implantar ≥ 20%
- **Campos:** Marcos M1 a M4; processos mapeados; propostas; melhorias implantadas.
- **Observação:** Escopo inclui SAC/ouvidoria, pagamento de prêmios, concursos, sorteio, apuração, contratos, estornos e Loteria Federal.

### 31 — Iniciativas rumo ao Nível 4 da WLA

- **Objetivo:** 7 — Jogo Responsável & Impacto Social
- **Unidade:** UAP-INTEGRIDADE-MVP / DIR-INTEGRIDADE-MVP
- **Fórmula:** (Iniciativas concluídas ÷ iniciativas mapeadas) × 100, com pesos iguais
- **Meta 2027:** 75% (6 de 8 iniciativas)
- **Campos:** Iniciativas concluídas; iniciativas mapeadas (8); evidências de conclusão.
- **Observação:** Substitui o indicador de capacitação de 2026.

### 16 — Apoio ao Desenvolvimento Socioambiental

- **Objetivo:** 7 — Jogo Responsável & Impacto Social
- **Unidade:** UAP-INTEGRIDADE-MVP / DIR-INTEGRIDADE-MVP
- **Fórmula:** Nº de iniciativas socioambientais apoiadas no ano
- **Meta 2027:** 4 iniciativas
- **Campos:** Iniciativas socioambientais apoiadas; setor e região; evidência.
- **Observação:** Mesma fórmula; muda de plano (PEI para PN).

## Metas plurianuais

As metas de 2028–2031 foram armazenadas na configuração `metasPlurianuais` apenas como referência.
Elas não são usadas no cálculo mensal enquanto esses anos não forem operacionais.

## Próximos passos

1. Validar as metas provisórias com DILOT/GERIN.
2. Substituir as metas provisórias pelas distribuições oficiais.
3. Implementar os campos específicos e os cálculos automáticos por indicador.
4. Criar os prazos de apuração e os fechamentos do CA de 2027.