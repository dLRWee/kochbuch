# syntax=docker/dockerfile:1

FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /app
COPY pom.xml ./
RUN mvn -B -q -DskipTests dependency:go-offline
COPY src ./src
RUN mvn -B -q -DskipTests package \
    && cp target/kochbuch-*.jar /app/app.jar

FROM eclipse-temurin:25-jre
WORKDIR /app
RUN useradd --system --create-home --shell /usr/sbin/nologin spring \
    && chown -R spring:spring /app
COPY --from=build /app/app.jar /app/app.jar
USER spring
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
