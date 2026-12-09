#!/usr/bin/env bash
set -euo pipefail

# Execute este script a partir de qualquer diretório.
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

BASE_URL="${BASE_URL:-http://localhost:3000}"
REPORT_DIR="reports"
REPORT_FILE="$REPORT_DIR/search-investigation-dashboard.html"

mkdir -p "$REPORT_DIR"

if ! command -v k6 >/dev/null 2>&1; then
  echo "Erro: k6 não encontrado. Instale/adicione o k6 ao PATH antes de continuar." >&2
  exit 1
fi

if ! curl --silent --fail "$BASE_URL/status" >/dev/null; then
  echo "Erro: API não respondeu em $BASE_URL/status. Inicie a API antes de gerar o dashboard." >&2
  exit 1
fi

K6_WEB_DASHBOARD=true \
K6_WEB_DASHBOARD_PORT=-1 \
K6_WEB_DASHBOARD_PERIOD=1s \
K6_WEB_DASHBOARD_EXPORT="$REPORT_FILE" \
k6 run -e "BASE_URL=$BASE_URL" scenarios/search-investigation.js

echo
echo "Dashboard gerado em: $PROJECT_ROOT/$REPORT_FILE"
