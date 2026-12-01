# Arquitetura e persistência

| Área | Arquivos e responsabilidade |
| --- | --- |
| Conteúdo | `src/content/lab.js` reúne cenas, condições, opções, personagens, divisões e documentos com IDs estáveis. |
| Domínio | `src/core/domain.js` valida entrada, atributos, estado e referências narrativas. A função `act` calcula efeitos e transições. |
| Armazenamento | `src/storage/db.js` encapsula transações IndexedDB, preferências, recuperação e importação. |
| Exploração | `src/content/world.js` define mapas, portas, estações e réplicas. `src/core/world.js` valida movimento, colisões, proximidade e transições. `src/explore/` rasteriza ambientes sob demanda e liga os controles. |
| Interface | `src/ui/app.js`, `index.html` e `assets/main.css` renderizam navegação, formulários, diálogos e documentos. Interações levam ações ao domínio pela camada de armazenamento. |
| Build | `build.mjs` gera `dist/` e cria um service worker com lista de arquivos e cache nomeado pelo hash do conteúdo. |
| Testes | `tests/domain.test.js` e `tests/browser.cjs` verificam domínio e build servido. |

O motor valida referências, alcançabilidade, ciclos, condições, opções e saída explícita. Avançar requer o ID da cena atual. A transação carrega a revisão válida antes de aplicar a ação. Uma ação repetida com a mesma cena de origem deixa o estado na transição já persistida. A admissão fixa 20 XP e libera o terminal.

## Esquema de campanha versão 4

Banco IndexedDB `goc-lab01`, versão 1. A coleção `campaigns` usa UUID como chave. Uma linha guarda `{id,current,previous?}`. Cada revisão guarda `schema`, `id`, `created`, `updated`, `revision` e `state`. Datas são timestamps Unix em milissegundos. O carregamento escolhe a revisão válida de maior número. Linhas sem revisão válida ficam preservadas e são sinalizadas na interface. A revisão anterior é desconsiderada na exportação, que leva a revisão válida efetiva.

| Campo de estado | Representação |
| --- | --- |
| `character` | Nome, idade, gênero, codinome, retrato, origem, personalidade, divisão e seis atributos cuja soma é 28. |
| `character.profile` | ID estável `hikki`, `mity` ou `custom`. É independente de nome, gênero e retrato e permite condições de narrativa no grafo compartilhado. |
| `awakened` | Estado inicial reservado, sempre falso no Lab 01. |
| `scene`, `choice` | IDs narrativos e escolha coerente com a cena. A escolha começa nula. |
| `consulted` | Booleano verdadeiro após a primeira abertura de VIGÍLIA, a partir do terminal. |
| `day`, `time` | Dia 1, com início às 07:42 e avanço determinístico por ação de campo. |
| `rank`, `level`, `xp` | Recruta, nível 1. A admissão concede 20 XP uma vez, e marcos da investigação podem acrescentar XP. |
| `world` | Mapa, eixo X/Y, direção, interações casuais únicas e réplicas escolhidas. |
| `investigation` | Local, IDs de ações concluídas em ordem, diálogo aberto, hipótese/citações e resultado parcial. Evidências, relógio e XP são verificados contra os marcos. |
| `baseRelations`, `relations` | Relações com IDs de equipe e pontos derivados das ações confirmadas. A migração mapeia `lucas` para `nick`. |
| `resources` | Saúde, energia e estabilidade mental, inteiros entre 0 e 100 iniciados em 100. |

`preferences` guarda `{large,reduce}` separadamente. O rascunho temporário usa `sessionStorage`. Efeitos gravam após cada ação que altera estado. Salvar manualmente testa se a revisão ainda é atual e cria outra revisão com timestamp monotônico para o slot.

O backup atual leva `{format:"goc-lab01",version:4,slots,settings}`. O importador aceita as versões 1, 2 e 3. O limite é 5 MiB. A validação verifica consistência semântica, versão, IDs, tipos, referências e limites. A importação grava campanhas e preferências na mesma transação e resolve conflitos contra as chaves existentes naquele instante.

`readSlot` valida o save original antes de migrar. A versão 3 preserva progresso e relatório e recebe uma entrada segura no mapa associado. A versão 1 recebe o perfil `custom`; a versão 2 preserva o perfil. Idade, nome, atributos, progresso do recrutamento e consulta ao relatório são preservados. A migração se aplica às duas revisões antes da escolha da última válida. A primeira alteração confirmada grava as duas revisões válidas pelo mesmo commit IndexedDB. A versão física do banco permanece 1, com as mesmas coleções.

O motor de campo valida as ações por local, pré-requisitos e registros obtidos. As mudanças usam a revisão esperada pelo cliente para impedir efeitos duplicados após uma gravação concorrente. Consultar o caderno ou reler um diálogo mantém o relógio. Os IDs narrativos e de evidência são independentes da interface. O vínculo pessoal demonstrado na base deriva de uma interação única e é independente da confiança profissional herdada. As preferências globais incluem sugestões no caderno, movimento reduzido e entrada de texto ajustável. Rascunhos de prosa ainda não confirmados podem ser recuperados na mesma sessão. O save confirmado inclui o texto integral e é exportável.

O cache do service worker tem identificação por escopo e hash. O cliente sinaliza se um novo controlador toma posse, permitindo salvar antes de recarregar. A ativação remove caches obsoletos do mesmo caminho e pode remover o cache legado identificado por seu index naquele escopo. A UI só indica offline depois que o worker ativo controla a página e confirma todos os recursos do shell. A transição preserva o IndexedDB.

Um empacotamento Android futuro pode reutilizar o build estático num contêiner com origem estável, depois de validar instalação offline, arquivos de backup, navegação Voltar e acessibilidade em aparelho real. A assinatura do primeiro APK deverá usar uma identidade persistente definida pelo estúdio.
