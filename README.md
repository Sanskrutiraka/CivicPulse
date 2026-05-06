# 🏆 CivicPulse+ — AI-Augmented Public Grievance Resolution Platform

> Enterprise-grade GovTech SaaS for citizen complaint management with AI classification, human-in-the-loop workflows, and real-time analytics.

## 🏗️ Architecture

- **Microservices** (Spring Boot 3.2 + Spring Cloud Gateway)
- **AI Service** (Python FastAPI + Transformers)
- **Frontend** (React 18 + Tailwind CSS + Vite)
- **Database** (PostgreSQL 15)
- **Cache** (Redis 7)
- **Messaging** (Apache Kafka)
- **Security** (JWT + OAuth2 + RBAC)

## 📦 Services

| Service | Port | Description |
|---------|------|-------------|
| API Gateway | 8080 | Spring Cloud Gateway — routing, CORS, rate limiting |
| User Service | 8081 | Authentication, RBAC, user management |
| Grievance Service | 8082 | Complaint workflow engine |
| Notification Service | 8083 | Event-driven notifications |
| Audit Service | 8084 | Immutable audit logging |
| Analytics Service | 8085 | Metrics & dashboard data |
| AI Service | 8090 | NLP classification, duplicate detection, priority scoring |
| Frontend | 3000 | React SPA |

## 🚀 Quick Start

### Prerequisites
- Java 17+
- Maven 3.9+
- Python 3.10+
- Node.js 18+
- Docker & Docker Compose

### Run Infrastructure
```bash
cd infra
docker-compose up -d
```

### Run Backend Services
```bash
cd backend-services
mvn clean install -DskipTests
# Start each service individually or use docker-compose
```

### Run AI Service
```bash
cd ai-service
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8090
```

### Run Frontend
```bash
cd frontend
npm install
npm run dev
```

## 👥 Roles

- **CITIZEN** — Submit complaints, track status, give feedback
- **OFFICER** — Process complaints, override AI, escalate
- **ADMIN** — Manage departments, SLA rules, analytics

## 🤖 AI Features

- **Classification** — Zero-shot NLP categorization
- **Duplicate Detection** — Semantic similarity matching
- **Priority Scoring** — Urgency prediction with confidence
- **Explainability** — Keyword extraction & reasoning
- **Human-in-the-Loop** — Low-confidence → manual review queue

## 📄 License

MIT License — Built as MCA Final Year Project
