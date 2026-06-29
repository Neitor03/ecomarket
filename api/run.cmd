@echo off
setlocal
cd /d "%~dp0"
set "TRUSTSTORE=%~dp0maven-truststore.jks"
set "MAVEN_OPTS=-Djavax.net.ssl.trustStore=%TRUSTSTORE% -Djavax.net.ssl.trustStorePassword=changeit"
call "%~dp0apache-maven-3.9.9\bin\mvn.cmd" spring-boot:run
