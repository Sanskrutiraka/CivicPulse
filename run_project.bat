@echo off
echo Starting CivicPulse+ Infrastructure...
cd infra
docker-compose up -d
cd ..

echo Starting AI Service...
start cmd /k "cd ai-service && pip install -r requirements.txt && uvicorn app.main:app --host 0.0.0.0 --port 8090"

echo Starting Frontend...
start cmd /k "cd frontend && npm install && npm run dev"

echo.
echo ===================================================
echo Infrastructure, AI Service, and Frontend are starting.
echo Please start the backend microservices using your IDE (Eclipse/IntelliJ) or Maven.
echo.
echo Your Localhost Links:
echo Frontend UI: http://localhost:3000
echo AI Service API: http://localhost:8090
echo ===================================================
pause
