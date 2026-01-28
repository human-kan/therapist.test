import google.generativeai as genai
import os

# Configure the API key (replace with your actual key or use environment variable)
genai.configure(api_key="AIzaSyDhZmF3Z30wUjlV7YfYoGpxxWeYCIUcDow")

def list_supported_models():
    print("Fetching available Gemini models...\n")
    
    try:
        # Fetch all models
        models = genai.list_models()
        
        print("All available models:")
        for model in models:
            print(f"- {model.name}")
        
        print("\nModels supporting text generation (generateContent):")
        for model in models:
            if 'generateContent' in model.supported_generation_methods:
                print(f"- {model.name}")
        
        print("\nModels supporting embeddings (embedContent):")
        for model in models:
            if 'embedContent' in model.supported_generation_methods:
                print(f"- {model.name}")
                
    except Exception as e:
        print(f"Error fetching models: {e}")

if __name__ == "__main__":
    list_supported_models()   