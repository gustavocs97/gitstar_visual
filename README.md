# Gitstar Visual

Este projeto tem como finalidade a extração e visualização de dados referentes aos repositórios favoritados (stars) de um usuário no GitHub. O sistema consome a API REST do GitHub para gerar um backup local em formato JSON de cada repositório individualmente.

## Estrutura do Projeto

* **doc/**: Documentação técnica e referências da API.
* **results/**: Diretório destinado ao armazenamento dos arquivos JSON extraídos.
* **scripts/**: Scripts Python para automação do processo de coleta.
* **.env**: Arquivo de configuração para armazenamento de credenciais (não versionado).
* **.gitignore**: Definições de arquivos e pastas ignorados pelo controle de versão.

## Requisitos

* Python 3.x
* Conexão com a internet
* Personal Access Token (Classic) do GitHub

## Configuração

### 1. Obtenção do Token

É necessário gerar um token de acesso pessoal no GitHub com os seguintes escopos:

* public_repo
* read:user

### 2. Variáveis de Ambiente

Crie um arquivo nomeado `.env` na raiz do projeto com o seguinte conteúdo:

```env
TOKEN=ghp_seu_token_aqui

```

## Utilização

Para iniciar a coleta dos dados, execute o script principal de extração:

```bash
python3 scripts/1_getstar.py

```

O script realizará as seguintes ações:

1. Leitura do token a partir do arquivo `.env`.
2. Requisição paginada à API do GitHub (100 itens por página).
3. Salvamento de cada repositório como um arquivo individual em `results/` utilizando a nomenclatura `usuario#repositorio.json`.

## Notas Técnicas

* O script utiliza a biblioteca nativa `urllib.request` para evitar dependências externas.
* É aplicado um intervalo de 0.2 segundos entre as requisições para respeitar os limites de taxa (rate limiting) da API.
* O header `application/vnd.github.v3.star+json` é utilizado para garantir a extração do metadado `starred_at`, que indica a data em que o favorito foi adicionado.

---
