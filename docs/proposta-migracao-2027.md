# Proposta técnica — novo ciclo 2027

> **Documento histórico da proposta (04/12/2026).** Os valores e regras finais de 2027, após a auditoria de conformidade com a apresentação oficial, estão em [`especificacao-indicadores-2027.md`](especificacao-indicadores-2027.md) e no script `database/sqlserver/2027/12-conformidade-apresentacao-2027.sql`.

**Status:** proposta para avaliação, sem alteração em produção  
**Data:** 04/12/2026  
**Branch:** `startse`  
**Fontes:** `Apresentação Indicadores PEI_PN_Cx Loterias 2026_2031.pptx` e `Apresentação PR PEI PN 2027-2031.pptx`

## 1. Objetivo

Este documento propõe a estratégia de preservação do ciclo 2026 e de implantação do ciclo 2027 do Sistema de Indicadores Estratégicos da CAIXA Loterias.

A proposta parte de três premissas:

1. O sistema e os dados de 2026 devem permanecer íntegros e consultáveis.
2. O ciclo 2027 deve começar com o novo catálogo de indicadores, metas e regras.
3. A mudança deve ser feita sem sobrescrever o banco de 2026 e sem interromper a operação atual.

A matriz detalhada está em [`matriz-migracao-2026-2027.csv`](matriz-migracao-2026-2027.csv). O arquivo usa separador `;` e codificação UTF-8 com BOM para abertura direta no Excel.

## 2. Resumo da proposta 2027

A apresentação propõe:

- **4 pilares:** Mercado & Clientes; Pessoas & Cultura; Resultado, Operação & Performance; Integridade & Sustentabilidade.
- **7 objetivos estratégicos.**
- **20 indicadores:** 10 do PEI 2027–2031 e 10 do PN 2027.

Comparação com o ciclo atual:

| Situação | 2026 | 2027 |
|---|---:|---:|
| Mantidos ou ajustados (inclui migração de plano) | 12 | 12 |
| Substituídos por outro indicador | 4 | 4 |
| Novos, sem equivalente em 2026 | — | 4 |
| Removidos ou transformados em iniciativa | 7 | — |
| **Total** | **23** | **20** |

Dos 12 indicadores aproveitados, 9 mantêm a fórmula e 3 são ajustados: Clientes Ativos em Canais Digitais, Arrecadação via Ecossistema e IEO.

### 2.1 Pilares e objetivos

| Pilar 2027 | Objetivos |
|---|---|
| Mercado & Clientes | 1 — Expansão Phygital e Capilaridade de Canais; 2 — Ecossistema & Parcerias Estratégicas |
| Pessoas & Cultura | 3 — Cultura Ágil e Alinhamento Institucional |
| Resultado, Operação & Performance | 4 — Modernização Tecnológica e Inteligência de Dados; 5 — Performance Comercial e Intencionalidade de Vendas; 6 — Eficiência Operacional |
| Integridade & Sustentabilidade | 7 — Jogo Responsável & Impacto Social |

### 2.2 Principais mudanças

- Clientes Ativos em Canais Digitais vem do PN para o PEI e passa a usar média móvel de 12 meses.
- Arrecadação via Ecossistema passa a ser valor absoluto em 2027 e crescimento percentual a partir de 2028.
- Entram Arrecadação Total, Arrecadação de Base e Inovação em Desenvolvimento de TI.
- IEO é ajustado para a fórmula da CAIXA.
- Apoio ao Desenvolvimento Socioambiental vem do PEI para o PN.
- Entram Ampliação da Capacidade de Novos Negócios, Inovação do Canal Digital, Eficiência de Processos e Taxa de Conversão de Ofertas de Push.
- Iniciativas rumo ao Nível 4 da WLA substitui o indicador de Jogo Responsável 2026.
- Saem GGR, Vendas Digitais, Vendas com Pix, Capacidade de TIC, Repasse Social, Incentivo Socioambiental, Visibilidade dos Repasses e Participação da Rede Lotérica.

### 2.3 Premissas do MVP

Enquanto a proposta 2027 estiver em aprovação, o MVP usará premissas simplificadas e reversíveis:

- **Unidades apuradoras e diretorias fictícias**, com sufixo `-MVP`, para configurar escopo, acesso e fluxo de homologação. Serão substituídas pelos cadastros reais depois da aprovação.
- **Preenchimento manual** pela unidade apuradora. O MVP não terá integração automática com planilhas, sistemas internos ou bases corporativas.
- **Evidência exigida:** um documento anexado por lançamento/competência.
- **Periodicidade:** mensal para todos os indicadores. Indicadores de natureza anual poderão ter competências sem medição ou um único lançamento de fechamento, conforme orientação da área.

| Unidade fictícia | Diretoria fictícia | Escopo |
|---|---|---|
| `UAP-CLIENTES-MVP` | `DIR-MERCADO-MVP` | Objetivo 1 — Expansão Phygital e Capilaridade de Canais |
| `UAP-ECOSSISTEMA-MVP` | `DIR-MERCADO-MVP` | Objetivo 2 — Ecossistema & Parcerias Estratégicas |
| `UAP-PESSOAS-MVP` | `DIR-PESSOAS-MVP` | Objetivo 3 — Cultura Ágil e Alinhamento Institucional |
| `UAP-TECNOLOGIA-MVP` | `DIR-RESULTADO-MVP` | Objetivo 4 — Modernização Tecnológica e Inteligência de Dados |
| `UAP-COMERCIAL-MVP` | `DIR-RESULTADO-MVP` | Objetivo 5 — Performance Comercial e Intencionalidade de Vendas |
| `UAP-OPERACOES-MVP` | `DIR-RESULTADO-MVP` | Objetivo 6 — Eficiência Operacional |
| `UAP-INTEGRIDADE-MVP` | `DIR-INTEGRIDADE-MVP` | Objetivo 7 — Jogo Responsável & Impacto Social |

Essas unidades e diretorias são apenas cadastros de teste. Não substituem as áreas reais nem devem ser usadas como referência institucional.

## 3. Impacto no sistema atual

O banco atual (`Estrategia`, ano de referência 2026) contém:

| Item | Quantidade |
|---|---:|
| Indicadores | 23 |
| Lançamentos | 276 |
| Homologações | 318 |
| Evidências | 69 |
| Snapshots de resultados homologados | 79 |
| Acompanhamentos de iniciativas | 36 |
| Iniciativas estratégicas | 9 |
| Eventos de auditoria | 783 |

O sistema foi construído com forte vínculo ao ciclo 2026:

- `dataStore.js` contém centenas de referências a 2026, curvas e metas fixas.
- `formulas.js`, `indicators.js` e `launches.js` também carregam regras específicas de 2026.
- Os relatórios usam 2026 como ano padrão em vários pontos.
- As metas são mensais, por indicador e por ano.
- Os indicadores têm IDs fixos de 1 a 23 e não possuem dimensão de ciclo ou vigência.
- A chave `ano_referencia` existe em `configuracoes`, mas não é usada de forma consistente pelo código.

**Conclusão:** editar o catálogo atual para 2027 faria os lançamentos de 2026 serem interpretados com nomes, fórmulas e metas de 2027. Isso comprometeria o histórico, a auditoria e os relatórios oficiais.

## 4. Arquitetura recomendada — Opção A

A recomendação é **congelar o 2026 e criar o 2027 em um banco separado**, mantendo o mesmo código-fonte como base evolutiva.

| Ciclo | Banco | Aplicação | Permissão |
|---|---|---|---|
| 2026 | `Estrategia` ou `Estrategia_2026` | `/estrategia` | Somente leitura |
| 2027 | `Estrategia_2027` | `/estrategia2027` | Leitura e escrita |

Os dois bancos podem ficar na mesma instância SQL Server. Não é necessário um segundo servidor.

### 4.1 Por que separar os bancos

- Preserva o 2026 sem risco de sobrescrita.
- Permite que o 2027 tenha 20 indicadores, novas metas e novas regras sem alterar o catálogo histórico.
- Evita uma refatoração ampla de `ciclo_id` em todas as tabelas neste momento.
- Facilita rollback: se o 2027 falhar, o 2026 continua disponível.
- Mantém o histórico de evidências, homologações e auditoria do 2026 no banco original.

### 4.2 Limitação assumida

Relatórios comparativos 2026 × 2027 não serão nativos no primeiro momento. Se forem necessários, deverão ser feitos por exportação, ETL ou uma camada de consulta separada. Não é recomendado acoplar os dois bancos operacionais.

## 5. Preservação do 2026

1. Criar a tag Git `release/2026` no commit atual.
2. Gerar backup completo do banco com os dois SIDs obrigatórios:
   - `s531902` — `0x401E46BC08211343899A19AC0768B6B8`
   - `CORPCAIXA\c118119` — `0x010500000000000515000000C78A7EB26AEE162F1968276B896C0000`
3. Executar `RESTORE VERIFYONLY` e validar o backup em banco temporário.
4. Exportar um snapshot lógico dos dados oficiais.
5. Preservar a pasta `uploads/evidencias`.
6. Publicar o 2026 em modo somente leitura:
   - login SQL com `db_datareader`;
   - bloqueio de escrita na aplicação;
   - banner “Ciclo 2026 — somente consulta”.
7. Manter o acesso para consulta, relatórios, evidências e auditoria.
8. Não aplicar novas migrations de 2027 no banco de 2026.

## 6. Banco 2027

O banco `Estrategia_2027` deve ser criado com a estrutura atual e apenas as configurações básicas:

- schema completo;
- planos PEI/PN;
- 4 pilares;
- 7 objetivos estratégicos;
- unidades e diretorias fictícias com sufixo `-MVP`, substituíveis depois;
- usuários e grupos de preenchimento, com revisão de escopo;
- prazos de apuração de 2027;
- fechamentos do CA de 2027;
- 20 indicadores;
- metas de 2027 e referência plurianual 2028–2031;
- regras de cálculo e campos de entrada;
- frequências de cobrança operacional.

**Não copiar** para o 2027:

- lançamentos de 2026;
- homologações de 2026;
- evidências de 2026;
- retificações;
- solicitações de reabertura;
- snapshots de resultados;
- auditoria histórica.

Esses dados permanecem no banco de 2026.

## 7. Mapa completo 2026 → 2027

| ID 2026 | Indicador 2026 | Plano 2026 | Destino 2027 | Situação |
|---:|---|---|---|---|
| 1 | Índice de Ofertas Personalizadas aos Clientes Ativos | PEI | Taxa de Conversão de Ofertas de Push | Substituído |
| 2 | Índice de Satisfação de Clientes — NPS | PEI | Índice de Satisfação de Clientes (NPS) | Mantido |
| 3 | Índice de Clientes Ativos em Canais Digitais | PN | Clientes Ativos em Canais Digitais | Migrado e ajustado |
| 4 | Aprimoramento da Experiência do Cliente | PN | Aprimoramento da Experiência do Cliente | Mantido |
| 5 | Gross Gaming Revenue (GGR) | PEI | Arrecadação Total | Substituído |
| 6 | IEO Recorrente | PEI | Índice de Eficiência Operacional (IEO) | Ajustado |
| 7 | Lucro Líquido Recorrente | PEI | Lucro Líquido Recorrente | Mantido |
| 8 | Vendas Provenientes de Canais Digitais | PN | — | Removido |
| 9 | Vendas com Meio de Pagamento PIX | PN | — | Removido |
| 10 | Share da Plataforma de Jogos | PEI | Inovação em Desenvolvimento de TI | Substituído |
| 11 | Ampliar a Capacidade de Desenvolvimento de Soluções de TIC | PN | — | Removido |
| 12 | Clima Organizacional (Pesquisa GPTW) | PEI | Clima Organizacional (GPTW) | Mantido |
| 13 | Mulheres Chefes de Unidade e Gestoras | PN | Mulheres Gestoras | Mantido |
| 14 | Gestores Negros, Amarelos, Pardos ou Indígenas e/ou PcD | PN | Diversidade na Gestão | Mantido |
| 15 | Capacitação dos Empregados da CAIXA Loterias | PN | Capacitação dos Empregados | Mantido |
| 16 | Apoio ao Desenvolvimento Socioambiental | PEI | Apoio ao Desenvolvimento Socioambiental | Migrado do PEI para o PN |
| 17 | Repasse Social | PEI | — | Removido |
| 18 | Princípios de Jogo Responsável (WLA) | PEI | Princípios de Jogo Responsável (RGF-WLA) | Mantido |
| 19 | Incentivo Socioambiental | PN | — | Transformado em iniciativa |
| 20 | Visibilidade dos Repasses Sociais das Loterias CAIXA | PN | — | Transformado em iniciativa |
| 21 | Jogo Responsável 2026 (Capacitação e Disseminação) | PN | Iniciativas rumo ao Nível 4 da WLA | Substituído |
| 22 | Arrecadação Gerada com o Ecossistema | PEI | Arrecadação via Ecossistema | Ajustado |
| 23 | Participação da Rede Lotérica nos Negócios da CAIXA Loterias | PN | — | Transformado em iniciativa |

Novos indicadores sem equivalente direto em 2026:

- Arrecadação de Base;
- Ampliação da Capacidade de Novos Negócios;
- Inovação do Canal Digital de Loterias;
- Eficiência de Processos.

## 8. Indicadores 2027 e impactos técnicos

| ID 2027 | Plano | Indicador | Situação | Cálculo |
|---:|---|---|---|---|
| 3 | PEI | Clientes Ativos em Canais Digitais | Migrado e ajustado | Novo cálculo (média móvel de 12 meses) |
| 2 | PEI | NPS | Mantido | Reuso |
| 22 | PEI | Arrecadação via Ecossistema | Ajustado | Novo cálculo (valor absoluto e crescimento) |
| 12 | PEI | Clima Organizacional | Mantido | Reuso |
| 24 | PEI | Inovação em Desenvolvimento de TI | Substituído | Novo cálculo (marcos ponderados) |
| 25 | PEI | Arrecadação Total | Substituído | Novo cálculo (soma) |
| 26 | PEI | Arrecadação de Base | Novo | Novo cálculo complexo |
| 6 | PEI | IEO | Ajustado | Ajuste de fórmula |
| 7 | PEI | Lucro Líquido Recorrente | Mantido | Reuso |
| 18 | PEI | Jogo Responsável RGF-WLA | Mantido | Reuso |
| 4 | PN | Aprimoramento da Experiência do Cliente | Mantido | Reuso com nova lista de ações |
| 27 | PN | Ampliação da Capacidade de Novos Negócios | Novo | Novo cálculo (marcos) |
| 13 | PN | Mulheres Gestoras | Mantido | Reuso |
| 14 | PN | Diversidade na Gestão | Mantido | Reuso |
| 15 | PN | Capacitação dos Empregados | Mantido | Reuso |
| 28 | PN | Inovação do Canal Digital de Loterias | Novo | Novo cálculo (marcos ponderados) |
| 29 | PN | Taxa de Conversão de Ofertas de Push | Substituído | Novo cálculo (A/B) |
| 30 | PN | Eficiência de Processos | Novo | Novo cálculo (marcos ponderados) |
| 31 | PN | Iniciativas rumo ao Nível 4 da WLA | Substituído | Novo cálculo (contagem) |
| 16 | PN | Apoio ao Desenvolvimento Socioambiental | Migrado | Reuso |

A matriz completa, com fórmulas, metas, periodicidade, fontes de dados e observações, está no CSV.

## 9. Mudanças técnicas necessárias

### 9.1 Modelo de dados

- Adicionar a dimensão **objetivo estratégico** aos indicadores. Hoje existe apenas `pilar`.
- Configurar os **4 pilares** e os **7 objetivos**.
- Cadastrar os **20 indicadores** com IDs estáveis:
  - manter IDs atuais dos 12 indicadores aproveitados;
  - criar IDs 24 a 31 para os 8 novos/substituídos;
  - não reutilizar IDs de indicadores removidos para significados diferentes.
- Ajustar as metas de 2027 e a referência plurianual 2028–2031.
- Revisar `regrasIndicadores`, `frequenciasCobrancaOperacional`, prazos e fechamentos.
- Cadastrar as unidades e diretorias fictícias `-MVP` e manter um mapeamento para substituí-las pelos cadastros reais.
- Definir evidência como documento anexado e periodicidade mensal no MVP.
- Revisar usuários, grupos e escopos de acesso.

### 9.2 Metas

O modelo atual de metas é mensal e exige `indicadorId`, `ano`, `mes` e `metaMensal`.

Para 2027, a recomendação é:

- no MVP, usar periodicidade mensal para todos os indicadores, com lançamento manual pela unidade apuradora;
- gerar as metas mensais operacionais de 2027 a partir das metas anuais e das distribuições trimestrais da apresentação;
- armazenar as metas anuais de 2028–2031 em uma estrutura de referência plurianual, sem usá-las no cálculo mensal enquanto esses anos não forem operacionais;
- não sobrecarregar o motor mensal com 60 meses de metas antes de 2028.

### 9.3 Cálculos

Os maiores esforços estão em:

- Arrecadação Total;
- Arrecadação de Base;
- Clientes Ativos em Canais Digitais;
- Arrecadação via Ecossistema;
- Taxa de Conversão de Ofertas de Push;
- Inovação em Desenvolvimento de TI;
- Inovação do Canal Digital;
- Eficiência de Processos;
- Ampliação da Capacidade de Novos Negócios;
- Iniciativas rumo ao Nível 4 da WLA;
- ajuste do IEO.

Os demais indicadores podem ser reaproveitados com ajuste de metas e parâmetros.

### 9.4 Frontend

- Remover curvas e metas fixas de 2026 do JavaScript.
- Carregar metas, regras e nomes da API/configuração.
- Adaptar o Mapa de Desempenho para os 4 novos pilares.
- Adicionar filtro por objetivo estratégico.
- Criar a identificação visual do ciclo 2026/2027.
- Implementar o modo somente leitura do 2026.

### 9.5 Relatórios e administração

- Adaptar relatórios, painel executivo e visão trimestral para 2027.
- Criar filtros por objetivo estratégico.
- Ajustar a administração de metas para o novo ciclo.
- Atualizar a administração de indicadores e regras.
- Criar relatórios separados para 2026 e 2027.
- Avaliar, em fase posterior, uma camada de comparação entre ciclos.

## 10. Cronograma preliminar

| Fase | Entregáveis | Estimativa |
|---|---|---:|
| 0 — Preparação | Aprovação da proposta, backup, tag `release/2026`, inventário e responsáveis | 2–3 dias |
| 1 — Banco 2027 | Criação do banco, schema, configurações básicas, usuários e catálogo | 3–5 dias |
| 2 — Base de código | Remoção de vínculos com 2026, configuração de ciclo, objetivo estratégico e modo somente leitura | 5–8 dias |
| 3 — Indicadores reaproveitados | 12 indicadores mantidos/migrados e metas de 2027 | 3–5 dias |
| 4 — Novos cálculos | 8 indicadores novos/substituídos, formulários e testes | 10–15 dias |
| 5 — Painéis e relatórios | 4 pilares, objetivo estratégico, relatórios e administração | 5–8 dias |
| 6 — Homologação e go-live | Testes, UAT, documentação, publicação e validação | 5–7 dias |

**Cenário completo:** aproximadamente 8 a 10 semanas de trabalho.

**Cenário MVP:** 4 a 5 semanas, com os 20 indicadores cadastrados, preenchimento pela unidade apuradora, evidência anexada e periodicidade mensal. Os cálculos automáticos previstos já estão habilitados; permanecem manuais os indicadores sem regra automática nesta etapa.

Considerando o início de 2027, o MVP é o caminho mais seguro para não bloquear a operação.

## 11. Riscos e mitigação

| Risco | Mitigação |
|---|---|
| Fórmulas ambíguas, como Clientes Ativos (meta em quantidade × fórmula de variação) | Validar com DILOT/GERIN antes de codificar |
| Arrecadação de Base depender de dados por concurso | Mapear a fonte e validar as faixas de normalidade |
| Metas 2027–2031 ainda serem uma proposta | Manter tudo configurável e não hardcoded |
| Unidade apuradora e diretoria não definidas na apresentação | Usar cadastros fictícios `-MVP` e substituí-los pelos reais após a aprovação |
| Dados fictícios e preenchimento manual mascararem dependências reais | Validar o modelo com dados de teste e revisar unidades, fontes e cálculos antes da virada para os cadastros reais |
| Indicadores de natureza anual lançados mensalmente gerarem competências vazias | Permitir lançamento apenas no mês de medição ou repetir a posição; definir a regra com a área |
| Duplicidade de acesso e manutenção de dois bancos | Congelar o 2026 e manter o 2027 como única base ativa |
| Divergência entre cálculos JS e PHP | Centralizar a regra oficial no backend e validar no envio/homologação |
| Escrita acidental no 2026 | Login somente leitura + bloqueio na aplicação |
| Backups fora da política de SIDs | Aplicar o procedimento de `docs/controle-sid-backups-sqlserver.md` |

## 12. Decisões e premissas

### 12.1 Premissas assumidas para o MVP

- Unidades e diretorias fictícias, com sufixo `-MVP`.
- Preenchimento manual pela unidade apuradora.
- Evidência obrigatória como documento anexado.
- Periodicidade mensal para todos os indicadores.

### 12.2 Pendentes para a versão final

1. A proposta 2027 está aprovada ou ainda é minuta? Qual versão é a oficial?
2. O nome oficial do banco 2027 será `Estrategia_2027`, `DB5319_IndicadoresEstrategicos_2027` ou outro definido pelo DBA?
3. O 2026 será estritamente somente leitura ou permitirá reabertura administrativa?
4. Os acessos serão dois endereços separados ou um único endereço com seletor de ciclo?
5. Quais unidades apuradoras e diretorias reais substituirão os cadastros fictícios?
6. Quais fontes oficiais ou integrações substituirão o preenchimento manual?
7. A política de evidência final será um documento por competência ou outra?
8. A periodicidade final será mensal para todos ou específica por indicador?
9. Qual é a data-limite para o 2027 entrar em operação?

## 13. Próximos passos

1. Validar a matriz 2026 → 2027 e as premissas do MVP com DILOT/GERIN e demais áreas responsáveis.
2. Confirmar as unidades/diretorias fictícias `-MVP`, o preenchimento manual, a evidência anexada e a periodicidade mensal.
3. Aprovar a Opção A e o nome do banco 2027.
4. Criar a tag `release/2026` e o backup de preservação.
5. Criar o banco `Estrategia_2027` com o catálogo, as configurações básicas e os cadastros fictícios.
6. Implementar o MVP e, em seguida, os cálculos completos.
7. Após a aprovação da proposta, substituir os cadastros fictícios pelas unidades/diretorias reais e evoluir as integrações de dados.

## 14. Status da execução local

Em 04/12/2026, a primeira etapa da migração foi executada na instância local `LUKIN\SQLEXPRESS01`:

- backup do banco `Estrategia` gerado em `C:\Program Files\Microsoft SQL Server\MSSQL13.SQLEXPRESS01\MSSQL\Backup\Estrategia_pre_2027_20261204.bak` e validado com `RESTORE VERIFYONLY`;
- banco `Estrategia_2027` criado com compatibilidade `130` (SQL Server 2016);
- schema aplicado: 23 tabelas, sem diferenças estruturais em relação ao banco de 2026;
- catálogo inicial carregado: 4 pilares, 7 objetivos, 20 indicadores, 20 regras (18 automáticas e 2 manuais), 20 frequências mensais, 240 metas mensais provisórias, 100 metas plurianuais, 12 prazos de apuração, 4 fechamentos trimestrais do CA e 240 competências de lançamento;
- especificação dos 20 indicadores registrada em `docs/especificacao-indicadores-2027.md`;
- unidades de medida dos indicadores e regras corrigidas para `moeda`, `percentual`, `inteiro` e `pontos`;
- 18 cálculos automáticos habilitados: NPS, IEO, Lucro Recorrente, Mulheres Gestoras, Diversidade na Gestão, Capacitação, Aprimoramento da Experiência do Cliente, Apoio Socioambiental, Clientes Ativos, Ecossistema, Arrecadação Total, Push, WLA, Arrecadação de Base, Inovação em TI, Ampliação de Novos Negócios, Inovação do Canal Digital e Eficiência de Processos;
- carga fictícia disponível no banco 2027 para testes de dashboard, lançamentos, homologação e relatórios;
- frontend ajustado para usar `APP_ANO_REFERENCIA` e não aplicar nomes, pilares e metas fixas de 2026 quando o ciclo é 2027;
- código ajustado para usar `APP_ANO_REFERENCIA` nos relatórios e exportação, mantendo 2026 como padrão;
- API de indicadores passou a expor `objetivoEstrategico` quando a coluna existe;
- 19 usuários, 11 grupos de preenchimento e 1 concessão de auditoria;
- aplicação testada apontando para o banco 2027:
  - login `200`;
  - dashboard `200`;
  - `/api/indicadores` retornou 20 indicadores para o administrador;
  - escopos por unidade retornaram 3, 2, 4, 2, 3, 3 e 3 indicadores.
- smoke test de lançamento e homologação: cálculo salvo, enviado, conferido e aprovado pela diretoria homologadora, com snapshot de resultado; os dados de teste foram removidos.

- validação automatizada do catálogo 2027 em `tests/catalogo-2027.test.php`, cobrindo 20 regras, 240 metas/competências e os 18 cálculos automáticos;
- regressão do frontend de 2026 confirmada para os indicadores 3 e 22, que continuam usando QMAATU/QMAANT e os campos ARR/Lotex;

A configuração local de produção não foi alterada; o teste usou `SQLSERVER_DATABASE=Estrategia_2027` apenas no processo de teste.

### 14.1 Correção de segurança

O arquivo `app/config/servidor.example.php` continha uma senha SQL em texto claro. A senha foi removida do exemplo e substituída por valor vazio. Como o arquivo já estava versionado, a credencial deve ser rotacionada no ambiente corporativo e o histórico do Git deve ser tratado conforme a política de segurança.

Ainda pendentes: metas oficiais (as provisórias já estão carregadas), calendário oficial de prazos e reuniões do CA (o provisório já está carregado), iniciativas, preenchimento real das competências e evidências. O banco de 2026 permanece intacto.

## Anexos

### A. Arquivos de referência

- `Apresentação Indicadores PEI_PN_Cx Loterias 2026_2031.pptx`
- `Apresentação PR PEI PN 2027-2031.pptx`
- `docs/matriz-migracao-2026-2027.csv`
- `docs/especificacao-indicadores-2027.md`
- `database/sqlserver/2027/README.md`
- `database/sqlserver/2027/01-criar-banco.sql`
- `database/sqlserver/2027/seed-2027.sql`
- `database/sqlserver/2027/03-metas-2027.sql`
- `database/sqlserver/2027/04-prazos-fechamentos-2027.sql`
- `database/sqlserver/2027/05-lancamentos-2027.sql`
- `database/sqlserver/2027/06-corrige-unidades-2027.sql`
- `database/sqlserver/2027/07-regras-calculos-2027.sql`
- `database/sqlserver/2027/08-regras-calculos-2027-2.sql`
- `database/sqlserver/2027/09-regras-calculos-2027-3.sql`
- `database/sqlserver/2027/10-regras-calculos-2027-4.sql`
- `database/sqlserver/2027/11-regras-calculos-2027-5.sql`
- `database/sqlserver/2027/seed-dados-ficticios-2027.php`
- `docs/controle-sid-backups-sqlserver.md`
- `docs/governanca-acessos.md`
- `docs/grupos-preenchimento-e-auditor-caixa.md`
- `docs/prazos-apuracao.md`
- `docs/evidencias.md`

### B. Inventário do banco atual

| Item | Valor |
|---|---:|
| Indicadores | 23 |
| Lançamentos | 276 |
| Homologações | 318 |
| Evidências | 69 |
| Snapshots de resultados homologados | 79 |
| Acompanhamentos de iniciativas | 36 |
| Iniciativas estratégicas | 9 |
| Eventos de auditoria | 783 |
| Ano de referência | 2026 |

### C. Observação

Esta proposta não altera o sistema em produção. A matriz e este documento são artefatos de planejamento na branch `startse`.

Todas as unidades apuradoras e diretorias da matriz são fictícias (`-MVP`) e serão substituídas pelos cadastros reais após a aprovação da proposta 2027. O preenchimento será manual, a evidência será um documento anexado e a periodicidade inicial será mensal.
