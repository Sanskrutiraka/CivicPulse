# 🚀 CivicPulse+ — Complete Production Deployment Guide

This guide provides end-to-end instructions for deploying the full **13-container CivicPulse+ microservices stack** for **₹0/month (Free Forever)** or on any Linux VPS.

---

## 📑 Table of Contents
1. [Overview & Architecture](#1-overview--architecture)
2. [Option A: Oracle Cloud Free Tier (Recommended — ₹0/mo Forever)](#2-option-a-oracle-cloud-free-tier-recommended--0mo-forever)
3. [Option B: Any Linux VPS (DigitalOcean, Hetzner, AWS, etc.)](#3-option-b-any-linux-vps-digitalocean-hetzner-aws-etc)
4. [Domain & Auto-HTTPS (SSL) Configuration](#4-domain--auto-https-ssl-configuration)
5. [Seeding Demo Data for Recruiters](#5-seeding-demo-data-for-recruiters)
6. [Useful Operations & Troubleshooting](#6-useful-operations--troubleshooting)

---

## 1. Overview & Architecture

The production deployment runs 13 isolated Docker containers on a single internal network:

| Layer | Service / Container | Technology | Port (Internal) |
|-------|-------------------|------------|-----------------|
| **Reverse Proxy** | `civicpulse-caddy-prod` | Caddy 2 | `80`, `443` (Public) |
| **Frontend** | `civicpulse-frontend-prod` | React 18 + Nginx | `3000` |
| **Gateway** | `civicpulse-api-gateway-prod` | Spring Cloud Gateway | `8080` |
| **Auth & Users** | `civicpulse-user-service-prod` | Spring Boot 3.2 | `8081` |
| **Grievances** | `civicpulse-grievance-service-prod` | Spring Boot 3.2 | `8082` |
| **Notifications** | `civicpulse-notification-service-prod` | Spring Boot 3.2 | `8083` |
| **Audit Logs** | `civicpulse-audit-service-prod` | Spring Boot 3.2 | `8084` |
| **Analytics** | `civicpulse-analytics-service-prod` | Spring Boot 3.2 | `8085` |
| **AI Engine** | `civicpulse-ai-service-prod` | FastAPI + Transformers | `8090` |
| **Database** | `civicpulse-postgres-prod` | PostgreSQL 15 | `5432` |
| **Cache & Limit** | `civicpulse-redis-prod` | Redis 7 | `6379` |
| **Event Bus** | `civicpulse-kafka-prod` | Apache Kafka 7.6 | `29092` |
| **Coordination** | `civicpulse-zookeeper-prod` | Apache Zookeeper 7.6 | `2181` |

---

## 2. Option A: Oracle Cloud Free Tier (Recommended — ₹0/mo Forever)

Oracle Cloud provides an **Always Free** ARM compute instance with **4 OCPUs and 24 GB RAM**, which runs all 13 services smoothly without cold starts.

### Step 1: Create Oracle Cloud Account
1. Visit [cloud.oracle.com](https://cloud.oracle.com) and sign up for "Start for free".
2. Complete verification (requires a credit/debit card for verification, but is never charged).

### Step 2: Create the Compute Instance
1. Go to **Compute** → **Instances** → **Create Instance**.
2. **Image:** Select `Canonical Ubuntu 22.04 LTS (AArch64)`.
3. **Shape:** Click *Change Shape* → **Ampere (ARM)** → `VM.Standard.A1.Flex`.
   - Set **OCPUs:** `4`
   - Set **Memory:** `24 GB`
4. **Networking:** Allow assigning a public IPv4 address.
5. **SSH Keys:** Save the private key (`ssh-key.key`) to your computer.
6. Click **Create** and wait 1-2 minutes for the instance status to show `Running`.

### Step 3: Open Ingress Ports (80 & 443)
1. In the Oracle Console, navigate to **Networking** → **Virtual Cloud Networks** → Click your VCN.
2. Under **Security Lists**, click **Default Security List**.
3. Click **Add Ingress Rules**:
   - **Source CIDR:** `0.0.0.0/0`
   - **IP Protocol:** `TCP`
   - **Destination Port Range:** `80, 443`
4. Connect via SSH:
   ```bash
   ssh -i /path/to/ssh-key.key ubuntu@<YOUR_SERVER_PUBLIC_IP>
   ```
5. Update server firewall (iptables/ufw):
   ```bash
   sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
   sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
   sudo netfilter-persistent save
   ```

### Step 4: Install Docker & Git
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y docker.io docker-compose-v2 git curl
sudo usermod -aG docker $USER
newgrp docker
```

### Step 5: Clone & Configure CivicPulse+
```bash
git clone https://github.com/Sanskrutiraka/CivicPulse.git
cd CivicPulse

# Create production environment config
cp .env.production.example .env
```

Edit `.env` (using `nano .env`):
- Set `DOMAIN_NAME` to your domain or DuckDNS subdomain (e.g. `civicpulse.duckdns.org`), or leave as `:80` to test over raw HTTP.
- Update `POSTGRES_PASSWORD` and `JWT_SECRET` with secure strings.

### Step 6: Launch the Stack
```bash
docker compose -f docker-compose.prod.yml up -d --build
```
Docker will automatically build all Spring Boot jars inside multi-stage Maven images, package the React frontend, install AI dependencies, and launch all 13 services.

---

## 3. Option B: Any Linux VPS (DigitalOcean, Hetzner, AWS, etc.)

Minimum recommended specs: **4 vCPUs, 8GB+ RAM**.

1. SSH into your VPS: `ssh root@<IP_ADDRESS>`
2. Install Docker & Docker Compose:
   ```bash
   curl -fsSL https://get.docker.com -o get-docker.sh
   sh get-docker.sh
   ```
3. Clone repository and run:
   ```bash
   git clone https://github.com/Sanskrutiraka/CivicPulse.git
   cd CivicPulse
   cp .env.production.example .env
   docker compose -f docker-compose.prod.yml up -d --build
   ```

---

## 4. Domain & Auto-HTTPS (SSL) Configuration

Caddy automatically handles Let's Encrypt / ZeroSSL TLS certificates.

### Free Subdomain via DuckDNS (No Purchase Required):
1. Sign in at [duckdns.org](https://www.duckdns.org) with GitHub.
2. Create a subdomain (e.g., `civicpulse`).
3. Set the IP to your server's Public IPv4.
4. In your `.env` file on the server:
   ```env
   DOMAIN_NAME=civicpulse.duckdns.org
   ```
5. Restart Caddy:
   ```bash
   docker compose -f docker-compose.prod.yml restart caddy
   ```
6. Visit `https://civicpulse.duckdns.org` — SSL certificate is active!

---

## 5. Seeding Demo Data for Recruiters

Once the containers are running and healthy (wait ~45-60 seconds for JVM startup):

```bash
chmod +x scripts/seed-demo-data.sh
./scripts/seed-demo-data.sh http://localhost/api
```

This creates:
- **Citizen Account:** `rahul@example.com` / `password123`
- **Officer Account:** `officer@example.com` / `officer123`
- **Admin Account:** `admin@example.com` / `admin12345`
- **Sample Grievances:** 6 realistic civic complaints across PWD, Water Resources, Power, Sanitation, and Public Safety.

---

## 6. Useful Operations & Troubleshooting

### View Container Status
```bash
docker compose -f docker-compose.prod.yml ps
```

### View Live Logs
```bash
# All logs
docker compose -f docker-compose.prod.yml logs -f

# Specific service logs
docker compose -f docker-compose.prod.yml logs -f api-gateway
docker compose -f docker-compose.prod.yml logs -f grievance-service
docker compose -f docker-compose.prod.yml logs -f ai-service
```

### Restart Services
```bash
docker compose -f docker-compose.prod.yml restart
```

### Stop / Teardown
```bash
# Stop containers (preserves DB data)
docker compose -f docker-compose.prod.yml down

# Stop containers and wipe volumes (complete reset)
docker compose -f docker-compose.prod.yml down -v
```
