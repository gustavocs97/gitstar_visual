import urllib.request
import json
import os
import time

# --- FUNÇÃO PARA LER O .ENV MANUALMENTE ---
def get_env_token():
    env_path = os.path.join(os.path.dirname(__file__), '..', '.env')
    try:
        with open(env_path, 'r') as f:
            for line in f:
                if line.startswith('TOKEN'):
                    # Remove 'TOKEN', '=', aspas e espaços
                    return line.split('=')[1].replace("'", "").replace('"', "").strip()
    except FileNotFoundError:
        print("❌ Arquivo .env não encontrado!")
    return None

# --- CONFIGURAÇÕES ---
TOKEN = get_env_token()
BASE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'results')
if not os.path.exists(BASE_DIR):
    os.makedirs(BASE_DIR)

def download_stars():
    if not TOKEN or TOKEN == 'SEU_TOKEN_AQUI':
        print("❌ Token inválido ou não configurado no .env")
        return

    page = 1
    total_baixado = 0
    
    print(f"🚀 Iniciando extração... (Salvando em {BASE_DIR})")
    
    while True:
        url = f'https://api.github.com/user/starred?per_page=100&page={page}'
        req = urllib.request.Request(url)
        req.add_header('Authorization', f'Bearer {TOKEN}')
        req.add_header('Accept', 'application/vnd.github.v3.star+json')
        req.add_header('User-Agent', 'Python-Urllib-Mac')

        try:
            with urllib.request.urlopen(req) as response:
                repos = json.loads(response.read().decode())
                
                if not repos:
                    break
                    
                for item in repos:
                    # Acessa os dados do repo dentro do objeto de star
                    repo_data = item.get('repo', {})
                    full_name = repo_data.get('full_name', 'unknown_repo')
                    
                    # Nome do arquivo: usuario#projeto.json
                    file_name = f"{full_name.replace('/', '#')}.json"
                    file_path = os.path.join(BASE_DIR, file_name)
                    
                    with open(file_path, 'w', encoding='utf-8') as f:
                        json.dump(item, f, indent=4, ensure_ascii=False)
                    
                    total_baixado += 1
                
                print(f"📦 Página {page} processada ({total_baixado} arquivos salvos...)")
                page += 1
                time.sleep(0.2) # Pequena pausa amigável
        except Exception as e:
            print(f"❌ Erro na página {page}: {e}")
            break

    print(f"\n✨ Concluído! {total_baixado} arquivos na pasta results.")

if __name__ == "__main__":
    download_stars()