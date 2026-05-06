# CivicPulse+ Demo Guide

## 🚀 Complete End-to-End Demo Flow

### Prerequisites
1. Docker Desktop running
2. Java 17+, Maven 3.9+, Python 3.10+, Node.js 18+

---

### Step 1: Start Infrastructure
```bash
cd infra
docker-compose up -d
```
Wait 30 seconds for Kafka to be ready. Verify:
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`
- Kafka: `localhost:9092`
- Kafka UI: `http://localhost:8089`

### Step 2: Build & Start Backend Services
```bash
cd backend-services
mvn clean install -DskipTests

# Start each in separate terminals:
cd user-service && mvn spring-boot:run
cd grievance-service && mvn spring-boot:run
cd notification-service && mvn spring-boot:run
cd audit-service && mvn spring-boot:run
cd analytics-service && mvn spring-boot:run
cd api-gateway && mvn spring-boot:run
```

### Step 3: Start AI Service
```bash
cd ai-service
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8090
```

### Step 4: Start Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 📋 Demo Scenario

### 1. Register Users
```bash
# Register a citizen
curl -X POST http://localhost:8081/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Rahul Sharma","email":"rahul@test.com","password":"password123","phone":"+919876543210"}'

# Register an officer (then update role via admin)
curl -X POST http://localhost:8081/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Inspector Patel","email":"officer@test.com","password":"officer123"}'
```

### 2. Submit a Complaint (as Citizen)
```bash
curl -X POST http://localhost:8082/api/grievances \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <CITIZEN_TOKEN>" \
  -d '{
    "title": "Massive pothole on MG Road causing accidents",
    "description": "There is a massive pothole on MG Road near Brigade Road junction. Multiple vehicles have been damaged and two accidents occurred this week. The pothole is 3 feet wide and 1 foot deep. Extremely dangerous at night."
  }'
```

### 3. AI Processing (Automatic)
The system will automatically:
- Classify the complaint → "Roads & Infrastructure"
- Predict priority → "HIGH" (keyword: "accidents", "dangerous")
- Check for duplicates
- If confidence < 70% → route to Human Review Queue

### 4. Officer Reviews (Human-in-the-Loop)
```bash
# View review queue
curl http://localhost:8082/api/grievances/review-queue \
  -H "Authorization: Bearer <OFFICER_TOKEN>"

# Override AI decision
curl -X PUT http://localhost:8082/api/grievances/<ID>/ai-override \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <OFFICER_TOKEN>" \
  -d '{
    "correctedCategory": "Public Safety",
    "correctedPriority": "CRITICAL",
    "justification": "Multiple accidents reported, safety hazard."
  }'
```

### 5. Check Analytics Dashboard
```bash
curl http://localhost:8085/api/analytics/dashboard
```

### 6. Check Audit Logs
```bash
curl http://localhost:8084/api/audit/logs
```

---

## 🔄 Complete Lifecycle
```
Citizen submits complaint
  → AI classifies + scores priority
  → If confident: auto-assign to department
  → If NOT confident: human review queue
  → Officer reviews, optionally overrides AI
  → Officer works on complaint
  → Officer resolves or escalates
  → Citizen gets notified
  → Citizen gives feedback
  → Analytics updated
  → Audit log recorded at every step
```
