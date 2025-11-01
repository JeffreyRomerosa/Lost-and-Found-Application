import requests
import json
from pathlib import Path

def test_api():
    """Test the API endpoints"""
    base_url = "http://localhost:8000"
    
    print("Testing School Items Detection API")
    print("=" * 50)
    
    # Test root endpoint
    print("\n1. Testing root endpoint...")
    try:
        response = requests.get(f"{base_url}/")
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"Error: {e}")
    
    # Test health endpoint
    print("\n2. Testing health endpoint...")
    try:
        response = requests.get(f"{base_url}/health")
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"Error: {e}")
    
    # Test classes endpoint
    print("\n3. Testing classes endpoint...")
    try:
        response = requests.get(f"{base_url}/classes")
        print(f"Status: {response.status_code}")
        data = response.json()
        print(f"Total classes: {data['total_classes']}")
        print(f"Classes: {', '.join(data['classes'][:5])}..." if len(data['classes']) > 5 else f"Classes: {data['classes']}")
    except Exception as e:
        print(f"Error: {e}")
    
    # Test image detection (if you have test images)
    print("\n4. Testing image detection...")
    print("To test image detection, use the following:")
    print(f"curl -X POST \"{base_url}/detect\" -H \"accept: application/json\" -H \"Content-Type: multipart/form-data\" -F \"file=@your_image.jpg\"")
    print("\nOr visit http://localhost:8000/docs for interactive testing")

if __name__ == "__main__":
    test_api()