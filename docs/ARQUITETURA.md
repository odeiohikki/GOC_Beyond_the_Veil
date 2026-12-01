# Arquitetura e persistência

| Área | Arquivos e responsabilidade |
| --- | --- |
| Conteúdo | `src/content/lab.js` reúne cenas, condições, opções, personagens, divisões e documentos com IDs estáveis. |
| Domínio | `src/core/domain.js` valida entrada, atributos, estado e referências narrativas. A função `act` calcula efeitos e transições. |
| Armazenamento | `src/storage/db.js` encapsula transações IndexedDB, preferências, recuperação e importação. |
| Interface | `src/ui/app.js`, `index.html` e `assets/main.css` renderizam navegação, formulários, diálogos e documentos. Interações levam ações ao domínio pela camada de armazenamento. |
| Build | `build.mjs` gera `dist/` e cria um service worker com lista de arquivos e cache nomeado pelo hash do conteúdo. |
| Testes | `tests/domain.test.js` e `tests/browser.cjs` verificam domínio e build servido. |

O motor valida referências, alcançabilidade, ciclos, condições, opções e saída explícita. Avançar requer o ID da cena atual. A transação carrega a revisão válida antes de aplicar a ação. Uma ação repetida com a mesma cena de origem deixa o estado na transição já persistida. A admissão fixa 20 XP e libera o terminal.

## Esquema versão 1

Banco IndexedDB `goc-lab01`, versão 1. A coleção `campaigns` usa UUID como chave. Uma linha guarda `{id,current,previous?}`. Cada revisão guarda `schema`, `id`, `created`, `updated`, `revision` e `state`. Datas são timestamps Unix em milissegundos. O carregamento escolhe a revisão válida de maior número. Linhas sem revisão válida ficam preservadas e são sinalizadas na interface. A revisão anterior é desconsiderada na exportação, que leva a revisão válida efetiva.

| Campo de estado | Representação |
| --- | --- |
| `character` | Nome, idade, gênero, codinome, retrato, origem, personalidade, divisão e seis atributos cuja soma é 28. |
| `scene`, `choice` | IDs narrativos e escolha coerente com a cena. A escolha começa nula. |
| `consulted` | Booleano verdadeiro após a primeira abertura de VIGÍLIA, a partir do terminal. |
| `day`, `time` | Dia 1 e 07:42 durante o Lab. |
| `rank`, `level`, `xp` | Recruta, nível 1 e 0 ou 20 XP conforme a admissão. |
| `resources` | Saúde, energia e estabilidade mental, inteiros entre 0 e 100 iniciados em 100. |

`preferences` guarda `{large,reduce}` separadamente. O rascunho temporário usa `sessionStorage`. Efeitos gravam após cada ação que altera estado. Salvar manualmente testa se a revisão ainda é atual e cria outra revisão com timestamp monotônico para o slot.

O backup leva `{format:"goc-lab01",version:1,slots,settings}`. O limite é 5 MiB. A validação verifica consistência semântica, versão, IDs, tipos, referências e limites. Campos extras são tolerados pela versão atual. O backup local é um formato editável, sem assinatura ou autenticação. A importação grava campanhas e preferências na mesma transação e resolve conflitos contra as chaves existentes naquele instante. O ponto de migração é `readSlot`. Como a versão 1 é a primeira, versões desconhecidas são rejeitadas e ainda não há fixture de migração anterior.

O service worker guarda o shell e seus recursos estáticos. A ativação descarta versões de cache com o prefixo próprio. O banco de campanhas é independente desse cache.

Um empacotamento Android futuro pode reutilizar o build estático num contêiner com origem estável, depois de validar instalação offline, arquivos de backup, navegação Voltar e acessibilidade em aparelho real. A assinatura do primeiro APK deverá usar uma identidade persistente definida pelo estúdio.
