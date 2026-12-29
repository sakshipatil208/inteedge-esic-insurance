@echo off
title InteEdge ESIC - Spring Boot Backend (H2 In-Memory Profile)
echo =====================================================================
echo Starting InteEdge ESIC Insurance Backend (H2 Dev Profile)
echo URL: http://localhost:8080  |  H2 Console: http://localhost:8080/h2-console
echo =====================================================================

if exist "C:\Program Files\JetBrains\IntelliJ IDEA 2026.2.2\jbr\bin\java.exe" (
    set "JAVA_HOME=C:\Program Files\JetBrains\IntelliJ IDEA 2026.2.2\jbr"
    set "PATH=%JAVA_HOME%\bin;%PATH%"
)

cd /d "%~dp0backend"

if exist "C:\Program Files\JetBrains\IntelliJ IDEA 2026.2.2\plugins\maven-plugin\lib\maven3\bin\mvn.cmd" (
    "C:\Program Files\JetBrains\IntelliJ IDEA 2026.2.2\plugins\maven-plugin\lib\maven3\bin\mvn.cmd" -s "%~dp0settings.xml" spring-boot:run -Dspring-boot.run.profiles=h2
) else (
    mvn -s "%~dp0settings.xml" spring-boot:run -Dspring-boot.run.profiles=h2
)

pause
