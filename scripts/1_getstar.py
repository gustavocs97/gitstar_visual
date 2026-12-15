"""
1_getstar.py — baixa a lista de repositórios com estrela (stars) de um utilizador do GitHub.

- Funciona SEM login (só repos públicos, 60 pedidos/hora).
  Com TOKEN no .env usa o login (inclui privados, 5000 pedidos/hora).
- Antes de começar conta quantas estrelas existem, calcula o ritmo para nunca
  bater no limite e mostra o tempo estimado.
- Pode ser interrompido (Ctrl+C) e retomado: as páginas já baixadas ficam em cache.
- Guarda 1 ficheiro por repo em results/ (usuario#repo.json).
- Repos a que tiraste a estrela são MOVIDOS para results_removed/ (nada é apagado).
- No fim corre o 2_compile.py automaticamente.

Uso:
    python3 scripts/1_getstar.py                 # usa GITHUB_USER do .env
    python3 scripts/1_getstar.py gustavocs97     # ou o utilizador como argumento
"""

import importlib.util
import json
import os
import re
import shutil
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RESULTS_DIR = os.path.join(ROOT, "results")
REMOVED_DIR = os.path.join(ROOT, "results_removed")
CACHE_DIR = os.path.join(ROOT, ".cache_paginas")
PER_PAGE = 100          # máximo da API (o padrão seria 30)
CACHE_MAX_HORAS = 24    # cache mais antiga que isto é descartada (a lista pode ter mudado)


# ---------------------------------------------------------------- configuração
def ler_env():
    """Lê o .env à mão (aceita TOKEN=..., TOKEN = '...', etc.)."""
    env = {}
    path = os.path.join(ROOT, ".env")
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                env[k.strip()] = v.strip().strip("'\"").strip()
    return env


ENV = ler_env()
TOKEN = ENV.get("TOKEN") or os.environ.get("TOKEN", "")
if TOKEN.startswith("ghp_...") or TOKEN in ("SEU_TOKEN_AQUI",):
    TOKEN = ""


# ---------------------------------------------------------------- utilitários
def fmt_tempo(seg):
    seg = int(max(seg, 0))
    h, resto = divmod(seg, 3600)
    m, s = divmod(resto, 60)
    if h:
        return f"{h}h{m:02d}m"
    if m:
        return f"{m}m{s:02d}s"
    return f"{s}s"


def segundos_ate_reset(headers):
    reset = headers.get("X-RateLimit-Reset")
    return int(reset) - time.time() + 5 if reset else 60


def esperar(segundos, motivo):
    segundos = max(int(segundos), 1)
    fim = datetime.fromtimestamp(time.time() + segundos).strftime("%H:%M:%S")
    print(f"\n⏸  {motivo} A aguardar {fmt_tempo(segundos)} (até às {fim})...")
    while segundos > 0:
        print(f"\r   faltam {fmt_tempo(segundos)}      ", end="", flush=True)
        time.sleep(min(10, segundos))
        segundos -= 10
    print("\r   a continuar...            ")


def pedir(url):
    """Faz o pedido e trata limites e erros temporários, tentando de novo."""
    headers = {
        "Accept": "application/vnd.github.star+json",  # inclui starred_at
        "User-Agent": "gitstar-visual",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if TOKEN:
        headers["Authorization"] = f"Bearer {TOKEN}"

    falhas_rede = 0
    while True:
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read().decode("utf-8")), r.headers
        except urllib.error.HTTPError as e:
            if e.code == 401:
                sys.exit("❌ Token inválido ou expirado. Corrige-o no .env ou apaga-o para usar sem login.")
            if e.code in (403, 429):
                if e.headers.get("Retry-After"):
                    esperar(int(e.headers["Retry-After"]) + 2, "O GitHub pediu uma pausa.")
                elif e.headers.get("X-RateLimit-Remaining") == "0":
                    esperar(segundos_ate_reset(e.headers), "Limite de pedidos por hora atingido.")
                else:
                    esperar(60, f"Bloqueio temporário (HTTP {e.code}).")
                continue
            if e.code == 404:
                sys.exit("❌ Utilizador não encontrado. Confirma o nome.")
            if e.code >= 500:
                esperar(30, f"Erro do lado do GitHub (HTTP {e.code}).")
                continue
            raise
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            falhas_rede += 1
            if falhas_rede > 10:
                sys.exit(f"❌ Sem ligação depois de várias tentativas: {e}")
            esperar(30, f"Problema de rede ({e}).")


def ultima_pagina(headers):
    m = re.search(r'[?&]page=(\d+)>; rel="last"', headers.get("Link", ""))
    return int(m.group(1)) if m else None


def calcular_ritmo(headers, paginas_falta):
    """
    Quanto esperar entre pedidos para NUNCA esgotar o limite.
    - Se os pedidos que restam nesta hora chegam para tudo: sem espera.
    - Se não chegam: espalha-os até o limite renovar.
    Devolve (espera_por_pedido, tempo_estimado_total).
    """
    limite = int(headers.get("X-RateLimit-Limit", 60))
    restantes = int(headers.get("X-RateLimit-Remaining", 1))
    ate_reset = max(segundos_ate_reset(headers), 1)
    if paginas_falta <= 0:
        return 0, 0
    if paginas_falta <= restantes:
        return 0, paginas_falta * 1.5
    espera = ate_reset / max(restantes, 1)
    eta = ate_reset + (paginas_falta - restantes) * (3600 / limite)
    return espera, eta


# ---------------------------------------------------------------- principal

def main():
    user = sys.argv[1] if len(sys.argv) > 1 else ENV.get("GITHUB_USER", "")
    if user:
        base = f"https://api.github.com/users/{user}/starred"
        quem = f"'{user}'"
    elif TOKEN:
        base = "https://api.github.com/user/starred"
        quem = "a conta do token"
    else:
        sys.exit("❌ Indica o utilizador: python3 scripts/1_getstar.py <utilizador>\n"
                 "   ou põe GITHUB_USER=... no ficheiro .env")        

    url_pagina = base + "?per_page={pp}&sort=created&direction=asc&page={page}"
    # direction=asc: das mais antigas para as mais novas -> estrelas novas dadas
    # a meio do processo vão para o fim e as páginas já baixadas não mudam.

    os.makedirs(RESULTS_DIR, exist_ok=True)
    os.makedirs(CACHE_DIR, exist_ok=True)

    # Cache antiga -> descarta
    marca = os.path.join(CACHE_DIR, "_inicio.txt")
    if os.path.exists(marca):
        idade_h = (time.time() - os.path.getmtime(marca)) / 3600
        if idade_h > CACHE_MAX_HORAS:
            print(f"🧹 Cache com {idade_h:.0f}h descartada (a lista pode ter mudado).")
            shutil.rmtree(CACHE_DIR)
            os.makedirs(CACHE_DIR)
    if not os.path.exists(marca):
        open(marca, "w").write(datetime.now().isoformat())

    print(f"⭐ A buscar as estrelas de {quem}")

    # 1) Contar (1 pedido): com per_page=1, a última página = total de estrelas
    dados, h = pedir(base + "?per_page=1")
    total = ultima_pagina(h) or len(dados)
    total_paginas = max(-(-total // PER_PAGE), 1)

    def pagina_path(n):
        return os.path.join(CACHE_DIR, f"pagina_{n:04d}.json")

    def pagina_completa(n):
        p = pagina_path(n)
        if not os.path.exists(p):
            return False
        with open(p, encoding="utf-8") as f:
            return len(json.load(f)) == PER_PAGE

    ja_tem = sum(1 for n in range(1, total_paginas + 1) if pagina_completa(n))
    espera, eta = calcular_ritmo(h, total_paginas - ja_tem)
    print(f"   {total} estrelas -> {total_paginas} páginas ({ja_tem} já em cache)")
    print(f"   limite: {h.get('X-RateLimit-Remaining')}/{h.get('X-RateLimit-Limit')} pedidos nesta hora, "
          f"renova em {fmt_tempo(segundos_ate_reset(h))}")
    if espera:
        print(f"   ritmo: 1 pedido a cada ~{espera:.0f}s para nunca parar")
    print(f"   ⏱  tempo estimado: {fmt_tempo(eta)} "
          f"(fim por volta das {datetime.fromtimestamp(time.time() + eta).strftime('%H:%M')})\n")

    # 2) Baixar página a página
    inicio = time.time()
    page = 1
    while True:
        if pagina_completa(page):
            page += 1
            continue

        dados, h = pedir(url_pagina.format(pp=PER_PAGE, page=page))
        with open(pagina_path(page), "w", encoding="utf-8") as f:
            json.dump(dados, f, ensure_ascii=False)

        restantes = h.get("X-RateLimit-Remaining", "?")
        espera, eta = calcular_ritmo(h, max(total_paginas - page, 0))
        print(f"   📦 página {page}/{total_paginas} ({page / total_paginas * 100:.0f}%): {len(dados)} repos"
              f" | pedidos restantes: {restantes} | falta ~{fmt_tempo(eta)}"
              f" | decorrido {fmt_tempo(time.time() - inicio)}")

        if len(dados) < PER_PAGE or 'rel="next"' not in h.get("Link", ""):
            break
        if restantes == "0":
            esperar(segundos_ate_reset(h), "Limite de pedidos por hora atingido.")
        elif espera:
            time.sleep(espera)
        page += 1

    # 3) Juntar páginas -> 1 ficheiro por repo em results/
    atuais = {}
    for nome in sorted(os.listdir(CACHE_DIR)):
        if nome.startswith("pagina_"):
            with open(os.path.join(CACHE_DIR, nome), encoding="utf-8") as f:
                for item in json.load(f):
                    atuais[item["repo"]["full_name"]] = item

    for full_name, item in atuais.items():
        file_path = os.path.join(RESULTS_DIR, f"{full_name.replace('/', '#')}.json")
        with open(file_path, "w", encoding="utf-8") as f:
            json.dump(item, f, indent=4, ensure_ascii=False)

    # 4) Estrelas retiradas -> mover para results_removed/ (só com lista completa)
    movidos = 0
    if len(atuais) >= total * 0.98:
        nomes_atuais = {f"{n.replace('/', '#')}.json" for n in atuais}
        for nome in os.listdir(RESULTS_DIR):
            if nome.endswith(".json") and nome not in nomes_atuais:
                os.makedirs(REMOVED_DIR, exist_ok=True)
                shutil.move(os.path.join(RESULTS_DIR, nome), os.path.join(REMOVED_DIR, nome))
                movidos += 1
    else:
        print(f"⚠️  Vieram {len(atuais)} de {total}: não mexi em results/ antigos por segurança.")

    shutil.rmtree(CACHE_DIR, ignore_errors=True)  # terminou bem: limpa a cache

    print(f"\n✨ Concluído! {len(atuais)} repos em results/"
          + (f" | {movidos} sem estrela movidos para results_removed/" if movidos else ""))

    # 5) Compilar automaticamente
    spec = importlib.util.spec_from_file_location(
        "compile", os.path.join(os.path.dirname(os.path.abspath(__file__)), "2_compile.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    print()
    mod.compile_json()


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n⏹  Interrompido. Corre o mesmo comando para continuar de onde parou.")
