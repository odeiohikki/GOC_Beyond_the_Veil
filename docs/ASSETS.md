# Recursos e licenças

| Recurso | Origem, autoria e situação de licença |
| --- | --- |
| `assets/cover.webp` | Ilustração raster original criada pelo Codex para o protótipo da Hikki Studio. Integra a edição pública CC BY-SA 3.0. |
| `assets/hospital.webp` | Ilustração raster original do hospital criada pelo Codex para o protótipo da Hikki Studio. Integra a edição pública CC BY-SA 3.0. |
| `assets/room.webp` | Ilustração raster original da sala operacional criada pelo Codex para o protótipo da Hikki Studio. Integra a edição pública CC BY-SA 3.0. |
| `assets/{ardosia,musgo,cobre,violeta}.webp` | Quatro avatares geométricos provisórios criados pelo Codex para o protótipo da Hikki Studio, compartilhados entre criação e equipe. Integra a edição pública CC BY-SA 3.0. |
| `assets/mark.png` | Emblema raster original do terminal criado pelo Codex para o protótipo da Hikki Studio. Integra a edição pública CC BY-SA 3.0. |
| `assets/hikki.webp`, `assets/mity.webp` | Retratos geométricos originais do protótipo, criados pelo Codex para a Hikki Studio. São substitutos públicos sinalizados na seleção e parte da edição pública CC BY-SA 3.0. |
| Seis artes aprovadas | Referências fornecidas pelo diretor na conversa. A edição pública usa avatares provisórios da Hikki Studio. As referências e seus recortes são de uso privado até verificação da autoria, emblemas, licenças e consentimento aplicável. |
| Tipografia | Pilhas nativas `system-ui` e `ui-monospace`. Cada aparelho usa as fontes instaladas e licenciadas pelo respectivo sistema. O pacote não redistribui fontes. |
| Ícones de controle | Caracteres Unicode desenhados pelas fontes do sistema. |
| Áudio | Nenhum arquivo de áudio integra esta versão. |

O material derivado da SCP Wiki e as atribuições estão registrados em [Lore e fontes](LORE.md).


## Preparar uma edição privada

Reúna os seis WebP em uma pasta privada com os nomes `hikki.webp`, `mity.webp`, `nick.webp`, `akemi.webp`, `helena.webp` e `dante.webp`. Com Python 3 e Pillow, execute:

```sh
python3 tools/crop-private-art.py /pasta/privada/originais /pasta/privada/recortes
node build.mjs --private-art /pasta/privada/recortes
```

O script produz recortes de identificação e de diálogo, mantendo proporção e excluindo os painéis das fichas. Revise cada recorte visualmente antes de distribuir a edição privada. A publicação futura requer autorização verificável para o arquivo específico, revisão dos créditos e inclusão explícita da variante autorizada no build público. O GitHub Actions publica apenas `dist/`.

A exploração da v0.2.1 usa pixel art original desenhada em Canvas, criada para a Hikki Studio e distribuída na edição pública com CC BY-SA 3.0. O protagonista personalizado segue as paletas dos avatares disponíveis. Retratos de diálogo públicos permanecem provisórios. O Protótipo F e as fichas aprovadas ficam fora do repositório, do build e dos caches públicos. A rotina de recorte privado continua documentada acima.
