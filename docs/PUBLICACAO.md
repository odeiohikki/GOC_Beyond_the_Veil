# Publicação no GitHub Pages

O workflow [GitHub Pages](../.github/workflows/pages.yml) executa os testes de domínio, gera o build público e publica apenas `dist/`. Está configurado para a branch padrão `main` do repositório oficial.

Se Pages ainda estiver desativado, o proprietário do repositório pode habilitar o workflow:

1. Abra **Settings → Pages** no repositório e selecione **GitHub Actions** em **Build and deployment → Source**.
2. Abra **Actions → GitHub Pages → Run workflow**, selecione `main` e execute o workflow. Se o GitHub solicitar, habilite Actions em **Settings → Actions → General**.
3. Aguarde a conclusão do job `deploy`. Abra a URL informada pelo ambiente `github-pages` no navegador e confira a versão na tela inicial. A URL esperada é `https://odeiohikki.github.io/GOC_Beyond_the_Veil/`.

Para atualizar, envie o próximo commit a `main`. Para recuperar uma versão compatível anterior, faça um novo commit que reverta o código defeituoso, mantenha o workflow e aguarde outro deploy. Evite voltar para um build anterior após gravar campanhas no esquema 3. A versão anterior pode não reconhecer o estado de investigação. Mantenha o mesmo endereço e preserve os dados do site. Antes de uma recuperação, exporte um backup quando possível e confira a compatibilidade do leitor com o esquema usado nas campanhas.

O pacote privado e o diretório `dist-private/` são para revisão privada. O workflow usa os retratos provisórios distribuídos em `assets/`.
