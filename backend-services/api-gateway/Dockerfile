# Multi-stage build for API Gateway
FROM maven:3.9.6-eclipse-temurin-17-alpine AS build
WORKDIR /build

# Copy parent POM and all module POMs for dependency resolution
COPY pom.xml ./
COPY api-gateway/pom.xml ./api-gateway/
COPY user-service/pom.xml ./user-service/
COPY grievance-service/pom.xml ./grievance-service/
COPY notification-service/pom.xml ./notification-service/
COPY audit-service/pom.xml ./audit-service/
COPY analytics-service/pom.xml ./analytics-service/

# Copy API Gateway source code
COPY api-gateway/src ./api-gateway/src

# Build only this module and its dependencies
RUN mvn clean package -pl api-gateway -am -DskipTests

# Runtime stage
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /build/api-gateway/target/*.jar app.jar
EXPOSE 8080
ENV SPRING_PROFILES_ACTIVE=docker
ENTRYPOINT ["java", "-jar", "app.jar"]
