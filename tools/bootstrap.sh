#!/bin/sh
cd "$(git rev-parse --show-toplevel)" || exit 1
git config core.hooksPath tools/hooks
chmod +x tools/hooks/pre-commit tools/hooks/pre-push
echo "hooks: $(git config core.hooksPath)"
[ -n "$(git config github.user)" ] || echo "todo: git config github.user <your-github-name>"
[ -f config/.env ] || { cp config/env.example config/.env && echo "created config/.env, fill the values"; }
PATH="$HOME/.dotnet:$PATH"
if command -v dotnet > /dev/null; then echo "dotnet: $(dotnet --version)"; else echo "todo: install the .NET SDK 10 (https://dot.net)"; fi
if command -v docker > /dev/null; then echo "docker: ok"; else echo "todo: install Docker (pushes are blocked until the image build passes)"; fi
[ -f data/models/embedder_rgb.onnx ] || echo "todo: fetch the models: cd ml/inference && dotnet run -- fetch-models"
echo "optional: ruff, gitleaks"
