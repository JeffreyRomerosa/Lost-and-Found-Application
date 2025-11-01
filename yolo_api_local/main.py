from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from ultralytics import YOLO
import cv2
import numpy as np
from PIL import Image
import io
import base64
from typing import List, Dict, Any
import os

app = FastAPI(
    title="School Items Detection API",
    description="YOLO-based school items detection service",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Class names for school items
CLASS_NAMES = [
    'Airpods', 'Backpack', 'Cap', 'Eyeglasses', 'Flash Drive', 'Handbag', 
    'Handheld Mini Fan', 'Headphone', 'Helmet', 'Laptop', 'Laptop Briefcase', 
    'Laptop Charger', 'Motorcycle keys', 'Phone Charger', 'Powerbank', 
    'Scientific Calculator', 'Sling bag', 'Smart Watch', 'Smartphone', 
    'Sunglasses', 'T-square Ruler', 'Tablet', 'Tote bag', 'Tumbler', 
    'Umbrella', 'Wallet', 'Watch'
]

# Load model
model = None

@app.on_event("startup")
async def startup_event():
    global model
    try:
        # Get the directory where this script is located
        script_dir = os.path.dirname(os.path.abspath(__file__))
        model_path = os.path.join(script_dir, "best.pt")
        
        if os.path.exists(model_path):
            model = YOLO(model_path)
            print(f"Model loaded successfully from {model_path}!")
        else:
            print(f"Model file not found at {model_path}")
            raise FileNotFoundError(f"Model file not found at {model_path}")
    except Exception as e:
        print(f"Error loading model: {e}")
        raise e

@app.get("/")
async def root():
    return {"message": "School Items Detection API", "status": "running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "model_loaded": model is not None}

@app.get("/classes")
async def get_classes():
    """Get list of detectable classes"""
    return {"classes": CLASS_NAMES, "total_classes": len(CLASS_NAMES)}

@app.post("/detect")
async def detect_objects(file: UploadFile = File(...)):
    """Detect objects in uploaded image"""
    if not model:
        raise HTTPException(status_code=500, detail="Model not loaded")
    
    try:
        # Read image file
        contents = await file.read()
        
        # Convert to PIL Image
        image = Image.open(io.BytesIO(contents))
        
        # Convert to RGB if necessary
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Convert to numpy array
        img_array = np.array(image)
        
        # Run inference
        results = model(img_array)
        
        # Process results
        detections = []
        for result in results:
            boxes = result.boxes
            if boxes is not None:
                for box in boxes:
                    # Get box coordinates
                    x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
                    
                    # Get confidence and class
                    confidence = float(box.conf[0].cpu().numpy())
                    class_id = int(box.cls[0].cpu().numpy())
                    
                    # Get class name
                    class_name = CLASS_NAMES[class_id] if class_id < len(CLASS_NAMES) else f"class_{class_id}"
                    
                    detection = {
                        "class_id": class_id,
                        "class_name": class_name,
                        "confidence": confidence,
                        "bbox": {
                            "x1": float(x1),
                            "y1": float(y1),
                            "x2": float(x2),
                            "y2": float(y2)
                        }
                    }
                    detections.append(detection)
        
        return {
            "filename": file.filename,
            "detections": detections,
            "total_detections": len(detections)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")

@app.post("/detect_with_image")
async def detect_with_annotated_image(file: UploadFile = File(...)):
    """Detect objects and return annotated image"""
    if not model:
        raise HTTPException(status_code=500, detail="Model not loaded")
    
    try:
        # Read image file
        contents = await file.read()
        
        # Convert to PIL Image
        image = Image.open(io.BytesIO(contents))
        
        # Convert to RGB if necessary
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Convert to numpy array
        img_array = np.array(image)
        
        # Run inference
        results = model(img_array)
        
        # Get annotated image
        annotated_img = results[0].plot()
        
        # Convert back to PIL Image
        annotated_pil = Image.fromarray(annotated_img)
        
        # Convert to base64
        img_buffer = io.BytesIO()
        annotated_pil.save(img_buffer, format='JPEG')
        img_base64 = base64.b64encode(img_buffer.getvalue()).decode()
        
        # Process detections
        detections = []
        for result in results:
            boxes = result.boxes
            if boxes is not None:
                for box in boxes:
                    # Get box coordinates
                    x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
                    
                    # Get confidence and class
                    confidence = float(box.conf[0].cpu().numpy())
                    class_id = int(box.cls[0].cpu().numpy())
                    
                    # Get class name
                    class_name = CLASS_NAMES[class_id] if class_id < len(CLASS_NAMES) else f"class_{class_id}"
                    
                    detection = {
                        "class_id": class_id,
                        "class_name": class_name,
                        "confidence": confidence,
                        "bbox": {
                            "x1": float(x1),
                            "y1": float(y1),
                            "x2": float(x2),
                            "y2": float(y2)
                        }
                    }
                    detections.append(detection)
        
        return {
            "filename": file.filename,
            "detections": detections,
            "total_detections": len(detections),
            "annotated_image": f"data:image/jpeg;base64,{img_base64}"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)