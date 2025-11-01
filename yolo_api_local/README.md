# School Items Detection API - Local Version

This is a local testing version of the YOLO-based school items detection API.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Run the API:
```bash
python main.py
```

The API will be available at `http://localhost:8000`

## API Documentation

Once running, visit `http://localhost:8000/docs` for interactive API documentation.

## Endpoints

- `GET /` - Root endpoint
- `GET /health` - Health check
- `GET /classes` - Get list of detectable classes
- `POST /detect` - Detect objects in uploaded image
- `POST /detect_with_image` - Detect objects and return annotated image

## Testing

You can test the API using the interactive docs at `/docs` or with curl:

```bash
curl -X POST "http://localhost:8000/detect" -H "accept: application/json" -H "Content-Type: multipart/form-data" -F "file=@your_image.jpg"
```