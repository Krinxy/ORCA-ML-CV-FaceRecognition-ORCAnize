:<<"::CMDLITERAL"
@echo off
cd /d "%~dp0"
docker rm -f orca-mock >nul 2>&1
docker build -q -t orca-ui -f ui/Dockerfile . >nul && docker run -d --name orca-mock -p 8080:3000 orca-ui >nul || exit /b 1
start "" http://localhost:8080
echo ORCA mock: http://localhost:8080  stop: docker rm -f orca-mock
exit /b
::CMDLITERAL
cd "$(dirname "$0")" || exit 1
docker rm -f orca-mock >/dev/null 2>&1
docker build -q -t orca-ui -f ui/Dockerfile . >/dev/null && docker run -d --name orca-mock -p 8080:3000 orca-ui >/dev/null || exit 1
(xdg-open http://localhost:8080 || open http://localhost:8080) >/dev/null 2>&1
echo "ORCA mock: http://localhost:8080  stop: docker rm -f orca-mock"
