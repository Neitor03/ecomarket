@echo off
setlocal
cd /d "%~dp0"

echo === Subir EcoMarket a GitHub (Neitor03) ===
echo.

where gh >nul 2>&1
if errorlevel 1 (
  echo Instala GitHub CLI o agrega gh al PATH.
  exit /b 1
)

gh auth status >nul 2>&1
if errorlevel 1 (
  echo No estas logueado en GitHub.
  echo.
  echo 1. Se abrira https://github.com/login/device
  echo 2. Copia el codigo que aparece abajo
  echo 3. Inicia sesion con tu cuenta Neitor03
  echo.
  start https://github.com/login/device
  gh auth login --hostname github.com --git-protocol https --web
)

gh auth status
if errorlevel 1 exit /b 1

for /f "tokens=*" %%u in ('gh api user -q .login') do set GHUSER=%%u
echo Usuario autenticado: %GHUSER%

git remote set-url origin https://github.com/%GHUSER%/ecomarket.git

gh repo view %GHUSER%/ecomarket >nul 2>&1
if errorlevel 1 (
  echo Creando repositorio ecomarket...
  gh repo create ecomarket --public --description "EcoMarket - E-commerce ecologico full-stack" --source=. --remote=origin
) else (
  echo Repositorio ya existe, haciendo push...
  git push -u origin main
)

echo.
echo Listo: https://github.com/%GHUSER%/ecomarket
pause
