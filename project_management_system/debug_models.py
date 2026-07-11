
import os
import django
from django.conf import settings
from google import genai

import sys
sys.path.append('.')

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'project_management.settings')
django.setup()

def list_models():
    api_key = settings.GEMINI_API_KEY
    if not api_key:
        print("No GEMINI_API_KEY found.")
        return

    print(f"Using API Key: {api_key[:5]}...")
    
    with open("models.log", "w") as f:
        try:
            client = genai.Client(api_key=api_key)
            print("Listing models...")
            for m in client.models.list(config={'page_size': 100}):
                if 'embed' in m.name or 'embedding' in m.name:
                    f.write(f"Model: {m.name}\n")
                    # print(f"Supported methods: {getattr(m, 'supported_generation_methods', 'Unknown')}")
                    f.write("-" * 20 + "\n")
        except Exception as e:
            f.write(f"Error: {e}\n")

if __name__ == "__main__":
    list_models()
