<#
.SYNOPSIS
  Percadyn Studio — Windows Internet Installer (PowerShell)

.DESCRIPTION
  Downloads Percadyn Studio, compiles the native C++20 audio & VST3/CLAP plugin host,
  verifies native DSP via --self-test, installs standalone UI + host + schemas,
  and creates Start Menu and Desktop shortcuts.

.EXAMPLE
  irm https://raw.githubusercontent.com/yargnad/Percadyn/main/install.ps1 | iex

.EXAMPLE
  .\install.ps1 -Source "C:\Downloads\percadyn-studio.zip"
  .\install.ps1 -Uninstall
#>
param(
  [string]$Source = $(if ($env:PERCADYN_ARCHIVE_URL) { $env:PERCADYN_ARCHIVE_URL } else { "https://github.com/yargnad/Percadyn/releases/latest/download/percadyn-studio.zip" }),
  [string]$Prefix = "$env:LOCALAPPDATA\PercadynStudio",
  [int]$Port = 47820,
  [switch]$Uninstall
)

$ErrorActionPreference = "Stop"

function Write-Info($msg) { Write-Host "[percadyn] $msg" -ForegroundColor Yellow }
function Write-Ok($msg)   { Write-Host "[percadyn] $msg" -ForegroundColor Green }

$StartMenuShortcut = "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Percadyn Studio.lnk"
$DesktopShortcut   = "$env:USERPROFILE\Desktop\Percadyn Studio.lnk"

if ($Uninstall) {
  Write-Info "Uninstalling Percadyn Studio..."
  if (Test-Path $Prefix) { Remove-Item -Recurse -Force $Prefix }
  if (Test-Path $StartMenuShortcut) { Remove-Item -Force $StartMenuShortcut }
  if (Test-Path $DesktopShortcut) { Remove-Item -Force $DesktopShortcut }
  Write-Ok "Percadyn Studio uninstalled cleanly."
  exit 0
}

Write-Info "Installing Percadyn Studio (Windows x64) into $Prefix ..."

# --- 1. Ensure CMake + C++20 Compiler ---
if (-not (Get-Command cmake -ErrorAction SilentlyContinue)) {
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    Write-Info "Installing CMake via winget..."
    winget install --id Kitware.CMake -e --accept-source-agreements --accept-package-agreements
    $env:PATH = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
  } else {
    throw "CMake is required. Install it from https://cmake.org/download/ and re-run."
  }
}

$hasCompiler = (Get-Command cl -ErrorAction SilentlyContinue) -or (Get-Command g++ -ErrorAction SilentlyContinue) -or (Get-Command clang++ -ErrorAction SilentlyContinue)
if (-not $hasCompiler) {
  Write-Info "No C++ compiler found in PATH. Installing Visual Studio C++ Build Tools (or LLVM) via winget..."
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    winget install --id Microsoft.VisualStudio.2022.BuildTools -e --override "--quiet --wait --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended" --accept-source-agreements --accept-package-agreements
  } else {
    throw "Please install Visual Studio Build Tools (C++ workload) or MinGW-w64, then re-run."
  }
}

# --- 2. Download & Extract Archive ---
$WorkDir = Join-Path $env:TEMP ("percadyn-install-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $WorkDir -Force | Out-Null

try {
  $ArchivePath = Join-Path $WorkDir "percadyn.zip"
  if (Test-Path $Source) {
    Write-Info "Using local archive: $Source"
    Copy-Item $Source $ArchivePath
  } else {
    Write-Info "Downloading $Source ..."
    try {
      Invoke-WebRequest -Uri $Source -OutFile $ArchivePath -UseBasicParsing
    } catch {
      $Fallback = "https://github.com/yargnad/Percadyn/archive/refs/heads/main.zip"
      Write-Info "Release URL unavailable; falling back to $Fallback ..."
      Invoke-WebRequest -Uri $Fallback -OutFile $ArchivePath -UseBasicParsing
    }
  }

  $ExtractDir = Join-Path $WorkDir "src"
  Expand-Archive -Path $ArchivePath -DestinationPath $ExtractDir -Force

  $CMakeFile = Get-ChildItem -Path $ExtractDir -Recurse -Filter "CMakeLists.txt" | Where-Object { $_.Directory.Name -eq "native" } | Select-Object -First 1
  if (-not $CMakeFile) {
    throw "Could not locate native\CMakeLists.txt inside the archive."
  }
  $SrcRoot = $CMakeFile.Directory.Parent.FullName

  # --- 3. Ensure Web UI dist\ exists ---
  $WebDist = Join-Path $SrcRoot "dist"
  if (-not (Test-Path (Join-Path $WebDist "index.html"))) {
    if (Get-Command npm -ErrorAction SilentlyContinue) {
      Write-Info "Building web UI dist/ via npm..."
      Push-Location $SrcRoot
      npm install --no-audit --no-fund
      npx vite build
      Pop-Location
    } else {
      throw "Archive is missing prebuilt dist\index.html and Node.js/npm is not installed."
    }
  }

  # --- 4. Compile native C++20 percadyn-host.exe + sample CLAP/LADSPA plugins ---
  Write-Info "Compiling native C++20 percadyn-host.exe (VST3 / CLAP / LV2)..."
  $BuildDir = Join-Path $WorkDir "native-build"
  cmake -S (Join-Path $SrcRoot "native") -B $BuildDir -DCMAKE_BUILD_TYPE=Release
  cmake --build $BuildDir --config Release

  $HostExe = Get-ChildItem -Path $BuildDir -Recurse -Filter "percadyn-host.exe" | Select-Object -First 1
  if (-not $HostExe) { throw "Failed to locate compiled percadyn-host.exe" }

  Write-Info "Running native plugin self-test..."
  & $HostExe.FullName --self-test

  # --- 5. Install into $Prefix ---
  New-Item -ItemType Directory -Path "$Prefix\web", "$Prefix\plugins", "$Prefix\schemas", "$Prefix\examples" -Force | Out-Null
  Copy-Item $HostExe.FullName "$Prefix\percadyn-host.exe" -Force
  Copy-Item -Recurse -Force "$WebDist\*" "$Prefix\web\"
  if (Test-Path "$BuildDir\plugins") { Copy-Item -Recurse -Force "$BuildDir\plugins\*" "$Prefix\plugins\" }
  if (Test-Path "$SrcRoot\schemas") { Copy-Item -Recurse -Force "$SrcRoot\schemas\*" "$Prefix\schemas\" }
  if (Test-Path "$SrcRoot\examples") { Copy-Item -Recurse -Force "$SrcRoot\examples\*" "$Prefix\examples\" }

  $LauncherCmd = @"
@echo off
"%~dp0percadyn-host.exe" --port $Port --web-dir "%~dp0web" --plugin-dir "%~dp0plugins" --open %*
"@
  Set-Content -Path "$Prefix\percadyn-studio.cmd" -Value $LauncherCmd -Encoding ASCII

  # Add to user PATH if not present
  $UserPath = [System.Environment]::GetEnvironmentVariable("Path", "User")
  if ($UserPath -notlike "*$Prefix*") {
    [System.Environment]::SetEnvironmentVariable("Path", "$UserPath;$Prefix", "User")
  }

  # Create Start Menu & Desktop Shortcuts
  $WshShell = New-Object -ComObject WScript.Shell
  foreach ($LinkPath in @($StartMenuShortcut, $DesktopShortcut)) {
    $Shortcut = $WshShell.CreateShortcut($LinkPath)
    $Shortcut.TargetPath = "$Prefix\percadyn-host.exe"
    $Shortcut.Arguments = "--port $Port --web-dir `"$Prefix\web`" --plugin-dir `"$Prefix\plugins`" --open"
    $Shortcut.WorkingDirectory = $Prefix
    $Shortcut.Description = "Percadyn Studio — Time-Symmetric PCA DAW"
    $Shortcut.Save()
  }

  Write-Ok "============================================================"
  Write-Ok " Percadyn Studio installed successfully!"
  Write-Ok "============================================================"
  Write-Host "  Start Menu / Desktop : Percadyn Studio"
  Write-Host "  CLI Command          : percadyn-studio"
  Write-Host "  Project Schema       : $Prefix\schemas\percadyn.project.schema.json"
} finally {
  if (Test-Path $WorkDir) { Remove-Item -Recurse -Force $WorkDir }
}
