# Portfólio — Leandro Oliveira

## Um portfólio também é um ~~produto~~ experimento.

Quando decidi reprojetar este portfólio, já assinava o ChatGPT. Aproveitei o projeto para experimentar em quais tarefas de design ele poderia me ajudar.

Nesse tempo de transformação dos processos de trabalho mediados pelo computador, decidi usar o meu próprio portfólio como um experimento dos limites da inteligência artificial na construção de interfaces e apresentação de conteúdo. Tentei fazer o máximo possível usando apenas inteligência artificial, conversando com ChatGPT. Seria possível criar um produto apenas com uma conversa? Não.

É possível utilizar a ia para acelerar processos que você já seria capaz de fazer, e assim, o limite da produtividade se torna a sua capacidade de planejar e revisar o que foi gerado pela inteligência artificial. Mas ao dar as costas por um momento, ao deixar alguma coisa passar, ao confiar na inteligência artificial, as surpresas aparecem. Mesmo aquilo que parece estável e já realizado ainda é contexto pra IA e passível de mudanças invisíveis pra um usuário desatento. Alguns problemas menores eu simplesmente deixei passar, até para revelar a quem usar esse portfólio que esse não pode ser considerado um produto pleno, isso aqui é um experimento.

O maior aprendizado pra mim nesse processo é a relevância da compartimentalização das tarefas e a separação entre o que eu faço e o que a IA faz. Ainda não é possível abrir mão de corrigir manualmente o que a IA executa, mesmo quando o projeto já aparece mais maduro. Por outro lado oferecer um contexto apropriado para a IA traz resultados melhores, especialmente quando trabalhamos com boas referências visuais: um esboço rápido é capaz de transformar os resultados da IA drasticamente.

## Sobre o site

Portfólio de concepção e arquitetura funcional de sistemas digitais com home e cases de Datacare, SEBRAE, Sinapse Finance, Cervello BPMS, Iconatus (CAP) e evolução do portfólio. Site estático e responsivo em português brasileiro; inglês temporariamente suspenso.

## Ferramentas utilizadas

- HTML5, CSS3 e JavaScript puro, sem frameworks. Um gerador Python monta os cases e os temas da home a partir dos arquivos de conteúdo; a hospedagem serve os HTMLs prontos.
- OpenAI Codex (aplicativo desktop), com assistência do modelo de IA **GPT-6** nesta sessão de desenvolvimento.
- Navegador integrado do Codex para revisão visual e verificações de responsividade.
- Python 3.11+ para geração, servidor local e verificações; não é necessário no site publicado.
- Ícones SVG Lucide (ISC) na abertura e WhatsApp do Simple Icons 16.0.0 (CC0).

## Visualizar localmente

Na raiz do projeto:

```sh
python3 -m http.server 8000
```

Abra [localhost:8000](http://localhost:8000/).

A versão inglesa está temporariamente suspensa. As rotas `/en/` e `/en/projects/` estão desabilitadas, e o seletor de idioma foi removido.

## Atualizar conteúdo e traduções

Para escrever ou revisar um case, consulte o [guia de estilo dos cases](GUIA_DE_ESTILO.md).

Edite `themes/content.json` para a apresentação da home e `projects/<case>/content.md` para os textos dos cases e seus cards. Execute `python3 scripts/build_site.py` para atualizar todas as páginas. Não edite os HTMLs gerados. Consulte o [guia de edição](EDITAR_CONTEUDO.md) para exemplos e prévia local.

Requer Python 3.11 ou mais recente; não há pacotes adicionais para instalar. O catálogo de traduções está congelado; `scripts/build_locales.py` não gera nem modifica arquivos enquanto `ENGLISH_ENABLED = False`.

Os HTMLs ingleses anteriores estão preservados em `translations/suspended-en/`, com extensão `.html.disabled`. Para retomar o inglês, restaure esses arquivos em `en/`, reative o gerador, restaure os seletores de idioma nas páginas portuguesas e revise o catálogo antes de gerar as páginas.

Confira a suspensão com `python3 scripts/test_locales.py`.

## Referência e manutenção

Consulte [DOCUMENTACAO.md](DOCUMENTACAO.md) para estrutura, conteúdo, decisões visuais, manutenção e pendências. O histórico de revisão está em [design-qa.md](design-qa.md).

## Publicação enxuta no GitHub Pages

`bash scripts/prepare_publish.sh` prepara `dist/` copiando os HTMLs prontos,
CSS, JavaScript e imagens de `assets/`, `public/`, `projects/` e dos temas.
Antes da cópia, gera e verifica todas as páginas com `python3 scripts/build_site.py` e `--check`. Erros de conteúdo, imagens ou links interrompem a preparação.
A cada carregamento, a home sorteia um tema. Consulte [a manutenção dos temas](themes/README.md) para editar ou incluir uma apresentação.
A pasta é recriada a cada execução e não é versionada.

Capturas de revisão continuam em `review-screenshots/`; referências, documentação,
scripts, traduções suspensas, PDF de apresentação e arquivos temporários também
permanecem no repositório, mas ficam fora da publicação. As imagens da timeline
em `public/` são conteúdo do site e continuam publicadas.

O workflow `.github/workflows/pages.yml` publica somente `dist/`. Para ativá-lo,
envie os arquivos ao GitHub e selecione **Settings → Pages → Source → GitHub Actions**
em vez da publicação direta da branch. Depois execute **Publish static portfolio**
na aba Actions se necessário. A configuração atual não é alterada por preparar
os arquivos localmente. Domínio personalizado não está configurado.

## Rodapé compartilhado

O rodapé compacto dos cases tem uma única fonte em `templates/footer.html`, com estilos em `css/cases/footer.css`.
O template preserva o botão de WhatsApp, a frase caligráfica e a assinatura.
As traduções usam o catálogo existente; os caminhos de imagens são calculados
para cada página. O HTML é gerado previamente, sem framework ou carregamento
adicional no navegador.

```sh
python3 scripts/build_footer.py
python3 scripts/build_footer.py --check
```

O segundo comando falha se algum rodapé divergir do template. A geração de
idiomas também aplica o template antes de traduzir. O comando independente
permite atualizar apenas os rodapés sem regenerar o conteúdo dos cases.
Páginas sem rodapé, como a timeline visual, continuam sem ele.

As capturas em `review-screenshots/footer/` registram a referência visual em
1440 e 390 px, em português e inglês, na home e em um case. Ao alterar estilos
compartilhados, compare o resultado com essas referências: botão e frase na mesma
linha no desktop, empilhados no celular, assinatura logo abaixo. As fontes
caligráficas são do sistema; a comparação deve usar o mesmo navegador e sistema
operacional. O template evita divergência de conteúdo, mas a revisão visual ainda
é necessária para mudanças em CSS ou fontes.

## Escopo de manutenção

O Sinapse Finance está temporariamente oculto da home e não deve ser revisado ou reexibido sem pedido explícito do autor. O PDF de apresentação também só deve ser atualizado sob solicitação explícita, independentemente de mudanças no site. Essas regras estão em [AGENTS.md](AGENTS.md) e no [guia de edição](EDITAR_CONTEUDO.md).
