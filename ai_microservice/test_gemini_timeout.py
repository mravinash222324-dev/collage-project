import os
import time
import json
from dotenv import load_dotenv
from google import genai
from google.genai import types, errors

load_dotenv()

def test_gemini(timeout_seconds):
    # Try to get key from pool first, then fallback
    pool_str = os.getenv("GEMINI_KEY_POOL", "[]")
    api_key = os.getenv("GEMINI_API_KEY")
    start_time = time.time() # Initialize here for scope
    
    try:
        pool = json.loads(pool_str)
        if pool:
            api_key = pool[0]
    except Exception:
        pass
        
    if not api_key:
        print("CRITICAL: No GEMINI API key found in env.")
        return

    print(f"\n[{time.strftime('%H:%M:%S')}] --- Testing Gemini with timeout={timeout_seconds}s ---")
    
    try:
        # http_options timeout must be an integer per the GenAI Pydantic model
        client = genai.Client(
            api_key=api_key,
            http_options={'timeout': int(timeout_seconds)}
        )
        
        print(f"[{time.strftime('%H:%M:%S')}] Sending request...")
        start_time = time.time()
        
        # We ask a slightly complex question so it takes at least 1-2 seconds normally
        response = client.models.generate_content(
            model='gemini-flash-latest',
            contents='Write a short poem about the ocean. 4 lines. Also explain the physics of waves.',
            config=types.GenerateContentConfig(
                temperature=0.5,
                max_output_tokens=1000,
            )
        )
        
        elapsed = time.time() - start_time
        print(f"[{time.strftime('%H:%M:%S')}] ✅ Success! Response received in {elapsed:.2f}s")
        print(f"Response: {response.text.strip()}")
        
    except errors.ClientError as e:
        elapsed = time.time() - start_time
        print(f"[{time.strftime('%H:%M:%S')}] ❌ ClientError caught after {elapsed:.2f}s")
        try:
            print(f"Error Code: {e.code}")
            print(f"Error Message: {e.message}")
        except:
            print(f"Error Details: {e}")
    except Exception as e:
        elapsed = time.time() - start_time
        print(f"[{time.strftime('%H:%M:%S')}] ❌ Exception caught after {elapsed:.2f}s")
        print(f"Error Type: {type(e).__name__}")
        print(f"Error Details: {e}")

if __name__ == "__main__":
    print("🚀 Starting Gemini Timeout Diagnostics...")
    
    # 1. Test with the a 60s timeout as requested by the user
    test_gemini(60)
    
    # 2. Test with a 1s timeout to FORCE a disconnection/timeout
    # This simulates what happens when the Google server hangs completely.
    test_gemini(1)
    
    # 3. Test simulating a complete network blackhole using a bogus proxy or URL
    print("\n--- Testing Gemini with Network Blackhole Simulation (timeout=3s) ---")
    try:
        client = genai.Client(
            api_key="fake-key",
            http_options={'timeout': 3, 'base_url': 'http://10.255.255.1'} # Unroutable IP
        )
        t0 = time.time()
        client.models.generate_content(model='gemini-flash', contents='hi')
    except Exception as e:
        print(f"❌ Failed as expected after {time.time()-t0:.2f}s: {type(e).__name__} - {e}")

    print("\n✅ Diagnostic script finished.")
