@echo off
setlocal
cd /d "%~dp0"

pushd "%~dp0ui\web"
if not exist node_modules (
  call npm ci
  if errorlevel 1 (popd & exit /b 1)
)
call npm run build
if errorlevel 1 (popd & exit /b 1)
popd

dotnet publish ui\desktop\Orca.Desktop.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -o output\desktop\win-x64
if errorlevel 1 exit /b 1
"%~dp0output\desktop\win-x64\orca.exe"
