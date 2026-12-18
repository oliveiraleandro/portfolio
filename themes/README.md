# Manutenção da home

A home usa apenas o tema Padrão. Edite a seleção e a apresentação em `themes/content.json` e os resumos dos cards em `projects/<case>/content.md`. Consulte [o guia de edição](../EDITAR_CONTEUDO.md) para configurar os recortes.

A pasta `padrao/` reúne os modelos da colagem, os estilos, as interações, a foto, a textura e a fonte com sua licença. O gerador usa `templates/home.html` para a raiz do site e `templates/disabled-theme.html` para redirecionar os endereços antigos.

## Verificação

Na raiz do repositório, execute

```sh
python3 scripts/build_site.py
python3 scripts/build_site.py --check
python3 scripts/check_styles.py
node scripts/test_theme_selection.cjs
```

Abra `index.html` ou `themes/padrao/index.html` para testar a apresentação. As 14 pastas de temas desativados contêm apenas o redirecionamento gerado. A lista de rotas fica em `LEGACY_ROUTES`, em `scripts/build_themes.py`. Os layouts antigos continuam disponíveis no histórico do Git.
