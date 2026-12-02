export PATH="$HOME/.dotnet:$PATH"
export DOTNET_CLI_TELEMETRY_OPTOUT=1
PY=$(command -v python3 || command -v python || command -v py)
fail=0
step_state=none
current=""
report=""
tests_summary=""

log() { report="$report$1
"; }

close_step() { [ "$step_state" = ok ] && log "| $current | PASS | |"; step_state=none; }

step() { close_step; current="$1"; step_state=ok; printf '\n== %s\n' "$1"; }

bad() { printf 'FAIL: %s\n' "$1"; log "| $current | FAIL | $1 |"; step_state=none; fail=1; }

warn() { printf 'skipped: %s\n' "$1"; log "| $current | SKIP | $1 |"; step_state=none; }

check_author() {
  step "github.user"
  [ -n "$(git config github.user)" ] || bad "run: git config github.user <your-github-name> (goes into the file header as Author)"
}

check_header() {
  step "source header ($1)"
  [ -n "$PY" ] || { bad "python not found"; return; }
  "$PY" tools/hooks/header_stamper.py $2 || bad "header check failed"
}

check_data() {
  step "no training data, models or large files"
  for f in $1; do
    [ -f "$f" ] || continue
    case "$f" in docs/assets/*|ui/*/brand/*|*.gitkeep) continue ;; esac
    case "$f" in
      *.onnx|*.pt|*.pth|*.safetensors|*.ckpt|*.h5|*.npy|*.npz|*.jpg|*.jpeg|*.png|*.bmp|*.mp4|*.avi|data/*|datasets/*|models/*|ml/data/*|ml/runs/*)
        bad "$f is data or a model; keep it out of git (see docs/architecture/ml-pipeline.md)" ;;
    esac
    [ "$(wc -c < "$f")" -le 5242880 ] || bad "$f is larger than 5 MB"
  done
}

check_encoding() {
  step "UTF-8 without BOM, LF line endings"
  for f in $1; do
    [ -f "$f" ] && grep -Iq . "$f" || continue
    [ "$(head -c3 "$f" | od -An -tx1 | tr -d ' ')" != "efbbbf" ] || bad "$f has a BOM"
    ! grep -q "$(printf '\r')" "$f" || bad "$f has CRLF line endings"
    iconv -f UTF-8 -t UTF-8 "$f" > /dev/null 2>&1 || bad "$f is not valid UTF-8"
  done
}

check_yaml() {
  step "yaml"
  if [ -n "$PY" ] && "$PY" -c 'import yaml' 2> /dev/null; then
    for f in $1; do "$PY" -c 'import sys,yaml; yaml.safe_load(open(sys.argv[1]))' "$f" 2> /dev/null || bad "$f is not valid YAML"; done
  else
    warn "python yaml module missing (the dotnet test parses config/*.yaml anyway)"
  fi
}

check_python() {
  step "python (ruff)"
  [ -n "$1" ] || return 0
  if command -v ruff > /dev/null; then
    ruff check --line-length 140 $1 || bad "ruff check failed"
    ruff format --check --line-length 140 $1 || bad "ruff format failed"
  else
    warn "ruff not installed but python files changed: install ruff, CI enforces it"
  fi
}

check_secrets() {
  step "secrets"
  if command -v gitleaks > /dev/null; then gitleaks protect --staged --redact --no-banner || bad "gitleaks found a secret"; else warn "gitleaks not installed (CI enforces)"; fi
}

dotnet_projects() { find ml app config -name '*.csproj' -not -path '*/obj/*' 2> /dev/null; }

check_dotnet_format() {
  step "dotnet format"
  command -v dotnet > /dev/null || { bad "dotnet not found (sh tools/bootstrap.sh)"; return; }
  for p in $(dotnet_projects); do dotnet format "$p" --verify-no-changes --no-restore > /dev/null 2>&1 || bad "$p: run: dotnet format $p"; done
}

check_dotnet_build() {
  step "dotnet build (lint is part of the build, warnings are errors)"
  for p in $(dotnet_projects); do
    out=$(dotnet build "$p" -nologo -v q 2>&1) || { echo "$out" | grep -E "error" | sort -u | head -20; bad "$p does not build"; }
  done
}

check_dotnet_test() {
  step "dotnet test"
  for p in $(find ml app config -name '*Tests.csproj' -not -path '*/obj/*' 2> /dev/null); do
    out=$(dotnet test "$p" -nologo -v q 2>&1) || { echo "$out" | grep -E "Failed|error" | head -20; bad "$p has failing tests"; }
    tests_summary="$tests_summary$(echo "$out" | grep -E 'Passed!|Failed!' | tail -1)
"
  done
}

check_docker() {
  step "docker image build (lint, tests and smoke test run inside the image)"
  command -v docker > /dev/null || { bad "docker not found: a push is only allowed after the image builds"; return; }
  for f in $(find . -name Dockerfile -not -path './node_modules/*' -not -path '*/obj/*'); do
    out=$(docker build -f "$f" -t "orca-check:$(echo "$f" | sed 's#^\./##; s#/Dockerfile$##; s#/#-#g' | tr 'A-Z' 'a-z')" . 2>&1) || { echo "$out" | tail -25; bad "$f does not build"; }
  done
}

finish() {
  close_step
  dir=output/reports
  mkdir -p "$dir"
  stamp=$(date +%Y%m%d-%H%M%S)
  file="$dir/$kind-$stamp.md"
  {
    printf '# %s report %s\n\n' "$kind" "$(date +%Y-%m-%dT%H:%M:%S)"
    printf 'user: %s, branch: %s, result: %s\n\n' "$(git config github.user)" "$(git rev-parse --abbrev-ref HEAD 2> /dev/null)" "$([ "$fail" -eq 0 ] && echo PASS || echo FAIL)"
    printf '| check | status | detail |\n| --- | --- | --- |\n%s\n' "$report"
    [ -z "$tests_summary" ] || printf '## tests\n\n%s\n' "$tests_summary"
  } > "$file"
  cp "$file" "$dir/latest-$kind.md"
  printf '\nreport: %s\n' "$file"
  if [ "$fail" -eq 0 ]; then echo "all checks passed"; else echo "checks failed, fix the lines marked FAIL"; exit 1; fi
}
