# 🏆 CivicPulse+ — AI-Augmented Public Grievance Resolution Platform

[![Java 17](https://img.shields.io/badge/Java-17-orange.svg?logo=openjdk&logoColor=white)](https://adoptium.net/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.5-brightgreen.svg?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Spring Cloud](https://img.shields.io/badge/Spring%20Cloud-2023.0.1-blue.svg)](https://spring.io/projects/spring-cloud)
[![React 18](https://img.shields.io/badge/React-18.3-61dafb.svg?logo=react&logoColor=black)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Apache Kafka](https://img.shields.io/badge/Apache%20Kafka-7.6-red.svg?logo=apachekafka&logoColor=white)](https://kafka.apache.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791.svg?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D.svg?logo=redis&logoColor=white)](https://redis.io/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED.svg?logo=docker&logoColor=white)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**CivicPulse+** is an enterprise-grade GovTech SaaS platform designed to transform public grievance management. It combines an event-driven Spring Boot microservices architecture with a Python NLP/AI pipeline to automate complaint classification, detect semantic duplicates, score urgency, enforce Service Level Agreements (SLAs), and provide real-time municipal governance analytics.

---

## 🌐 Live Demo & Credentials

> 🔗 **Live Demo URL:** `https://your-domain.com` *(Follow our [Deployment Guide](docs/deployment-guide.md) to launch on Oracle Cloud Free Tier)*

Test accounts with pre-configured roles and sample data:

| Role | Email | Password | Access & Features |
|:---|:---|:---|:---|
| **👤 Citizen** | `rahul@example.com` | `password123` | File complaints, live progress tracker, resolution feedback |
| **👮 Officer** | `officer@example.com` | `officer123` | Department triage queue, AI override, SLA actions, resolution notes |
| **🛡️ Admin** | `admin@example.com` | `admin12345` | City-wide performance dashboard, SLA configurations, audit logs |

---

## 🎯 Core Capabilities

- **🤖 Zero-Shot NLP Classification:** Automatically routes raw complaints to 14+ government departments without manual sorting.
- **⚡ AI Priority & Urgency Scoring:** Multi-factor urgency model evaluates safety hazards, affected population, and severity.
- **🔍 Semantic Duplicate Detection:** Vector similarity matching on complaint embeddings flags recurring/duplicate issues.
- **🛡️ Human-in-the-Loop (HITL):** Low-confidence AI predictions are routed to an officer review queue with explainability keywords.
- **⏱️ SLA & Escalation Engine:** Automated countdown timers track resolution deadlines and trigger alert notifications on breaches.
- **📊 Real-Time Analytics:** Interactive metrics for department resolution rates, average turnaround time, and citizen satisfaction ratings.

---

## 🏗️ System Architecture

```
[ Citizen / Browser ]
        │ (HTTPS / TLS)
        ▼
[ Caddy Reverse Proxy ]
        │
        ├──► [ React 18 Frontend ] (Port 3000 / Nginx)
        │           │
        │           ▼ (/api/*)
        └──► [ Spring Cloud API Gateway ] (Port 8080)
                    │
    ┌───────────────┼───────────────┬───────────────┬───────────────┐
    ▼               ▼               ▼               ▼               ▼
[ User Svc ]  [ Grievance Svc ] [ Analytics Svc ] [ Audit Svc ] [ AI Service ]
 (Port 8081)    (Port 8082)      (Port 8085)     (Port 8084)   (FastAPI 8090)
    │               │               │               │               │
    └───────────────┼───────────────┴───────────────┴───────────────┘
                    ▼
          [ PostgreSQL 15 ] (4 Isolated Schemas)
                    │
          [ Redis 7 Cache ] (Rate Limiting & Token Blacklist)
                    │
          [ Apache Kafka ]  (Event-Driven Pub/Sub)
                    │
                    ▼
        [ Notification Service ] (Port 8083 / Email Alerts)
```

---

## 📦 Microservices Matrix

| Microservice | Port | Technology | Primary Responsibility |
|:---|:---:|:---|:---|
| **API Gateway** | `8080` | Spring Cloud Gateway, Redis | Request routing, JWT validation, rate limiting, CORS |
| **User Service** | `8081` | Spring Boot 3.2, PostgreSQL, BCrypt | Authentication, user profiles, Role-Based Access Control (RBAC) |
| **Grievance Service** | `8082` | Spring Boot 3.2, JPA, Kafka | Complaint lifecycle, SLA tracking, AI orchestration |
| **AI Service** | `8090` | FastAPI, PyTorch, Transformers | Zero-shot classification, priority scoring, semantic duplicate check |
| **Analytics Service** | `8085` | Spring Boot 3.2, PostgreSQL | City-wide performance aggregation, SLA compliance metrics |
| **Audit Service** | `8084` | Spring Boot 3.2, Kafka Consumer | Immutable audit log of all status transitions and manual overrides |
| **Notification Service** | `8083` | Spring Boot 3.2, JavaMail | Kafka event consumer triggering automated email notifications |
| **Frontend** | `3000` | React 18, Tailwind CSS, Vite | Responsive portal for citizens, officers, and municipal admins |

---

## 🚀 Quick Start

### Local Development (Step-by-Step)

```bash
# 1. Start Infrastructure (Postgres, Redis, Kafka)
cd infra && docker compose up -d

# 2. Build & Run Backend Services
cd ../backend-services && mvn clean package -DskipTests

# 3. Start AI Service
cd ../ai-service
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8090

# 4. Start React Frontend
cd ../frontend
npm install && npm run dev
```

### Production Deployment (1-Command Docker)

Deploy the entire 13-container stack with automatic SSL:

```bash
cp .env.production.example .env
docker compose -f docker-compose.prod.yml up -d --build
./scripts/seed-demo-data.sh http://localhost/api
```

> 📖 **Looking for a free cloud deployment?**  
> Check out the complete [**Production Deployment Guide**](docs/deployment-guide.md) to run this stack for **₹0/month forever** on Oracle Cloud Free Tier.

---

## 📁 Repository Structure

```
CivicPulse/
├── ai-service/             # Python FastAPI service with transformer models
├── backend-services/       # Spring Boot multi-module microservices
│   ├── api-gateway/        # Spring Cloud API Gateway (Port 8080)
│   ├── user-service/       # Auth & User management (Port 8081)
│   ├── grievance-service/  # Complaint workflow engine (Port 8082)
│   ├── notification-service/# Email notifications (Port 8083)
│   ├── audit-service/      # Audit logging consumer (Port 8084)
│   └── analytics-service/  # Performance dashboards (Port 8085)
├── frontend/               # React 18 SPA (Tailwind CSS, Vite, Lucide Icons)
├── infra/                  # Database schemas, Kafka configs, and Caddyfile
├── docs/                   # Full deployment guide, API specs, Postman collection
├── scripts/                # Automated demo data seeding scripts (.sh & .bat)
├── docker-compose.prod.yml # Production multi-container composition
└── README.md
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
