@echo off
echo Starting Lost and Found System...

start "Vue Frontend" cmd /k "npm run serve"
start "YOLO API" cmd /k "cd yolo_api_local && python main.py"

echo Both services are starting...
echo Frontend: http://localhost:8080
echo YOLO API: http://localhost:8000
pause