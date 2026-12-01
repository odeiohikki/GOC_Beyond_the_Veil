# Relatório técnico — Tarefa 004

**GOC: Beyond the Veil · Hikki Studio · Lab 02 · 0.2.1**

Base oficial `4d25336`, com o deploy anterior em sucesso. Implementação validada a partir do commit `b0d037c`. A entrega mantém o Lab 02 em homologação.

## Entrega

A base e o hospital agora são ambientes 2D exploráveis, ligados por portas. O terminal permanece na central, e a pausa concentra ficha, equipe, configurações e gravação manual. Interações no cenário variam de falas breves a conversas e cenas com retratos. O tempo continua narrativo e avança apenas nas ações relevantes. O caderno admite filtro, histórico e hipótese escrita, tanto própria como complementar.

A prosa tem limite explícito de 2.000 unidades UTF-16 e é renderizada como texto. O relatório a preserva integralmente. A avaliação automática se limita aos registros, às categorias declaradas e ao encaminhamento. O schema 4 lê os backups anteriores e mantém posições seguras, progresso e relatórios. A relação pessoal de demonstração e a confiança profissional são independentes.

## Verificação

- `npm run build`, `npm test`, `node --check` nos módulos e `git diff --check`. Dezesseis testes de domínio. O projeto não tem lint configurado.
- `npm run test:e2e`. Regressão em Chromium no subdiretório usado por Pages. Criação, recrutamento, 20 XP único, terminal físico, equipe, ficha, slots, backup baixado/restaurado, cancelamento, conflitos, corrupção, recuperação e recarga offline.
- `npm run test:investigation`. Duas rotas físicas de ponta a ponta, com decisões distintas, toque cancelado, perda de foco, recarga no campo e em diálogo, hipótese Unicode, relatório, restauração e recarga offline. Fullscreen sem API recebeu fallback. Horizontal 640×360, 740×360 e 800×360, desktop, retrato entre 320 e 430 CSS px e viewport reduzido para simular espaço de teclado. Nenhum erro de console nos fluxos aprovados.
- `npm run test:update` com os builds originais 0.1.0, 0.1.1 e 0.2.0. Duas campanhas geradas por execução, troca de cache e importação de backups reais. A 0.2.0 incluiu uma investigação parcial e uma concluída. Presets e os dois caminhos do recrutamento foram repetidos em cada suíte de atualização.
- Contraste calculado para texto principal nos painéis, texto de ação e texto do HUD entre 6,39:1 e 15,66:1. A revisão visual usou capturas horizontais do menu, base, interação, diálogo, caderno vazio e relatório vazio.

Os testes de navegador usaram Chromium instalado e Playwright em `/opt/codex/cua_node/lib/node_modules/playwright`. As suítes foram servidas na máquina local em `/GOC_Beyond_the_Veil/`. Os builds históricos foram extraídos dos ZIPs entregues. Os comandos estão no README.

## Desempenho

Build público de 186.072 bytes em 25 arquivos antes da compactação. Os 11 arquivos de `assets/` somam 68.533 bytes. A arte dos mapas é rasterizada sob demanda pelo Canvas 2D e reutiliza até três camadas de ambiente.

`npm run test:performance` mediu o Chromium headless com viewport móvel 740×360, DPR 2, CPU limitada a 4× via CDP e servidor local. Em 3,2 segundos, com movimento, foram coletados 193 intervalos, com 60 FPS médios, mediana de 16,7 ms e p95 de 16,8 ms. A abertura ficou disponível em 561,3 ms na amostra. A heap JavaScript indicada pelo CDP foi de 3,1 MiB. São medidas do ambiente de emulação. O uso total de memória e o desempenho físico no Galaxy A05 aguardam teste.

## Pendências

O HTML do Protótipo F e os seis arquivos definitivos da Tarefa 003 não estavam montados. O comportamento aprovado foi reconstruído a partir do TXT. O build público usa pixel art original no mundo e retratos de diálogo provisórios. A edição privada com recortes definitivos depende da transferência dos WebP como arquivos. O pacote inclui o procedimento de preparação privada. Nenhuma ficha, referência incorporada ou TXT de escopo foi publicada.

A direção artística, orientação horizontal, teclado físico em dispositivo, backup e offline no Galaxy A05 aguardam homologação. O áudio foi deixado fora desta entrega. Os testes do Lab 02 não iniciam o Lab 03.
