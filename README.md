# GOC: Beyond the Veil

**Hikki Studio · Lab 01 — Terminal operacional · 0.1.1**

Escolha Hikki, Mity ou Personalizado e crie uma credencial editável, participe da orientação com Helena Voss e sua equipe e consulte o relatório VIGÍLIA. O encerramento do Lab aparece ao final do relatório.

## Rodar o build

Extraia o ZIP. Com Python 3 instalado, abra um terminal no diretório extraído e execute:

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

Abra `http://127.0.0.1:3000/` em um navegador moderno. Use o servidor HTTP, pois módulos e cache offline dependem da origem. A primeira visita precisa alcançar o servidor. Espere pela mensagem **Offline pronto** nas configurações antes de testar sem rede. O navegador pode remover o cache e os dados locais de acordo com suas políticas.

## Acesso no celular

Use a URL confirmada do GitHub Pages, quando houver um deploy concluído. Abra o link no Chrome Android e espere pela indicação de cache pronto. A configuração e a verificação estão descritas em [Publicação](docs/PUBLICACAO.md).

Para testar pela rede local, conecte o computador e o celular ao mesmo Wi‑Fi. Rode no computador:

```sh
python3 -m http.server 3000 --bind 0.0.0.0 --directory dist
```

No celular, use `http://IP-DO-COMPUTADOR:3000/`, substituindo o endereço pelo IP local do computador. O firewall precisa permitir a conexão nessa porta. O endereço `localhost` no celular aponta para o próprio celular. Acesso por IP local via HTTP permite jogar com o servidor acessível, mas o service worker requer HTTPS confiável ou localhost. Para validar modo avião no celular, use uma origem HTTPS acessível no dispositivo.

## Desenvolver e testar a partir do código-fonte

Requisitos de desenvolvimento: Node.js 24+, npm e Python 3. O jogo e o build usam módulos nativos e dispensam instalação de dependências. Execute na raiz:

```sh
npm run dev
npm test
npm run build
npm run serve
```

`npm run dev` gera e serve o build estático. Depois de editar o código, execute `npm run build` novamente e recarregue a página. `npm run serve` serve o build existente. Os dois servidores usam a mesma porta, então execute apenas um de cada vez.

Para repetir o E2E em uma máquina com acesso aos pacotes, instale Playwright fora da árvore do jogo e prepare o Chromium:

```sh
npm install --prefix /tmp/goc-e2e playwright
/tmp/goc-e2e/node_modules/.bin/playwright install chromium
PLAYWRIGHT_MODULE=/tmp/goc-e2e/node_modules/playwright npm run test:e2e
```

Mantenha `npm run serve` rodando. `CHROMIUM_PATH` permite usar um Chromium já instalado e `GOC_URL` permite indicar outra origem de produção para os testes.

O teste de atualização usa o build 0.1.0 original e pode verificar também as artes da edição privada:

```sh
GOC_LEGACY_BUILD=/caminho/para/v0.1.0/dist GOC_PRIVATE_BUILD="$PWD/dist-private" \
  PLAYWRIGHT_MODULE=/tmp/goc-e2e/node_modules/playwright npm run test:update
```

Na edição privada do ZIP, sirva `dist-private/` no lugar de `dist/` para ver as ilustrações aprovadas. O build público padrão usa substitutos. Para reconstruir a edição privada, execute `node build.mjs --private-art /caminho/para/arte-privada` com as duas cópias WebP incluídas separadamente no ZIP privado.

## Campanhas e backup

O jogo salva após confirmar a credencial, avançar na orientação ou abrir VIGÍLIA pela primeira vez. Use **Salvar agora** no painel para gravar manualmente. O rascunho de criação é da sessão da aba e pode ser retomado após recarga. Campanhas confirmadas continuam disponíveis após fechar e reabrir o navegador com o mesmo perfil e a mesma origem.

Use **Configurações → Exportar backup** e confirme que o arquivo chegou à pasta de downloads. Para restaurar, selecione o JSON em **Importar backup** e revise a confirmação. O importador faz cópias dos IDs em conflito e aplica as preferências globais do arquivo. Backups 0.1.0 e 0.1.1 podem ser importados. Para passar de localhost para Pages, exporte na origem antiga e importe na nova. Porta, domínio e protocolo fazem parte da origem. Excluir dados de navegação pode apagar campanhas e cache.

- [Relatório técnico](docs/RELATORIO.md)
- [Arquitetura e esquema de save](docs/ARQUITETURA.md)
- [Lore e fontes](docs/LORE.md)
- [Recursos visuais e licenças](docs/ASSETS.md)
- [Checklist e questionário](docs/HOMOLOGACAO.md)

- [Publicação e recuperação de deploy](docs/PUBLICACAO.md)
- [Planejamento](docs/PLANEJAMENTO.md)
