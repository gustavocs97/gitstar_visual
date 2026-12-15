"""
2_compile.py — junta todos os results/*.json num único ficheiro.

Gera em results_compiled/:
  all_stars_compiled.json -> lista completa (para upload no site ou outros usos)
  all_stars_compiled.js   -> o mesmo, em formato que o site (docs/index.html)
                             carrega sozinho, mesmo aberto com file:// (duplo clique)
E mostra o total de repos e o tamanho estimado.
"""

import json
import os

BASE_PATH = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE_DIR = os.path.join(BASE_PATH, "results")
OUTPUT_DIR = os.path.join(BASE_PATH, "results_compiled")
OUTPUT_JSON = os.path.join(OUTPUT_DIR, "all_stars_compiled.json")
OUTPUT_JS = os.path.join(BASE_PATH, "docs", "all_stars_compiled.js")


def compile_json():
    if not os.path.exists(SOURCE_DIR):
        print("❌ Pasta results/ não encontrada. Corre primeiro o 1_getstar.py.")
        return
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    files = sorted(f for f in os.listdir(SOURCE_DIR) if f.endswith(".json"))
    print(f"🧩 A compilar {len(files)} ficheiros...")

    compiled = []
    for filename in files:
        try:
            with open(os.path.join(SOURCE_DIR, filename), encoding="utf-8") as f:
                compiled.append(json.load(f))
        except Exception as e:
            print(f"   erro em {filename}: {e}")

    compiled.sort(key=lambda i: i.get("starred_at") or "")

    with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
        json.dump(compiled, f, indent=4, ensure_ascii=False)

    # Versão .js: o browser não deixa ler .json local com file://, mas deixa <script src>
    with open(OUTPUT_JS, "w", encoding="utf-8") as f:
        f.write("window.STARS_DATA=")
        json.dump(compiled, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")

    total_kb = sum((i.get("repo") or {}).get("size") or 0 for i in compiled)
    print(f"✅ {len(compiled)} repos compilados em results_compiled/")
    print(f"   Tamanho total estimado (código + histórico git): {total_kb / 1024 / 1024:.1f} GB")

    maiores = sorted(compiled, key=lambda i: i["repo"].get("size") or 0, reverse=True)[:10]
    print("   Top 10 maiores:")
    for i in maiores:
        print(f"     {i['repo']['size'] / 1024 / 1024:6.1f} GB  {i['repo']['full_name']}")


if __name__ == "__main__":
    compile_json()
