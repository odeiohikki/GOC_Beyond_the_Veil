# Relatório técnico — Lab 01

**GOC: Beyond the Veil · Hikki Studio · 0.1.0 · 01/12/2026**

Commit do código e testes: `cb2c0d07298720281fc4066ff651244d890358a6`. O commit seguinte registra o relatório. As mudanças foram gravadas em um Git local neste workspace.

O build estático tem **93116 bytes em 15 arquivos**, somando os arquivos de `dist/` antes da compactação. O ZIP de entrega inclui a distribuição, o código-fonte, os testes e os documentos.

## Entrega

Abertura pulável e menu, criação de credencial em cinco etapas, orientação ramificada com quatro companheiros, terminal com Início, Missões, Social e Operativo, relatório VIGÍLIA e introdução institucional. A abertura de VIGÍLIA registra a consulta. A batalha, a investigação e o resultado da operação estão fora desta entrega.

HTML semântico, CSS e módulos JavaScript mantêm o build leve e permitem servir e jogar sem dependências de runtime. Ilustrações raster e retratos geométricos são provisórios. O IndexedDB permite escrita transacional, slots expansíveis e uma revisão anterior recuperável. A exportação usa JSON baixável. O cache do service worker foi separado dos saves para preservar o banco em atualizações. Aplicam-se as escolhas experimentais da Tarefa 001 para idade inicial, atributos, patente, XP e relógio narrativo.

## Verificação executada

| Comando ou cenário | Resultado observado |
| --- | --- |
| `npm run build` | Geração do build e do manifesto interno do service worker concluída. |
| `npm test` | Seis testes do domínio passaram. Cobertura de criação inválida, orçamento e limites, recursos, grafo e ramificações, idempotência, versão, seleção do último slot e cópias de backup. |
| `npm run serve -- --bind 0.0.0.0` | Resposta HTTP local verificada na porta 3000. |
| `PLAYWRIGHT_MODULE=/opt/codex/cua_node/lib/node_modules/playwright CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e` | Passou em Chromium 156 headless contra o build de produção. Fluxos de escolha distintos, recarga no diálogo, 20 XP sem duplicação, quatro abas, documentos, retorno por histórico, teclado, preferências, salvamento e encerramento/reabertura do navegador. |
| Backup em navegador | Dois slots exportados para arquivo real. Importação em perfil limpo e comparação integral do JSON reexportado. JSON truncado e cancelamento preservaram os dados. Conflitos criaram cópias e exclusão confirmou um slot. |
| Recuperação | Corrupção simulada na revisão atual após um save manual. A recarga recuperou a revisão anterior válida e sinalizou a recuperação. |
| Offline | Instalação do cache e controle pelo service worker, rede desativada no Chromium, recarga, salvamento local e abertura de VIGÍLIA. |
| Layout e acessibilidade | Teclado na entrada e texto grande persistente. Quatro abas sem rolagem horizontal a 320, 360, 390, 430, 768 e 1024 CSS px. Captura do painel a 360 px revisada. Zero erros de console e exceções no E2E. |

Tempos da abertura em três contextos limpos de Chromium no Cloud, medidos de antes de `page.goto` até o botão inicial visível: **295, 255 e 215 ms**. O servidor estava na mesma máquina. Os números cobrem a abertura disponível para interação e variam conforme CPU, navegador e rede.

## Pendências e limitações

O Galaxy A05 físico, o teclado virtual e o desempenho em condições reais ainda precisam de validação do diretor. O layout e o offline foram verificados em Chromium. O tamanho e o tempo de carga registrados caracterizam apenas o ambiente de teste. A porta de prévia foi configurada pelo Cloud e o servidor respondeu localmente. A URL autenticada não pôde ser confirmada externamente durante a entrega, por isso o ZIP é o meio de distribuição desta versão.

A versão 1 é o primeiro esquema de persistência. Foram testadas rejeições de formatos desconhecidos; não há dados de uma versão anterior para migrar. A revisão de licença da futura edição pública e a decisão de arte definitiva seguem pendentes.

O checklist de avaliação e o questionário estão em [Homologação](HOMOLOGACAO.md). A homologação cabe ao diretor. O Lab 02 aguarda aprovação.
