import json
import os

# Define os caminhos relativos
BASE_PATH = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE_DIR = os.path.join(BASE_PATH, 'results2')
OUTPUT_DIR = os.path.join(BASE_PATH, 'results_compiled2')
OUTPUT_FILE = os.path.join(OUTPUT_DIR, 'all_stars_compiled.json')

def compile_json():
    if not os.path.exists(OUTPUT_DIR):
        os.makedirs(OUTPUT_DIR)

    compiled_data = []
    
    if not os.path.exists(SOURCE_DIR):
        print("Pasta results não encontrada.")
        return

    files = [f for f in os.listdir(SOURCE_DIR) if f.endswith('.json')]
    total_files = len(files)
    
    print(f"Compilando {total_files} arquivos...")

    for index, filename in enumerate(files, 1):
        file_path = os.path.join(SOURCE_DIR, filename)
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                compiled_data.append(json.load(f))
        except Exception as e:
            print(f"Erro em {filename}: {e}")

        if index % 500 == 0:
            print(f"Progresso: {index}/{total_files}...")

    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        json.dump(compiled_data, f, indent=4, ensure_ascii=False)

    print(f"Concluído! Arquivo gerado em: {OUTPUT_FILE}")

if __name__ == "__main__":
    compile_json()