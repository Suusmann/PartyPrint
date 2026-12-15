@echo off
setlocal
cd /d "%~dp0"
set "EXE=%~dp0WindowsHost\bin\Release\net8.0-windows\win-x64\publish\PartyPrint.Windows.exe"
if exist "%EXE%" goto run
where dotnet >nul 2>nul
if errorlevel 1 (
  echo .NET 8 SDK fehlt. Bitte zuerst installieren oder Codex den Build auf Windows durchfuehren lassen.
  echo Fuer den Browser-Notbetrieb: PartyPrint-starten.cmd.
  pause
  exit /b 1
)
echo Erster Build der Windows-Anwendung. Zum Restore ist ggf. Internet erforderlich.
dotnet publish "%~dp0WindowsHost\PartyPrint.Windows.csproj" -c Release -r win-x64 --self-contained true
if errorlevel 1 (
  echo Build fehlgeschlagen. Bitte Fehlerausgabe sichern und an Codex geben.
  pause
  exit /b 1
)
:run
if not exist "%EXE%" (
  echo EXE fehlt nach Build.
  pause
  exit /b 1
)
start "" "%EXE%"
