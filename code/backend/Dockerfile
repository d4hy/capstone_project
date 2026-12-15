# Build Stage
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace

# Cache dependencies on their own layer so rebuilds are fast
COPY pom.xml .
RUN mvn -B -q dependency:go-offline

COPY src ./src
RUN mvn -B -q clean package -DskipTests

# RUNTIME STAGE
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Run as a non root user
RUN addgroup -S spring && adduser -S spring -G spring
USER spring

COPY --from=build /workspace/target/*.jar app.jar

EXPOSE 8080

# Size the heap from the container's memory limit instead of hardcoding -Xmx
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
