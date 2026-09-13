@echo off
REM =================================================================
REM CivicPulse+ Demo Data Seeding Script (Windows Batch)
REM Seeds demo users (Citizen, Officer, Admin) and sample complaints
REM =================================================================

set BASE_URL=%1
if "%BASE_URL%"=="" set BASE_URL=http://localhost:8080/api

echo [INFO] Seeding CivicPulse+ Demo Data at: %BASE_URL%

echo [1/3] Registering Citizen (rahul@example.com)...
curl -s -X POST "%BASE_URL%/auth/register" -H "Content-Type: application/json" -d "{\"fullName\":\"Rahul Sharma\",\"email\":\"rahul@example.com\",\"password\":\"password123\",\"phone\":\"+919876543210\"}"

echo.
echo [2/3] Registering Officer (officer@example.com)...
curl -s -X POST "%BASE_URL%/auth/register" -H "Content-Type: application/json" -d "{\"fullName\":\"Inspector Patel\",\"email\":\"officer@example.com\",\"password\":\"officer123\",\"phone\":\"+919876543211\"}"

echo.
echo [3/3] Registering Admin (admin@example.com)...
curl -s -X POST "%BASE_URL%/auth/register" -H "Content-Type: application/json" -d "{\"fullName\":\"Admin User\",\"email\":\"admin@example.com\",\"password\":\"admin12345\",\"phone\":\"+919876543212\"}"

echo.
echo ==================================================
echo Demo Accounts Ready:
echo Citizen: rahul@example.com   / password123
echo Officer: officer@example.com / officer123
echo Admin:   admin@example.com   / admin12345
echo ==================================================
