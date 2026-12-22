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

$ProgramsDir       = [Environment]::GetFolderPath("Programs")
$DesktopDir        = [Environment]::GetFolderPath("Desktop")
$StartMenuShortcut = Join-Path $ProgramsDir "Percadyn Studio.lnk"
$DesktopShortcut   = if ($DesktopDir) { Join-Path $DesktopDir "Percadyn Studio.lnk" } else { "" }

if ($Uninstall) {
  Write-Info "Uninstalling Percadyn Studio..."
  if (Test-Path $Prefix) { Remove-Item -Recurse -Force $Prefix }
  if (Test-Path $StartMenuShortcut) { Remove-Item -Force $StartMenuShortcut }
  if (Test-Path $DesktopShortcut) { Remove-Item -Force $DesktopShortcut }
  Write-Ok "Percadyn Studio uninstalled cleanly."
  exit 0
}

Write-Info "Installing Percadyn Studio (Windows) into $Prefix ..."

# --- 1. Detect optional local CMake (prebuilt CI binary is used automatically if local build is unavailable) ---
$HasCmake = [bool](Get-Command cmake -ErrorAction SilentlyContinue)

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
  # Note: On Windows ARM64, VS Build Tools commonly installs the x64 C++ toolset (which also hosts standard x64 VST3/CLAP plugins).
  # We try -A x64 first, then -A ARM64, then default generator, and finally fall back to the CI-built Windows x64 binary if no compiler workload is installed.
  Write-Info "Building native C++20 percadyn-host.exe (VST3 / CLAP / LV2)..."
  $NativeSrc = Join-Path $SrcRoot "native"
  $BuildDir = Join-Path $WorkDir "native-build"
  $BuiltOk = $false

  $Candidates = @(
    @("-A", "x64"),
    @("-A", "ARM64"),
    @()
  )
  if ($HasCmake) {
    foreach ($ArchArgs in $Candidates) {
      if (Test-Path $BuildDir) { Remove-Item -Recurse -Force $BuildDir }
      $Label = if ($ArchArgs.Count -gt 0) { $ArchArgs -join " " } else { "default generator" }
      Write-Info "Configuring CMake ($Label)..."
      $prevPref = $ErrorActionPreference
      $ErrorActionPreference = "Continue"
      & cmake -S $NativeSrc -B $BuildDir @ArchArgs -DCMAKE_BUILD_TYPE=Release
      $cfgCode = $LASTEXITCODE
      if ($cfgCode -eq 0) {
        & cmake --build $BuildDir --config Release
        $bldCode = $LASTEXITCODE
      } else {
        $bldCode = $cfgCode
      }
      $ErrorActionPreference = $prevPref
      if ($bldCode -eq 0) {
        $BuiltOk = $true
        break
      }
      Write-Info "CMake ($Label) unavailable on this machine; trying next target..."
    }
  }

  $HostExe = if ($BuiltOk) { Get-ChildItem -Path $BuildDir -Recurse -Filter "percadyn-host.exe" | Select-Object -First 1 } else { $null }

  if (-not $HostExe) {
    $PrebuiltUrl = "https://github.com/yargnad/Percadyn/releases/latest/download/percadyn-host-windows-x64.zip"
    Write-Info "Local C++ workload unavailable; downloading prebuilt Windows host from $PrebuiltUrl ..."
    $PrebuiltZip = Join-Path $WorkDir "percadyn-host-windows-x64.zip"
    Invoke-WebRequest -Uri $PrebuiltUrl -OutFile $PrebuiltZip -UseBasicParsing
    if (Test-Path $BuildDir) { Remove-Item -Recurse -Force $BuildDir }
    Expand-Archive -Path $PrebuiltZip -DestinationPath $BuildDir -Force
    $HostExe = Get-ChildItem -Path $BuildDir -Recurse -Filter "percadyn-host.exe" | Select-Object -First 1
  }

  if (-not $HostExe) { throw "Failed to compile or download percadyn-host.exe" }

  Write-Info "Running native plugin self-test..."
  & $HostExe.FullName --self-test
  if ($LASTEXITCODE -ne 0) { throw "Native plugin self-test failed (exit code $LASTEXITCODE)" }

  # --- 5. Install into $Prefix ---
  Get-Process -Name "percadyn-host" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
  Start-Sleep -Milliseconds 300
  if (Test-Path "$Prefix\web") { Remove-Item -Recurse -Force "$Prefix\web" }
  New-Item -ItemType Directory -Path "$Prefix\web", "$Prefix\plugins", "$Prefix\schemas", "$Prefix\examples" -Force | Out-Null
  Copy-Item $HostExe.FullName "$Prefix\percadyn-host.exe" -Force
  Copy-Item -Recurse -Force "$WebDist\*" "$Prefix\web\"
  $BuiltPlugins = Join-Path $HostExe.Directory.FullName "plugins"
  if (Test-Path $BuiltPlugins) {
    Copy-Item -Recurse -Force "$BuiltPlugins\*" "$Prefix\plugins\"
  } elseif (Test-Path "$BuildDir\plugins") {
    Copy-Item -Recurse -Force "$BuildDir\plugins\*" "$Prefix\plugins\"
  }
  if (Test-Path "$SrcRoot\schemas") { Copy-Item -Recurse -Force "$SrcRoot\schemas\*" "$Prefix\schemas\" }
  if (Test-Path "$SrcRoot\examples") { Copy-Item -Recurse -Force "$SrcRoot\examples\*" "$Prefix\examples\" }
  if (Test-Path "$SrcRoot\native\percadyn-host\percadyn.ico") {
    Copy-Item "$SrcRoot\native\percadyn-host\percadyn.ico" "$Prefix\percadyn.ico" -Force
  } elseif (Test-Path "$WebDist\favicon.ico") {
    Copy-Item "$WebDist\favicon.ico" "$Prefix\percadyn.ico" -Force
  }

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

  # Create Start Menu & Desktop Shortcuts (OneDrive-aware & non-fatal, with Percadyn icon!)
  $WshShell = New-Object -ComObject WScript.Shell
  $IconLoc = if (Test-Path "$Prefix\percadyn.ico") { "$Prefix\percadyn.ico,0" } else { "$Prefix\percadyn-host.exe,0" }
  foreach ($LinkPath in @($StartMenuShortcut, $DesktopShortcut)) {
    if (-not $LinkPath) { continue }
    $ParentDir = Split-Path -Parent $LinkPath
    if (-not (Test-Path $ParentDir)) { continue }
    try {
      $Shortcut = $WshShell.CreateShortcut($LinkPath)
      $Shortcut.TargetPath = "$Prefix\percadyn-host.exe"
      $Shortcut.Arguments = "--port $Port --web-dir `"$Prefix\web`" --plugin-dir `"$Prefix\plugins`" --open"
      $Shortcut.WorkingDirectory = $Prefix
      $Shortcut.IconLocation = $IconLoc
      $Shortcut.Description = "Percadyn Studio — Time-Symmetric PCA DAW"
      $Shortcut.Save()
    } catch {
      Write-Info "Skipped shortcut $LinkPath ($($_.Exception.Message))"
    }
  }

  # --- 6. Local URI Registration (http://percadyn.local:$Port) ---
  $HostsFile = "$env:SystemRoot\System32\drivers\etc\hosts"
  $LocalUriStatus = "Run $Prefix\register-local-uri.cmd as Administrator to enable http://percadyn.local:$Port"
  $RegHelper = @"
@echo off
powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Process powershell -Verb RunAs -ArgumentList '-NoProfile -Command \"if (-not (Select-String -Path ''C:\Windows\System32\drivers\etc\hosts'' -Pattern ''percadyn\.local'' -Quiet)) { Add-Content -Path ''C:\Windows\System32\drivers\etc\hosts'' -Value ''`r`n127.0.0.1 percadyn.local'' }; Write-Host ''Registered http://percadyn.local:$Port'' -ForegroundColor Green; Start-Sleep -Seconds 2\"'"
"@
  Set-Content -Path "$Prefix\register-local-uri.cmd" -Value $RegHelper -Encoding ASCII

  try {
    if (Test-Path $HostsFile) {
      $hasEntry = Select-String -Path $HostsFile -Pattern "(^|\s)percadyn\.local(\s|$)" -Quiet
      if ($hasEntry) {
        $LocalUriStatus = "http://percadyn.local:$Port"
      } else {
        $isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
        if ($isAdmin) {
          Add-Content -Path $HostsFile -Value "`r`n127.0.0.1 percadyn.local"
          $LocalUriStatus = "http://percadyn.local:$Port (registered!)"
        }
      }
    }
  } catch {
    # Non-fatal if hosts file is locked by antivirus or requires UAC
  }

  Write-Ok "============================================================"
  Write-Ok " Percadyn Studio v1.3.1 installed successfully!"
  Write-Ok "============================================================"
  Write-Host "  Start Menu / Desktop : Percadyn Studio"
  Write-Host "  CLI Command          : percadyn-studio"
  Write-Host "  Local URI            : $LocalUriStatus"
  Write-Host "  Project Schema       : $Prefix\schemas\percadyn.project.schema.json"
} finally {
  if (Test-Path $WorkDir) { Remove-Item -Recurse -Force $WorkDir }
}
