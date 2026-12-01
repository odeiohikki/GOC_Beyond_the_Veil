# Relatório técnico — Tarefa 002

**GOC: Beyond the Veil · Hikki Studio · Lab 01 · 0.1.1 · 01/12/2026**

A implementação parte do histórico da 0.1.0, concluída em `2ef4c61`, e chega ao código validado em `2e0f190`. A configuração de Pages está no commit `0979284`. O relatório acompanha a entrega na branch `main` do repositório oficial.

## Alterações

A seleção de Hikki, Mity ou Personalizado precede as cinco etapas anteriores. Os presets preservam edição independente dos campos. A troca de perfil após editar pede confirmação. O perfil fica registrado por ID, e o recrutamento mantém o grafo compartilhado e os dois caminhos. A Mity tem passado desconhecido e personalidade a definir no preset provisório editável. O Lab 05 aparece como **Poderes anômalos** no planejamento.

A UI mantém PT-BR, texto ampliado, redução de movimento, navegação por teclado e alvos de toque. As opções de aparência têm descrições, imagens locais com dimensões e fallback, e erros de validação anunciados. Entradas do jogador são exibidas como texto. O build público usa dois retratos originais provisórios. O ZIP privado inclui as referências aprovadas convertidas para WebP de 559 × 768 px, sem recorte. Os PNGs e os WebPs de referência ficaram fora do Git público.

O esquema de campanha e backup passou para a versão 2. O banco, as chaves e as preferências foram preservados. Saves versão 1 são validados e migrados para perfil Personalizado, sem inferência por nome, com persistência transacional na próxima alteração confirmada. O cache depende do caminho e do hash do shell, e o indicador offline aguarda confirmação de todos os recursos.

## Testes executados

| Comando ou cenário | Resultado |
| --- | --- |
| `npm test` | Oito testes passaram, incluindo os seis de regressão, presets, independência dos campos, ambos os caminhos por perfil, validação e migração de save v1. |
| `npm run build` | Build público com 17 arquivos e 109.261 bytes antes da compactação. |
| `node build.mjs --private-art /tmp/goc-art-private` | Build privado com 19 arquivos e 247.948 bytes antes da compactação. |
| `npm run test:e2e` com `GOC_URL=http://127.0.0.1:3001/GOC_Beyond_the_Veil/` e `GOC_URL=http://127.0.0.1:3002/` | Regressão do build de produção passou no Chromium 156 headless em subdiretório e na raiz. Incluiu abertura, invalidação de atributos, retomada, duas escolhas, 20 XP, quatro abas, relatório, backup real v2, conflitos, cancelamento, JSON inválido, recuperação de revisão e recarga offline. Sem erros de console ou de rede no fluxo. |
| `GOC_LEGACY_BUILD=/tmp/goc-legacy-build/dist GOC_PRIVATE_BUILD=/workspace/goc-v011/dist-private npm run test:update` | Atualização real de 0.1.0 para 0.1.1 no mesmo endereço, com troca do cache e dois slots produzidos pela versão antiga. Comparou o arquivo baixado e restaurado v1 com a exportação v2 e confirmou retomada da cena, preferências e gravação offline. |
| Jornadas e acessibilidade em Chromium | Seis combinações de perfil e escolha, troca cancelada e confirmada, caracteres especiais, gênero independente do retrato, imagens públicas e privadas carregadas, escopo do service worker, teclado e texto grande sem rolagem horizontal entre 320 e 1024 CSS px. Oito slots no teste de atualização, sem erros de console ou HTTP 4xx/5xx no fluxo. |

Os testes de navegador usaram `PLAYWRIGHT_MODULE=/opt/codex/cua_node/lib/node_modules/playwright` e `CHROMIUM_PATH=/usr/bin/chromium`. Na raiz local, três contextos limpos mediram 308, 221 e 182 ms entre iniciar a navegação e exibir o botão de entrada. A versão 0.1.0 do teste de atualização foi extraída do ZIP anexado à Tarefa 002.

## Publicação e pendências

O envio à branch `main` foi confirmado. O job `build` do GitHub Actions executou os testes e enviou o artefato `dist`. O job `deploy` recebeu 404 ao consultar o site Pages em `actions/configure-pages`. A credencial de integração recebeu HTTP 403 ao tentar habilitar Pages, inclusive após o envio de `main`. O endereço esperado do jogo respondeu HTTP 404. [Execução do GitHub Actions](https://github.com/odeiohikki/GOC_Beyond_the_Veil/actions/runs/46705544022)

O proprietário precisa escolher **GitHub Actions** em **Settings → Pages → Build and deployment → Source** e executar novamente o workflow. O procedimento e a recuperação de versão estão em [Publicação](PUBLICACAO.md).

O ZIP privado contém o código-fonte, o build público, o build privado e os dois WebPs aprovados para revisão. O README orienta como servir cada build e importar backups ao mudar de origem.

Permanecem pendentes a validação física no Galaxy A05, as permissões de publicação das ilustrações e a confirmação do consentimento da pessoa que inspirou Mity. A homologação final cabe ao diretor. O Lab 02 aguarda aprovação.
