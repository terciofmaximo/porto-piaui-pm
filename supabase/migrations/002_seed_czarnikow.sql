-- ============================================================
-- SEED — Projeto Czarnikow × Porto Piauí (90 dias)
-- Execute APÓS criar um usuário admin e substituir o UUID abaixo
-- ============================================================

-- 1. Promover primeiro usuário a admin (substitua o email)
-- update profiles set role = 'admin' where email = 'seu@email.com';

-- 2. Inserir projeto
insert into projects (id, name, description, client, start_date, total_weeks)
values (
  'aaaaaaaa-0000-0000-0000-000000000001',
  'Operação Czarnikow × Porto Piauí',
  'Plano de trabalho 90 dias para viabilizar operação piloto Czarnikow em 2026 — corredor logístico grãos e fertilizantes MATOPIBA.',
  'Czarnikow Brasil Ltda.',
  '2026-03-23',
  13
);

-- 3. Inserir frentes
insert into frentes (id, project_id, code, name, color_hex, sort_order) values
  ('bbbb0001-0000-0000-0000-000000000001','aaaaaaaa-0000-0000-0000-000000000001','JUR','Comercial e Jurídico-Contratual','2F6E94',1),
  ('bbbb0002-0000-0000-0000-000000000001','aaaaaaaa-0000-0000-0000-000000000001','ENG','Engenharia e Infraestrutura','86B256',2),
  ('bbbb0003-0000-0000-0000-000000000001','aaaaaaaa-0000-0000-0000-000000000001','OPS','Operações Portuárias','45A2D9',3),
  ('bbbb0004-0000-0000-0000-000000000001','aaaaaaaa-0000-0000-0000-000000000001','LOG','Logística e Desenvolvimento de Carga','8B6B9E',4),
  ('bbbb0005-0000-0000-0000-000000000001','aaaaaaaa-0000-0000-0000-000000000001','REG','Regulatório, Ambiental e Institucional','E06060',5),
  ('bbbb0006-0000-0000-0000-000000000001','aaaaaaaa-0000-0000-0000-000000000001','FIN','Financeiro e Captação de Recursos','C0873A',6),
  ('bbbb0007-0000-0000-0000-000000000001','aaaaaaaa-0000-0000-0000-000000000001','GOV','Gov. Estado / Investe Piauí','BB6B2F',7);

-- 4. Inserir tarefas (frente JUR)
insert into tasks (project_id, frente_id, task_type, title, responsible, week_start, week_end, sort_order) values
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0001-0000-0000-0000-000000000001','task','Carta de aceite institucional à Czarnikow','Dir. Comercial',1,1,1),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0001-0000-0000-0000-000000000001','task','Designação de ponto focal Porto Piauí / Czarnikow','Dir. Geral',1,1,2),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0001-0000-0000-0000-000000000001','task','Reunião técnica inaugural com a Czarnikow','Dir. Geral',1,2,3),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0001-0000-0000-0000-000000000001','task','Parecer jurídico: exclusividade operacional (ANTAQ / Lei 12.815)','Jurídico',2,4,4),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0001-0000-0000-0000-000000000001','task','Análise jurídica: ausência de take-or-pay vs. risco portuário','Jurídico',2,4,5),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0001-0000-0000-0000-000000000001','task','Mapeamento e análise das cláusulas críticas da Carta (itens 8–16)','Jurídico',2,5,6),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0001-0000-0000-0000-000000000001','task','Desenvolvimento da proposta tarifária (THC, armazenagem, cais)','Comercial',3,7,7),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0001-0000-0000-0000-000000000001','task','Modelagem tarifária fertilizantes — carga de retorno','Comercial',4,8,8),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0001-0000-0000-0000-000000000001','task','Benchmark tarifário Porto Piauí vs. Porto do Itaqui','Comercial',4,7,9),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0001-0000-0000-0000-000000000001','task','Elaboração da minuta de MOU','Jurídico',3,7,10),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0001-0000-0000-0000-000000000001','task','Negociação do MOU com a Czarnikow','Dir. Geral',7,11,11),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0001-0000-0000-0000-000000000001','marco','★ MARCO — Assinatura do MOU Czarnikow × Porto Piauí','Dir. Geral',12,12,12),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0001-0000-0000-0000-000000000001','task','Início da negociação do contrato definitivo','Jurídico',12,13,13);

-- frente ENG
insert into tasks (project_id, frente_id, task_type, title, responsible, week_start, week_end, is_critical, sort_order) values
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','task','Vistoria técnica completa do estado atual do porto','Eng. Obras',1,2,false,1),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','task','Batimetria atualizada do cais e canal de acesso','Eng. Obras',1,3,false,2),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','task','Levantamento topográfico da área dedicada Czarnikow','Eng. Obras',2,4,false,3),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','task','Elaboração da Matriz de GAP (existe / falta / custo / prazo)','Eng. Obras',2,4,true,4),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','marco','★ MARCO — Matriz de GAP entregue ao Governo do Estado',null,4,4,true,5),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','task','Masterplan da área dedicada Czarnikow (layout crescimento)','Eng. Obras',4,8,false,6),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','task','Seleção do modelo operacional para o piloto (A, B ou C)','Dir. Ops',3,5,true,7),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','marco','★ MARCO — Modelo operacional do piloto definido (A / B / C)',null,5,5,true,8),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','task','Projeto de recepção rodoviária (triagem, balanças, pátio manobra)','Eng. Obras',3,6,false,9),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','task','Projeto de sala de motoristas (banheiros, descanso, alimentação)','Eng. Obras',3,5,false,10),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','task','Projeto de pavimentação de acesso e interna do terminal','Eng. Obras',4,7,false,11),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','task','Projeto do espaço de classificação de grãos / laboratório','Eng. Obras',4,6,false,12),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','task','Especificação técnica MHC com grab 30–40t (Modelo A)','Eng. Ops',4,7,false,13),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','task','Especificação técnica barcaças oceânicas — Modelo A','Eng. Ops',4,7,false,14),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','task','Cotação e processo licitatório de equipamentos (MHC / barcaças)','Eng. Obras',6,11,false,15),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','marco','★ MARCO — Início das obras de recepção rodoviária',null,8,8,true,16),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','task','Início das obras de recepção rodoviária','Eng. Obras',8,13,true,17),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','task','Estudos e início do licenciamento para dragagem a 13,5m','Eng. Obras',5,10,false,18),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','task','Projeto armazém grãos 70.000t (horizonte 2027–2028)','Eng. Obras',8,13,false,19),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0002-0000-0000-0000-000000000001','task','Projeto armazém fertilizantes 50.000t (boxes, envase, misturadora)','Eng. Obras',8,13,false,20);

-- frente OPS
insert into tasks (project_id, frente_id, task_type, title, responsible, week_start, week_end, sort_order) values
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0003-0000-0000-0000-000000000001','task','Port Information / Port Procedures para grãos a granel','Dir. Ops',3,7,1),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0003-0000-0000-0000-000000000001','task','Mapeamento janela operacional piloto 2026 (milho / sorgo)','Dir. Ops',2,5,2),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0003-0000-0000-0000-000000000001','task','Verificação disponibilidade navios geareds até 45.000t','Comercial',3,6,3),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0003-0000-0000-0000-000000000001','task','Protocolo interno de prioridade de atracação (navios Czarnikow)','Dir. Ops',4,7,4),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0003-0000-0000-0000-000000000001','task','Verificação regulatória do protocolo de prioridade (ANTAQ)','Jurídico',4,8,5),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0003-0000-0000-0000-000000000001','task','Definição de agente marítimo para operações Czarnikow','Dir. Ops',5,8,6),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0003-0000-0000-0000-000000000001','task','Mapeamento praticagem, rebocadores e serviços de apoio','Dir. Ops',3,6,7),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0003-0000-0000-0000-000000000001','task','Identificação / convênio com laboratório de classificação MAPA','Dir. Ops',4,9,8),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0003-0000-0000-0000-000000000001','task','Elaboração de procedimentos BTS (barge-to-ship) do piloto','Dir. Ops',7,12,9),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0003-0000-0000-0000-000000000001','task','Simulação operacional do piloto (tabletop exercise)','Dir. Ops',11,13,10);

-- frente LOG
insert into tasks (project_id, frente_id, task_type, title, responsible, week_start, week_end, sort_order) values
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0004-0000-0000-0000-000000000001','task','Mapeamento condições rodovias de acesso MATOPIBA → Porto Piauí','Logística',1,4,1),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0004-0000-0000-0000-000000000001','task','Estudo comparativo de frete: Porto Piauí vs. Itaqui vs. Pecém','Logística',3,7,2),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0004-0000-0000-0000-000000000001','task','Mapeamento shippers milho / sorgo safra 2026 na região','Comercial',2,6,3),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0004-0000-0000-0000-000000000001','task','Captação ativa de carga para operação piloto 2026','Comercial',5,13,4),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0004-0000-0000-0000-000000000001','task','Mapeamento demanda regional de fertilizantes (PI, MA, BA)','Comercial',3,7,5),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0004-0000-0000-0000-000000000001','task','Articulação com importadores de fertilizantes (carga de retorno)','Comercial',6,13,6),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0004-0000-0000-0000-000000000001','task','Estudo corredor bidirecional: grãos saída / fertilizantes entrada','Comercial',5,9,7);

-- frente REG
insert into tasks (project_id, frente_id, task_type, title, responsible, week_start, week_end, sort_order) values
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0005-0000-0000-0000-000000000001','task','Verificação status licenciamento ambiental vigente','Jurídico',1,3,1),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0005-0000-0000-0000-000000000001','task','Identificação de licenças adicionais para obras (armazéns, cais)','Jurídico',2,5,2),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0005-0000-0000-0000-000000000001','task','Avaliação necessidade EIA/RIMA ou RCA para dragagem','Jurídico',3,6,3),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0005-0000-0000-0000-000000000001','task','Verificação autorização TUP junto à ANTAQ','Jurídico',1,4,4),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0005-0000-0000-0000-000000000001','task','Enquadramento exclusividade vs. Lei dos Portos 12.815/2013','Jurídico',2,5,5),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0005-0000-0000-0000-000000000001','task','Avaliação ZPE ou regime aduaneiro especial para área do porto','Jurídico',7,12,6);

-- frente GOV
insert into tasks (project_id, frente_id, task_type, title, responsible, week_start, week_end, is_critical, sort_order) values
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0007-0000-0000-0000-000000000001','task','Articulação Gov. Estado: pacote incentivos fiscais fertilizantes','Dir. Geral',4,10,false,1),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0007-0000-0000-0000-000000000001','task','Articulação Gov. Estado: dragagem, acesso rodoviário, hidrovia','Dir. Geral',3,12,true,2),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0007-0000-0000-0000-000000000001','marco','★ MARCO — Apresentação formal ao Gov. Estado (infraestrutura pública)',null,7,7,true,3),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0007-0000-0000-0000-000000000001','task','Mapeamento status projetos hidrovia Rio Parnaíba (Gov. Estado)','Rel. Gov.',5,9,false,4);

-- frente FIN
insert into tasks (project_id, frente_id, task_type, title, responsible, week_start, week_end, is_critical, sort_order) values
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0006-0000-0000-0000-000000000001','task','Estimativa CAPEX fase piloto 2026 (obras mínimas + equipamentos)','Dir. Fin.',2,5,false,1),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0006-0000-0000-0000-000000000001','task','Estimativa CAPEX operação regular 2027','Dir. Fin.',4,8,false,2),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0006-0000-0000-0000-000000000001','task','Projeção CAPEX expansão 2028–2030 (dragagem, armazéns)','Dir. Fin.',6,10,false,3),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0006-0000-0000-0000-000000000001','task','Levantamento linhas BNDES (FINEM, Fundo Clima)','Dir. Fin.',3,7,false,4),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0006-0000-0000-0000-000000000001','task','Verificação recursos federais SNPTA / PAC','Dir. Fin.',3,7,false,5),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0006-0000-0000-0000-000000000001','task','Avaliação PPP ou concessão parcial para armazéns / equipamentos','Dir. Fin.',5,10,false,6),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0006-0000-0000-0000-000000000001','task','Modelo econômico-financeiro do projeto (volumes 2026–2030)','Dir. Fin.',5,11,true,7),
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0006-0000-0000-0000-000000000001','marco','★ MARCO — Modelo financeiro entregue ao Gov. Estado / Investe Piauí',null,12,12,true,8);

-- Marco final
insert into tasks (project_id, frente_id, task_type, title, responsible, week_start, week_end, is_critical, sort_order) values
  ('aaaaaaaa-0000-0000-0000-000000000001','bbbb0001-0000-0000-0000-000000000001','marco','★ MARCO FINAL — Piloto 2026 operacionalmente viável: Go / No-Go',null,13,13,true,99);
