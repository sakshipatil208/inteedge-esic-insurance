@echo off
title InteEdge ESIC - Spring Boot Backend (MySQL)
echo =====================================================================
echo Starting InteEdge ESIC Insurance Backend on http://localhost:8080
echo Database: MySQL (localhost:3306/inteedge_db)
echo =====================================================================

if exist "C:\Program Files\JetBrains\IntelliJ IDEA 2026.2.2\jbr\bin\java.exe" (
    set "JAVA_HOME=C:\Program Files\JetBrains\IntelliJ IDEA 2026.2.2\jbr"
    set "PATH=%JAVA_HOME%\bin;%PATH%"
)

cd /d "%~dp0backend"

if exist "C:\Program Files\JetBrains\IntelliJ IDEA 2026.2.2\plugins\maven-plugin\lib\maven3\bin\mvn.cmd" (
    "C:\Program Files\JetBrains\IntelliJ IDEA 2026.2.2\plugins\maven-plugin\lib\maven3\bin\mvn.cmd" -s "%~dp0settings.xml" spring-boot:run
) else (
    mvn -s "%~dp0settings.xml" spring-boot:run
)

pause
