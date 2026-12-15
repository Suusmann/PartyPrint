@echo off
setlocal
cd /d "%~dp0"
dotnet publish PartyPrint.Windows.csproj -c Release -r win-x64 --self-contained true
if errorlevel 1 (
  echo Build fehlgeschlagen. Pruefe .NET 8 SDK und NuGet-Verfuegbarkeit.
  pause
  exit /b 1
)
echo Ausgabe: bin\Release\net8.0-windows\win-x64\publish\PartyPrint.Windows.exe
echo WebView2 Runtime und Windows-Druckertreiber muessen vorhanden sein.
pause
