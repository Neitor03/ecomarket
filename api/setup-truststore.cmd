@echo off
setlocal
cd /d "%~dp0"
if not exist "maven-truststore.jks" (
  echo Creando maven-truststore.jks...
  copy /Y "C:\Program Files\Java\jdk-17\lib\security\cacerts" maven-truststore.jks >nul
  powershell -NoProfile -Command ^
    "$h='repo.maven.apache.org'; $t=New-Object Net.Sockets.TcpClient($h,443); $s=New-Object Net.Security.SslStream($t.GetStream(),$false,({$true})); $s.AuthenticateAsClient($h); $c=New-Object Security.Cryptography.X509Certificates.X509Certificate2 $s.RemoteCertificate; $p=Join-Path $env:TEMP 'maven.cer'; [IO.File]::WriteAllBytes($p,$c.Export('Cert')); & 'C:\Program Files\Java\jdk-17\bin\keytool.exe' -importcert -trustcacerts -keystore maven-truststore.jks -storepass changeit -noprompt -alias mavencentral -file $p; $s.Close(); $t.Close()"
)
echo Truststore listo.
