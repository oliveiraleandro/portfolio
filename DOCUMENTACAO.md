# Documentação do portfólio

Posicionamento editorial atualizado em 30/11/2026. O inglês permanece suspenso. Registros antigos de `design-qa.md` são históricos e podem descrever situações já resolvidas.

## Objetivo e escopo

Portfólio de concepção e arquitetura funcional de sistemas digitais de Leandro Oliveira, publicado em português brasileiro, com interfaces reais e narrativa sobre problemas, decisões e aprendizados. A implementação publicada é estática: HTML e CSS, com JavaScript pequeno para o contato WhatsApp e preservação de âncoras na troca de idioma. Um gerador Python 3.11+ produz os cases e a home a partir das fontes editoriais, sem framework, dependências externas ou backend. O inglês está suspenso.

As referências orientam a direção de arte, sem exigir reprodução pixel a pixel. Prioridades: composição editorial, espaço em branco, tipografia forte, interfaces em grande escala, recortes intencionais e mobile em uma coluna. As alterações visuais devem priorizar CSS e preservar os assets originais.

## Páginas e arquivos

| Caminho | Finalidade |
| --- | --- |
| `index.html` | Home, apresentação, quatro projetos e contato |
| `projects/sebrae/index.html` | Case de digitalização da avaliação de ecossistemas de inovação |
| `projects/sinapse/index.html` | Case de automações financeiras e formulários |
| `projects/cervello/index.html` | Case de parametrização e sistematização de plataforma corporativa |
| `projects/iconatus/index.html` | Case CAP, plataforma imobiliária desktop e mobile |
| `projects/*/content.md` | Fonte editorial dos cases e dos cards da home (Markdown com campos TOML) |
| `projects/*/images/` | Screenshots originais dos projetos |
| `projects/*/logo.*` | Logos fornecidos |
| `projects/common/icons/` | Ícones de princípios e WhatsApp |
| `css/` | Estilos dos projetos em `css/cases/`. Cada tema guarda seu CSS em `themes/<tema>/` |
| `js/contact.js` | Contato WhatsApp com obfuscação |
| `js/language.js` | Preserva a âncora ao trocar de idioma |
| `en/index.html` e `en/projects/*/index.html` | Cinco versões inglesas geradas |
| `translations/en-US.json` | Catálogo de textos originais e traduções inglesas |
| `scripts/build_locales.py` | Geração de versões inglesas, seletor e metadados de idioma |
| `scripts/test_locales.py` | Verificação de rotas, assets, âncoras e geração |
| `references/` | Referências visuais e orientações de arte |
| `review-screenshots/` | Capturas históricas de revisão |
| `design-qa.md` | Histórico de verificações e limitações |
| `.nojekyll` | Compatibilidade com publicação estática no GitHub Pages |

## Conteúdo editorial

Os seis cases são gerados a partir de `projects/*/content.md` e dos layouts em `templates/cases/`. `python3 scripts/build_site.py` gera os cases, os temas e a home, verificando campos obrigatórios, imagens, links e âncoras antes de escrever. `--check` verifica sem gravar. Os cards da home usam os dados dos cases; `themes/content.json` mantém a apresentação e a ordem. Veja [EDITAR_CONTEUDO.md](EDITAR_CONTEUDO.md). Os HTMLs são saídas geradas, nunca a fonte editorial. O inglês permanece suspenso.

Ao atualizar um case, revisar também título, descrição, metadados Open Graph e resumo na home, quando afetados. Preservar figuras relevantes, textos alternativos e legendas. Não inventar resultados ou apresentar números mostrados nas interfaces como métricas de impacto do trabalho.

## Idiomas e endereços

Os caminhos existentes continuam em português (`pt-BR`); as versões inglesas (`en-US`) ficam em `/en/` e `/en/projects/<case>/`. O seletor utiliza links reais para a página correspondente e funciona sem JavaScript. Com JavaScript, mantém a âncora da seção. Os links de início e próximo case preservam o idioma da página. Não há detecção automática, armazenamento de preferência ou redirecionamento: o endereço escolhido determina o idioma.

O gerador reutiliza a estrutura dos HTMLs portugueses e traduz textos, títulos, descrições, legendas, alternativas de imagens e rótulos de acessibilidade usando `translations/en-US.json`. A geração verifica a presença de todas as traduções antes de escrever. Também atualiza os seletores e metadados de idioma nas duas versões. CSS, JavaScript e imagens continuam compartilhados nos caminhos originais; textos dentro das capturas não foram alterados.

Após editar o conteúdo português ou a estrutura, atualizar o catálogo e executar `python3 scripts/build_locales.py`. Nunca editar `en/` diretamente. Executar `python3 scripts/build_locales.py --check` para detectar arquivos gerados desatualizados e `python3 scripts/test_locales.py` para verificar as rotas. A lista de páginas fica em `PAGES` no gerador e precisa ser ampliada ao adicionar um novo case.

As páginas incluem `lang`, links alternativos e metadados Open Graph de idioma. URLs canônicas e referências absolutas para publicação continuam dependendo da definição do domínio público.

## Organização dos estilos

A home carrega a folha do tema sorteado. As folhas de Ateliê ficam em `themes/atelie/`. As páginas de projeto carregam folhas de `css/cases/`. Cada área tem seu próprio `base.css` com reset, variáveis, tipografia, containers e controles, além de `header.css` e `footer.css`. As media queries ficam junto do componente.

| Arquivo | Responsabilidade |
| --- | --- |
| `themes/atelie/hero.css` | Abertura da home |
| `themes/atelie/projects.css` | Vitrine e lista de projetos da home |
| `css/cases/article.css` | Abertura, seções, figuras, galerias e navegação dos cases |
| `css/cases/datacare.css` | Ajustes específicos do case Datacare |
| `css/cases/evolution.css` | Timeline e título do case Evolução do Portfólio |

Os parâmetros `?v=...` nos links de estilos e em algumas imagens servem para renovar o cache da prévia. Quando uma mudança não aparecer, conferir o arquivo carregado e atualizar sua versão nas páginas afetadas.

## Decisões visuais da home

- Hero com screenshots de SEBRAE, Sinapse e Cervello; quatro faixas de projetos com imagens reais.
- Layout com texto e interfaces lado a lado no desktop, passando a uma coluna em telas menores.
- Interfaces ampliadas, com recortes contidos nas seções, sem sangramento para fora delas.
- Painéis suaves de fundo feitos com pseudo-elementos e cores de apoio de cada projeto.
- Numeração dos cases recuada em relação ao texto; links coloridos com seta Unicode `→`.
- Tags sem borda e com fundo semitransparente. Esse tratamento também está aplicado aos quatro cases, com as mesmas cores de projeto e opacidade de 7,5%, mantendo a quebra de linha das tags.
- Ícones Lucide na abertura com 24 × 24px: Route, Users Round e Chart No Axes Combined. SVGs inline com `stroke="currentColor"` herdam a cor do label; originais e licença em `projects/common/icons/`. Os três ícones anteriores foram removidos.
- Notas cursivas com SignPainter e alternativas do sistema (Snell Roundhand, Segoe Print, Bradley Hand e cursive). Story Script não foi incorporada; a aparência varia conforme as fontes disponíveis.

## Molduras e transparência das imagens

Cada área define a cor das molduras no seu `base.css`:

```css
--image-frame-color: rgb(255 255 255 / 0.15);
```

O valor atual representa branco com 15% de opacidade. Alterar essa variável atualiza as molduras da área; `--color-border` continua responsável por outras bordas da interface.

Nos cases, `.case .figure-image-link` aplica borda de 8px no desktop e 5px até 680px, raio de 16px (13px no mobile) e sombra `0 12px 32px rgb(31 50 78 / 0.1)`. O fundo da moldura é **transparente**. O fundo branco adicional foi removido porque se sobrepunha à borda e diminuía a transparência percebida. A regra intermediária `background-clip: padding-box` também foi removida, pois deixou de ser necessária.

Apesar do nome legado, `.figure-image-link` agora identifica um `div`, não um link. As 24 imagens dos cases não abrem ao clique direto. Links textuais “Abrir imagem completa” nas legendas de SEBRAE e Iconatus permanecem. As instruções para clicar na própria imagem foram removidas.

Na home, as molduras são aplicadas em `.hero-screen`, `.feature-screen` e `.art-sinapse img`, usando a mesma variável de cor. As galerias dos cases ainda têm painéis de fundo em `--color-surface`; esses painéis são distintos do fundo transparente da moldura.

## Imagens e comportamento responsivo

Preservar proporções e informar `width`, `height` e texto alternativo contextual. Imagens decorativas do hero têm alternativa vazia e ficam em um bloco oculto da árvore de acessibilidade. As figuras abaixo da abertura usam carregamento preguiçoso e decodificação assíncrona.

Os quatro modais da Sinapse receberam exports aproximadamente 2×: `image 5.png` (358 × 473), `image 6.png` (356 × 422), `image 7.png` (383 × 442) e `image 8.png` (680 × 617). Os atributos HTML foram atualizados. No case, os três modais são apresentados a até 240px de largura e o cálculo a até 510px, limitados pelo espaço disponível. Na home, a composição foi preservada com os novos arquivos.

No mobile da home, os modais de ferramenta e condição são ocultados para manter o foco no cálculo. Nos cases, galerias podem quebrar em linhas; a comparação da Cervello passa a uma coluna. Algumas imagens longas de Iconatus têm recorte por altura máxima (780px, ou 620px no mobile), com acesso à imagem completa pela legenda.

## Contato WhatsApp

Home e quatro cases têm botão com ícone local de 20 × 20px. O SVG de WhatsApp veio do Simple Icons 16.0.0 (CC0); os ícones da abertura foram substituídos pelos Lucide (ISC).

`js/contact.js` reconstrói o destino a partir de uma sequência codificada com XOR somente ao clicar e navega para `wa.me`. O telefone não deve ser acrescentado em texto puro aos arquivos de apresentação ou a esta documentação. A obfuscação reduz coleta estática, mas não impede recuperação por bots capazes de analisar ou executar JavaScript.

Os botões ficam ocultos até o JavaScript habilitá-los. Sem JavaScript, há mensagem orientando a ativá-lo. O contato não depende de serviço no servidor.

## Ferramentas e participação da IA

Implementação em HTML5, CSS3 e JavaScript puro. OpenAI Codex desktop foi utilizado para edição assistida, inspeção dos arquivos e revisão no navegador integrado. O modelo informado para esta sessão é **GPT-6**; este registro não atribui uma variante específica nem garante o modelo de eventuais sessões anteriores.

Python 3 foi usado para servir a prévia e executar verificações pontuais de caminhos, dimensões e estrutura. Capturas e medições de layout foram feitas pelo navegador integrado do Codex. As imagens dos produtos e logos são assets fornecidos, não interfaces geradas por IA.

## Executar e revisar

Na raiz, executar `python3 -m http.server 8000` e abrir `http://localhost:8000/`. Python é uma ferramenta de desenvolvimento, não uma dependência da hospedagem.

Verificações já realizadas durante as iterações: carregamento de imagens, caminhos locais, atualização editorial, ausência de links diretos nas 24 imagens e ausência de rolagem horizontal em verificações de desktop e mobile. A home foi examinada em 320, 390, 768 e 1440px; os quatro cases foram medidos em 320 e 1440px na etapa das molduras.

As mudanças finais de transparência e remoção do fundo foram conferidas no código, mas não receberam uma nova revisão visual completa de todas as páginas. As capturas em `review-screenshots/` representam etapas anteriores e não devem ser tratadas como retrato exato do estado atual. Os arquivos `home-polish-desktop.jpg` e `home-polish-mobile.jpg` também antecedem as últimas alterações.

Antes de publicar ou após mudanças amplas, revisar home e cases em 320, 390, 768, 1024 e 1440px, navegação por teclado, foco, textos alternativos, imagens, links e contato. A validação estrutural e as verificações pontuais não substituem uma auditoria completa de acessibilidade.

## Pendências e publicação

- Definir domínio público e adicionar `canonical`, `og:url` e `og:image` específicos por página; os HTMLs têm comentários TODO para isso.
- Revisão local da localização concluída em 24/09/2026; aguardando a revisão e o aceite final do proprietário. Relatório e capturas em `review-screenshots/localization-final/index.html`.
- Confirmar necessidade de screenshots adicionais dos formulários da Sinapse; isso estava registrado como pendência editorial anterior.
- Referências específicas dos cases não estavam disponíveis na revisão anterior. As referências de home existentes são `home-destktop.png` (grafia original) e `home-mobile.png`.
- Confirmar publicação e repositório remoto; não há confirmação de deploy nesta documentação.

Para GitHub Pages, `scripts/prepare_publish.sh` gera e valida o site antes de preparar `dist/`; o workflow publica essa pasta. Versione também os HTMLs gerados para manter a prévia local atualizada. Python 3.11+ é necessário na geração, mas a hospedagem continua servindo arquivos estáticos. Os caminhos relativos permitem servir o projeto em subdiretório.

Uma tentativa anterior de `git diff --check` foi impedida pela solicitação de aceite da licença do Xcode no ambiente local. Nenhuma licença foi aceita pelo agente; essa ocorrência não é um erro do site.
