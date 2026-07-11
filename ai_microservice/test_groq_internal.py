import sys
import os

# Ensure current dir is in path
sys.path.append(os.getcwd())

from main import generate_with_groq

print("Testing generate_with_groq internally...")
try:
    response = generate_with_groq("Hello, are you working?", max_tokens=50)
    print(f"Response: {response}")
except Exception as e:
    print(f"Error: {e}")
