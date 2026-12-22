#!/usr/bin/env bash
# ============================================================================
# Percadyn Studio — Cross-Platform Internet Installer (macOS & Linux)
#
# Usage (once hosted on GitHub or any HTTPS server):
#   curl -fsSL https://raw.githubusercontent.com/yargnad/Percadyn/main/install.sh | bash
#
# Custom archive / local testing:
#   bash install.sh --source https://example.com/percadyn-studio.zip
#   bash install.sh --source /path/to/percadyn-studio.zip
#   bash install.sh --uninstall
# ============================================================================
set -euo pipefail

APP_NAME="Percadyn Studio"
APP_SLUG="percadyn-studio"
REPO="${PERCADYN_REPO:-yargnad/Percadyn}"
REF="${PERCADYN_REF:-main}"
ARCHIVE_SOURCE="${PERCADYN_ARCHIVE_URL:-https://github.com/${REPO}/releases/latest/download/percadyn-studio.zip}"
FALLBACK_ARCHIVE_URL="https://github.com/${REPO}/archive/refs/heads/${REF}.zip"
DEFAULT_PORT="${PERCADYN_PORT:-47820}"
OS="$(uname -s)"
ARCH="$(uname -m)"

UNINSTALL=0
CUSTOM_PREFIX=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --source)
      ARCHIVE_SOURCE="${2:?Missing value for --source}"
      shift 2
      ;;
    --prefix)
      CUSTOM_PREFIX="${2:?Missing value for --prefix}"
      shift 2
      ;;
    --port)
      DEFAULT_PORT="${2:?Missing value for --port}"
      shift 2
      ;;
    --uninstall)
      UNINSTALL=1
      shift
      ;;
    -h|--help)
      cat <<EOF
Percadyn Studio Installer (macOS & Linux)

Options:
  --source <url|file>   Download or install from a specific .zip/.tar.gz URL or local file
  --prefix <dir>        Custom installation directory
  --port <port>         Default local studio port (default: 47820)
  --uninstall           Remove Percadyn Studio cleanly
EOF
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

log()  { printf "\033[1;33m[percadyn]\033[0m %s\n" "$*"; }
ok()   { printf "\033[1;32m[percadyn]\033[0m %s\n" "$*"; }
err()  { printf "\033[1;31m[percadyn]\033[0m %s\n" "$*" >&2; }

if [[ "$OS" == "Darwin" ]]; then
  INSTALL_ROOT="${CUSTOM_PREFIX:-$HOME/Applications/Percadyn Studio.app/Contents/Resources}"
  APP_BUNDLE="${CUSTOM_PREFIX:+$CUSTOM_PREFIX/Percadyn Studio.app}"
  APP_BUNDLE="${APP_BUNDLE:-$HOME/Applications/Percadyn Studio.app}"
  BIN_DIR="${CUSTOM_PREFIX:+$CUSTOM_PREFIX/bin}"
  BIN_DIR="${BIN_DIR:-$HOME/.local/bin}"
elif [[ "$OS" == "Linux" ]]; then
  INSTALL_ROOT="${CUSTOM_PREFIX:-$HOME/.local/share/$APP_SLUG}"
  BIN_DIR="${CUSTOM_PREFIX:+$CUSTOM_PREFIX/bin}"
  BIN_DIR="${BIN_DIR:-$HOME/.local/bin}"
  DESKTOP_DIR="${CUSTOM_PREFIX:+$CUSTOM_PREFIX/applications}"
  DESKTOP_DIR="${DESKTOP_DIR:-$HOME/.local/share/applications}"
else
  err "Unsupported OS: $OS (use install.ps1 on Windows)"
  exit 1
fi

if [[ "$UNINSTALL" -eq 1 ]]; then
  log "Uninstalling $APP_NAME..."
  rm -rf "$INSTALL_ROOT"
  rm -f "$BIN_DIR/$APP_SLUG"
  if [[ "$OS" == "Darwin" ]]; then
    rm -rf "$APP_BUNDLE"
  else
    rm -f "$DESKTOP_DIR/$APP_SLUG.desktop"
  fi
  ok "$APP_NAME has been uninstalled."
  exit 0
fi

log "Installing $APP_NAME ($OS / $ARCH)..."

# --- 1. Ensure build tools (cmake + C++20 compiler + unzip/curl) ---
ensure_tools() {
  local missing=()
  command -v cmake >/dev/null 2>&1 || missing+=(cmake)
  if ! command -v c++ >/dev/null 2>&1 && ! command -v g++ >/dev/null 2>&1 && ! command -v clang++ >/dev/null 2>&1; then
    missing+=(compiler)
  fi
  command -v unzip >/dev/null 2>&1 || command -v python3 >/dev/null 2>&1 || missing+=(unzip)

  if [[ ${#missing[@]} -eq 0 ]]; then
    return 0
  fi

  log "Missing build prerequisites: ${missing[*]}"
  if [[ "$OS" == "Darwin" ]]; then
    if ! xcode-select -p >/dev/null 2>&1; then
      log "Triggering Apple Xcode Command Line Tools install (provides clang++ & CoreAudio/AudioUnit SDK)..."
      xcode-select --install || true
      err "Finish installing Xcode Command Line Tools, then re-run this installer."
      exit 1
    fi
    if ! command -v cmake >/dev/null 2>&1; then
      if command -v brew >/dev/null 2>&1; then
        log "Installing cmake via Homebrew..."
        brew install cmake
      else
        err "Please install Homebrew (https://brew.sh) or CMake, then re-run."
        exit 1
      fi
    fi
  else
    if command -v apt-get >/dev/null 2>&1; then
      log "Installing build-essential, cmake, unzip via apt-get..."
      sudo apt-get update -qq && sudo apt-get install -y -qq build-essential cmake unzip curl
    elif command -v dnf >/dev/null 2>&1; then
      log "Installing gcc-c++, cmake, unzip via dnf..."
      sudo dnf install -y gcc-c++ cmake unzip curl
    elif command -v pacman >/dev/null 2>&1; then
      log "Installing base-devel, cmake, unzip via pacman..."
      sudo pacman -Sy --noconfirm base-devel cmake unzip curl
    else
      err "Please install cmake, a C++20 compiler (g++/clang++), and unzip, then re-run."
      exit 1
    fi
  fi
}

ensure_tools

# --- 2. Download or copy source archive ---
WORK_DIR="$(mktemp -d)"
trap 'rm -rf "$WORK_DIR"' EXIT

ARCHIVE_FILE="$WORK_DIR/percadyn.zip"
if [[ -f "$ARCHIVE_SOURCE" ]]; then
  log "Using local archive: $ARCHIVE_SOURCE"
  cp "$ARCHIVE_SOURCE" "$ARCHIVE_FILE"
else
  log "Downloading $ARCHIVE_SOURCE ..."
  if ! curl -fsSL "$ARCHIVE_SOURCE" -o "$ARCHIVE_FILE"; then
    log "Primary release URL unavailable; trying repository archive $FALLBACK_ARCHIVE_URL ..."
    curl -fsSL "$FALLBACK_ARCHIVE_URL" -o "$ARCHIVE_FILE"
  fi
fi

SRC_EXTRACT="$WORK_DIR/src"
mkdir -p "$SRC_EXTRACT"
if command -v unzip >/dev/null 2>&1; then
  unzip -q "$ARCHIVE_FILE" -d "$SRC_EXTRACT"
else
  python3 -m zipfile -e "$ARCHIVE_FILE" "$SRC_EXTRACT"
fi

# Locate extracted root containing native/CMakeLists.txt
SRC_ROOT="$(find "$SRC_EXTRACT" -maxdepth 3 -name "CMakeLists.txt" -path "*/native/CMakeLists.txt" | head -n 1 | xargs -r dirname | xargs -r dirname)"
if [[ -z "$SRC_ROOT" || ! -d "$SRC_ROOT/native" ]]; then
  err "Could not find native/CMakeLists.txt inside downloaded archive."
  exit 1
fi
log "Extracted Percadyn Studio source at $SRC_ROOT"

# --- 3. Ensure web UI dist/ bundle exists (use prebuilt dist/ if present, else build with npm) ---
WEB_DIST="$SRC_ROOT/dist"
if [[ ! -f "$WEB_DIST/index.html" ]]; then
  if command -v npm >/dev/null 2>&1; then
    log "Prebuilt dist/ not found in archive — building web UI via npm..."
    (cd "$SRC_ROOT" && npm install --no-audit --no-fund && npx vite build)
  else
    err "Archive does not include prebuilt dist/index.html and Node.js/npm is not installed."
    exit 1
  fi
fi

# --- 4. Compile native C++20 percadyn-host + sample CLAP/LADSPA plugins ---
log "Compiling native C++20 audio & plugin host ($OS — VST3/CLAP/LV2$( [[ "$OS" == "Darwin" ]] && echo '/AU' || echo '/LADSPA' ))..."
BUILD_DIR="$WORK_DIR/native-build"
cmake -S "$SRC_ROOT/native" -B "$BUILD_DIR" -DCMAKE_BUILD_TYPE=Release >/dev/null
JOBS="$( (nproc 2>/dev/null || sysctl -n hw.ncpu 2>/dev/null || echo 4) )"
cmake --build "$BUILD_DIR" -j"$JOBS"

log "Running native plugin host self-test..."
"$BUILD_DIR/percadyn-host" --self-test

# --- 5. Stage files into installation prefix ---
log "Installing files to $INSTALL_ROOT ..."
rm -rf "$INSTALL_ROOT/web"
mkdir -p "$INSTALL_ROOT/web" "$INSTALL_ROOT/plugins" "$INSTALL_ROOT/schemas" "$INSTALL_ROOT/examples" "$BIN_DIR"

cp "$BUILD_DIR/percadyn-host" "$INSTALL_ROOT/percadyn-host"
chmod +x "$INSTALL_ROOT/percadyn-host"
cp -R "$BUILD_DIR/plugins/." "$INSTALL_ROOT/plugins/"
cp -R "$WEB_DIST/." "$INSTALL_ROOT/web/"
[[ -d "$SRC_ROOT/schemas" ]] && cp -R "$SRC_ROOT/schemas/." "$INSTALL_ROOT/schemas/"
[[ -d "$SRC_ROOT/examples" ]] && cp -R "$SRC_ROOT/examples/." "$INSTALL_ROOT/examples/"

# Write crisp SVG icon
cat > "$INSTALL_ROOT/percadyn.svg" <<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#16181d"/>
  <rect x="10" y="10" width="19" height="19" rx="4" fill="#e89b3c"/>
  <rect x="35" y="10" width="19" height="19" rx="4" fill="#2f343f"/>
  <rect x="10" y="35" width="19" height="19" rx="4" fill="#2f343f"/>
  <rect x="35" y="35" width="19" height="19" rx="4" fill="#6ba3c7"/>
</svg>
SVG

[[ -f "$WEB_DIST/icon-512.png" ]] && cp "$WEB_DIST/icon-512.png" "$INSTALL_ROOT/percadyn.png"

# Create CLI launcher script
cat > "$BIN_DIR/$APP_SLUG" <<EOF
#!/usr/bin/env bash
exec "$INSTALL_ROOT/percadyn-host" --port "\${PERCADYN_PORT:-$DEFAULT_PORT}" --web-dir "$INSTALL_ROOT/web" --plugin-dir "$INSTALL_ROOT/plugins" --open "\$@"
EOF
chmod +x "$BIN_DIR/$APP_SLUG"

# --- 6. Platform Desktop Integration ---
if [[ "$OS" == "Darwin" ]]; then
  mkdir -p "$APP_BUNDLE/Contents/MacOS" "$APP_BUNDLE/Contents/Resources"
  if [[ -f "$INSTALL_ROOT/percadyn.png" ]] && command -v sips >/dev/null 2>&1 && command -v iconutil >/dev/null 2>&1; then
    ICONSET="$WORK_DIR/AppIcon.iconset"
    mkdir -p "$ICONSET"
    for sz in 16 32 64 128 256 512; do
      sips -z "$sz" "$sz" "$INSTALL_ROOT/percadyn.png" --out "$ICONSET/icon_${sz}x${sz}.png" >/dev/null 2>&1 || true
    done
    cp "$ICONSET/icon_32x32.png" "$ICONSET/icon_16x16@2x.png" 2>/dev/null || true
    cp "$ICONSET/icon_64x64.png" "$ICONSET/icon_32x32@2x.png" 2>/dev/null || true
    cp "$ICONSET/icon_256x256.png" "$ICONSET/icon_128x128@2x.png" 2>/dev/null || true
    cp "$ICONSET/icon_512x512.png" "$ICONSET/icon_256x256@2x.png" 2>/dev/null || true
    iconutil -c icns "$ICONSET" -o "$APP_BUNDLE/Contents/Resources/AppIcon.icns" 2>/dev/null || true
  fi
  cat > "$APP_BUNDLE/Contents/Info.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>Percadyn Studio</string>
  <key>CFBundleDisplayName</key><string>Percadyn Studio</string>
  <key>CFBundleIdentifier</key><string>dev.percadyn.studio</string>
  <key>CFBundleVersion</key><string>1.3.1</string>
  <key>CFBundleShortVersionString</key><string>1.3.1</string>
  <key>CFBundleExecutable</key><string>percadyn-launcher</string>
  <key>CFBundleIconFile</key><string>AppIcon</string>
  <key>CFBundlePackageType</key><string>APPL</string>
</dict>
</plist>
EOF
  cat > "$APP_BUNDLE/Contents/MacOS/percadyn-launcher" <<EOF
#!/usr/bin/env bash
exec "$INSTALL_ROOT/percadyn-host" --port "$DEFAULT_PORT" --web-dir "$INSTALL_ROOT/web" --plugin-dir "$INSTALL_ROOT/plugins" --open
EOF
  chmod +x "$APP_BUNDLE/Contents/MacOS/percadyn-launcher"
  ok "Created macOS application bundle: $APP_BUNDLE"
else
  mkdir -p "$DESKTOP_DIR"
  LINUX_ICON="$INSTALL_ROOT/percadyn.svg"
  [[ -f "$INSTALL_ROOT/percadyn.png" ]] && LINUX_ICON="$INSTALL_ROOT/percadyn.png"
  cat > "$DESKTOP_DIR/$APP_SLUG.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=Percadyn Studio
Comment=Time-Symmetric Permutation Cellular Automata DAW
Exec=$BIN_DIR/$APP_SLUG
Icon=$LINUX_ICON
Terminal=false
Categories=AudioVideo;Audio;Music;Sequencer;
EOF
  ok "Created Linux desktop entry: $DESKTOP_DIR/$APP_SLUG.desktop"
fi

# --- 7. Optional local URI registration (http://percadyn.local:47820) ---
LOCAL_URI_STATUS="not registered (run: echo '127.0.0.1 percadyn.local' | sudo tee -a /etc/hosts)"
if grep -qE '(^|[[:space:]])percadyn\.local([[:space:]]|$)' /etc/hosts 2>/dev/null; then
  LOCAL_URI_STATUS="http://percadyn.local:$DEFAULT_PORT"
elif [[ -w /etc/hosts ]]; then
  printf '\n127.0.0.1 percadyn.local\n' >> /etc/hosts && LOCAL_URI_STATUS="http://percadyn.local:$DEFAULT_PORT"
elif command -v sudo >/dev/null 2>&1 && sudo -n true 2>/dev/null; then
  printf '\n127.0.0.1 percadyn.local\n' | sudo tee -a /etc/hosts >/dev/null && LOCAL_URI_STATUS="http://percadyn.local:$DEFAULT_PORT"
fi

echo ""
ok "============================================================"
ok " Percadyn Studio v1.3.1 installed successfully!"
ok "============================================================"
echo "  Launch CLI : $BIN_DIR/$APP_SLUG"
echo "  Local URI  : $LOCAL_URI_STATUS"
if [[ "$OS" == "Darwin" ]]; then
  echo "  macOS App  : $APP_BUNDLE"
fi
echo "  Schemas    : $INSTALL_ROOT/schemas/percadyn.project.schema.json"
echo "  Uninstall  : bash install.sh --uninstall"
if [[ ":$PATH:" != *":$BIN_DIR:"* ]]; then
  echo ""
  echo "  Tip: Add $BIN_DIR to your PATH (e.g. export PATH=\"$BIN_DIR:\$PATH\")"
fi
