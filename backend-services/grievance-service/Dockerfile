# Multi-stage build for Grievance Service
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

# Copy Grievance Service source code
COPY grievance-service/src ./grievance-service/src

# Build only this module and its dependencies
RUN mvn clean package -pl grievance-service -am -DskipTests

# Runtime stage
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /build/grievance-service/target/*.jar app.jar
EXPOSE 8082
ENV SPRING_PROFILES_ACTIVE=docker
ENTRYPOINT ["java", "-jar", "app.jar"]
