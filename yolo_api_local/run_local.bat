@echo off
echo Installing dependencies...
pip install -r requirements.txt

echo.
echo Starting School Items Detection API...
echo API will be available at: http://localhost:8000
echo API Documentation: http://localhost:8000/docs
echo Test UI: Open test_ui.html in your browser
echo.

python main.py