# Relatório técnico — Tarefa 003

**GOC: Beyond the Veil · Hikki Studio · Lab 02 · 0.2.0 · 01/12/2026**

A atualização parte de `main` em `5f687ee`, com o GitHub Pages da 0.1.1 verificado antes das alterações. O fluxo de recrutamento, os slots e as configurações continuam disponíveis.

## Entrega

VIGÍLIA pode ser iniciada pelo dossiê. A investigação tem preparação, locais com ações, entrevistas, caderno, comparação de registros, revisão de hipótese e fechamento provisório. Cada ação de campo tem custo explícito. Retomar diálogos e consultar registros preserva o relógio e evita duplicar efeitos. O caderno oferece sugestões opcionais.

O terminal adotou a paleta institucional azul e branca e separou os documentos das cenas narrativas. Hikki começa com 21 anos, Mity com 18 e Nicolas Azevedo aparece como Nick. As idades dos slots anteriores são preservadas. Os presets continuam editáveis.

O esquema 3 lê backups 1 e 2. A campanha em campo guarda local, diálogo, registros, hipótese e encaminhamento. A migração valida as revisões antes de gravar e mantém o banco anterior. A origem do navegador continua determinando acesso aos saves.

## Verificação

| Verificação | Resultado |
| --- | --- |
| `npm run build` e `npm test` | Build estático limpo e 11 testes de domínio aprovados. O projeto não possui lint configurado. |
| `npm run test:e2e` | Regressão Chromium no subdiretório Pages. Menu, três perfis nas suítes combinadas, criação, orientação, XP único, quatro abas, relatório, preferências, backup, conflito, arquivo truncado, recuperação de revisão e salvamento offline. |
| `npm run test:investigation` | Duas campanhas completas e distintas no Chromium. Recarga no diálogo, relógio, recusa, caderno, salvamento, restauração do arquivo baixado e recarga offline. Os testes de domínio também cobriram baixo atributo, assistência da equipe, revisão, resultados distintos e ausência de bloqueio. |
| `npm run test:update` com os dois builds anteriores | Campanhas geradas em navegador com os builds originais 0.1.0 e 0.1.1. Atualização no mesmo endereço, troca do cache, duas campanhas por origem histórica, backup exportado/importado e retomada offline após migração. |
| Layout e acessibilidade | Chromium headless, 320, 360, 390, 430 e 1024 CSS px, texto ampliado e teclado. Sem overflow horizontal nos fluxos automatizados e sem erros de console ou HTTP no fluxo exercitado. |
| Conteúdo público | Build limitado aos arquivos de produção. As artes aprovadas e o TXT de escopo ficaram fora do repositório e do artefato público. |

O ambiente de teste usou Chromium instalado e Playwright em `/opt/codex/cua_node/lib/node_modules/playwright`. Os builds legados vieram dos ZIPs entregues anteriormente. Consulte o README para reproduzir cada suíte.

## Pendências

Os seis originais são visíveis na conversa, mas seus arquivos não estavam montados no workspace durante a implementação. Esta entrega inclui o build público com retratos provisórios e o código para preparar a edição privada após receber os WebP como arquivos. A edição privada com os recortes definitivos aguarda os arquivos. A revisão física no Galaxy A05, o teclado virtual e a homologação do Lab 02 cabem ao diretor.

O Lab 03 aguarda autorização.
