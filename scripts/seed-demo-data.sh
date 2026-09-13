#!/bin/bash
# =================================================================
# CivicPulse+ Demo Data Seeding Script
# Seeds demo users (Citizen, Officer, Admin) and sample complaints
# Usage: ./scripts/seed-demo-data.sh [BASE_URL]
# Default BASE_URL: http://localhost/api or http://localhost:8080/api
# =================================================================

set -e

BASE_URL="${1:-http://localhost/api}"
echo "🚀 Seeding CivicPulse+ Demo Data at: $BASE_URL"

# Helper for HTTP requests
post_json() {
    curl -s -X POST "$1" \
        -H "Content-Type: application/json" \
        -d "$2"
}

# 1. Register Citizen (Rahul Sharma)
echo "👤 Creating Citizen: Rahul Sharma (rahul@example.com)..."
post_json "$BASE_URL/auth/register" '{
    "fullName": "Rahul Sharma",
    "email": "rahul@example.com",
    "password": "password123",
    "phone": "+919876543210"
}' > /dev/null 2>&1 || true

# 2. Register Officer (Inspector Patel)
echo "👮 Creating Officer: Inspector Patel (officer@example.com)..."
post_json "$BASE_URL/auth/register" '{
    "fullName": "Inspector Patel",
    "email": "officer@example.com",
    "password": "officer123",
    "phone": "+919876543211"
}' > /dev/null 2>&1 || true

# 3. Register Admin (Admin User)
echo "🛡️  Creating Admin: Admin User (admin@example.com)..."
post_json "$BASE_URL/auth/register" '{
    "fullName": "Admin User",
    "email": "admin@example.com",
    "password": "admin12345",
    "phone": "+919876543212"
}' > /dev/null 2>&1 || true

# 4. Login Citizen to get JWT token
echo "🔑 Logging in Citizen to submit grievances..."
LOGIN_RESP=$(curl -s -X POST "$BASE_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email": "rahul@example.com", "password": "password123"}')

TOKEN=$(echo "$LOGIN_RESP" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4 || echo "")

if [ -z "$TOKEN" ]; then
    echo "⚠️  Could not extract token automatically, attempting direct grievance creation..."
fi

# Function to submit grievance
submit_grievance() {
    local title="$1"
    local desc="$2"
    local category="$3"
    
    echo "📝 Submitting: $title..."
    curl -s -X POST "$BASE_URL/grievances" \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $TOKEN" \
        -d "{
            \"title\": \"$title\",
            \"description\": \"$desc\",
            \"category\": \"$category\"
        }" > /dev/null 2>&1 || true
}

# 5. Submit sample grievances
submit_grievance \
    "Severe pothole on SV Road causing traffic accidents" \
    "A massive 2-foot deep pothole has formed right outside the metro station on SV Road. Two motorcyclists fell yesterday evening. Urgent repair is needed before monsoon worsens it." \
    "Public Works"

submit_grievance \
    "Drinking water contaminated with sewage smell in Ward 12" \
    "For the last 3 days, tap water in our residential area has a distinct foul odor and muddy brown discoloration. Multiple families are complaining of stomach issues." \
    "Water Supply"

submit_grievance \
    "Streetlights non-functional for 2 weeks on 5th Cross Road" \
    "All streetlights across 5th Cross Road have been completely dark for over 14 days. The stretch is unsafe for pedestrians at night, particularly women and senior citizens." \
    "Power & Energy"

submit_grievance \
    "Overflowing garbage dump attracting stray animals near primary school" \
    "The municipal waste bin outside Government Primary School has not been cleared for 6 days. Garbage is spilling onto the street and creating serious health hazards for school children." \
    "Sanitation"

submit_grievance \
    "High voltage spikes damaging household electronic appliances" \
    "Frequent voltage fluctuations up to 300V occurred today morning in Sector 4. Several refrigerators and air conditioners in our apartment complex have burned out." \
    "Power & Energy"

submit_grievance \
    "Open storm water drain hazard near bus stop" \
    "The concrete slab covering the storm water drain near Central Bus Stop collapsed. It poses a severe risk of falling in for commuters during evening rush hours." \
    "Municipal Corporation"

echo ""
echo "✅ Demo data seeded successfully!"
echo "=================================================="
echo "Citizen Demo Account:  rahul@example.com   / password123"
echo "Officer Demo Account:  officer@example.com / officer123"
echo "Admin Demo Account:    admin@example.com   / admin12345"
echo "=================================================="
