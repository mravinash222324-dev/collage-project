
import os
from google import genai
from dotenv import load_dotenv
import json

# Load environment variables
load_dotenv()

def test_embedding():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        print("❌ GEMINI_API_KEY not found in environment.")
        return

    print(f"Testing with Key: {api_key[:5]}...")

    try:
        client = genai.Client(api_key=api_key)
        
        test_text = "The quick brown fox jumps over the lazy dog."
        
        print("Attempting to generate embedding with 'text-embedding-004'...")
        
        response = client.models.embed_content(
            model="models/gemini-embedding-001",
            contents=test_text
        )
        
        # Check if response has embedding
        if response.embeddings:
            print("✅ Success! Embedding generated.")
            print(f"Embedding Dimensions: {len(response.embeddings[0].values)}")
            print(f"Sample: {response.embeddings[0].values[:5]}...")
        else:
            print("⚠️ Response received but no embeddings found.")
            print(response)

    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    test_embedding()
