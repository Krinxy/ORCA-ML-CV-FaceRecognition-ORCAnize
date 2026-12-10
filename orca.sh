#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$repo_root"

case "$(uname -m)" in
  aarch64|arm64)
    runtime_id="linux-arm64"
    orca_arch="arm64"
    ;;
  x86_64|amd64)
    runtime_id="linux-x64"
    orca_arch="x64"
    ;;
  *)
    echo "Unsupported Linux architecture: $(uname -m)" >&2
    exit 1
    ;;
esac

if [[ ! -d ui/web/node_modules ]]; then
  npm ci --prefix ui/web
fi
npm run build --prefix ui/web
dotnet publish ui/desktop/Orca.Desktop.csproj \
  -c Release \
  -r "$runtime_id" \
  --self-contained true \
  -p:PublishSingleFile=true \
  -p:IncludeNativeLibrariesForSelfExtract=true \
  -p:OrcaArch="$orca_arch" \
  -o "output/desktop/$runtime_id"
"output/desktop/$runtime_id/orca"
