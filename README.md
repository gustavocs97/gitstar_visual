# Gitstar Visual

Backup e visualização dos repositórios com estrela (stars) de um utilizador do GitHub.
Os dados vêm da API REST do GitHub e ficam guardados localmente em JSON; o site **Star Atlas** (`docs/`) mostra tudo em timeline, estatísticas, linguagens, tópicos, orgs, duplicados e fórmulas.

## Estrutura

* **scripts/1_getstar.py**: baixa as estrelas e guarda 1 ficheiro por repo em `results/`.
* **scripts/2_compile.py**: junta tudo em `results_compiled/` (corre sozinho no fim do 1).
* **results/**: um JSON por repo (`usuario#repositorio.json`), com `starred_at` + ficha completa do repo.
* **results_removed/**: repos a que tiraste a estrela (são movidos para aqui, nunca apagados).
* **results_compiled/**: `all_stars_compiled.json` (lista completa) e `all_stars_compiled.js` (o mesmo, para o site abrir sozinho).
* **docs/**: o site Star Atlas (também publicado no GitHub Pages).

## Requisitos

* Python 3 (só biblioteca padrão, não precisa de instalar nada)
* Internet
* Token do GitHub: **opcional**

## Configuração

Copia `.env(example)` para `.env`:

```env
GITHUB_USER=gustavocs97
TOKEN=
```

* **Sem token**: só repos públicos e 60 pedidos/hora. Chega: cada pedido traz 100 repos, por isso 6000 estrelas ≈ 61 pedidos ≈ 30 min a 1 h.
* **Com token** (classic, scopes `public_repo` + `read:user`): inclui privados e o limite sobe para 5000 pedidos/hora (é rápido).

## Utilização

```bash
python3 scripts/1_getstar.py                # usa o GITHUB_USER do .env
python3 scripts/1_getstar.py outro_user     # ou outro utilizador
```

O script:

1. Conta quantas estrelas existem (1 pedido) e mostra o tempo estimado.
2. Baixa 100 repos por pedido, com um ritmo calculado para **nunca bater no limite** (não para a meio).
3. Guarda as páginas numa cache (`.cache_paginas/`): se interromperes (Ctrl+C) ou a rede cair, corre outra vez e continua de onde parou. Uma cache com mais de 24 h é descartada.
4. Atualiza `results/` e move para `results_removed/` os repos que já não têm estrela.
5. Compila em `results_compiled/` e mostra o total de repos, o tamanho estimado e os 10 maiores.

## Site (Star Atlas)

Abre `docs/index.html` com duplo clique. Se existir `results_compiled/all_stars_compiled.js`, os teus dados **carregam sozinhos**. Senão (ou no GitHub Pages), aparece o ecrã para fazer upload ou colar o JSON. O botão ↺ volta ao ecrã de upload para carregar outro ficheiro.

## Notas técnicas

* O cabeçalho `application/vnd.github.star+json` faz vir o `starred_at` (data em que deste a estrela).
* `per_page=100` (o padrão da API seria 30) e `direction=asc`: estrelas novas dadas durante o processo vão para o fim e não baralham as páginas já baixadas.
* O site lê um `.js` e não o `.json` porque o browser bloqueia a leitura de ficheiros `.json` locais aberto com `file://`, mas deixa carregar `<script src>`.
* O `size` de cada repo vem em KB e inclui o histórico git, por isso é uma estimativa do tamanho de um clone completo.
